"use strict";

const parts = [
  {
    title: "Nome o aggettivo?",
    instruction: "Scegli la parola corretta.",
    chinese: "看看句子里需要的是名词还是形容词。",
    questions: [
      ["L'Italia ha un patrimonio ________ molto ricco.", ["cultura", "culturale"], 1],
      ["La ________ italiana è conosciuta in tutto il mondo.", ["cultura", "culturale"], 0],
      ["Questo castello ha una grande importanza ________.", ["storia", "storica"], 1],
      ["Mi piace studiare la ________ d'Italia.", ["storia", "storica"], 0],
      ["L'inquinamento è un problema ________.", ["ambiente", "ambientale"], 1],
      ["Dobbiamo proteggere l'________.", ["ambiente", "ambientale"], 0],
      ["La situazione ________ del Paese è difficile.", ["economia", "economica"], 1],
      ["L'________ italiana è cambiata molto negli ultimi anni.", ["economia", "economica"], 0],
      ["Questo è un parco ________.", ["nazione", "nazionale"], 1],
      ["L'Italia è una ________ europea.", ["nazione", "nazionale"], 0]
    ]
  },
  {
    title: "Verbo o nome?",
    instruction: "Scegli la parola corretta.",
    chinese: "看看句子里需要的是动词还是名词。",
    questions: [
      ["Vorrei avere più ________ su questo corso.", ["informare", "informazioni"], 1],
      ["Prima di partire, devo ________ i miei genitori.", ["informare", "informazione"], 0],
      ["Abbiamo preso una ________ importante.", ["decidere", "decisione"], 1],
      ["Dobbiamo ________ cosa fare domani.", ["decidere", "decisione"], 0],
      ["Il ________ di questa macchina è molto semplice.", ["funzionare", "funzionamento"], 1],
      ["Questa macchina non riesce a ________ bene.", ["funzionare", "funzionamento"], 0],
      ["Ho effettuato il ________ online.", ["pagare", "pagamento"], 1],
      ["Puoi ________ con la carta.", ["pagare", "pagamento"], 0],
      ["L'________ delle lingue richiede tempo e pazienza.", ["insegnare", "insegnamento"], 1],
      ["Mi piace ________ l'italiano agli stranieri.", ["insegnare", "insegnamento"], 0]
    ]
  },
  {
    title: "Dal cinese all'italiano",
    instruction: "Scegli la traduzione corretta.",
    chinese: "选择正确的意大利语翻译。注意句子里需要的是名词、形容词还是动词。",
    isChinese: true,
    questions: [
      ["米兰是意大利的时尚中心。", ["Milano è il centro della moda italiana.", "Milano è la centro della moda italiana.", "Milano è il centro della moda italiano."], 0],
      ["这是一个环境问题。", ["Questo è un problema ambiente.", "Questo è un problema ambientale.", "Questo è una ambientale problema."], 1],
      ["我们应该保护环境。", ["Dobbiamo proteggere l'ambiente.", "Dobbiamo protezione l'ambiente.", "Dobbiamo ambientale l'ambiente."], 0],
      ["这是一个历史性的时刻。", ["Questo è un momento storia.", "Questo è un momento storico.", "Questo è un storico momento."], 1],
      ["我喜欢学习意大利历史。", ["Mi piace studiare la storia italiana.", "Mi piace studiare la storica italiana.", "Mi piace studiare lo storico italiana."], 0],
      ["意大利经济正在发生变化。", ["L'economia italiana sta cambiando.", "L'economica italiana sta cambiando.", "L'economia italiana sta cambiamento."], 0],
      ["这是一个经济问题。", ["Questo è un problema economia.", "Questo è un problema economico.", "Questo è una problema economica."], 1],
      ["我已经付款了。", ["Ho già pagato.", "Ho già pagamento.", "Ho già pagare."], 0],
      ["付款已经完成了。", ["Il pagare è stato completato.", "Il pagamento è stato completato.", "Il pagato è stato completato."], 1],
      ["我们必须做一个决定。", ["Dobbiamo prendere una decisione.", "Dobbiamo prendere decidere.", "Dobbiamo prendere decisionale."], 0]
    ]
  }
];

const app = document.querySelector("#app");
const state = {
  part: 0,
  selections: parts.map(part => Array(part.questions.length).fill(null)),
  locked: parts.map(part => Array(part.questions.length).fill(false)),
  checked: parts.map(part => Array(part.questions.length).fill(null))
};

function escapeHtml(value) {
  return value.replace(/[&<>'"]/g, char => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", "'":"&#39;", '"':"&quot;"}[char]));
}

function renderPart() {
  const index = state.part;
  const part = parts[index];
  app.innerHTML = `
    <p class="progress">Parte ${index + 1} di 4</p>
    <section class="hero">
      <p class="eyebrow">Nome · Aggettivo · Verbo</p>
      <h1>${part.title}</h1>
      <p class="intro-it">${part.instruction}</p>
      <p class="intro-zh">${part.chinese}</p>
    </section>
    <section class="questions" aria-label="Domande">
      ${part.questions.map((question, qIndex) => questionHtml(part, qIndex)).join("")}
    </section>
    <section class="feedback" id="feedback" hidden tabindex="-1"></section>
    <div class="action-row">
      <button class="primary" id="check" type="button">Controlla le risposte</button>
      <button class="primary" id="continue" type="button" hidden>Continua</button>
    </div>`;

  app.querySelectorAll(".option").forEach(button => button.addEventListener("click", choose));
  app.querySelector("#check").addEventListener("click", checkAnswers);
  app.querySelector("#continue").addEventListener("click", nextPart);
  window.scrollTo({ top: 0, behavior: "instant" });
}

function questionHtml(part, qIndex) {
  const [prompt, options] = part.questions[qIndex];
  const status = state.checked[state.part][qIndex];
  const className = status === true ? " correct" : status === false ? " wrong" : "";
  return `<article class="question${className}" data-question="${qIndex}">
    <p class="question-number">${String(qIndex + 1).padStart(2, "0")}</p>
    <p class="prompt${part.isChinese ? " zh" : ""}">${escapeHtml(prompt)}</p>
    <div class="options" role="radiogroup" aria-label="Domanda ${qIndex + 1}">
      ${options.map((option, oIndex) => optionHtml(qIndex, oIndex, option)).join("")}
    </div>
    ${status === true ? '<p class="state">Corretto ✓</p>' : status === false ? '<p class="state">Da rivedere · 请修改这一题</p>' : ""}
  </article>`;
}

function optionHtml(qIndex, oIndex, option) {
  const selected = state.selections[state.part][qIndex] === oIndex;
  const locked = state.locked[state.part][qIndex];
  return `<button type="button" class="option${selected ? " selected" : ""}" data-question="${qIndex}" data-option="${oIndex}" role="radio" aria-checked="${selected}" ${locked ? "disabled" : ""}>
    <span class="option-letter">${String.fromCharCode(65 + oIndex)}</span><span>${escapeHtml(option)}</span>
  </button>`;
}

function choose(event) {
  const button = event.currentTarget;
  const qIndex = Number(button.dataset.question);
  if (state.locked[state.part][qIndex]) return;
  state.selections[state.part][qIndex] = Number(button.dataset.option);
  state.checked[state.part][qIndex] = null;
  const card = button.closest(".question");
  card.classList.remove("wrong", "missing");
  card.querySelectorAll(".option").forEach(option => {
    const selected = option === button;
    option.classList.toggle("selected", selected);
    option.setAttribute("aria-checked", String(selected));
  });
  card.querySelector(".state")?.remove();
}

function checkAnswers() {
  const index = state.part;
  const part = parts[index];
  const unanswered = state.selections[index].map((answer, i) => answer === null ? i : -1).filter(i => i >= 0);
  if (unanswered.length) {
    document.querySelectorAll(".question").forEach((card, i) => card.classList.toggle("missing", unanswered.includes(i)));
    const first = document.querySelector(`.question[data-question="${unanswered[0]}"]`);
    first.scrollIntoView({ behavior: "smooth", block: "center" });
    showFeedback(`<p><strong>Completa prima tutte le domande.</strong></p><p class="zh">请先完成全部题目，再统一检查。</p>`);
    return;
  }

  let score = 0;
  part.questions.forEach((question, qIndex) => {
    const correct = state.selections[index][qIndex] === question[2];
    state.checked[index][qIndex] = correct;
    state.locked[index][qIndex] = correct;
    if (correct) score += 1;
  });
  renderPart();
  const remaining = part.questions.length - score;
  if (remaining === 0) {
    let tip = "";
    if (index === 2) tip = '<p class="zh"><strong>Piccolo promemoria:</strong> prendere una decisione = 做决定</p>';
    showFeedback(`<p class="score">10 / 10</p><p><strong>Perfetto! Hai corretto tutte le risposte.</strong></p>${tip}`);
    document.querySelector("#check").hidden = true;
    document.querySelector("#continue").hidden = false;
  } else {
    showFeedback(`<p class="score">${score} / 10</p><p>Hai risposto correttamente a ${score} domande su 10.</p><p><strong>Hai ${remaining} ${remaining === 1 ? "risposta" : "risposte"} da correggere.</strong></p><p class="zh">你有${remaining}题需要修改，再检查一下吧！</p>`);
  }
}

function showFeedback(html) {
  const feedback = document.querySelector("#feedback");
  feedback.innerHTML = html;
  feedback.hidden = false;
  feedback.focus({ preventScroll: true });
  feedback.scrollIntoView({ behavior: "smooth", block: "center" });
}

function nextPart() {
  if (state.part < 2) {
    state.part += 1;
    renderPart();
  } else {
    state.part = 3;
    renderSummary();
  }
}

function renderSummary() {
  app.innerHTML = `
    <p class="progress">Parte 4 di 4</p>
    <section class="summary-hero">
      <p class="eyebrow">Riepilogo · 总结</p>
      <h1>中文和意大利语，<br>不一定一个词对一个词</h1>
      <p class="summary-lead">同一个中文词，在不同句子里，意大利语可能需要不同的词性。</p>
    </section>
    <section class="comparison-grid" aria-label="三组对比">
      <article class="comparison-card">
        <h2>① “使用”</h2>
        <div class="comparison-row">
          <p class="chinese-phrase">手机的使用</p>
          <p class="italian-phrase">l'<strong>uso</strong> del cellulare</p>
          <p class="word-type">NOME <span>名词</span></p>
        </div>
        <div class="comparison-row">
          <p class="chinese-phrase">使用手机</p>
          <p class="italian-phrase"><strong>usare</strong> il cellulare</p>
          <p class="word-type verb">VERBO <span>动词</span></p>
        </div>
      </article>
      <article class="comparison-card">
        <h2>② “经济”</h2>
        <div class="comparison-row">
          <p class="chinese-phrase">意大利经济</p>
          <p class="italian-phrase">l'<strong>economia</strong> italiana</p>
          <p class="word-type">NOME <span>名词</span></p>
        </div>
        <div class="comparison-row">
          <p class="chinese-phrase">经济问题</p>
          <p class="italian-phrase">un problema <strong>economico</strong></p>
          <p class="word-type adjective">AGGETTIVO <span>形容词</span></p>
        </div>
      </article>
      <article class="comparison-card">
        <h2>③ “决定”</h2>
        <div class="comparison-row">
          <p class="chinese-phrase">一个重要的决定</p>
          <p class="italian-phrase">una <strong>decisione</strong> importante</p>
          <p class="word-type">NOME <span>名词</span></p>
        </div>
        <div class="comparison-row">
          <p class="chinese-phrase">决定做什么</p>
          <p class="italian-phrase"><strong>decidere</strong> cosa fare</p>
          <p class="word-type verb">VERBO <span>动词</span></p>
        </div>
      </article>
    </section>
    <section class="decision-card">
      <h2>翻译的时候，先想一想：</h2>
      <div class="decision-item"><p>表示一个东西、事情或概念？</p><p class="answer-type">NOME <span>名词</span></p></div>
      <div class="decision-item"><p>在描述另一个名词？</p><p class="answer-type">AGGETTIVO <span>形容词</span></p></div>
      <div class="decision-item"><p>表示“做什么”？</p><p class="answer-type">VERBO <span>动词</span></p></div>
    </section>
    <section class="question-shift">
      <div class="ask-less"><p class="question-label">不要先问：</p><p>“这个中文词用意大利语怎么说？”</p></div>
      <div class="ask-first"><p class="question-label">先问：</p><p>“这个词在意大利语句子里要做什么？”</p></div>
    </section>
    <div class="action-row" style="margin-top:18px"><button class="primary" id="understood" type="button">Ho capito ✓</button></div>`;
  document.querySelector("#understood").addEventListener("click", renderCompletion);
  window.scrollTo({ top: 0, behavior: "instant" });
}

function renderCompletion() {
  app.innerHTML = `<section class="completion">
    <p class="celebration" aria-hidden="true">🎉</p>
    <h1>Complimenti!</h1>
    <p class="lead">Hai completato l'esercizio di oggi!</p>
    <p class="zh">你已经完成了今天的练习！</p>
    <div class="screenshot-note"><strong>Fai uno screenshot di questa pagina e caricalo come compito.</strong>请截图这一页并上传作为作业。</div>
    <button class="secondary restart" id="restart" type="button">Ricomincia · 重新开始</button>
  </section>`;
  document.querySelector("#restart").addEventListener("click", restart);
  window.scrollTo({ top: 0, behavior: "instant" });
}

function restart() {
  state.part = 0;
  state.selections = parts.map(part => Array(part.questions.length).fill(null));
  state.locked = parts.map(part => Array(part.questions.length).fill(false));
  state.checked = parts.map(part => Array(part.questions.length).fill(null));
  renderPart();
}

renderPart();
