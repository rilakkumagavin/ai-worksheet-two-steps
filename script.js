'use strict';
const $ = id => document.getElementById(id);
const STORAGE_KEY = 'worksheet-two-steps-v1';
const gradeInfo = {
  low: {name:'低年級（1–2年級）', description:'大字、短句、小巧具體圖像與大作答格；預設加注音。若單張 A4 容納不下 20 格，以清楚好寫為優先並說明格數。', design:'低年級：大字、短句、一句一個概念，使用具體生活情境和小巧圖像，搭配大作答格。預設加注音並逐字核對；優先確保每格好寫，不得自行拆頁。'},
  middle: {name:'中年級（3–4年級）', description:'小巧黑白情境圖搭配大作答格，依課文份量與難易度判斷約 20～24 格，結合比較、順序與因果；預設不加注音。', design:'中年級：以小圖大作答格的情境填空為主，依課文份量與難易度判斷約 20～24 格，結合特徵比較、步驟順序、原因結果與概念連結，避免全是名詞記憶；填空保留「多數」「可能」「較」等限定語，圖中線索協助思考但不洩漏答案。'},
  high: {name:'高年級（5–6年級）', description:'依課文份量與難易度自行判斷 20～30 格，三至四個概念群的活潑小場景混合填空，小圖大格、保留比較條件與跨線索整合。', design:'高年級：以三至四個概念群的小巧大場景混合填空整合課次，依內容難易度自行判斷 20～30 格，涵蓋教材證據、條件比較與跨線索整合，保留充足大格手寫空間。'}
};
const exampleMaterial = `【已核對教材拆解：四上社會1-2 家鄉的地形】
年級：中年級（四年級）。課本印刷20–23頁／PDF1–4。
核心問題：五種地形有何差異？地形如何影響生活？居民活動又如何改變景觀？
架構：觀察地形特徵 → 連結居民生活 ↔ 理解人與環境互相影響。
地形是地表高低起伏的型態，可透過實地觀察、空拍照片、閱讀地圖來認識。
平原平坦廣闊；盆地四周高、中間低平；台地頂部平坦，邊緣以陡坡與低地相接；丘陵高度不超過1000公尺、坡度較平緩；山地高聳，高度在1000公尺以上。高度界線依課本原文，不用剛好1000公尺出判斷題。
較平坦的平原、盆地、台地有利於種植作物、建築房屋、交通建設，可能形成農村、都市；靠海平原可能有魚塭漁村。丘陵、山地起伏較大，居民多選較平緩山坡地開闢茶園、果園。地形影響生活，居民活動也改變地表景觀。
【圖文情境填空學生底稿，可使用一般題號，不使用代碼】
核心問題：家鄉的地形有何不同？地形與居民生活如何互相影響？
一、觀察地形，找出特徵：五張獨立地形小圖搭配短句。平坦廣闊的是【　】；四周高、中間低平的是【　】；台地的頂部【　】，邊緣以陡坡與低地相接；丘陵高度不超過1000公尺，坡度較【　】；山地高聳，高度在【　】公尺以上。不能讓圖上名稱直接填好相鄰空格。
二、地形與生活：平原、盆地、台地較平坦，利於種植作物、建房與交通，可能形成【　】或都市；靠海平原可能有魚塭與【　】。丘陵、山地起伏較大，居民多選坡度較【　】的山坡開闢茶園、果園。三組圖景連結相應活動，不全部改成長問答。
三、人與環境互相影響：地形影響居民的【　】，居民活動也會改變地表的【　】。短句思考：為什麼不能說「地形平坦就一定形成都市」？請用課本一個例子說明，留兩行。
底部觀念串聯：觀察地形特徵 → 連結居民生活 ↔ 理解人與環境互相影響。這段不列待填的地形名稱或景觀答案。
【教師答案，不能印在學生圖】
觀察地形：平原、盆地、平坦、平緩、1000（20–21頁）。地形與生活：農村、漁村、平緩（22–23頁）。互相影響：生活／活動、景觀（23頁）。短句題：較平坦地區可能有農村、都市，靠海平原也可能有魚塭漁村，並非必然都市（22頁）。接受有教材依據的同義表述。
【視覺限制：不是要印在學習單上的正文】
三區：觀察地形／地形與生活／人與環境互相影響。五種地形用彼此分離的示意圖，不畫成固定由低到高的連續剖面；盆地中間低平、四周較高，不畫成湖泊；台地平頂陡邊，不畫成尖山。魚塭對應靠海平原，茶果園對應較平緩山坡地。第三區保留雙向影響，禁止在對應圖旁直接標出填空答案。
來源檔：02_國小社會4上課本_1-2_(學).pdf；教冊確認02_國小社會4上教冊(教學篇)_1-2_(教).pdf。教學導航實體40／PDF1，教學活動41／PDF2，內嵌課本20–23在教冊實體42–45／PDF3–6。`;
const chineseLesson2Material = "# 〈放學後〉進階10格｜教師參考與驗收\n\n範圍沿用本目錄教材核對紀錄：主課文五段，來源為第02課課本PDF的Notebook來源文字。未取得原PDF，印刷頁碼與PDF頁序仍待核對。\n\n本版由老師要求再提高難度，保留適中10格，分配3＋3＋4。增加因果、前後比較、隱含心情與全文主旨。另1題反證與理由長答，不計入概念填空。無注音，不宣稱注音合格。\n\n| 題號 | 參考方向 | 來源與評量界線 |\n|---|---|---|\n| 1 | 期待／急切／迫不及待 | 第1段「飛也似的」及後續回家活動，屬有據推論；可接受不同合理表述 |\n| 2 | 吸引力／誘惑力／美味吸引 | 第2段美食當前、不敵美食；不推論朋友一向不認真 |\n| 3 | 閱讀樂趣／有趣故事／精神滋養 | 第3段「精神食糧」及讀故事；原文未明說所有知識類別，不要求固定「增廣見聞」 |\n| 4 | 先看報紙／先閱讀 | 第3段爭誰先看 |\n| 5 | 閱讀位置／分看左右、正反面／共讀安排 | 第3段解決方法，句法通順即可 |\n| 6 | 合作／溝通協調／一起想辦法 | 第3段前後行動比較，接受有據多解，不要求唯一價值標籤 |\n| 7 | 完成功課／寫完作業 | 第4段明示時間先後 |\n| 8 | 依依不捨／捨不得離開 | 第4段結束遊戲的心情 |\n| 9 | 留住幸福時光的願望／對美好時光的留戀 | 第5段；不可解為時間真的停止 |\n| 10 | 幸福快樂／放學時光美好 | 第2–5段及結尾主旨，不只列單一活動 |\n\n反證題：兩人後來分看左右或正反面，可以同時閱讀，因此「一直無法」忽略後續變化。不必逐字抄整段；寫一個具體方法並解釋即可。\n\n評量：課文定位正確、因果合理、前後比較有線索、主旨與多個事件一致。只抄名詞不必然完成推論，合理同義說法均接受。此份為教師審閱草稿，實際列印及學生試作待確認。\n\n\n## 學生題面與版型\n製作四年級繁體中文黑白圖文脈絡學習單 A4橫式白底清晰大字，標題「四上國語第2課｜放學後」副標「進階10格：因果・比較・推論」，右上「學生版・待教師確認」，班級＿＿姓名＿＿日期＿＿。恰好10個【　　　　】概念填空，所有答案留白，沒有詞語庫，沒有B01或Q代碼。一般1–10題號。主體三區，左上第一區右上第二區下方第三區，中央小核心問題圓框「作者如何從日常小事，寫出放學後的幸福？」；中性黑白小插圖餐桌、兩個孩子共讀無字報紙、公園同伴，合計不超過25%，不能給答案圖說、不畫爭執變笑臉箭頭提示。底部關係串聯。完整排下列題文，不能自動填空，也不增加題目，文字不裁切，空格寬到可寫短語，第三區寬。\n第一區標題「一、連結情節，找出原因」\n「1. 『飛也似的趕回家』不只寫速度，也可看出作者回家的心情是【　　　　　　　　】。」\n「2. 朋友說來寫功課，卻把美食一掃而空；前後行動的差異，突顯點心對他們的【　　　　　　　　】。」\n「3. 同樣稱為『食糧』，點心滿足口腹，報紙則帶來【　　　　　　　　】。」\n插圖不要有任何食物或報紙名稱文字。此區3格。\n第二區標題「二、比較前後，理解人物」\n「4. 作者與姐姐起初爭吵，是因為兩人都想【　　　　　　　　】。」\n「5. 後來不再爭先後，而是改變【　　　　　　　　】的方法，讓兩人能同時看報。」\n「6. 從爭吵到一起想辦法，可以看出兩人開始用【　　　　　　　　】解決問題。」\n此區3格。第6合理多解，不提供選項或同義詞列表。\n第三區標題「三、從局部線索，讀懂全文」\n「7. 『寫完功課以後』表示公園遊戲的時間安排在【　　　　　　　　】之後。」\n「8. 遊戲很刺激、大家奮勇爭先，因此結束時會【　　　　　　　　】。」\n「9. 作者希望時間暫停，不是說時鐘真的停了，而是在表達【　　　　　　　　】。」\n「10. 全文從吃點心、看報到玩遊戲，這些不同事件共同支持的感受是【　　　　　　　　】。」\n此區4格，每格要能寫8字左右的短語。第三區右側留一個足夠大的證據框（不額外加【】）：\n標題「辨別過度推論」\n「有人說：『作者和姐姐曾爭吵，所以他們一直無法共享閱讀。』請找出課文反證，說明『一直』為什麼不合理。」\n留「課文反證：」一行長橫線，「我的說明：」一行長橫線。不要預印課文反證。\n底部「觀念串聯」三實心文字框非填空：「連結事件的因果」→「比較人物前後行動」→「用課文證據理解主旨」。\n頁腳「依第2課〈放學後〉五段課文整理｜無注音校稿版｜原教材頁碼待核對」。\n來源背景只供理解，禁止印出這段與答案：第一段作者每天飛也似趕回家。第二段點心美味，朋友來寫功課卻先吃美食。第三段國語日報為精神食糧，作者與姐姐爭誰先看，後來姐姐左我右、姐姐正我反，同時共讀，一邊吃一邊讀故事快樂。第四段完成功課在公園與姐姐同學玩追逐跳繩，傍晚呼喊才依依不捨結束。第五段吃點心看報玩遊戲，時間過很快，希望暫停永留幸福時光。合理答案方向：期待或急切、吸引力、閱讀樂趣或精神滋養、先看報紙、閱讀位置或報紙兩面分工、合作或溝通協調、完成功課、依依不捨、留住幸福時光的願望、幸福快樂。不要印答案，也不要宣稱作者必然有未明示心理。1、3、6、9、10允許有據不同表述。\n";
const chineseExample = {
  grade: 'middle', subject: '國語', lesson: '四上第2課 放學後',
  pages: '主課文第1–5段（NotebookLM 來源文字），原PDF頁碼待查',
  version: '', material: chineseLesson2Material, phonetic: 'off',
  blankMode: 'exact', countBasis: 'whole_sheet', difficulty: '進階',
  goal: '尋找關聯性', numbering: '不顯示題號', layout: '橫式'
};
const editableExampleFields = ['subject', 'lesson', 'pages', 'version', 'material', 'plan',
  'phonetic', 'blankMode', 'blankAmount', 'countBasis', 'difficulty', 'goal', 'numbering', 'layout', 'issues'];

function exactTotal(settings) {
  const count = Number(settings.blankAmount);
  if (settings.blankMode !== 'exact' || !Number.isInteger(count) || count < 1) return null;
  return settings.countBasis === 'per_part' ? count * 4 : count;
}

function inspectQuestionText(material) {
  const studentSection = material.includes('## 學生題面與版型')
    ? material.split('## 學生題面與版型')[1].split('來源背景只供理解')[0] : material;
  const rows = studentSection.match(/^「\d+[.．][^\n]+【[ 　_＿]*】[^\n]*$/gm) || [];
  const declarations = [...studentSection.matchAll(/(?:恰好|整份共|全份|總共|總計)\s*(\d+)\s*(?:個【[ 　_＿]*】概念填空|格)/g)]
    .map(match => Number(match[1]));
  return { count: rows.length || null, declarations };
}
chineseExample.blankAmount = String(inspectQuestionText(chineseExample.material).count);

function validateWorksheet(settings) {
  const errors = [];
  if (!settings.lesson.trim()) errors.push('請在進階設定填入單一活動或課次。');
  if (!settings.pages.trim()) errors.push('請填入教材來源與範圍。未核對的頁碼標為待查。');
  const total = exactTotal(settings);
  if (settings.blankMode === 'exact' && total === null) errors.push('請輸入有效的正整數格數。');
  const { count, declarations } = inspectQuestionText(settings.material);
  const counts = new Set([...declarations, ...[count, total].filter(n => n !== null)]);
  if (counts.size > 1) errors.push(`底稿或設定的格數衝突（${[...counts].join('、')}格），請先統一。`);
  let plan = null;
  if (settings.plan.trim()) {
    try { plan = JSON.parse(settings.plan); }
    catch { errors.push('題目資料不是有效的 JSON，請修正後再試。'); }
    if (!plan || !Array.isArray(plan.sections) || ![3,4].includes(plan.sections.length)) {
      errors.push('題目資料須有三或四個 sections，每區包含 plannedBlanks 和 questions。');
      return errors;
    }
    if (settings.countBasis === 'per_part' && total !== null && plan.sections.length !== 4) errors.push('每部分各計採四部分，請提供四區題目。');
    if (typeof plan.lessonTitle !== 'string' || !plan.lessonTitle.trim()) errors.push('題目資料缺單一課次名稱。');
    if (!plan.sourcePages || !String(plan.sourcePages).trim()) errors.push('題目資料缺教材範圍，未知請標待查。');
    if (typeof plan.subject === 'string' && settings.subject.trim() && plan.subject.trim() !== settings.subject.trim()) errors.push('題目資料與網站指定科目不同。');
    const ids = new Set();
    const texts = new Set();
    let planned = 0;
    let countRelations = 0;
    const relations = ['比較','分類','因果','先後','條件','應用','雙向影響','關聯探究'];
    for (const [i, section] of plan.sections.entries()) {
      if (!Array.isArray(section?.questions) || !section.questions.length || section.questions.length !== section.plannedBlanks) {
        errors.push(`第${i + 1}區的預定格數與題目數不符。`);
        continue;
      }
      if (settings.countBasis === 'per_part' && total !== null && section.plannedBlanks !== Number(settings.blankAmount)) {
        errors.push(`第${i + 1}區未達指定的每區格數。`);
      }
      planned += section.questions.length;
      for (const question of section.questions) {
        const id = String(question?.questionId ?? '').trim();
        const text = typeof question?.questionText === 'string' ? question.questionText.trim() : '';
        const normalized = text.normalize('NFKC').replace(/[\p{P}\p{Z}\s]/gu, '');
        const label = id || `第${i + 1}區的題目`;
        if (!id || !text || typeof question?.answer !== 'string' || !question.answer.trim()) errors.push(`${label}缺題號、題幹或答案。`);
        if ((id && ids.has(id)) || (normalized && texts.has(normalized))) errors.push(`${label}的題號或題幹重複。`);
        ids.add(id);
        texts.add(normalized);
        if (relations.includes(question?.relationType)) countRelations++;
        if (!String(question?.sourceEvidence ?? '').trim()) errors.push(`${label}缺來源，未能核對時請標待查。`);
        if (question?.answerLeakRisk === '已外露' || /【\s*(?![\s_＿】])[^】]+】|(?:正解|答案)\s*[:：]/u.test(text)) {
          errors.push(`${label}疑似直接外露答案，請檢查學生題面。`);
        }
      }
    }
    if ([...counts].some(n => n !== planned)) errors.push(`結構化資料共${planned}格，與底稿或設定不一致。`);
    if (settings.goal === '尋找關聯性' && countRelations * 2 < planned) errors.push('關聯題類型標記不足半數，請核對題目或調整學習目標。');
  }
  return [...new Set(errors)];
}
const directSubjects = ['國語', '數學', '英語', '自然', '社會', '生活', '綜合活動', '藝術', '健康與體育', '本土語文'];
let state = {quickBlankAmount:'',pageMode:'single',quickEditIssues:'',directGrade:'',directSubject:'',grade:'middle',subject:'',lesson:'',pages:'',material:'',plan:'',phonetic:'grade',blankMode:'flexible',blankAmount:'16',countBasis:'whole_sheet',difficulty:'一般',reviewMode:'teacher',goal:'尋找關聯性',version:'',numbering:'不顯示題號',layout:'橫式',issues:'',checks:{},qaVersion:4,visualDesignVersion:1,step:1};
let storageAvailable = true;
try {const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');if(saved && typeof saved==='object' && !Array.isArray(saved)){for(const key of ['subject','lesson','pages','material','plan','issues','goal','version','quickBlankAmount','quickEditIssues','directGrade','directSubject'])if(typeof saved[key]==='string')state[key]=saved[key];if(['single','split'].includes(saved.pageMode))state.pageMode=saved.pageMode;if(gradeInfo[saved.grade])state.grade=saved.grade;/* 舊 grade 設定沿用，依新年級規則解析。 */ if(['grade','on','off'].includes(saved.phonetic))state.phonetic=saved.phonetic;if(Number.isInteger(Number(saved.blankAmount)) && Number(saved.blankAmount)>0)state.blankAmount=String(saved.blankAmount);if(['whole_sheet','per_part'].includes(saved.countBasis))state.countBasis=saved.countBasis;if(['基礎','一般','進階'].includes(saved.difficulty))state.difficulty=saved.difficulty;if(saved.visualDesignVersion===1&&['一般題號','不顯示題號'].includes(saved.numbering))state.numbering=saved.numbering;if(['橫式','直式'].includes(saved.layout))state.layout=saved.layout;if(saved.qaVersion===state.qaVersion&&saved.checks&&typeof saved.checks==='object'&&!Array.isArray(saved.checks))state.checks=saved.checks;if(!['grade','on','off'].includes(saved.phonetic))state.checks={};if(['teacher','ai'].includes(saved.reviewMode))state.reviewMode=saved.reviewMode;if(['flexible','exact'].includes(saved.blankMode))state.blankMode=saved.blankMode;if(saved.step===2)state.step=2;if(saved.qaVersion!==4 && saved.countBasis==='per_part' && Number.isInteger(Number(saved.blankAmount)) && Number(saved.blankAmount)>0){state.blankAmount=String(Number(saved.blankAmount)*3);state.countBasis='whole_sheet';}}}catch{storageAvailable=false;}
if (state.material === chineseExample.material && state.blankAmount === '16') {
  Object.assign(state, chineseExample, { checks: {}, plan: '' });
}
let toastTimer;
function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3000);}
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));$('save-status').textContent='已儲存在目前瀏覽器';storageAvailable=true;}catch{storageAvailable=false;$('save-status').textContent='儲存不可用，請匯出製作包';}}
function updateQaCount() {
  const checks = [...document.querySelectorAll('[data-check]')];
  $('qa-count').textContent = `已確認 ${checks.filter(check => check.checked).length}／${checks.length} 項`;
}
function clearChecks() {
  state.checks = {};
  document.querySelectorAll('[data-check]').forEach(check => { check.checked = false; });
  updateQaCount();
}
function switchStep(step,focus=false){state.step=step;for(const i of [1,2]){$('step-'+i).hidden=i!==step;$('tab-'+i).setAttribute('aria-selected',String(i===step));$('tab-'+i).tabIndex=i===step?0:-1;}save();if(focus)$('tab-'+step).focus();}
function blankRule(settings = state) {
  const count = Number(settings.blankAmount);
  let quantity = '預設依年級、課文份量與內容難易度自行判斷 20～30 格（不為硬湊 30 格塞入冷僻詞、重複挖空或把空格壓小）。';
  if (settings.blankMode === 'exact' && Number.isInteger(count) && count > 0) {
    quantity = settings.countBasis === 'per_part'
      ? `網站指定每部分${count}格，四部分共${count * 4}格。`
      : `網站指定整份${count}格。`;
  } else if (settings.blankMode === 'exact') {
    quantity = '尚未填入有效格數，請先詢問使用者。';
  }
  const pageRule = state.pageMode === 'split'
    ? `超過 20 格拆 2 頁 A4${state.layout}（每頁 3 區、最多 16 格，絕不縮小字級或壓扁作答格硬塞一頁）；先產出第 1 頁，再以相同畫風產出第 2 頁。`
    : `只做單張 A4${state.layout}（一圖一頁），禁止拆頁；若指定格數超出單張可寫範圍，如實建議調整而不偷偷減題。`;
  return `${quantity}依概念安排三或四個有關聯的概念群（「每部分各計」固定四區；拆 2 頁時每頁固定 3 區）。每個填空框計一格，姓名日期、裝飾與開放理由題不計。${pageRule}開放經驗格最多 2 格（僅於純文字答案標「個人化格」、列「依學生作答」與評分重點，絕不把「個人化格」印在學生圖上）。難度：${state.difficulty}（與格數獨立）；學習目標：${state.goal || '待指定'}（若為尋找關聯性，至少半數空格評量教材支持的比較、因果、先後、分類、條件或影響）。`;
}

function gradeBranchRule() {
  const phoneticOverride = state.phonetic === 'grade' ? '' : `網站明確指定${state.phonetic === 'on' ? '加注音' : '不加注音'}。\n`;
  return `【年級與 20～30 格判斷】
- 1–2年級：大字短句、具體情境、每格一概念，預設加注音並逐字核對；依份量取約 12～20 格，若加注音後單張放不下大字與大作答格，以清楚好寫為優先並說明格數。
- 3–4年級：情境填空為主（比較、順序、因果），預設不加注音；三年級約 12～20 格，四年級依課文份量與難易度可取 20～30 格（單頁多取 20～24 格，超過 20 格若改用拆 2 頁滿版漫畫則每頁最多 16 格）。
- 5–6年級：依份量與難易度判斷 20～30 格（要兼顧大作答格與繁體字清晰度，難度高、推理多或單課建議取 20～24 格；全單元統整或拆 2 頁時可取 24～30 格以上），不加注音，納入結合兩個以上不同教材線索的比較或跨案例統整（相鄰單句抄名詞不算跨線索推論，基礎比較也不誇稱高難度推論）。
${phoneticOverride}保留必要主詞、比較對象與「多數／可能／較／在…條件下」等限定語（如「多數」不寫成「全部」，「天然林／人工林」分開）；老師明確指定格數或注音時以老師為優先。`;
}

function bwRule() {
  return '黑白線稿：純白底、清晰黑線，不用彩色、大面積灰階或陰影；若概念依賴顏色，改用斜線／點點／網格圖紋加文字圖例或情境描述，不問「這個顏色代表什麼」。';
}

function mapRule() {
  return '若含地圖：不畫真實行政區輪廓、縣市位置、街道或真實地名；需要時用標明虛構的小鎮示意圖，並核對數字、比例尺與距離與課本一致。';
}

function a4Size() {
  return state.layout === '直式' ? '210×297 mm' : '297×210 mm';
}

function writingSpaceRule() {
  return '【小圖、大作答格】「小圖」不是把插畫通通趕到角落只剩文字，而是保留豐富的小情境與對比示意圖，但把每個小人物、動物、作物、建築與道具畫得精巧俐落（約為常見大插畫的六成大小），大幅去掉多餘的滿版裝飾背景（大雲朵、厚重山景、密集樹叢與複雜頁首頁尾），把省出的留白全留給清楚正文與大作答框。按單張 A4' + state.layout + '（' + a4Size() + '）列印換算，一般 2～3 字短詞作答框目標寬約 25～30 mm、高約 7～8 mm（框高略高於正文字高，呈寬大圓角長方格，不畫成細扁長條），單字短框也不窄於約 20 mm、不低於約 6 mm，長詞再加寬並留內距；框長依答案自然變化並跟句換行。尺寸數字僅供排版參考，絕不印在圖上；不可靠縮小正文、減題或拆頁騰空間。未實際紙本試印前，不宣稱手寫舒適度通過。';
}

function sectionQaRule() {
  return '逐格檢查題目是否練習所在區的概念。每組情境若配兩題，須分別指出能支持兩題的具體線索；只支持其中一題就補畫另一項線索，不因同區就認定相關。工具用途比較要看得到兩種操作，合作題要有互動，前後改進題要有變化或循環。放錯區的題目要移區或改寫，並記錄調整。底部觀念串聯的每段箭頭，都要能在對應區找到至少一格作為支持。';
}

function teacherOverlayRule() {
  return '逐格列出座標表（頁碼、x、y、寬、高，原圖左上角為原點，單位為像素），讓教師確認後再疊字。優先用 Python（PIL），以學生原圖為底在框內置中疊印紅色或粗黑體答案，文字不得越框，右上空白處加「教師答案版」。保留題幹、題號、位置及插畫，不用圖片生成重畫。個人化格填「依學生作答」，評分重點列入答案表。只有無法執行程式時才用圖片編輯，並標示「非同圖疊字，位置可能偏移」。';
}
const notebookOriginals = [
'請只根據目前來源，列出：1. 能辨識的教材名稱與課名；2. 本課涵蓋的頁面或章節；3. 無法讀取、文字不清楚或來源不足之處。不要分析課程，也不要補充來源外資訊。',
'請只根據本課教材整理：1. 課名與核心問題；2. 學生學完最需要理解或做到的事；3. 3～5 個主要重點；4. 核心概念、關鍵詞與教材例子；5. 各重點的來源位置或核對線索。不要依頁面順序摘要；沒有明確提供的內容標示「教材未明確提供」。',
'請根據前述教材分析重組為三或四個教學部分。每部分包含暫定標題、核心問題、核心概念、3～5 個次要重點、教材例子與關鍵詞。各部分須呈現遞進、因果、比較或整體關係；最後用「各部分的概念關係」說明順序。不得加入教材外資訊。'
];
function reviewRule(){return state.reviewMode==='ai'?'教師已透過本次選項指定略過中間確認：請AI自行檢核並持續推進，不逐關等待。工作稿標「AI工作定稿，待教師審核」，成品列已機器核查／尚待人工核查／未通過，不冒稱教師已確認。此選項不授權自動操作外部服務；來源不足、登入／權限或工具受阻時仍停在受影響步驟。':'教師逐關確認：教材與範圍、目標與各部分脈絡、格數及難度、題幹與風格、成品最終核對。在教師需要的節點等待，未確認如實標記。';}
function scopeRule(){return `對象：${gradeInfo[state.grade].name}；科目：${state.subject||'待指定'}；版本：${state.version||'版本待查'}。單一活動／課次：${state.lesson||'尚未指定，先列清單等待教師選定'}。來源頁碼：${state.pages||'待查'}。自然科按單元→活動，社會科按單元→課，其他科由教師指定最小粒度；各部分是同一活動／課內重組，不合併不同活動／課，除非教師明示總複習。只讀指定來源，保留原始教材；印刷頁與PDF頁序分開記錄，來源矛盾須列差異與採納依據。`;}
function notebookPrompt(){return `【老師跟做｜三段指令請分別貼上，不一次送出】\n${scopeRule()}\n先在NotebookLM限定本次來源／頁碼。每段保存未改動的原始回答、來源名稱與原有引用；回原頁核對，無法確認列待查，不虛構頁碼。\n\n`+notebookOriginals.map((v,i)=>`第${i+1}段：${['來源確認','教材分析','各部分重組'][i]}\n${v}`).join('\n\n')+`\n\n三段完成後，核對目標、各部分關係、學生短句、題幹與答案，再進入第二步。${reviewRule()}未實際執行寫「待執行」，未確認不得寫已確認。`;}
function bankRule(){return '防洩答（無答案詞語庫）：出圖前與每次修圖後，用所有主答案、可接受說法及其核心詞逐一掃描全頁——包含主標題、副標、核心問題、所有題句、對話泡泡、插畫裡的書本封面／螢幕／清單／標籤，以及頁腳與補畫文字，嚴防「同句自洩」與「交叉洩答」（例：答案為「活動空間」時同句不可寫「大空間」；答案有「森林／鐵道／多數／影響」，其他題句與頁腳都不可出現該詞）。插畫採無字線條、小實物或中性符號，不新增像作答框的空白概念圖節點。';}
function usesPhonetic(){return state.phonetic==='on'||(state.phonetic==='grade'&&state.grade==='low');}
function phoneticRule(){return usesPhonetic()?'注音標示：指定注音芫荽（Bpmf Iansui），每個中文字右側加清楚臺灣國語直式注音與聲調，不重疊、不佔空格，多音字依詞義核對且不洩答；圖片無法保證精確套用字型，出圖後請提醒老師逐字核對。':'本次不加注音，使用清楚繁體中文字。';}
function materialForImage(){return state.material.trim();}
function studentNumberRule(){return state.numbering==='不顯示題號'?'無題號：學生圖不顯示任何題號、分區序號、標題格數、教材頁碼或內部編號；出圖前移除所有編號。題句不用「第幾題／前題」指涉，改為具體操作或情境描述；課文必要數量資料仍保留。':'題號採一般題號；內部編號不印到學生圖。';}
function visualWorksheetRule() {
  if (state.pageMode === 'split') {
    return `【拆 2 頁滿版漫畫三橫列版型（超過 20 格不縮字硬塞）】
若附風格參考 PNG，借鏡其構圖、線條、字體與滿版漫畫豐富度，內容完全依本次教材重做。
每頁採 A4${state.layout}（${a4Size()}），主體為 3 個圓角手繪橫列由上到下閱讀（每頁最多 16 格，不強套四等欄，也絕不排成「旁邊一張圖＋底下連排多行純文字考卷」）。
★ 每列左上角為雲朵形粗黑手寫感分區標題；第 1 列與第 2 列交界正中央放大型雲朵主標題寫課名，旁邊點綴本課小插圖，雲朵不可遮住題句與空白框。
★ 一題一格滿版漫畫：每列依題數左右均分成等高的圓角漫畫格，每格上方約三分之一放粗黑大字題句，下方約三分之二是填滿該格的手繪漫畫場景（有人物動作、表情、左右對照、前後變化或局部放大圖線索，不留大片空白，不固定每區插圖組數，也不畫多餘中文標籤）。
★ 寬大作答框：每個空白圓角框都是完全空白的白色框，高度約為題句字高的 2 倍（印成 A4 約 9 mm），寬度至少可手寫 4 個國字；除作答框外，不新增像作答框的空白概念圖節點。尺寸數字僅供排版參考，絕不印在圖上；未實際紙本試印前，不宣稱手寫舒適度通過。
${bwRule()}
${mapRule()}
每頁頁首頂端細字標「年級 科目｜單元｜第 1/2 頁（或第 2/2 頁）」，右上留「班級：＿＿＿ 姓名：＿＿＿ 日期：＿＿＿」；頁底左側緞帶寫「我們發現……」，右接三段空心箭頭觀念串聯（須有該頁題目支持且不含任何答案字）。`;
  }
  return `【版型與圖文一體規則（拒絕「一堆純文字問題」）】
若附版型參考 PNG，借鏡其「無題號、手繪視覺筆記／情境漫畫般活潑流動」的構圖節奏，內容完全依本次教材重做，但比參考圖更「精簡背景、放大作答框」。
A4${state.layout}，核心問題串聯三或四個自然流動的概念場景（不強套四等欄，不畫四個死板大方框把整頁切成四格考卷）。
★ 最重要禁止事項：不要只刪題號後仍排成整欄題目清單！絕對禁止「旁邊畫一張圖，旁邊／底下連續直排 3～6 行純文字題目」的考卷題單！任何一個對話泡泡、小筆記本、看板或比較框裡，最多只放 1～2 句短題；不要把多句題目堆在同一塊空白裡變成一堆問題。
★ 圖文一體做法：把整張學習單設計成「手繪圖解知識海報／情境漫畫筆記」，而不是文字問答卷！大量穿插「人物對話泡泡」「時間軸／步驟流程箭頭」「左右對比小圖（如 昔日➔今日、族群A vs 族群B、做法A vs 做法B）」「線圈筆記本／觀察板／路標牌」，讓每組小巧插畫直接緊貼對應那 1～2 句短填並承載解題線索，不固定每區插圖組數，不反覆套用「一圖＋兩題＋兩框」或等高題卡。
${writingSpaceRule()}
${bwRule()}
${mapRule()}
修圖或匯出 PDF 時保留整張原圖構圖，只做局部修補，不裁成卡片重排成直欄題單；頁底保留精簡一行「概念串聯流程」（3 段箭頭，須有對應題目支持且不含任何答案字）與小字「依課本整理｜情境示意」。`;
}

function planningDataRule() {
  return '先另外交結構化 JSON，再出圖。工作表欄位：worksheetId、grade、subject、publisher、lessonTitle、sourcePages、learningGoal、coreQuestion、sections。sections 依概念安排三或四區；每部分各計時必須四區，各有 title、plannedBlanks、questions。每題一格，記 questionId、questionText、answer、acceptableAnswers（及評分標準）、sourceEvidence（未知標待查）、relationType（比較／分類／因果／先後／條件／應用／雙向影響／關聯探究／資訊定位）、inferenceEvidence（跨線索題逐一列來源線索）、reasoningSteps（推理過程）、illustrationPurpose、illustrationConstraints、answerLeakRisk、qaStatus。題目資料與學生版出圖指令分開，答案和內部代碼只在教師資料出現。逐格檢查題數、重複、來源、洩答，題意或來源不足的題目先待查，勿當作定稿。';
}

function reasoningDepthRule() {
  return '高年級的關聯題不能只在JSON貼上「因果／推論」標籤：逐題寫出學生必須結合的線索、推理步驟與可接受答案。至少四分之一題要指出兩個不同的教材線索及其關係；若只要從相鄰一句抄名詞，不計入跨線索題。推論與課文明示分開記錄，合理同義表述可接受；「可能」不改成必然，不能把陶罐外觀差異直接當成已證實的唯一歷史原因。主幹概念、工具用途、教材例子、比較與探究歷程均須覆蓋；加題不能只挖書名或術語。出圖前鎖定逐字題面與空格，完成全頁交叉洩答檢查後，不在圖片工具內自由改題。把學生完整題面與教師答案資料分開，圖片工具只接收學生題面、場景與禁止洩答規則；若附教師答案僅供核對，明示不可印入。不得為湊題加入已排除頁面的資訊。';
}

function acceptanceRule() {
  return '分三類報告 QA。A 程式檢查題數、分配、重題、題幹答案與來源欄位，以及 PNG、PDF 可開啟、頁數和尺寸。B 看實圖逐格核對格數、完整前後文、黑白印刷、關係、洩答、書寫空間與師生同圖；所有可接受答案須代回整句，避免相互互補等贅詞或語意不通。資料工具各自提供的資源不可混為一談；集合種類不能誤寫為歷史上增加；一般關聯不等於雙向因果。跨線索題要保守計數，單靠可能等語氣辨識不列為兩個獨立線索。C 教師確認教材與程度適切、推論有證據、實際試印及學生試作。A 通過不可勾選 B 或 C。沒有實圖工具時交人工清單，未驗一律標待確認。';
}
function imagePrompt(){if(!state.material.trim() || validateWorksheet(state).length)return '';return `【學生學習單製作指令，待教師審核】
${reviewRule()}
${scopeRule()}
${blankRule()}
${gradeBranchRule()}
以上年級建議按本次已選年級使用。
請先依底稿核對核心問題、學習目標、3～5 個重點、各部分關係與教材例子；改寫為符合年級的精煉短句，內部鎖定逐字完整題幹、空格、答案、可接受說法與課本頁碼。
${visualWorksheetRule()}
${studentNumberRule()}
${phoneticRule()}
${bankRule()}
【直接生圖與純文字答案】
1. 內部完成全頁洩答掃描後，立即啟動圖片生成工具產出單張 A4${state.layout} 學生學習單圖片，把全部鎖定繁體中文題句、對應小圖與頁底固定文字逐字傳入，不讓生圖模型自由減題或加入課外內容；角落標「待教師審核」。
2. 產圖後看實圖逐句核對：無漏句、無重複句、無錯字壓字截切、全頁含頁腳無洩答，並於圖下直接以純文字逐句列出答案對照（實圖完整短題句 → 主答案〔可接受同義說法〕｜課本頁碼與依據）；不製作教師答案圖或教師版 PDF。
3. 最後標註「待教師審核；實際書寫舒適度待紙本試印與學生試作確認」。
【老師整理的教材拆解底稿（內容與頁碼仍須核對原課本）】
${materialForImage()}`;}
function teacherPrompt(){if(!state.material.trim())return '';return `${reviewRule()}
請附上本次學生原圖，依實際圖片逐格定位後，製作答案表及同圖教師答案版；未確認的學生圖先核對，不假稱老師已核對。
答案表至少含：教學部分、題號或出現順序、完整實圖題幹、圖上位置、答案、可接受說法、教材頁碼／核對線索、QA狀態。依實圖而非原規劃答案串；來源不足列待查。
${teacherOverlayRule()}
學生圖和教師圖分別等比例嵌入PDF，不拉伸、不裁切；多頁依序合併，學生版不混入答案。核對頁數、尺寸、檔案可開啟、指定格數、各部分配置、逐格答案、來源及完整性。QA分為已機器核查／尚待人工核查／未通過；未試印、試作或教師確認均列未完成。
【底稿僅供核對，不得跳過實圖定位】
${state.material.trim()}`;}
function chatgptDeconstructPrompt() {
  return `請先只根據我在這個對話附上的教材 PDF，完成「拆解教材」三個步驟，**先不要出填空題，也不要開始畫圖**。若缺少可讀教材，請提醒補上，不猜內容。

【步驟 1｜來源確認】
列出：1. 能辨識的教材名稱、版本（不明標待查）與課名（若附件有多課，先列出各課名稱供老師選擇）；2. 本課涵蓋的 PDF 頁序與課本印刷頁碼（若有單元導入、課內補充或空白習作頁，請分開標示）；3. 無法讀取、文字不清楚或來源不足之處。

【步驟 2｜教材核心分析】
只根據本課正文整理（不要照頁面順序流水帳摘要；沒有明確提供的內容標示「教材未明確提供」，絕不補充課本外事實）：
1. 課名與全課核心問題（一句學生能懂的大問題）。
2. 學生學完最需要理解或做到的事（學習目標）。
3. 3～5 個主要重點。
4. 各重點對應的核心概念、關鍵詞、教材例子與課本頁碼核對線索。

【步驟 3｜關聯架構重組（三或四個概念場景）】
依據教材內在邏輯（例如：時間發展、因果關係、比較分類、問題→解決，或觀察→理解→應用），將本課重點重組為**三或四個有關聯的概念部分**：
- 每部分列出：暫定場景標題、核心問題、核心概念、3～5 個次要重點、教材例子與關鍵詞。
- 最後用一行箭頭（如「部分一 → 部分二 → 部分三」）說明概念串聯順序，並附上「請老師確認／建議取捨處」。

完成以上三步拆解後請先停下來，等老師確認年級、重點與概念脈絡後，再接著貼下一步指令製作「小圖、大作答格、20～30 格、無題號」的學生學習單。`;
}

function chatgptPdfPrompt(direct = false) {
  const amount = state.quickBlankAmount.trim();
  if (amount && (!/^[1-9][0-9]*$/.test(amount) || !Number.isSafeInteger(Number(amount)))) return '';
  if (direct && (!/^[1-6]$/.test(state.directGrade) || !directSubjects.includes(state.directSubject))) return '';
  const setup = direct
    ? `本次已指定國小${state.directGrade}年級、${state.directSubject}。依附件辨識並使用指定課次；若附件有多課且未指定，使用第一個內容完整且符合科目的課次，註明課名、印刷頁碼與選取理由（版本不明標待查）。請在同一回合先簡要完成「拆解教材」，再立刻內部檢核、直接生圖，並附上純文字答案對照；略過中間確認，不要只交文字規劃就停止。`
    : `若本對話前文已完成「步驟 1：拆解教材」且老師已回覆確認年級、科目、課次與概念脈絡，請直接沿用已確認的拆解架構，在同一回合完成內部檢核、直接生圖與純文字答案對照，不要再停下來等待中間確認。
若前文尚未拆解教材或尚未確認下列三項，請先詢問老師並等回答後再製作：
1. 要製作哪一個單元／單一活動或課次？（若附件有多課，先列出課名供選擇）
2. 學生是幾年級？
3. 科目是什麼？
教材版本依附件辨識，不明標待查，不要代填或沿用其他課內容。老師的回答優先於下方建議；注音與用語依老師回答的年級調整。
${reviewRule()}`;
  const scopeFilter = direct
    ? '預設只採用本課正文（若老師指定全單元統整則採全單元正文），略過單元導入、課內補充與空白習作欄，不為此停下確認。'
    : '若附件含單元導入、課內補充或空白習作，先列出並確認是否納入；預設只採用本課正文，不照抄習作題目。';
  const deconstructStep = direct
    ? '先簡要輸出本課的「拆解教材」三項：1.來源確認（課名、PDF頁序與印刷頁碼、缺漏）；2.教材核心分析（核心問題、學習目標、3～5個主要重點、例子與關鍵詞）；3.關聯架構重組（重組為三或四個呈現遞進、因果、比較或時序關係的概念場景與箭頭脈絡），不照頁面流水帳摘要，再據此設計題句。'
    : '若前文尚未拆解教材，先依序完成：1.來源確認（課名、PDF頁序與印刷頁碼、缺漏）；2.教材核心分析（核心問題、學習目標、3～5個主要重點、例子與關鍵詞）；3.關聯架構重組（三或四個呈現遞進、因果、比較或時序關係的概念場景與箭頭脈絡），經確認後再據此設計題句。若前文已完成拆解，請直接沿用已確認架構。';
  const splitMode = state.pageMode === 'split';
  const sheetHeadline = splitMode
    ? '兩頁黑白「滿版漫畫情境填空學生學習單」（超過 20 格拆 2 頁，每頁 3 區、最多 16 格）'
    : '一張黑白「圖像式填空學生學習單」';
  const section2Title = splitMode
    ? '【二、滿版漫畫三橫列、大作答格、無題號與防洩答】'
    : '【二、小圖大作答格、無題號與防洩答】';
  const generateStep = splitMode
    ? `1. 依拆解出的概念脈絡，在內部鎖定全份 2 頁的逐字完整學生題句（每頁 3 區、最多 16 格）並完成全頁洩答掃描後，**立即啟動圖片生成工具先產出第 1 頁 A4${state.layout} 學生學習單圖片**；${direct ? '完成第 1 頁後，接著再以相同畫風產出第 2 頁 A4' + state.layout + ' 學生學習單圖片。' : '產出第 1 頁與第 1 頁純文字答案對照後，等老師確認或回覆「繼續第 2 頁」，再以相同畫風產出第 2 頁。'}不要只回傳文字大綱就停住。`
    : `1. 依拆解出的三或四個概念場景，在內部鎖定逐字完整學生題句並完成全頁洩答掃描後，**立即啟動圖片生成工具產出單張 A4${state.layout} 學生學習單圖片**；不要只回傳文字大綱就停住。`;
  return `請依本對話附上的教材 PDF 與教材拆解架構，製作${sheetHeadline}，並在圖後直接以純文字列出答案對照（不製作教師答案圖或教師版 PDF）。若缺少可讀教材，請提醒補上，不猜內容。
${setup}

【一、拆解教材、來源依據與格數】
${deconstructStep}
${blankRule({blankMode: amount ? 'exact' : 'flexible', blankAmount: amount, countBasis: 'whole_sheet'})}
${gradeBranchRule()}
${scopeFilter}
只依附件出題，不補教材外事實；讀不到處標待查。自然科一活動一份、社會科一課一份（除非老師指定全單元統整）。不把同一句或同一概念重複出兩次。

${section2Title}
${visualWorksheetRule()}
${studentNumberRule()}
${phoneticRule()}
${bankRule()}

【三、直接生圖與純文字答案】
${generateStep}
2. 呼叫圖片生成工具時，**務必把全部鎖定的每一句繁體中文題句、空格位置、場景標題、對應插圖與頁底固定文字，原封不動逐字完整寫進生圖工具的文字指令裡**——**絕不可只傳概念摘要、大綱或英文概述給生圖工具**（否則生圖工具會自行減題、改寫句子、編造課外內容，或把頁底流程畫成空白框）。絕不印答案、題號、課本頁碼或尺寸數字，角落標「待教師審核」。若圖片工具無法使用或配額受限，請如實回報並附定稿題句，不假稱已完成出圖。
3. 產圖後看實圖逐句自檢：無漏句、無重複句、無擅自減題改字、作答格寬大留白、無壓字截切、全頁含頁腳無洩答；若有缺漏請明指哪一句方便老師局部微調。
4. 圖下**直接以純文字逐句列答案對照**（依頁別與場景分組，逐字抄錄實圖上的完整題句，不要省略前半句：實圖完整短題句 → 主答案〔可接受同義說法〕｜課本頁碼與依據；可接受答案代回句子須通順；不製作教師答案圖或教師版 PDF）。最後標「待教師審核；實際書寫舒適度待紙本試印確認」。`;
}

function quickEditPrompt() {
  const custom = state.quickEditIssues.trim();
  const splitMode = state.pageMode === 'split';
  const focus = custom
    ? `本次需要修正的項目：\n${custom}`
    : (splitMode
      ? `本次需要修正的項目（請依實際圖片調整，若老師有補充則以補充為準）：
- 維持滿版漫畫三橫列與中央雲朵主標題構圖，保留每格上方題句與下方漫畫場景，並把空白圓角框放大至高度約 9 mm、可手寫 4 個國字。
- 補回漏掉的句子或修正錯字、重複句、壓字裁切，移除插圖內任何多餘中文標籤，並消除所有同句自洩與跨題／頁腳洩答。`
      : `本次需要修正的項目（請依實際圖片調整，若老師有補充則以補充為準）：
- 把所有插畫人物、動物、建築與背景景物明顯縮小到原約六成，壓扁精簡頁首頁尾裝飾，把空間讓給大作答框與留白。
- 明顯放大並加高每一個作答框：以單張 A4${state.layout}（${a4Size()}）換算，目標寬約 25～30 mm、高約 7～8 mm（框高明顯略高於正文字高，不畫成細扁長條；單字短格也不窄於約 20 mm、不低於約 6 mm；長詞再加寬），尺寸數字絕不印在圖上。
- 補回漏掉的句子或修正錯字、重複句、壓字裁切，並消除所有同句自洩與跨題／頁腳洩答。`);
  const pageRule = splitMode
    ? `3. 維持本頁的滿版漫畫三橫列與大作答框，不要把兩頁硬塞回一頁，也不可靠縮小正文騰空間；不新增像作答框的空白概念圖節點。
4. 仍是 A4${state.layout}（${a4Size()}）、黑白線稿、繁體中文、無題號、無課本頁碼、無答案詞語庫，保留「待教師審核」小字與頁底「我們發現……」觀念串聯。`
    : `3. 靠「縮小插畫、簡化背景與壓扁頁首頁尾」來放大作答格與留白，不可靠縮小正文或拆成兩頁騰空間；仍維持活潑小場景與對話／操作／比較／筆記自然混合，不改回呆板直欄題單或等高題卡，也不新增像作答框的空白概念圖節點。
4. 仍是單張 A4${state.layout}、黑白線稿、繁體中文、無題號、無分區序號、無格數或頁碼、無答案詞語庫，保留「待教師審核」小字與精簡頁底概念串聯。`;
  return `請修正本對話剛生成的學生學習單圖片，不要擅自自由重寫、換題或減題。
${focus}

【修圖方式與務必守住的規則】
1. 防止繁體中文字形糊掉：若本次只修 1～2 處小細節，可在原圖局部修補；若需修正 3 處以上文字，或要整體放大加高作答格，請**改用「修正後的逐字鎖定題句清單」重新清晰生成一張乾淨新圖**（維持同樣的風格與構圖），避免在同一張舊圖上反覆疊改導致原本清楚的繁體字糊掉。
2. 完整保留其餘所有正確題句、作答框與原概念（不漏句、不把同一句重複印兩次、不擅自合併或減少格數、不改動「多數／可能／較」等限定語與課本區分）。
${pageRule}
5. 完成後務必在同一則回覆的圖片下方，逐句清點全部題句與作答框、確認全頁（含頁腳）無洩答與無錯字，並附上最新「純文字逐句答案對照」（逐字抄錄實圖完整題句）。不製作教師答案圖。`;
}

function chatgptTeacherPrompt(){return `請依本對話的教材PDF及我附上的學生原圖，製作同圖教師答案版。先逐格讀取實圖，核對題幹、答案、來源與位置；不確定列待查，不猜答案。
${teacherOverlayRule()}
另列逐格答案表：教學部分、題號或出現順序、完整實圖題幹、圖上位置、答案、可接受說法、教材頁碼／核對線索、QA狀態。
學生圖、教師圖分別等比例嵌入PDF，多頁按順序合併，不拉伸、不裁切，學生PDF不混入答案。核對頁數、尺寸、可開啟、格數、各部分分配、答案及來源。無工具時說明未完成部分，不冒稱完成。
全部標待教師審核；QA區分已機器核查、尚待人工核查、未通過。未試印、學生試作、教師確認如實列未完成。`;}

function studentPdfCheckPrompt(){
  const splitMode = state.pageMode === 'split';
  const pdfTarget = splitMode ? `兩頁 A4${state.layout} 學生 PDF` : `單頁 A4${state.layout} 學生 PDF`;
  const embedLine = splitMode
    ? '4. 保留已確認的第 1 頁與第 2 頁原圖與滿版漫畫構圖，按頁序等比例嵌入兩頁 A4 學生 PDF（不拉伸、不裁切，禁止把兩頁壓成一頁或重排成直欄題單）。若只做極小錯字修補，請先記錄修正處再匯出。'
    : '4. 保留整張確認後的原圖與小圖大格場景構圖，等比例嵌入單頁 A4 學生 PDF（不拉伸、不裁切，禁止裁成卡片重排成等寬直欄題單）。若只做極小錯字修補，請先記錄修正處再匯出。';
  const checkLine = splitMode
    ? '5. 核對兩頁 A4 學生 PDF 可開啟、共兩頁且與第 1、2 頁原圖一致；並提供一份與實圖逐句對齊的「純文字答案對照」（確認每個可接受答案代回句子通順、來源頁碼正確）。'
    : '5. 核對單頁 A4 學生 PDF 可開啟、只有一頁且與原圖一致；並提供一份與實圖逐句對齊的「純文字答案對照」（確認每個可接受答案代回句子通順、來源頁碼正確）。';
  return `請檢查本對話已確認的學生學習單原圖，核對題句與實際列印尺寸，並將確認後的原圖等比例匯出為${pdfTarget}（不製作教師答案圖或教師版 PDF）。
1. 逐句抄錄實圖上的完整題句，確認總格數、無漏句、無重複句、無題號／課本頁碼、無錯字壓字裁切，且完整保留後接詞與「多數／可能／較」等限定語。
2. 掃描全頁交叉洩答（包含主標題、副標、對話泡泡、插畫標籤、頁腳與補畫文字），確認沒有直接露出任何主答案或可接受說法，也沒有像作答框的空白概念圖節點。
3. 依每頁 A4${state.layout}（${a4Size()}）換算實圖上各作答框的實際寬高（毫米），列出最小值與範圍，並說明短詞與長詞是否容易手寫；未實際紙本試印前，不宣稱手寫舒適度已通過。
${embedLine}
${checkLine}
6. 清楚標註「待教師審核；紙本試印與學生試作尚未完成」。若匯出功能當下無法使用，請如實說明，不可假稱已完成 PDF。`;
}

function render(){$('blankAmount').disabled=state.blankMode!=='exact';$('countBasis').disabled=state.blankMode!=='exact';const pdfPrompt = chatgptPdfPrompt();
  if ($('deconstruct-prompt')) $('deconstruct-prompt').value = chatgptDeconstructPrompt();
  $('student-pdf-check-prompt').value=studentPdfCheckPrompt();
  if ($('quick-edit-prompt')) $('quick-edit-prompt').value = quickEditPrompt();
  $('chatgpt-pdf-prompt').value = pdfPrompt;
  const directPrompt = chatgptPdfPrompt(true);
  $('direct-prompt').value = directPrompt;
  $('copy-direct-prompt').disabled = !directPrompt;
  $('direct-status').textContent = directPrompt
    ? (state.quickBlankAmount.trim()
      ? '已選好年級、科目與指定格數，可以複製直接製作指令。'
      : '已選好年級與科目，格數將由 ChatGPT 依年級與難易度判斷 20～30 格，可以複製指令。')
    : '請選擇年級與科目（上方格數可留空，由 ChatGPT 判斷 20～30 格）。';
  $('copy-pdf-prompt').disabled = !pdfPrompt;
  $('quickBlankAmount').setAttribute('aria-invalid', String(!pdfPrompt));
  $('quick-blank-error').hidden = Boolean(pdfPrompt);
  $('quick-blank-error').textContent = pdfPrompt ? '' : '請輸入正整數格數，或留空由 ChatGPT 依年級與難易度判斷 20～30 格。';
  if ($('chatgpt-teacher-prompt')) $('chatgpt-teacher-prompt').value=chatgptTeacherPrompt();document.querySelectorAll('[data-grade]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.grade===state.grade)));$('grade-description').textContent=gradeInfo[state.grade].description;$('font-note').hidden=!usesPhonetic();$('high-note').hidden=true;$('notebook-prompt').value=notebookPrompt();$('image-prompt').value=imagePrompt();if ($('teacher-prompt')) $('teacher-prompt').value=teacherPrompt();$('copy-image').disabled=!$('image-prompt').value;$('load-example').textContent='載入地形實測範例';const errors = state.material.trim() ? validateWorksheet(state) : [];
  $('material-status').textContent = !state.material.trim()
    ? '請貼上教材分析，再填入單一課次及來源範圍。'
    : errors.length ? errors.join(' ') : '基本資料一致，可複製指令。教材證據與實圖仍待核對。';}
async function copyText(text,field){
  if(!text.trim()){toast('請先填入教材內容。');return;}
  let copied=false;
  try{await navigator.clipboard.writeText(text);copied=true;}catch{}
  if(!copied && typeof document.execCommand==='function' && typeof document.createElement==='function'){
    const previous=document.activeElement;
    const temporary=document.createElement('textarea');
    temporary.value=text;temporary.setAttribute('readonly','');
    temporary.style.position='fixed';temporary.style.top='0';temporary.style.left='0';temporary.style.opacity='0';
    document.body.appendChild(temporary);temporary.focus();temporary.select();
    try{copied=document.execCommand('copy');}catch{}
    temporary.remove();if(previous&&typeof previous.focus==='function')previous.focus();
  }
  if(copied){toast('已複製，可以貼到對應平台。');return;}
  if(field){
    for(let parent=field.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
    field.focus();field.select();
    toast('已展開並選取完整指令，請按 Ctrl+C（Mac：⌘C）複製。');
  }else toast('自動複製不可用，請手動選取文字複製。');
}
for(const key of [...editableExampleFields, 'reviewMode', 'quickBlankAmount', 'pageMode', 'quickEditIssues', 'directGrade', 'directSubject']){if(!$(key))continue;$(key).value=state[key];$(key).addEventListener('input',()=>{state[key]=$(key).value;if(key!=='issues' && key!=='quickEditIssues')clearChecks();render();save();});}
document.querySelectorAll('[data-grade]').forEach(el=>el.addEventListener('click',()=>{state.grade=el.dataset.grade;clearChecks();render();save();}));
document.querySelectorAll('[data-check]').forEach(el=>{el.checked=state.checks[el.dataset.check]===true;el.addEventListener('change',()=>{state.checks[el.dataset.check]=el.checked;updateQaCount();save();});});
updateQaCount();
$('copy-qa').addEventListener('click', () => {
  const lines = [...document.querySelectorAll('#acceptance fieldset')].flatMap(group => [
    group.querySelector('legend').textContent,
    ...[...group.querySelectorAll('[data-check]')].map(check =>
      `- [${check.checked ? 'x' : ' '}] ${check.parentElement.textContent.trim()}`)
  ]);
  copyText(lines.join('\n'));
});
for(const i of [1,2]){$('tab-'+i).addEventListener('click',()=>switchStep(i));$('tab-'+i).addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();switchStep(event.key==='Home'?1:event.key==='End'?2:i===1?2:1,true);}});}
$('next-step').addEventListener('click',()=>{switchStep(2,true);$('tab-2').scrollIntoView({block:'start',behavior:'smooth'});});
document.querySelectorAll('[data-copy]').forEach(el=>el.addEventListener('click',()=>copyText($(el.dataset.copy).value,$(el.dataset.copy))));
function loadWorksheetExample(example, message) {
  if (state.material.trim() && state.material !== example.material &&
      !window.confirm('載入範例會取代目前工作區教材。需要留存時請先匯出。要繼續嗎？')) return;
  Object.assign(state, example, { plan: '', issues: '' });
  for (const key of editableExampleFields) if ($(key)) $(key).value = state[key];
  clearChecks();
  render();
  switchStep(2);
  toast(message);
}
$('load-example').addEventListener('click', () => loadWorksheetExample({
  grade: 'middle', subject: '社會', lesson: '四上1-2 家鄉的地形',
  pages: '課本印刷20–23頁／PDF1–4', version: '', material: exampleMaterial,
  phonetic: 'off', blankMode: 'flexible', blankAmount: '16', countBasis: 'whole_sheet',
  difficulty: '一般', goal: '尋找關聯性', numbering: '不顯示題號', layout: '橫式'
}, '已載入四年級社會底稿。'));
$('load-chinese-example').addEventListener('click', () => loadWorksheetExample(
  chineseExample, `已載入國語${chineseExample.blankAmount}格進階底稿，原PDF來源待查。`
));
$('copy-fix').addEventListener('click',()=>{if(!state.issues.trim()){toast('先寫下要修正的地方。');$('issues').focus();return;}copyText(`請編輯剛才的學習單圖片，只修正以下問題，其餘題面、空格與版面保持一致。不要新增教材外知識，不確定的內容先問老師。\n${state.issues.trim()}\n${visualWorksheetRule()}\n${bankRule()}\n對象：${gradeInfo[state.grade].name}。修正後提供圖片與修改清單，仍須老師對照教材核對。`,$('issues'));});
$('download').addEventListener('click',()=>{const checks=[...document.querySelectorAll('[data-check]')].map(el=>`- [${el.checked?'x':' '}] ${el.parentElement.textContent.trim()}`).join('\n');const text=`# ${state.lesson.trim()||'我的圖像學習單'}｜製作紀錄\n\n年級：${gradeInfo[state.grade].name}\n填空量：${blankRule()}\n注音：${usesPhonetic()?'加注音':'不加注音'}\n範圍：${state.pages||'未填'}\n\n## 1. 拆解教材指令\n\n${chatgptDeconstructPrompt()}\n\n## 2. ChatGPT 學生學習單指令\n\n${chatgptPdfPrompt()}\n\n## 3. 進階底稿（選用）\n\n${state.material||'尚未貼入'}\n\n## 4. 老師檢查紀錄\n\n${checks}\n\n## 待修正\n\n${state.issues||'未填'}\n\n勾選僅是人工紀錄，不代表系統驗證或教師已定稿。`;const url=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='兩步學習單製作紀錄.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('製作紀錄已匯出。');});
$('clear').addEventListener('click',()=>{if(!window.confirm('清除目前瀏覽器內這個工具的教材與檢查紀錄？建議先匯出製作包。'))return;try{localStorage.removeItem(STORAGE_KEY);}catch{}location.reload();});
render();switchStep(state.step);if(!storageAvailable)$('save-status').textContent='儲存不可用，請匯出製作包';


const projectExamples = {
  "integrated4-service": {
    "title": "四上綜合｜幸福服務滿校園・純 ChatGPT 網頁版實測（20格）",
    "description": "全程純 ChatGPT 網頁版製作：先拆解教材，再產出 20 格（5＋5＋5＋5）小圖大作答格、無題號學生圖與純文字逐句答案對照（不製作教師答案圖）。實測 A4 內框寬 41.1～44.9 mm、高 6.8～7.8 mm，網頁版亦已完成單頁 A4 PDF 匯出核對；待教師審核與試印。",
    "qaHref": "./範例/四上綜合-幸福服務滿校園-20261203.html",
    "textOnly": true
  },
  "science4-3-1": {
    "title": "四上自然 3-1｜聲音如何產生和傳播・純 ChatGPT 網頁版兩頁實測（24格）",
    "description": "全程純 ChatGPT 網頁版製作：超過 20 格拆為兩頁 A4 橫式（第 1 頁 13 格：4＋4＋5；第 2 頁 11 格：3＋4＋4，共 24 格），採滿版漫畫三橫列、無題號、寬大作答格與純文字逐句答案對照。已逐格看圖核對 24／24 題句與畫面；待教師審核與紙本試印。",
    "qaHref": "./範例/四上自然-3-1-聲音如何產生和傳播-24格.html",
    "textOnly": true,
    "pages": 2
  },
  "taiwan30-scenes": {"title": "五上社會｜發現臺灣之美・無題號場景填空（舊版比較）", "description": "30個句中填空，穿插於對話、操作、比較與筆記場景。學生版不印題號、分區序號或格數，舊版提供同圖教師答案版對照；框寬約 12.55–19.52 mm，待教師審核及試印。", "qaHref": "./範例/無編號場景30格-20261203.html"},
  "science": {"title": "四上自然｜地表環境會變動嗎？・進階版（舊版比較）", "description": "單張12格（4＋4＋4）。比較實驗條件、區分觀察與原因，再用證據推論環境影響。來源：活動2，課本18–22頁。待教師審核。"},
  "chinese": {"title": "四上國語｜奶奶的排骨粥・進階版（舊版比較）", "description": "單張12格（4＋4＋4）。連讀不同時期，找出對比、動作線索與祖孫情感。來源：第2課正文15–17頁；合理推論可有不同說法。待教師審核。"},
  "hometown": {"title": "四上社會｜家鄉在哪裡・新設計（舊版比較）", "description": "教學影片中的單張16格設計：找到家鄉、讀懂地圖、用電子地圖探索。第3題用語及示意地圖輪廓仍待教師核對。"}
};
let comparisonVersion='student';
function renderComparison() {
  const key = Object.hasOwn(projectExamples, $('example-subject').value) ? $('example-subject').value : 'integrated4-service';
  const item = projectExamples[key];
  const effectiveVersion = item.textOnly ? 'student' : comparisonVersion;
  const label = item.textOnly ? '學生版（純文字答案）' : (effectiveVersion === 'student' ? '學生版' : '教師答案版');
  const base = `./assets/project-examples/${key}-${effectiveVersion}`;
  const page = $('example-page').value;
  const imagePath = item.pages ? `${base}-${page}.png` : `${base}.png`;
  $('example-page-control').hidden = !item.pages;
  if ($('showcase-switch')) $('showcase-switch').hidden = Boolean(item.textOnly);
  $('preview-qa').hidden = false;
  $('preview-qa-link').href = item.qaHref || './範例/新設計進階範例-20261107.md';
  $('preview-image').src = imagePath;
  $('preview-image').alt = item.title + '・' + label + (item.pages ? `・第${page}頁` : '');
  $('preview-open').href = imagePath;
  $('preview-title').textContent = item.title;
  $('preview-description').textContent = item.description;
  $('preview-version').textContent = label;
  $('preview-download').href = imagePath;
  $('preview-download').textContent = item.textOnly
    ? `下載學生原圖${item.pages ? `第${page}頁` : ''} PNG ↓`
    : '下載' + label + (item.pages ? `第${page}頁` : '') + '圖片 ↓';
  if (item.textOnly) {
    $('preview-pdf').href = item.qaHref;
    $('preview-pdf').textContent = '查看純文字答案與實測紀錄 ↗';
    if (typeof $('preview-pdf').removeAttribute === 'function') $('preview-pdf').removeAttribute('download');
  } else {
    $('preview-pdf').href = base + '.pdf';
    $('preview-pdf').textContent = '下載' + label + ' PDF ↓';
    $('preview-pdf').setAttribute('download', '');
  }
  document.querySelectorAll('[data-comparison]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.comparison === effectiveVersion));
  });
}
$('example-subject').addEventListener('change', () => {
  $('example-page').value = '1';
  renderComparison();
});
$('example-page').addEventListener('change', renderComparison);
document.querySelectorAll('[data-comparison]').forEach(el=>el.addEventListener('click',()=>{comparisonVersion=el.dataset.comparison;renderComparison();}));
renderComparison();
document.querySelectorAll('[data-notebook-stage]').forEach(el=>el.addEventListener('click',()=>copyText(notebookOriginals[Number(el.dataset.notebookStage)])));
