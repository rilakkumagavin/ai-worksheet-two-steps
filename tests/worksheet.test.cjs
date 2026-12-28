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
  assert.equal(app.run('state.plan'), '');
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
  assert.doesNotMatch(app.ids.get('image-prompt').value, /JSON|Python|PIL|Codex|B01|QA/);
  assert.doesNotMatch(app.ids.get('chatgpt-pdf-prompt').value, /JSON|Python|PIL|Codex|B01|QA/);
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
  assert.match(app.ids.get('chatgpt-pdf-prompt').value, /20～30 格/);
});

test('direct production supports optional 20-30 blank judgment or exact count and skips confirmation', () => {
  const app = setup({quickBlankAmount:'', directGrade:'5', directSubject:'社會', reviewMode:'teacher'});
  const flexDirect = app.ids.get('direct-prompt').value;
  assert.equal(app.ids.get('copy-direct-prompt').disabled, false);
  assert.match(flexDirect, /國小5年級、社會/);
  assert.match(flexDirect, /20～30 格/);
  assert.match(flexDirect, /略過中間確認/);
  assert.doesNotMatch(flexDirect, /請先詢問老師|教師逐關確認|詢問是否納入/);
  assert.match(app.ids.get('chatgpt-pdf-prompt').value, /教師逐關確認/);
  app.run("state.quickBlankAmount = '24'; render()");
  assert.match(app.ids.get('direct-prompt').value, /整份24格/);
  app.run("state.directSubject = ''; render()");
  assert.equal(app.ids.get('copy-direct-prompt').disabled, true);
});

test('every student route requires small art, big blanks, 20-30 range, unnumbered scenes and text answers', () => {
  const app = setup({grade:'high', material:'教材分析', lesson:'測試課', pages:'課本1–4頁', quickBlankAmount:'', directGrade:'5', directSubject:'社會'});
  for (const id of ['image-prompt','chatgpt-pdf-prompt','direct-prompt']) {
    const prompt = app.ids.get(id).value;
    assert.match(prompt, /20～30 格/);
    assert.match(prompt, /不固定每區插圖組數/);
    assert.match(prompt, /不強套四等欄/);
    assert.match(prompt, /六成/);
    assert.match(prompt, /25～30 mm/);
    assert.match(prompt, /7～8 mm/);
    assert.match(prompt, /空白概念圖節點/);
    assert.match(prompt, /交叉洩答/);
    assert.match(prompt, /頁腳/);
    assert.match(prompt, /兩個以上不同教材線索/);
    assert.match(prompt, /未實際紙本試印前/);
    assert.doesNotMatch(prompt, /sections 恰有三區|整份約16–24格|三部分整合在同一張/);
  }
  for (const id of ['deconstruct-prompt','chatgpt-pdf-prompt','direct-prompt','quick-edit-prompt','student-pdf-check-prompt','notebook-prompt','image-prompt']) {
    const prompt = app.ids.get(id).value;
    assert.doesNotMatch(prompt, /JSON|Python|PIL|SVG|Codex|worksheetId|inferenceEvidence|B01|\bQA\b/i, id);
  }
  for (const id of ['chatgpt-pdf-prompt','direct-prompt','quick-edit-prompt','student-pdf-check-prompt','image-prompt']) {
    const prompt = app.ids.get(id).value;
    assert.match(prompt, /不製作教師答案圖|不要額外製作教師答案圖/, id);
  }
  assert.doesNotMatch(html, /JSON|Python|PIL|Codex/i);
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

test('student PDF verification preserves real scene art, measures blanks in mm, and outputs text answers', () => {
  const app = setup();
  const prompt = app.ids.get('student-pdf-check-prompt').value;
  assert.match(prompt, /單頁 A4/);
  assert.match(prompt, /毫米/);
  assert.match(prompt, /保留整張確認後的原圖/);
  assert.match(prompt, /純文字答案對照/);
  assert.match(prompt, /不製作教師答案圖/);
  assert.match(prompt, /待教師審核/);
  assert.doesNotMatch(prompt, /比對24句|JSON|Python|PIL/);
});

test('quick edit prompt supports surgical local fixes without rewriting or dropping blanks', () => {
  const app = setup({quickEditIssues:'補回乳牛智慧裝置題，並把作答框放大'});
  const prompt = app.ids.get('quick-edit-prompt').value;
  assert.match(prompt, /補回乳牛智慧裝置題，並把作答框放大/);
  assert.match(prompt, /不要擅自自由重寫、換題或減題/);
  assert.match(prompt, /重新清晰生成一張乾淨新圖/);
  assert.match(prompt, /不製作教師答案圖/);
  app.run("state.quickEditIssues = ''; render()");
  assert.match(app.ids.get('quick-edit-prompt').value, /25～30 mm/);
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

test('A4 millimetre dimensions follow the selected portrait or landscape layout', () => {
  const landscape = setup({layout: '橫式'});
  for (const fn of ['writingSpaceRule()', 'quickEditPrompt()', 'studentPdfCheckPrompt()']) {
    const text = landscape.run(fn);
    assert.match(text, /A4橫式（297×210 mm）/, fn);
    assert.doesNotMatch(text, /210×297/, fn);
  }
  const portrait = setup({layout: '直式'});
  for (const fn of ['writingSpaceRule()', 'quickEditPrompt()', 'studentPdfCheckPrompt()']) {
    const text = portrait.run(fn);
    assert.match(text, /A4直式（210×297 mm）/, fn);
    assert.doesNotMatch(text, /297×210|橫式/, fn);
  }
});

test('Step 1 textbook deconstruction prompt precedes worksheet generation without developer jargon', () => {
  const app = setup({directGrade: '4', directSubject: '社會', quickBlankAmount: ''});
  const deconstruct = app.ids.get('deconstruct-prompt').value;
  assert.match(deconstruct, /來源確認/);
  assert.match(deconstruct, /教材核心分析/);
  assert.match(deconstruct, /關聯架構重組/);
  assert.match(deconstruct, /先不要出填空題，也不要開始畫圖/);
  assert.doesNotMatch(deconstruct, /JSON|Python|PIL|SVG|Codex/i);
  for (const id of ['chatgpt-pdf-prompt', 'direct-prompt']) {
    const prompt = app.ids.get(id).value;
    assert.match(prompt, /拆解教材/);
    assert.match(prompt, /來源確認/);
    assert.match(prompt, /關聯架構重組/);
    assert.match(prompt, /絕不把「個人化格」印在學生圖上/);
  }
});

test('examples showcase defaults to pure ChatGPT Web text-only example and keeps legacy comparison examples', () => {
  const app = setup();
  assert.equal(app.ids.get('preview-image').src, './assets/project-examples/integrated4-service-student.png');
  assert.equal(app.ids.get('showcase-switch').hidden, true);
  assert.match(app.ids.get('preview-pdf').href, /四上綜合-幸福服務滿校園-20261203\.html$/);
  assert.match(app.ids.get('preview-version').textContent, /純文字答案/);
  app.run("document.getElementById('example-subject').value = 'taiwan30-scenes'; renderComparison()");
  assert.equal(app.ids.get('showcase-switch').hidden, false);
  assert.equal(app.ids.get('preview-pdf').href, './assets/project-examples/taiwan30-scenes-student.pdf');
});

test('two-page comic science 3-1 example switches pages and keeps zero developer jargon', () => {
  const app = setup();
  app.run("document.getElementById('example-subject').value = 'science4-3-1'; document.getElementById('example-page').value = '1'; renderComparison()");
  assert.equal(app.ids.get('showcase-switch').hidden, true);
  assert.equal(app.ids.get('example-page-control').hidden, false);
  assert.equal(app.ids.get('preview-image').src, './assets/project-examples/science4-3-1-student-1.png');
  assert.match(app.ids.get('preview-download').textContent, /第1頁/);
  assert.match(app.ids.get('preview-pdf').href, /四上自然-3-1-聲音如何產生和傳播-24格\.html$/);
  app.run("document.getElementById('example-page').value = '2'; renderComparison()");
  assert.equal(app.ids.get('preview-image').src, './assets/project-examples/science4-3-1-student-2.png');
  assert.match(app.ids.get('preview-download').textContent, /第2頁/);
  const pageHtml = fs.readFileSync('範例/四上自然-3-1-聲音如何產生和傳播-24格.html', 'utf8');
  assert.doesNotMatch(pageHtml, /JSON|Python|PIL|SVG|Codex|B01|\bQA\b/i);
  assert.equal(fs.existsSync('assets/project-examples/science4-3-1-student-1.png'), true);
  assert.equal(fs.existsSync('assets/project-examples/science4-3-1-student-2.png'), true);
});

test('split two-page comic mode updates prompts cleanly without developer jargon', () => {
  const app = setup({pageMode: 'split', quickBlankAmount: '24', directGrade: '4', directSubject: '自然'});
  for (const id of ['chatgpt-pdf-prompt', 'direct-prompt']) {
    const prompt = app.ids.get(id).value;
    assert.match(prompt, /拆 2 頁/);
    assert.match(prompt, /每頁 3 區、最多 16 格/);
    assert.match(prompt, /滿版漫畫三橫列/);
    assert.match(prompt, /網站指定整份24格/);
    assert.doesNotMatch(prompt, /JSON|Python|PIL|SVG|Codex|B01|\bQA\b/i, id);
  }
  assert.match(app.ids.get('quick-edit-prompt').value, /滿版漫畫三橫列/);
  assert.match(app.ids.get('student-pdf-check-prompt').value, /兩頁 A4橫式/);
  assert.doesNotMatch(app.ids.get('student-pdf-check-prompt').value, /JSON|Python|PIL|SVG|Codex|B01|\bQA\b/i);
});
