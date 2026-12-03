const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const code = fs.readFileSync('script.js', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');
const plan = fs.readFileSync('範例/家鄉在哪裡-逐格答案與來源.json', 'utf8');

function setup(saved = {}) {
  let clipboard = "";
  const listeners = new Map();
  const ids = new Map();
  function element(id) {
    return {
      id, value: '', textContent: '', hidden: false, checked: false,
      classList: { add() {}, remove() {} },
      setAttribute() {}, focus() {},
      addEventListener(event, handler) { listeners.set(id + ':' + event, handler); }
    };
  }
  for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) ids.set(id, element(id));
  ids.get('example-subject').value = 'social';
  ids.get('example-page').value = '1';
  const checks = [...html.matchAll(/data-check="([^"]+)"/g)].map(([, check]) =>
    Object.assign(element(check), { dataset: { check } }));
  const ctx = vm.createContext({
    document: { getElementById: id => ids.get(id), querySelectorAll: selector => selector === '[data-check]' ? checks : [] },
    localStorage: { getItem: () => JSON.stringify(saved), setItem() {} },
    window: { confirm: () => true },
    navigator: { clipboard: { writeText: async text => { clipboard = text; } } },
    setTimeout() {}, clearTimeout() {}
  });
  vm.runInContext(code, ctx);
  return { ctx, ids, checks, clipboard: () => clipboard, run: source => vm.runInContext(source, ctx), click: id => listeners.get(id + ':click')() };
}

test('Chinese sample uses ten actual question rows, clears previous QA and retains source caveat', () => {
  const app = setup({qaVersion:4, phonetic:"grade", checks:{blanks:true}, plan});
  assert.equal(app.ids.get('qa-count').textContent, '已確認 1／8 項');
  app.click('load-chinese-example');
  assert.equal(app.ids.get('blankAmount').value, '10');
  assert.equal(app.ids.get('blankMode').value, 'exact');
  assert.equal(app.ids.get('difficulty').value, '進階');
  assert.equal(app.ids.get('phonetic').value, 'off');
  assert.equal(app.ids.get('qa-count').textContent, '已確認 0／8 項');
  assert.equal(app.ids.get('plan').value, '');
  assert.match(app.ids.get('image-prompt').value, /網站指定整份10格/);
  assert.doesNotMatch(app.ids.get('image-prompt').value, /網站指定整份16格/);
  assert.match(app.ids.get('image-prompt').value, /原PDF頁碼待查/);
  app.run("state.blankAmount = '16'; render()");
  assert.equal(app.ids.get('copy-image').disabled, true);
  assert.match(app.ids.get('material-status').textContent, /格數衝突/);
});

test('hometown structured 16 blanks generate consistent prompts and keep QA unchecked', () => {
  const app = setup({subject:'社會', lesson:'家鄉在哪裡', pages:'印刷10–17／PDF3–10', material:'課本分析，整份共16格', blankMode:'exact', blankAmount:'16', plan});
  assert.equal(app.ids.get('copy-image').disabled, false);
  assert.match(app.ids.get('image-prompt').value, /網站指定整份16格/);
  assert.match(app.ids.get('chatgpt-pdf-prompt').value, /結構化 JSON/);
  assert.match(app.ids.get('teacher-prompt').value, /Python（PIL）/);
  assert.equal(app.ids.get('qa-count').textContent, '已確認 0／8 項');
  app.run("const testPlan = JSON.parse(state.plan); const q = testPlan.sections[0].questions; q[1] = {...q[0], sourceEvidence:'', answerLeakRisk:'已外露'}; state.plan = JSON.stringify(testPlan); render()");
  assert.match(app.ids.get('material-status').textContent, /重複.*缺來源.*外露/);
  assert.equal(app.ids.get('copy-image').disabled, true);
});

test('legacy middle-grade defaults do not use bopomofo or carry old QA statuses', () => {
  const app = setup({grade:'middle', phonetic:'grade', checks:{blanks:true}});
  assert.equal(app.run('usesPhonetic()'), false);
  assert.equal(app.ids.get('qa-count').textContent, '已確認 0／8 項');
  assert.equal(app.run("state.phonetic='on'; usesPhonetic()"), true);
});


test('copy routes the generated student prompt to the clipboard', async () => {
  const app = setup();
  await app.run("copyText(chatgptPdfPrompt())");
  assert.equal(app.clipboard(), app.ids.get('chatgpt-pdf-prompt').value);
  assert.match(app.ids.get('toast').textContent, /已複製/);
});

test('homepage quantity is optional and independent of the ten-blank sample', () => {
  const app = setup({quickBlankAmount:'24'});
  app.click('load-chinese-example');
  assert.match(app.ids.get('chatgpt-pdf-prompt').value, /網站指定整份24格/);
  assert.match(app.ids.get('image-prompt').value, /網站指定整份10格/);
  app.run("state.quickBlankAmount = '2.5'; render()");
  assert.equal(app.ids.get('copy-pdf-prompt').disabled, true);
  app.run("state.quickBlankAmount = ''; render()");
  assert.equal(app.ids.get('copy-pdf-prompt').disabled, false);
  assert.match(app.ids.get('chatgpt-pdf-prompt').value, /彈性安排格數/);
});

test('direct production includes selected values and skips the confirmation flow', () => {
  const app = setup({quickBlankAmount:'20', directGrade:'4', directSubject:'社會', reviewMode:'teacher'});
  const direct = app.ids.get('direct-prompt').value;
  assert.match(direct, /國小4年級、社會/);
  assert.match(direct, /整份20格/);
  assert.match(direct, /略過所有中間確認/);
  assert.doesNotMatch(direct, /請先詢問使用者|教師逐關確認|詢問是否納入/);
  assert.match(app.ids.get('chatgpt-pdf-prompt').value, /教師逐關確認/);
  app.run("state.directSubject = ''; render()");
  assert.equal(app.ids.get('copy-direct-prompt').disabled, true);
});

test('every student route requires illustrated scenes and detailed upper-grade content', () => {
  const app = setup({grade:'high', material:'教材分析', lesson:'測試課', pages:'課本1–4頁', quickBlankAmount:'28', directGrade:'5', directSubject:'社會'});
  for (const id of ['image-prompt','chatgpt-pdf-prompt','direct-prompt']) {
    const prompt = app.ids.get(id).value;
    assert.match(prompt, /預設整份30格.*10＋10＋10/s);
    assert.match(prompt, /不固定每區插圖組數/);
    assert.match(prompt, /不強套四等欄/);
    assert.match(prompt, /版型未通過/);
    assert.match(prompt, /條件限制/);
    assert.match(prompt, /交叉洩答/);
    assert.match(prompt, /書本封面/);
    assert.match(prompt, /兩個不同的教材線索/);
    assert.match(prompt, /inferenceEvidence/);
    assert.match(prompt, /依答案字數與年級調整/);
    assert.match(prompt, /未實際試印不能宣稱書寫舒適度通過/);
    assert.match(prompt, /出圖前鎖定逐字題面/);
    assert.doesNotMatch(prompt, /sections 恰有三區|整份約16–24格|三部分整合在同一張/);
  }
});

test('four-section plans and per-part totals agree without silently dropping questions', () => {
  const app = setup({qaVersion:4, subject:'社會', lesson:'家鄉在哪裡', pages:'課本10–17頁', material:'課本分析', blankMode:'exact', blankAmount:'4', countBasis:'per_part'});
  app.run(`const fourPlan=JSON.parse(${JSON.stringify(plan)}); const all=fourPlan.sections.flatMap(s=>s.questions); fourPlan.sections=Array.from({length:4},(_,i)=>({title:'第'+(i+1)+'區',plannedBlanks:4,questions:all.slice(i*4,i*4+4)})); state.plan=JSON.stringify(fourPlan); render();`);
  assert.match(app.ids.get('image-prompt').value, /四部分共16格/);
  assert.equal(app.ids.get('copy-image').disabled, false);
  app.run("state.blankAmount='5'; render()");
  assert.equal(app.ids.get('copy-image').disabled, true);
});

test('legacy three-part quantities retain the original total after four-part migration', () => {
  const app = setup({qaVersion:3, countBasis:'per_part', blankMode:'exact', blankAmount:'6', checks:{blanks:true}});
  assert.equal(app.ids.get('blankAmount').value, '18');
  assert.equal(app.ids.get('countBasis').value, 'whole_sheet');
  assert.equal(app.ids.get('qa-count').textContent, '已確認 0／8 項');
});

test('student PDF verification preserves real scene art and measures handwriting fields', () => {
  const app = setup();
  const prompt = app.ids.get('student-pdf-check-prompt').value;
  assert.match(prompt, /不套統一大框/);
  assert.match(prompt, /保留整張原圖與大場景構圖/);
  assert.match(prompt, /完整題句/);
  assert.match(prompt, /教師審核/);
  assert.doesNotMatch(prompt, /比對24句/);
  assert.match(app.ids.get('chatgpt-pdf-prompt').value, /不能誤寫為歷史上增加/);
});

test('blocked clipboard reveals a collapsed prompt and selects all text for manual copy', async () => {
  const app = setup();
  const field=app.ids.get('student-pdf-check-prompt');
  const parent={tagName:'DETAILS',open:false,parentElement:null};
  let selected=false;field.parentElement=parent;field.select=()=>{selected=true;};
  app.run("navigator.clipboard.writeText=async()=>{throw new Error('blocked')}");
  await app.run("copyText(document.getElementById('student-pdf-check-prompt').value,document.getElementById('student-pdf-check-prompt'))");
  assert.equal(parent.open,true);
  assert.equal(selected,true);
  assert.match(app.ids.get('toast').textContent,/Ctrl\+C/);
});

test('clipboard fallback attempts the browser copy command before asking for manual copy', async () => {
  const app=setup();
  app.run(`navigator.clipboard.writeText=async()=>{throw new Error('blocked')};
    let fallbackValue='';let command='';
    document.createElement=()=>({style:{},setAttribute(){},focus(){},select(){fallbackValue=this.value},remove(){}});
    document.body={appendChild(){}};document.execCommand=c=>{command=c;return true;};`);
  await app.run("copyText('完整測試指令')");
  assert.equal(app.run('fallbackValue'),'完整測試指令');
  assert.equal(app.run('command'),'copy');
  assert.match(app.ids.get('toast').textContent,/已複製/);
});

 test('student prompts default to unnumbered scene-integrated blanks and migrate the old default', () => {
 const app=setup({numbering:'一般題號',quickBlankAmount:'30'});
 for(const id of ['chatgpt-pdf-prompt','direct-prompt']) {
  if(id==='direct-prompt')app.run("state.directGrade='5';state.directSubject='社會';render()");
  assert.match(app.ids.get(id).value,/不顯示任何題號/);
  assert.match(app.ids.get(id).value,/不要只刪題號後仍排成整欄題目清單/);
  assert.match(app.ids.get(id).value,/具體操作或情境描述/);
 }
 assert.equal(app.run("state.numbering"),'不顯示題號');
 assert.equal(setup({numbering:'一般題號',visualDesignVersion:1}).run("state.numbering"),'一般題號');
 });
