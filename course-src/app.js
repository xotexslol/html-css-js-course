'use strict';

/* ============================================================
   Код с нуля — интерактивный курс HTML, CSS и JavaScript
   Логика: маршрутизация, редактор, предпросмотр, проверки, прогресс.
   ============================================================ */

const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

const FILE_LABELS = { html: 'HTML', css: 'CSS', js: 'JS' };
const STORE_KEY = 'code-course-v1';

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function pad(n) { return String(n).padStart(2, '0'); }
function plural(n, one, few, many) {
  const n10 = n % 10, n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return one;
  if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
  return many;
}

/* ---------- Хранилище ---------- */
function normalizeExam(ex) {
  const e = ex && typeof ex === 'object' ? ex : {};
  const last = e.last && typeof e.last === 'object' ? e.last : null;
  return {
    attempts: Math.max(0, Number(e.attempts) || 0),
    best: Math.max(0, Number(e.best) || 0),
    bestTotal: Math.max(0, Number(e.bestTotal) || 0),
    bestDate: Number(e.bestDate) || 0,
    last: last ? {
      correct: Math.max(0, Number(last.correct) || 0),
      total: Math.max(0, Number(last.total) || 0),
      percent: Math.max(0, Number(last.percent) || 0),
      passed: !!last.passed,
      date: Number(last.date) || 0
    } : null
  };
}
function loadStore() {
  const base = { completed: [], quiz: {}, quizSolved: {}, practice: {}, code: {}, last: null, exam: normalizeExam(null) };
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return base;
    const p = JSON.parse(raw);
    if (!p || typeof p !== 'object') return base;
    base.completed = Array.isArray(p.completed) ? p.completed.filter(x => typeof x === 'string') : [];
    base.quiz = p.quiz && typeof p.quiz === 'object' ? p.quiz : {};
    base.quizSolved = p.quizSolved && typeof p.quizSolved === 'object' ? p.quizSolved : {};
    base.practice = p.practice && typeof p.practice === 'object' ? p.practice : {};
    base.code = p.code && typeof p.code === 'object' ? p.code : {};
    base.last = typeof p.last === 'string' ? p.last : null;
    base.exam = normalizeExam(p.exam);
    return base;
  } catch (e) { return base; }
}
let store = loadStore();
function saveStore() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* приватный режим или песочница */ }
}

const isDone = id => store.completed.indexOf(id) !== -1;
const lessonIndex = id => LESSONS.findIndex(l => l.id === id);
const quizPassed = id => !!store.quiz[id];
const practicePassed = id => !!store.practice[id];

/* ---------- Состояние приложения ---------- */
const app = {
  lesson: null,
  tab: 'html',
  code: { html: '', css: '', js: '' },
  wrong: {},
  previewKey: '',
  previewTimer: null,
  saveTimer: null,
  checkToken: 0,
  checking: false,
  exam: null
};

const main = $('#main');
const sidebar = $('#sidebar');
const scrim = $('#scrim');
const menuBtn = $('#menu-btn');

/* ---------- Боковое меню ---------- */
function buildSidebar() {
  const nav = $('#side-nav');
  nav.innerHTML = MODULES.map(m => {
    const ls = LESSONS.filter(l => l.module === m.id);
    return '<div class="side-group"><div class="side-group-title">' + esc(m.label) + '</div>' +
      ls.map(l => {
        const n = lessonIndex(l.id) + 1;
        return '<button class="side-link" type="button" data-goto="' + l.id + '">' +
          '<span class="side-num">' + pad(n) + '</span>' +
          '<span class="side-text">' + esc(l.title) + '</span>' +
          '<span class="side-state" aria-hidden="true">✓</span>' +
          '</button>';
      }).join('') + '</div>';
  }).join('') +
  '<div class="side-group side-exam-group"><div class="side-group-title">Финал</div>' +
    '<button class="side-link side-exam" type="button" data-exam>' +
      '<span class="side-num" aria-hidden="true">★</span>' +
      '<span class="side-text">Итоговая проверка знаний</span>' +
      '<span class="side-state" aria-hidden="true">✓</span>' +
    '</button>' +
  '</div>';
}

function updateChrome(activeId) {
  const total = LESSONS.length;
  const done = LESSONS.filter(l => isDone(l.id)).length;
  const count = $('#top-count');
  if (count) count.textContent = done + ' / ' + total + ' ' + plural(total, 'урок', 'урока', 'уроков');
  const fill = $('#top-fill');
  if (fill) fill.style.width = total ? (done / total * 100) + '%' : '0%';

  $$('.side-link').forEach(btn => {
    const id = btn.getAttribute('data-goto');
    btn.classList.toggle('done', isDone(id));
    const on = id === activeId;
    btn.classList.toggle('active', on);
    if (on) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
  });
  $$('.module-lesson').forEach(btn => {
    const d = isDone(btn.getAttribute('data-goto'));
    btn.classList.toggle('done', d);
    const chk = btn.querySelector('.ml-check');
    if (chk) chk.textContent = d ? '✓' : '';
  });
  const examBtn = $('.side-exam');
  if (examBtn) {
    const onExam = location.hash === '#/exam';
    examBtn.classList.toggle('done', examPassed());
    examBtn.classList.toggle('active', onExam);
    if (onExam) examBtn.setAttribute('aria-current', 'page'); else examBtn.removeAttribute('aria-current');
  }
}

function openSidebar() {
  sidebar.classList.add('open');
  scrim.classList.add('show');
  menuBtn.setAttribute('aria-expanded', 'true');
  menuBtn.setAttribute('aria-label', 'Закрыть программу курса');
}
function closeSidebar() {
  sidebar.classList.remove('open');
  scrim.classList.remove('show');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.setAttribute('aria-label', 'Открыть программу курса');
}
menuBtn.addEventListener('click', () => {
  if (sidebar.classList.contains('open')) closeSidebar(); else openSidebar();
});
scrim.addEventListener('click', closeSidebar);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSidebar(); });

/* ---------- Тосты ---------- */
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3400);
}

/* ---------- Маршрутизация ---------- */
function parseHash() {
  const h = location.hash || '#/';
  if (h.indexOf('#/lesson/') === 0) {
    const id = decodeURIComponent(h.slice('#/lesson/'.length));
    if (LESSONS.some(l => l.id === id)) return { view: 'lesson', id: id };
  }
  if (h === '#/ref') return { view: 'ref' };
  if (h === '#/exam') return { view: 'exam' };
  return { view: 'home' };
}

function goLesson(id) {
  if (!LESSONS.some(l => l.id === id)) return;
  store.last = id;
  saveStore();
  const h = '#/lesson/' + id;
  if (location.hash === h) route(); else location.hash = h;
}

function goExam() {
  if (location.hash === '#/exam') route(); else location.hash = '#/exam';
}

function route() {
  flushSave();
  closeSidebar();
  const r = parseHash();
  if (r.view === 'lesson') {
    renderLesson(r.id);
  } else {
    app.lesson = null;
    app.checkToken++;
    app.checking = false;
    if (r.view === 'ref') renderReference();
    else if (r.view === 'exam') renderExam();
    else renderHome();
  }
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}

/* ---------- Главная ---------- */
function renderHome() {
  document.title = 'Код с нуля — интерактивный курс HTML, CSS и JavaScript';
  const totalChecks = LESSONS.reduce((n, l) => n + l.practice.checks.length, 0);
  const totalQuiz = LESSONS.reduce((n, l) => n + l.quiz.length, 0);
  const totalQuestions = totalQuiz + EXAM.questions.length;
  const allDone = LESSONS.every(l => isDone(l.id));
  const lastValid = store.last && LESSONS.some(l => l.id === store.last);
  let resumeId = null;
  if (lastValid) {
    const idx = lessonIndex(store.last);
    const nextAfter = LESSONS[idx + 1];
    resumeId = isDone(store.last) && nextAfter ? nextAfter.id : store.last;
  }
  const startId = resumeId || LESSONS[0].id;
  const startLabel = resumeId ? 'Продолжить обучение' : 'Начать с первого урока';
  const nextIncomplete = (LESSONS.find(l => !isDone(l.id)) || LESSONS[0]).id;

  const modulesHtml = MODULES.map(m => {
    const ls = LESSONS.filter(l => l.module === m.id);
    const lessonsHtml = ls.map(l => {
      const n = lessonIndex(l.id) + 1;
      const d = isDone(l.id);
      return '<button class="module-lesson' + (d ? ' done' : '') + '" type="button" data-goto="' + l.id + '">' +
        '<span class="ml-num">' + pad(n) + '</span>' +
        '<span class="ml-title">' + esc(l.title) + '</span>' +
        '<span class="ml-time">' + esc(l.time) + '</span>' +
        '<span class="ml-check" aria-hidden="true">' + (d ? '✓' : '') + '</span>' +
        '</button>';
    }).join('');
    return '<article class="module-card">' +
      '<div class="module-info">' +
        '<span class="module-num">' + esc(m.num) + '</span>' +
        '<h3>' + esc(m.title) + '</h3>' +
        '<p>' + esc(m.desc) + '</p>' +
        '<span class="module-count">' + ls.length + ' ' + plural(ls.length, 'урок', 'урока', 'уроков') + '</span>' +
      '</div>' +
      '<div class="module-lessons">' + lessonsHtml + '</div>' +
    '</article>';
  }).join('');

  const exStore = store.exam || normalizeExam(null);
  const examBest = exStore.best > 0 ? exStore : null;
  const examBestTotal = examBest ? (examBest.bestTotal || EXAM.questions.length) : EXAM.questions.length;
  let examStatus;
  if (examBest) {
    examStatus = '<span class="exam-cta-status ' + (examPassed() ? 'pass' : 'fail') + '">' + (examPassed() ? '✓ Порог пройден' : 'Порог пока не пройден') + ' · лучший результат: ' + examBest.best + ' из ' + examBestTotal + '</span>';
  } else {
    examStatus = '<span class="exam-cta-status">Проверка ещё не пройдена' + (allDone ? '' : ' — рекомендуем после курса') + '</span>';
  }
  const examCta = '<section class="exam-cta" aria-labelledby="exam-cta-title">' +
    '<div class="exam-cta-copy">' +
      '<span class="kicker">Итоговая проверка знаний</span>' +
      '<h2 id="exam-cta-title">' + EXAM.questions.length + ' ' + plural(EXAM.questions.length, 'вопрос', 'вопроса', 'вопросов') + ' по HTML, CSS и JavaScript</h2>' +
      '<p>Финальный тест после курса: один правильный ответ из четырёх, порог — ' + EXAM.pass + ' из ' + EXAM.questions.length + '. После завершения вы увидите счёт, разбор каждого вопроса и что стоит повторить.</p>' +
    '</div>' +
    '<div class="exam-cta-side">' + examStatus +
      '<button class="btn btn-primary" type="button" data-exam>' + (examBest ? 'Пройти ещё раз' : 'Пройти проверку') + ' →</button>' +
    '</div>' +
  '</section>';

  main.innerHTML = '<div class="view">' +
    '<section class="hero">' +
      '<div class="hero-copy">' +
        '<span class="eyebrow">Интерактивный курс · с нуля</span>' +
        '<h1>Научитесь <span class="hl">делать сайты</span> на HTML, CSS и JavaScript</h1>' +
        '<p class="hero-lead">Короткая теория, точные задания с автопроверкой и редактор кода прямо в браузере. Вы пишете код — курс сразу говорит, что уже работает, а что нужно поправить.</p>' +
        '<div class="hero-cta">' +
          '<button class="btn btn-primary" type="button" data-goto="' + startId + '">' + startLabel + ' →</button>' +
          '<button class="btn btn-ghost" type="button" data-scroll="program">Программа курса</button>' +
        '</div>' +
        '<div class="hero-stats">' +
          '<div class="hero-stat"><b>' + LESSONS.length + '</b><span>' + plural(LESSONS.length, 'урок', 'урока', 'уроков') + ' от нуля до проекта</span></div>' +
          '<div class="hero-stat"><b>' + totalChecks + '</b><span>проверок в практических заданиях</span></div>' +
          '<div class="hero-stat"><b>' + totalQuestions + '</b><span>' + plural(totalQuestions, 'вопрос', 'вопроса', 'вопросов') + ' в тестах уроков и на итоговой проверке</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="hero-art" aria-hidden="true">' +
        '<div class="code-window">' +
          '<div class="cw-bar"><span class="cw-dot d1"></span><span class="cw-dot d2"></span><span class="cw-dot d3"></span><span class="cw-file">index.html</span></div>' +
          '<pre class="cw-code"><span class="c-t">&lt;article</span> <span class="c-a">class</span>=<span class="c-s">"card"</span><span class="c-t">&gt;</span>\n  <span class="c-t">&lt;h2&gt;</span>Я учусь вёрстке<span class="c-t">&lt;/h2&gt;</span>\n  <span class="c-t">&lt;p&gt;</span>HTML · CSS · JS<span class="c-t">&lt;/p&gt;</span>\n  <span class="c-t">&lt;button&gt;</span>Открыть<span class="c-t">&lt;/button&gt;</span>\n<span class="c-t">&lt;/article&gt;</span></pre>' +
        '</div>' +
        '<div class="mini-preview">' +
          '<small>Результат</small>' +
          '<h3>Я учусь вёрстке</h3>' +
          '<p>HTML · CSS · JavaScript</p>' +
          '<span class="mini-cta">Открыть</span>' +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section class="sec-heading" id="program">' +
      '<span class="kicker">Программа</span>' +
      '<h2>' + MODULES.length + ' ' + plural(MODULES.length, 'модуль', 'модуля', 'модулей') + ' и ' + LESSONS.length + ' ' + plural(LESSONS.length, 'урок', 'урока', 'уроков') + ', включая два проекта</h2>' +
      '<p>Идите по порядку: каждый следующий урок опирается на предыдущий, а закончив модуль, вы сразу закрепляете его на практике.</p>' +
    '</section>' +
    '<div class="program">' + modulesHtml + '</div>' +

    '<section class="sec-heading">' +
      '<span class="kicker">Как проходит урок</span>' +
      '<h2>Теория → самопроверка → код</h2>' +
    '</section>' +
    '<div class="steps">' +
      '<div class="step"><span class="step-num">01</span><h3>Разберитесь в теории</h3><p>Короткие объяснения и примеры кода. Всё, что нужно для задания, — на этой же странице.</p></div>' +
      '<div class="step"><span class="step-num">02</span><h3>Ответьте на вопросы</h3><p>Если ошиблись, курс подскажет и даст попробовать снова. Правильный ответ подсветится зелёным.</p></div>' +
      '<div class="step"><span class="step-num">03</span><h3>Напишите код</h3><p>Редактор и предпросмотр рядом. Кнопка «Проверить задание» сверяет результат по точным критериям.</p></div>' +
    '</div>' +

    examCta +

    '<section class="final-band">' +
      '<div>' +
        '<h2>' + (allDone ? 'Курс пройден — проверьте знания' : 'Готовы написать первую строку кода?') + '</h2>' +
        '<p>' + (allDone ? 'Финальный тест из ' + EXAM.questions.length + ' вопросов покажет, что отложилось, а что стоит повторить. После завершения — разбор каждого вопроса.' : 'Начните с урока «Старт»: он занимает несколько минут, а первая практика с автопроверкой уже внутри.') + '</p>' +
      '</div>' +
      (allDone
        ? '<button class="btn btn-coral" type="button" data-exam>Пройти итоговую проверку →</button>'
        : '<button class="btn btn-coral" type="button" data-goto="' + nextIncomplete + '">Продолжить обучение →</button>') +
    '</section>' +
    '<p class="home-foot">Курс работает офлайн. Прогресс и написанный код хранятся только в этом браузере.</p>' +
  '</div>';

  updateChrome(null);
}

/* ---------- Справочник ---------- */
function renderReference() {
  document.title = 'Справочник — Код с нуля';
  const groups = REF.map(g =>
    '<section class="ref-group" data-group>' +
      '<h2>' + esc(g.title) + '</h2>' +
      '<div class="ref-list">' + g.items.map(it =>
        '<div class="ref-item"><code>' + esc(it[0]) + '</code><span>' + it[1] + '</span></div>'
      ).join('') + '</div>' +
    '</section>'
  ).join('');

  main.innerHTML = '<section class="ref-view">' +
    '<span class="eyebrow">Справочник</span>' +
    '<h1>Шпаргалка по HTML, CSS и JavaScript</h1>' +
    '<p class="lesson-lead">Ищите по названию тега, свойства или метода. Справочник доступен из верхней панели в любой момент — даже во время практики.</p>' +
    '<div class="ref-search-wrap">' +
      '<label class="sr-only" for="ref-search">Поиск по справочнику</label>' +
      '<input id="ref-search" class="ref-search" type="search" placeholder="Например: flex, querySelector, border-radius" autocomplete="off">' +
      '<button class="mini-btn" type="button" data-act="ref-clear">Очистить</button>' +
    '</div>' +
    '<div id="ref-groups" class="ref-groups">' + groups + '</div>' +
    '<p id="ref-empty" class="ref-empty" role="status">Ничего не найдено. Попробуйте другое слово или очистите поиск.</p>' +
  '</section>';

  const input = $('#ref-search');
  input.addEventListener('input', filterRef);
  updateChrome(null);
}

function filterRef() {
  const input = $('#ref-search');
  if (!input) return;
  const q = (input.value || '').trim().toLowerCase();
  let visible = 0;
  $$('#ref-groups .ref-item').forEach(item => {
    const ok = !q || item.textContent.toLowerCase().indexOf(q) !== -1;
    item.hidden = !ok;
    if (ok) visible++;
  });
  $$('#ref-groups .ref-group').forEach(group => {
    const any = Array.from(group.querySelectorAll('.ref-item')).some(it => !it.hidden);
    group.hidden = !any;
  });
  const empty = $('#ref-empty');
  if (empty) empty.classList.toggle('show', visible === 0);
}

/* ---------- Построение документа для предпросмотра и проверок ---------- */
const HOOK = '<' + 'script>window.__logs=[];(function(){' +
  'function fmt(v){if(typeof v==="string")return v;try{return JSON.stringify(v)}catch(e){return String(v)}}' +
  'console.log=function(){var a=[];for(var i=0;i<arguments.length;i++)a.push(fmt(arguments[i]));window.__logs.push(a.join(" "))};' +
  'window.addEventListener("error",function(e){window.__logs.push("Ошибка: "+(e.message||"неизвестная"))})' +
  '})();<' + '/script>';

function buildDoc(code, full) {
  const css = '<style>' + (code.css || '') + '</style>';
  const js = '<' + 'script>' + (code.js || '') + '<' + '/script>';
  const html = code.html || '';
  if (full) {
    let doc = html;
    if (/<\/head>/i.test(doc)) doc = doc.replace(/<\/head>/i, () => HOOK + css + '</head>');
    else doc = HOOK + css + doc;
    if (/<\/body>/i.test(doc)) doc = doc.replace(/<\/body>/i, () => js + '</body>');
    else doc += js;
    return doc;
  }
  return '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8">' + css + HOOK + '</head><body>' + html + js + '</body></html>';
}

/* ---------- Урок ---------- */
function loadCode(lesson) {
  const p = lesson.practice;
  const saved = store.code && store.code[lesson.id];
  const code = { html: '', css: '', js: '' };
  p.tabs.forEach(f => {
    const start = p.starter && typeof p.starter[f] === 'string' ? p.starter[f] : '';
    code[f] = saved && typeof saved[f] === 'string' ? saved[f] : start;
  });
  return code;
}

function renderTheory(blocks) {
  return blocks.map(b => {
    let h = '';
    if (b.h) h += '<h3>' + b.h + '</h3>';
    if (b.p) h += '<p>' + b.p + '</p>';
    if (b.ul) h += '<ul>' + b.ul.map(x => '<li>' + x + '</li>').join('') + '</ul>';
    if (b.ol) h += '<ol>' + b.ol.map(x => '<li>' + x + '</li>').join('') + '</ol>';
    if (b.code) {
      h += '<div class="codeblock"><div class="cb-bar"><span>' + esc(b.code.lang || 'код') + '</span><span>' + esc(b.code.caption || 'пример') + '</span></div>' +
        '<pre><code>' + esc(b.code.text) + '</code></pre></div>';
    }
    if (b.note) {
      const kind = b.note.kind === 'warn' ? 'warn' : 'tip';
      h += '<div class="callout ' + kind + '"><span class="callout-icon" aria-hidden="true">' + (kind === 'warn' ? '!' : 'i') + '</span><div>' + b.note.text + '</div></div>';
    }
    return h;
  }).join('');
}

function renderLesson(id) {
  const lesson = LESSONS.find(l => l.id === id);
  if (!lesson) { location.hash = '#/'; return; }

  app.lesson = lesson;
  app.checkToken++;
  app.checking = false;
  app.wrong = {};
  app.previewKey = '';
  clearTimeout(app.previewTimer);
  clearTimeout(app.saveTimer);
  app.code = loadCode(lesson);
  app.tab = lesson.practice.tabs[0];
  store.last = id;
  saveStore();

  const p = lesson.practice;
  const idx = lessonIndex(id);
  const prev = LESSONS[idx - 1] || null;
  const next = LESSONS[idx + 1] || null;
  const mod = MODULES.find(m => m.id === lesson.module) || { label: '' };
  const n = idx + 1;

  document.title = lesson.title + ' — Код с нуля';

  const tabsHtml = p.tabs.map(f =>
    '<button class="file-tab" type="button" data-file="' + f + '" aria-pressed="' + (f === app.tab) + '">' + FILE_LABELS[f] + '</button>'
  ).join('');

  const navHtml = '<nav class="lesson-nav" aria-label="Навигация по урокам">' +
    (prev
      ? '<button class="nav-link prev" type="button" data-goto="' + prev.id + '">← Предыдущий урок<b>' + esc(prev.title) + '</b></button>'
      : '<span></span>') +
    (next
      ? '<button class="nav-link next" type="button" data-goto="' + next.id + '">Следующий урок →<b>' + esc(next.title) + '</b></button>'
      : '<button class="nav-link next" type="button" data-exam>Итоговая проверка →<b>Проверить знания по всему курсу</b></button>') +
  '</nav>';

  main.innerHTML = '<article class="lesson">' +
    '<nav class="crumbs" aria-label="Навигационная цепочка"><a href="#/">Курс</a><span aria-hidden="true">/</span><span>' + esc(mod.label) + '</span><span aria-hidden="true">/</span><span>Урок ' + pad(n) + '</span></nav>' +
    '<span class="lesson-tag">' + esc(mod.label) + '</span>' +
    '<h1>' + esc(lesson.title) + '</h1>' +
    '<p class="lesson-lead">' + esc(lesson.lead) + '</p>' +
    '<div class="goals"><h2>Чему вы научитесь</h2><ul>' + lesson.goals.map(g => '<li>' + g + '</li>').join('') + '</ul></div>' +

    '<section class="lesson-sec" aria-labelledby="h-theory">' +
      '<div class="sec-head"><span class="sec-tag">Шаг 1</span><h2 id="h-theory">Теория</h2></div>' +
      '<div class="theory">' + renderTheory(lesson.theory) + '</div>' +
    '</section>' +

    '<section class="lesson-sec" id="quiz-sec" aria-labelledby="h-quiz">' +
      '<div class="sec-head"><span class="sec-tag">Шаг 2</span><h2 id="h-quiz">Проверьте себя</h2></div>' +
      '<p class="sec-sub">Ответьте на все вопросы. Если ошибётесь — можно пробовать снова, пока ответ не станет верным.</p>' +
      '<div class="quiz-card" id="quiz-box"></div>' +
    '</section>' +

    '<section class="lesson-sec" id="practice-sec" aria-labelledby="h-practice">' +
      '<div class="sec-head"><span class="sec-tag">Шаг 3</span><h2 id="h-practice">Практика: ' + esc(p.title) + '</h2></div>' +
      '<p class="sec-sub">' + esc(p.subtitle || '') + '</p>' +
      '<div class="brief">' + p.brief + '</div>' +
      '<div class="bench" aria-label="Редактор кода и предпросмотр">' +
        '<div class="bench-bar">' +
          '<div class="file-tabs" aria-label="Файлы задания">' + tabsHtml + '</div>' +
          '<div class="bench-tools">' +
            '<button class="mini-btn" type="button" data-act="run">Запустить</button>' +
            '<button class="mini-btn" type="button" data-act="reset">Сбросить код</button>' +
          '</div>' +
        '</div>' +
        '<div class="bench-body">' +
          '<div class="pane editor-pane">' +
            '<label class="sr-only" for="editor">Редактор кода</label>' +
            '<textarea id="editor" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Редактор кода: ' + FILE_LABELS[app.tab] + '"></textarea>' +
          '</div>' +
          '<div class="pane preview-pane">' +
            '<div class="preview-head"><b>Результат</b><span>обновляется автоматически</span></div>' +
            '<iframe id="preview-frame" title="Предпросмотр результата"></iframe>' +
            '<div class="console"><div class="console-title">Консоль</div><div id="console-output"><div class="console-empty">Здесь появится вывод console.log()</div></div></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="check-area">' +
        '<div class="check-actions">' +
          '<button class="btn btn-primary" id="btn-check" type="button" data-act="check">Проверить задание</button>' +
          '<span class="check-hint">Проверка смотрит на результат в браузере, а не на текст кода.</span>' +
        '</div>' +
        '<ul id="check-results" class="check-results" aria-live="polite"></ul>' +
      '</div>' +
    '</section>' +

    '<div id="complete-box"></div>' +
    navHtml +
  '</article>';

  const editor = $('#editor');
  editor.value = app.code[app.tab] || '';
  editor.addEventListener('input', onEditorInput);
  editor.addEventListener('keydown', onEditorKey);

  const frame = $('#preview-frame');
  frame.addEventListener('load', onPreviewLoad);

  renderQuizBox();
  renderPreview(true);
  updateCompleteBox();
  updateChrome(id);
}

/* ---------- Редактор и предпросмотр ---------- */
function captureEditor() {
  const ed = $('#editor');
  if (ed && app.lesson) app.code[app.tab] = ed.value;
}

function flushSave() {
  clearTimeout(app.saveTimer);
  app.saveTimer = null;
  if (!app.lesson) return;
  captureEditor();
  store.code[app.lesson.id] = { html: app.code.html || '', css: app.code.css || '', js: app.code.js || '' };
  saveStore();
}

function scheduleSave() {
  clearTimeout(app.saveTimer);
  app.saveTimer = setTimeout(flushSave, 300);
}

function schedulePreview() {
  clearTimeout(app.previewTimer);
  app.previewTimer = setTimeout(() => renderPreview(false), 450);
}

function onEditorInput() {
  if (!app.lesson) return;
  captureEditor();
  markCodeChanged();
  scheduleSave();
  schedulePreview();
}

function onEditorKey(e) {
  const ed = e.currentTarget;
  if (e.key === 'Tab') {
    e.preventDefault();
    const s = ed.selectionStart, en = ed.selectionEnd;
    ed.value = ed.value.slice(0, s) + '  ' + ed.value.slice(en);
    ed.selectionStart = ed.selectionEnd = s + 2;
    captureEditor();
    markCodeChanged();
    scheduleSave();
    schedulePreview();
  } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    runCheckClick();
  }
}

function switchTab(file) {
  if (!app.lesson) return;
  const tabs = app.lesson.practice.tabs;
  if (tabs.indexOf(file) === -1) return;
  captureEditor();
  app.tab = file;
  const ed = $('#editor');
  if (ed) {
    ed.value = app.code[file] || '';
    ed.setAttribute('aria-label', 'Редактор кода: ' + FILE_LABELS[file]);
  }
  $$('.file-tab').forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-file') === file)));
  renderPreview(true);
}

function markCodeChanged() {
  if (!app.lesson) return;
  const id = app.lesson.id;
  const box = $('#check-results');
  if (box) box.innerHTML = '';
  if (store.practice[id]) {
    store.practice[id] = false;
    saveStore();
    updateCompleteBox();
    updateChrome(id);
  }
}

function resetCode() {
  if (!app.lesson) return;
  const p = app.lesson.practice;
  const cur = p.tabs.map(f => app.code[f] || '').join('\u0000');
  const st = p.tabs.map(f => p.starter[f] || '').join('\u0000');
  if (cur !== st && !window.confirm('Вернуть исходный код задания? Ваши изменения в этом задании будут потеряны.')) return;

  app.code = { html: '', css: '', js: '' };
  p.tabs.forEach(f => { app.code[f] = p.starter[f] || ''; });
  app.tab = p.tabs[0];
  const ed = $('#editor');
  if (ed) {
    ed.value = app.code[app.tab] || '';
    ed.setAttribute('aria-label', 'Редактор кода: ' + FILE_LABELS[app.tab]);
  }
  $$('.file-tab').forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-file') === app.tab)));

  delete store.code[app.lesson.id];
  if (store.practice[app.lesson.id]) { store.practice[app.lesson.id] = false; updateChrome(app.lesson.id); }
  saveStore();

  const box = $('#check-results');
  if (box) box.innerHTML = '';
  app.previewKey = '';
  renderPreview(true);
  updateCompleteBox();
  toast('Код возвращён к исходной заготовке.');
}

function renderConsole(logs) {
  const out = $('#console-output');
  if (!out) return;
  if (!logs || !logs.length) {
    out.innerHTML = '<div class="console-empty">Здесь появится вывод console.log()</div>';
    return;
  }
  out.innerHTML = logs.map(line =>
    '<div class="console-line' + (/^Ошибка/.test(line) ? ' err' : '') + '">' + esc(line) + '</div>'
  ).join('');
}

function renderPreview(force) {
  if (!app.lesson) return;
  captureEditor();
  const frame = $('#preview-frame');
  if (!frame) return;
  const key = JSON.stringify(app.code);
  if (!force && app.previewKey === key) return;
  app.previewKey = key;
  const out = $('#console-output');
  if (out) out.innerHTML = '<div class="console-empty">Выполняется…</div>';
  try { frame.srcdoc = buildDoc(app.code, !!app.lesson.practice.full); } catch (e) { /* никогда не должно случаться */ }
}

function onPreviewLoad(e) {
  const frame = e.currentTarget;
  const current = $('#preview-frame');
  if (!frame || frame !== current) return;
  let logs = [];
  try {
    logs = (frame.contentWindow && frame.contentWindow.__logs) || [];
  } catch (err) {
    logs = ['Ошибка: не удалось прочитать результат'];
  }
  renderConsole(logs);
}

/* ---------- Тест ---------- */
function solvedMapFor(id) {
  const m = store.quizSolved[id];
  return m && typeof m === 'object' ? m : {};
}

function renderQuizBox() {
  const box = $('#quiz-box');
  if (!box || !app.lesson) return;
  const lesson = app.lesson;
  const solvedAll = quizPassed(lesson.id);
  const map = solvedMapFor(lesson.id);

  const questionsHtml = lesson.quiz.map((q, qi) => {
    let solvedIdx = solvedAll ? q.answer : (map[qi] != null ? map[qi] : null);
    const wrongIdx = solvedIdx == null && app.wrong[qi] != null ? app.wrong[qi] : null;

    const optionsHtml = q.options.map((opt, oi) => {
      let cls = 'quiz-option', mark = '';
      if (solvedIdx === oi) { cls += ' correct'; mark = '✓'; }
      if (wrongIdx === oi) { cls += ' wrong'; mark = '✕'; }
      const disabled = solvedIdx != null ? ' disabled' : '';
      return '<button type="button" class="' + cls + '" data-q="' + qi + '" data-i="' + oi + '"' + disabled + '>' +
        '<span class="opt-key" aria-hidden="true">' + ('ABCD'.charAt(oi) || String(oi + 1)) + '</span>' +
        '<span class="opt-text">' + esc(opt) + '</span>' +
        '<span class="opt-mark" aria-hidden="true">' + mark + '</span>' +
        '</button>';
    }).join('');

    let feedback;
    if (solvedIdx != null) {
      feedback = '<p class="quiz-feedback good">Верно!</p><div class="quiz-explain"><strong>Почему:</strong> ' + q.explain + '</div>';
    } else if (wrongIdx != null) {
      feedback = '<p class="quiz-feedback bad">Неверно. Попробуйте ещё раз — можно выбрать другой вариант.</p>';
    } else {
      feedback = '<p class="quiz-feedback">Выберите один вариант ответа.</p>';
    }

    return '<div class="quiz-q" data-q="' + qi + '">' +
      '<p class="quiz-q-title"><span class="quiz-q-num">' + pad(qi + 1) + '</span><span>' + q.q + '</span></p>' +
      '<div class="quiz-options">' + optionsHtml + '</div>' +
      feedback +
      '</div>';
  }).join('');

  box.innerHTML = questionsHtml + (solvedAll ? '<div class="quiz-done">✓ Все вопросы решены верно — тест пройден.</div>' : '');
}

function answerQuiz(qi, oi) {
  const lesson = app.lesson;
  if (!lesson || !lesson.quiz[qi]) return;
  if (quizPassed(lesson.id)) return;
  const map = solvedMapFor(lesson.id);
  if (map[qi] != null) return;
  const q = lesson.quiz[qi];

  if (oi === q.answer) {
    map[qi] = oi;
    store.quizSolved[lesson.id] = map;
    delete app.wrong[qi];
    const all = lesson.quiz.every((_, i) => map[i] != null);
    if (all) store.quiz[lesson.id] = true;
    saveStore();
    renderQuizBox();
    updateCompleteBox();
    updateChrome(lesson.id);
    if (all) toast('Тест пройден! Теперь выполните практику.');
  } else {
    app.wrong[qi] = oi;
    renderQuizBox();
    const btn = $('#quiz-box .quiz-option[data-q="' + qi + '"][data-i="' + oi + '"]');
    if (btn) btn.focus();
  }
}

/* ---------- Практика: проверка ---------- */
function makeFrame(html, w, h) {
  return new Promise(resolve => {
    const f = document.createElement('iframe');
    f.className = 'test-frame';
    f.setAttribute('aria-hidden', 'true');
    f.tabIndex = -1;
    f.title = 'Проверочный рендер';
    f.style.width = w + 'px';
    f.style.height = h + 'px';
    const box = $('#sandbox');
    if (box) box.appendChild(f);
    f.srcdoc = html;
    // Событие load у нового iframe может сработать для about:blank ещё до
    // загрузки srcdoc, поэтому ждём именно готовый документ about:srcdoc.
    const started = Date.now();
    const check = () => {
      let ready = false;
      try {
        const wdw = f.contentWindow;
        ready = !!wdw && wdw.location.href === 'about:srcdoc' &&
          !!f.contentDocument && f.contentDocument.readyState === 'complete';
      } catch (e) { ready = false; }
      if (ready || Date.now() - started > 2500) { resolve(f); return; }
      setTimeout(check, 25);
    };
    check();
  });
}

async function evaluatePractice(practice, code) {
  const html = buildDoc(code, !!practice.full);
  const desk = await makeFrame(html, 900, 700);
  let mob = null;
  try {
    if (practice.mobile) mob = await makeFrame(html, 390, 700);
    const ctx = {
      doc: desk.contentDocument,
      win: desk.contentWindow,
      mdoc: mob ? mob.contentDocument : null,
      mwin: mob ? mob.contentWindow : null,
      code: code
    };
    return practice.checks.map(ch => {
      let ok = false;
      try { ok = !!ch.test(ctx); } catch (e) { ok = false; }
      return { label: ch.label, ok: ok, hint: ch.hint || '' };
    });
  } finally {
    desk.remove();
    if (mob) mob.remove();
  }
}

function renderCheckResults(results) {
  const box = $('#check-results');
  if (!box) return;
  box.innerHTML = results.map(r =>
    '<li class="check-item ' + (r.ok ? 'ok' : 'fail') + '">' +
      '<span class="ci-icon" aria-hidden="true">' + (r.ok ? '✓' : '✕') + '</span>' +
      '<div><span class="ci-label">' + esc(r.label) + '</span>' +
      (r.ok ? '' : (r.hint ? '<span class="ci-hint">' + r.hint + '</span>' : '')) +
      '</div>' +
    '</li>'
  ).join('');
}

async function runCheckClick() {
  if (!app.lesson || app.checking) return;
  const lesson = app.lesson;
  const id = lesson.id;
  captureEditor();
  const code = { html: app.code.html || '', css: app.code.css || '', js: app.code.js || '' };
  const token = ++app.checkToken;
  app.checking = true;
  const btn = $('#btn-check');
  if (btn) { btn.disabled = true; btn.textContent = 'Проверяю…'; }

  let results = [];
  try {
    results = await evaluatePractice(lesson.practice, code);
  } catch (e) {
    results = lesson.practice.checks.map(ch => ({ label: ch.label, ok: false, hint: 'Проверка не смогла выполнить код. Проверьте синтаксис и попробуйте снова.' }));
  }
  if (token !== app.checkToken || !app.lesson || app.lesson.id !== id) return;

  app.checking = false;
  const btnNow = $('#btn-check');
  if (btnNow) { btnNow.disabled = false; btnNow.textContent = 'Проверить задание'; }

  renderCheckResults(results);
  const allOk = results.every(r => r.ok);
  const was = !!store.practice[id];
  store.practice[id] = allOk;
  if (allOk !== was) saveStore();
  updateCompleteBox();
  updateChrome(id);

  if (allOk) toast(was ? 'Всё верно — задание по-прежнему засчитано.' : 'Задание выполнено! Все проверки пройдены.');
  else toast('Пока не всё: посмотрите подсказки под заданием.');
}

/* ---------- Завершение урока ---------- */
function updateCompleteBox() {
  const box = $('#complete-box');
  if (!box || !app.lesson) return;
  const lesson = app.lesson;
  const done = isDone(lesson.id);
  const qOk = quizPassed(lesson.id);
  const pOk = practicePassed(lesson.id);
  const idx = lessonIndex(lesson.id);
  const next = LESSONS[idx + 1] || null;

  if (done) {
    box.className = 'complete-box done';
    if (next) {
      box.innerHTML = '<h2 class="complete-title">✓ Урок пройден</h2>' +
        '<p class="complete-text">Отлично! Следующий шаг — «' + esc(next.title) + '».</p>' +
        '<div class="complete-actions">' +
          '<button class="btn btn-primary" type="button" data-goto="' + next.id + '">Следующий урок →</button>' +
        '</div>';
      return;
    }
    const exBest = store.exam && store.exam.best > 0 ? store.exam : null;
    const examTotal = EXAM.questions.length;
    let examNote;
    if (exBest) {
      if (examPassed()) examNote = 'Итоговая проверка уже пройдена: лучший результат ' + exBest.best + ' из ' + (exBest.bestTotal || examTotal) + '.';
      else examNote = 'Лучший результат итоговой проверки: ' + exBest.best + ' из ' + (exBest.bestTotal || examTotal) + ' — порог ' + EXAM.pass + ' пока не достигнут.';
    } else {
      examNote = 'Самое время проверить знания: ' + examTotal + ' ' + plural(examTotal, 'вопрос', 'вопроса', 'вопросов') + ' по всему курсу, порог — ' + EXAM.pass + ' из ' + examTotal + '.';
    }
    box.innerHTML = '<h2 class="complete-title">✓ Урок пройден</h2>' +
      '<p class="complete-text">Это был последний урок курса. Поздравляем: вы прошли путь от первой страницы до проекта! ' + examNote + '</p>' +
      '<div class="complete-actions">' +
        '<button class="btn btn-primary" type="button" data-exam>Итоговая проверка знаний →</button>' +
        '<button class="btn btn-ghost" type="button" data-goto="' + LESSONS[0].id + '">К началу курса</button>' +
      '</div>';
    return;
  }

  const ready = qOk && pOk;
  box.className = 'complete-box';
  box.innerHTML = '<h2 class="complete-title">Завершить урок</h2>' +
    '<ul class="complete-reqs">' +
      '<li class="req' + (qOk ? ' ok' : '') + '">' + (qOk ? '✓' : '○') + ' Тест: ' + (qOk ? 'пройден' : 'не пройден') + '</li>' +
      '<li class="req' + (pOk ? ' ok' : '') + '">' + (pOk ? '✓' : '○') + ' Практика: ' + (pOk ? 'засчитана' : 'не пройдена') + '</li>' +
    '</ul>' +
    '<div class="complete-actions">' +
      '<button class="btn ' + (ready ? 'btn-coral' : 'btn-ghost') + '" type="button" data-act="complete"' + (ready ? '' : ' disabled') + '>Отметить урок пройденным</button>' +
      '<p class="complete-note">' + (ready ? 'Всё готово — закрепляйте урок.' : 'Сначала решите все вопросы теста и пройдите практику.') + '</p>' +
    '</div>';
}

function completeLesson() {
  if (!app.lesson) return;
  const id = app.lesson.id;
  if (!store.quiz[id] || !store.practice[id] || isDone(id)) return;
  store.completed.push(id);
  saveStore();
  updateChrome(id);
  updateCompleteBox();
  if (LESSONS.every(l => isDone(l.id))) toast('Курс пройден полностью! Гордимся вами.');
  else toast('Урок пройден. Отличная работа!');
}

/* ---------- Итоговая проверка знаний ---------- */
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function formatDate(ts) {
  if (!ts) return '';
  try { return new Date(ts).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }); }
  catch (e) { return ''; }
}
function examPassed() { return !!(store.exam && store.exam.best >= EXAM.pass); }
function examTotal() { return EXAM.questions.length; }
function topicLabel(topic) { return (EXAM.topics && EXAM.topics[topic]) || topic; }

function renderExam() {
  document.title = 'Итоговая проверка знаний — Код с нуля';
  const ex = store.exam || normalizeExam(null);
  const bestTotal = ex.bestTotal || examTotal();
  const chips = '<div class="exam-meta">' +
    '<span class="exam-chip">' + examTotal() + ' ' + plural(examTotal(), 'вопрос', 'вопроса', 'вопросов') + '</span>' +
    '<span class="exam-chip">Порог: ' + EXAM.pass + ' из ' + examTotal() + '</span>' +
    '<span class="exam-chip">≈ ' + (EXAM.minutes || 10) + ' минут</span>' +
    (ex.best > 0 ? '<span class="exam-chip exam-chip-best">Лучший результат: ' + ex.best + ' из ' + bestTotal + '</span>' : '') +
  '</div>';
  main.innerHTML = '<article class="lesson exam-view">' +
    '<nav class="crumbs" aria-label="Навигационная цепочка"><a href="#/">Курс</a><span aria-hidden="true">/</span><span>Итоговая проверка</span></nav>' +
    '<span class="lesson-tag">Финал курса</span>' +
    '<h1>Итоговая проверка знаний</h1>' +
    '<p class="lesson-lead">' + examTotal() + ' ' + plural(examTotal(), 'вопрос', 'вопроса', 'вопросов') + ' по HTML, CSS и JavaScript после всего курса. Проверка покажет, что действительно отложилось, и подскажет, какие уроки стоит повторить.</p>' +
    chips +
    '<div id="exam-root"></div>' +
  '</article>';
  renderExamRoot();
  updateChrome(null);
}

function examIdleHtml() {
  const total = examTotal();
  const remaining = LESSONS.filter(l => !isDone(l.id));
  const ex = store.exam || normalizeExam(null);
  const hasBest = ex.best > 0;
  const bestTotal = ex.bestTotal || total;
  let html = '';
  if (remaining.length) {
    html += '<div class="callout warn exam-note"><span class="callout-icon" aria-hidden="true">!</span><div><strong>Курс пройден не полностью:</strong> осталось ' + remaining.length + ' ' + plural(remaining.length, 'урок', 'урока', 'уроков') + '. Вопросы охватывают все модули, поэтому сначала лучше завершить обучение. ' +
      '<button class="inline-link" type="button" data-goto="' + remaining[0].id + '">Перейти к уроку «' + esc(remaining[0].title) + '»</button></div></div>';
  } else {
    html += '<div class="callout tip exam-note"><span class="callout-icon" aria-hidden="true">i</span><div><strong>Все ' + LESSONS.length + ' ' + plural(LESSONS.length, 'урок', 'урока', 'уроков') + ' пройдены.</strong> Самое время проверить, что знания удержались.</div></div>';
  }
  html += '<div class="exam-intro">' +
    '<h2>' + (hasBest ? 'Можно улучшить результат' : 'Готовы проверить себя?') + '</h2>' +
    '<p>Тест охватывает все три технологии курса: разметку, стили и поведение страницы. Каждый вопрос — с одним правильным ответом и разбором после завершения.</p>' +
    '<ul class="exam-rules">' +
      '<li>' + total + ' ' + plural(total, 'вопрос', 'вопроса', 'вопросов') + ' по HTML, CSS и JavaScript; у каждого один правильный ответ.</li>' +
      '<li>Порог прохождения — ' + EXAM.pass + ' правильных ' + plural(EXAM.pass, 'ответ', 'ответа', 'ответов') + ' из ' + total + ' (' + Math.round(EXAM.pass / total * 100) + '%).</li>' +
      '<li>Во время попытки можно возвращаться к вопросам и менять ответ. Результат не показывается, пока вы не завершите проверку.</li>' +
      '<li>Порядок вопросов и вариантов ответа перемешивается при каждой новой попытке.</li>' +
      '<li>Ответы хранятся до завершения попытки: не перезагружайте страницу во время проверки.</li>' +
    '</ul>' +
    (hasBest ? '<div class="exam-best">' +
      '<div><span>Лучший результат</span><b>' + ex.best + ' из ' + bestTotal + ' · ' + Math.round(ex.best / bestTotal * 100) + '%</b></div>' +
      '<div><span>Статус</span><b class="' + (examPassed() ? 'pass' : 'fail') + '">' + (examPassed() ? 'Порог пройден' : 'Порог не пройден') + '</b></div>' +
      (ex.bestDate ? '<div><span>Дата</span><b>' + esc(formatDate(ex.bestDate)) + '</b></div>' : '') +
      '<div><span>Попыток</span><b>' + (ex.attempts || 1) + '</b></div>' +
    '</div>' : '') +
    '<div class="exam-controls"><button class="btn btn-primary" type="button" data-exam-start>' + (hasBest ? 'Пройти ещё раз' : 'Начать проверку') + ' →</button></div>' +
  '</div>';
  return html;
}

function startExam() {
  const n = examTotal();
  const order = shuffle(Array.from({ length: n }, (_, i) => i));
  app.exam = {
    order: order,
    optionOrders: order.map(qi => shuffle(EXAM.questions[qi].options.map((_, i) => i))),
    answers: new Array(n).fill(null),
    index: 0,
    finished: false,
    result: null
  };
  renderExamRoot();
  const root = $('#exam-root');
  if (root) root.scrollIntoView({ block: 'start' });
  const title = $('#exam-q-title');
  if (title) title.focus({ preventScroll: true });
}

function renderExamRoot() {
  const root = $('#exam-root');
  if (!root) return;
  if (!app.exam) { root.innerHTML = examIdleHtml(); return; }
  if (app.exam.finished) { root.innerHTML = examResultHtml(); return; }

  const st = app.exam;
  const n = st.order.length;
  const k = st.index;
  const qi = st.order[k];
  const q = EXAM.questions[qi];
  const selected = st.answers[k];
  const answeredCount = st.answers.filter(a => a != null).length;

  const dots = st.order.map((_, i) =>
    '<button type="button" class="exam-dot' + (st.answers[i] != null ? ' answered' : '') + (i === k ? ' current' : '') +
    '" data-exam-jump="' + i + '" aria-label="Вопрос ' + (i + 1) + (st.answers[i] != null ? ', ответ дан' : ', без ответа') + '"' +
    (i === k ? ' aria-current="true"' : '') + '>' + (i + 1) + '</button>'
  ).join('');

  const optionsHtml = st.optionOrders[k].map((origIdx, pos) => {
    const on = selected === origIdx;
    return '<button type="button" class="exam-option' + (on ? ' selected' : '') + '" aria-pressed="' + on + '" data-exam-opt="' + origIdx + '">' +
      '<span class="opt-key" aria-hidden="true">' + ('ABCD'.charAt(pos) || String(pos + 1)) + '</span>' +
      '<span class="opt-text">' + esc(q.options[origIdx]) + '</span>' +
      (on ? '<span class="exam-opt-check" aria-hidden="true">✓</span>' : '') +
    '</button>';
  }).join('');

  const isLast = k === n - 1;
  const nextBtn = isLast
    ? '<button class="btn btn-coral" type="button" data-exam-finish' + (answeredCount === n ? '' : ' disabled') + '>Завершить проверку</button>'
    : '<button class="btn btn-primary" type="button" data-exam-next>Далее →</button>';

  let hint;
  if (isLast && answeredCount < n) hint = 'Чтобы завершить проверку, ответьте на все вопросы. Осталось: ' + (n - answeredCount) + '. Номера без ответа отмечены в навигации выше.';
  else hint = 'Выберите ответ. К вопросу можно вернуться — ответы не проверяются до завершения проверки.';

  root.innerHTML = '<div class="exam-run">' +
    '<div class="exam-progress-row">' +
      '<span class="exam-counter">Вопрос <b>' + (k + 1) + '</b> из ' + n + '</span>' +
      '<span class="exam-answered">Отвечено: ' + answeredCount + ' из ' + n + '</span>' +
    '</div>' +
    '<div class="exam-progress" aria-hidden="true"><span style="width:' + Math.round((k + 1) / n * 100) + '%"></span></div>' +
    '<div class="exam-dots" role="group" aria-label="Переход к вопросу">' + dots + '</div>' +
    '<div class="exam-card" id="exam-card">' +
      '<span class="exam-topic topic-' + q.topic + '">' + esc(topicLabel(q.topic)) + '</span>' +
      '<h2 class="exam-q-text" id="exam-q-title" tabindex="-1">' + q.q + '</h2>' +
      '<div class="exam-options" role="group" aria-labelledby="exam-q-title">' + optionsHtml + '</div>' +
      '<div class="exam-controls">' +
        '<button class="btn btn-ghost" type="button" data-exam-prev' + (k === 0 ? ' disabled' : '') + '>← Назад</button>' +
        nextBtn +
      '</div>' +
      '<p class="exam-hint">' + hint + '</p>' +
    '</div>' +
  '</div>';
}

function selectExamOption(origIdx) {
  const st = app.exam;
  if (!st || st.finished) return;
  const k = st.index;
  const q = EXAM.questions[st.order[k]];
  if (origIdx < 0 || origIdx >= q.options.length) return;
  st.answers[k] = origIdx;
  renderExamRoot();
  const btn = $('#exam-card .exam-option[aria-pressed="true"]');
  if (btn) btn.focus({ preventScroll: true });
}

function examGoTo(index) {
  const st = app.exam;
  if (!st || st.finished) return;
  const n = st.order.length;
  st.index = Math.max(0, Math.min(n - 1, index));
  renderExamRoot();
  const card = $('#exam-card');
  if (card) card.scrollIntoView({ block: 'start' });
  const title = $('#exam-q-title');
  if (title) title.focus({ preventScroll: true });
}

function finishExam() {
  const st = app.exam;
  if (!st || st.finished) return;
  const total = st.order.length;
  if (st.answers.some(a => a == null)) {
    toast('Ответьте на все вопросы, чтобы завершить проверку.');
    return;
  }
  const byTopic = {};
  const details = [];
  let correct = 0;
  st.order.forEach((qi, k) => {
    const q = EXAM.questions[qi];
    const given = st.answers[k];
    const ok = given === q.answer;
    if (ok) correct++;
    if (!byTopic[q.topic]) byTopic[q.topic] = { correct: 0, total: 0 };
    byTopic[q.topic].total++;
    if (ok) byTopic[q.topic].correct++;
    details.push({ qi: qi, given: given, ok: ok });
  });
  const percent = Math.round(correct / total * 100);
  const passed = correct >= EXAM.pass;
  const now = Date.now();
  const ex = store.exam && typeof store.exam === 'object' ? store.exam : normalizeExam(null);
  ex.attempts = (ex.attempts || 0) + 1;
  ex.last = { correct: correct, total: total, percent: percent, passed: passed, date: now };
  if (!ex.best || correct > ex.best) {
    ex.best = correct;
    ex.bestTotal = total;
    ex.bestDate = now;
  }
  store.exam = normalizeExam(ex);
  saveStore();

  st.finished = true;
  st.result = { correct: correct, total: total, percent: percent, passed: passed, byTopic: byTopic, details: details };
  renderExamRoot();
  updateChrome(null);
  window.scrollTo(0, 0);
  toast(passed ? 'Проверка пройдена: ' + correct + ' из ' + total + '!' : 'Результат: ' + correct + ' из ' + total + '. Посмотрите разбор ошибок.');
}

function examResultHtml() {
  const st = app.exam;
  const r = st.result;
  if (!r) return '';
  const ex = store.exam || normalizeExam(null);
  const bestTotal = ex.bestTotal || r.total;
  const topicStats = Object.keys(EXAM.topics).filter(t => r.byTopic[t]).map(t => {
    const s = r.byTopic[t];
    const ok = s.correct === s.total;
    return '<span class="exam-topic-stat ' + (ok ? 'ok' : 'bad') + '">' + esc(topicLabel(t)) + ' <b>' + s.correct + '/' + s.total + '</b></span>';
  }).join('');

  const missing = Math.max(0, EXAM.pass - r.correct);
  const review = st.order.map((qi, k) => {
    const q = EXAM.questions[qi];
    const given = st.answers[k];
    const ok = given === q.answer;
    const lesson = LESSONS.find(l => l.id === q.lesson);
    let lines;
    if (ok) {
      lines = '<p class="er-line right"><span>Ваш ответ</span>' + esc(q.options[given]) + ' — верно</p>';
    } else {
      lines = '<p class="er-line wrong"><span>Ваш ответ</span>' + esc(q.options[given]) + '</p>' +
        '<p class="er-line right"><span>Правильный ответ</span>' + esc(q.options[q.answer]) + '</p>';
    }
    return '<li class="exam-review-item ' + (ok ? 'ok' : 'fail') + '">' +
      '<div class="er-head"><span class="er-num">' + pad(k + 1) + '</span><span class="exam-topic topic-' + q.topic + '">' + esc(topicLabel(q.topic)) + '</span><span class="er-mark">' + (ok ? '✓ верно' : '✕ ошибка') + '</span></div>' +
      '<p class="er-q">' + q.q + '</p>' +
      lines +
      '<p class="er-explain"><strong>Разбор:</strong> ' + q.explain + '</p>' +
      (!ok && lesson ? '<button class="mini-btn er-repeat" type="button" data-goto="' + lesson.id + '">Повторить урок «' + esc(lesson.title) + '»</button>' : '') +
    '</li>';
  }).join('');

  return '<div class="exam-result ' + (r.passed ? 'passed' : 'failed') + '">' +
    '<div class="exam-score-card">' +
      '<span class="exam-result-badge">' + (r.passed ? 'Порог пройден' : 'Порог не пройден') + '</span>' +
      '<div class="exam-score-line"><b>' + r.correct + '</b><span>из ' + r.total + '</span></div>' +
      '<p class="exam-score-text">' + r.percent + '% правильных ответов. ' + (r.passed
        ? 'Отличный результат: вы уверенно ориентируетесь в HTML, CSS и JavaScript.'
        : 'До порога не хватило ' + missing + ' ' + plural(missing, 'правильного ответа', 'правильных ответов', 'правильных ответов') + '. Посмотрите разбор ошибок и повторите отмеченные уроки — затем попробуйте ещё раз.') + '</p>' +
      '<div class="exam-topics">' + topicStats + '</div>' +
      '<div class="exam-controls">' +
        '<button class="btn btn-primary" type="button" data-exam-retry>Пройти ещё раз</button>' +
        '<a class="btn btn-ghost" href="#/">К программе курса</a>' +
      '</div>' +
      '<p class="exam-hint">Попыток всего: ' + (ex.attempts || 1) + '. Лучший результат: ' + (ex.best || r.correct) + ' из ' + bestTotal + '.</p>' +
    '</div>' +
    '<h2 class="exam-review-title">Разбор всех вопросов</h2>' +
    '<ol class="exam-review">' + review + '</ol>' +
  '</div>';
}

/* ---------- Действия ---------- */
function handleAct(act) {
  if (act === 'check') { runCheckClick(); return; }
  if (act === 'run') { renderPreview(true); toast('Код запущен в предпросмотре.'); return; }
  if (act === 'reset') { resetCode(); return; }
  if (act === 'complete') { completeLesson(); return; }
  if (act === 'ref-clear') {
    const input = $('#ref-search');
    if (input) { input.value = ''; filterRef(); input.focus(); }
  }
}

document.addEventListener('click', e => {
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;

  const goto = target.closest('[data-goto]');
  if (goto) { e.preventDefault(); goLesson(goto.getAttribute('data-goto')); return; }

  const scroll = target.closest('[data-scroll]');
  if (scroll) {
    e.preventDefault();
    const t = document.getElementById(scroll.getAttribute('data-scroll'));
    if (t) {
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
    return;
  }

  const tabBtn = target.closest('.file-tab');
  if (tabBtn) { switchTab(tabBtn.getAttribute('data-file')); return; }

  const opt = target.closest('.quiz-option');
  if (opt) { answerQuiz(Number(opt.getAttribute('data-q')), Number(opt.getAttribute('data-i'))); return; }

  const examOpen = target.closest('[data-exam]');
  if (examOpen) { e.preventDefault(); goExam(); return; }

  if (target.closest('[data-exam-start]') || target.closest('[data-exam-retry]')) { startExam(); return; }

  const examOpt = target.closest('[data-exam-opt]');
  if (examOpt) { selectExamOption(Number(examOpt.getAttribute('data-exam-opt'))); return; }

  if (target.closest('[data-exam-prev]')) { examGoTo((app.exam ? app.exam.index : 0) - 1); return; }
  if (target.closest('[data-exam-next]')) { examGoTo((app.exam ? app.exam.index : 0) + 1); return; }

  const examJump = target.closest('[data-exam-jump]');
  if (examJump) { examGoTo(Number(examJump.getAttribute('data-exam-jump'))); return; }

  if (target.closest('[data-exam-finish]')) { finishExam(); return; }

  const actEl = target.closest('[data-act]');
  if (actEl) { handleAct(actEl.getAttribute('data-act')); return; }
});

window.addEventListener('hashchange', route);
window.addEventListener('beforeunload', flushSave);
window.addEventListener('pagehide', flushSave);

/* ---------- Старт ---------- */
buildSidebar();
updateChrome(null);
route();
