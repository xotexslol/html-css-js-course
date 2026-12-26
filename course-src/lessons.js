'use strict';

// Каждая строка кода хранится отдельным элементом массива, чтобы в данных
// не встречались шаблонные литералы и случайные подстановки.
const L = (...lines) => lines.join('\n');

function labelFor(doc, id) {
  if (!id) return false;
  return Array.from(doc.querySelectorAll('label')).some(
    l => l.getAttribute('for') === id && l.textContent.trim().length > 0
  );
}

// Браузер округляет толщину рамки вниз до целых пикселей устройства
// (например, при масштабе экрана 125% рамка 2px вычисляется как 1.6px).
// Поэтому ожидаемую толщину считаем с учётом devicePixelRatio.
function borderWidth(win, cssPx) {
  const dpr = Number(win.devicePixelRatio) || 1;
  return Math.floor(cssPx * dpr) / dpr;
}
function samePx(actual, expected) {
  return Math.abs(parseFloat(actual) - expected) < 0.05;
}

const MODULES = [
  { id: 'start', num: '00', label: 'Введение', title: 'Старт', desc: 'Как устроен веб, из чего состоит страница и как проходить уроки курса.' },
  { id: 'html', num: '01', label: 'Модуль 01 · HTML', title: 'HTML', desc: 'Каркас страницы: теги, текст, ссылки, списки, семантика и формы.' },
  { id: 'css', num: '02', label: 'Модуль 02 · CSS', title: 'CSS', desc: 'Оформление: селекторы, блочная модель, Flexbox, Grid и адаптивность.' },
  { id: 'js', num: '03', label: 'Модуль 03 · JavaScript', title: 'JavaScript', desc: 'Логика страницы: переменные, условия, функции, массивы, DOM и события.' },
  { id: 'proj', num: '04', label: 'Модуль 04 · Проекты', title: 'Проекты', desc: 'Два проекта с автопроверкой: список задач и адаптивное портфолио с тёмной темой.' }
];

const LESSONS = [
{
  id: 'start', module: 'start', time: '8 мин',
  title: 'Старт: как устроен веб',
  lead: 'Разберём, из чего состоит любая веб-страница, чем отличаются HTML, CSS и JavaScript — и сразу напишем первый код.',
  goals: [
    'Понимать, за что отвечают HTML, CSS и JavaScript',
    'Знать, где писать код и как открыть страницу в браузере',
    'Собрать свой первый HTML-документ и пройти автопроверку'
  ],
  theory: [
    { p: 'Любая веб-страница — это документ, который браузер получает от сервера или открывает с диска, разбирает и показывает. За то, как страница устроена, как выглядит и как реагирует на действия, отвечают три технологии.' },
    { ul: [
      '<strong>HTML</strong> — структура и содержание: заголовки, абзацы, ссылки, картинки, формы. Это скелет страницы.',
      '<strong>CSS</strong> — внешний вид: цвета, шрифты, отступы, сетки, адаптивность под разные экраны. Это оформление.',
      '<strong>JavaScript</strong> — поведение: реакция на клики, подсчёт, показ и скрытие блоков, работа с формами. Это «мышцы» страницы.'
    ]},
    { h: 'Что понадобится', p: 'Для учёбы достаточно браузера (Chrome, Edge, Firefox, Яндекс Браузер — любой) и редактора кода. Подойдёт бесплатный VS Code, Notepad++ или даже обычный Блокнот. В этом курсе редактор уже встроен в каждый урок: код можно писать и проверять прямо здесь.' },
    { p: 'Минимальная HTML-страница выглядит так:' },
    { code: { lang: 'html', caption: 'index.html', text: L(
      '<!DOCTYPE html>',
      '<html lang="ru">',
      '<head>',
      '  <meta charset="utf-8">',
      '  <title>Моя первая страница</title>',
      '</head>',
      '<body>',
      '  <h1>Привет, мир!</h1>',
      '</body>',
      '</html>'
    )}},
    { p: 'Сохраните этот текст в файл <code>index.html</code> и откройте его двойным щелчком — браузер покажет заголовок «Привет, мир!».' },
    { h: 'Как устроен каждый урок', ol: [
      '<strong>Теория</strong> — короткое объяснение с примерами кода.',
      '<strong>Самопроверка</strong> — несколько вопросов. Ошибиться можно сколько угодно раз: правильный ответ подсветится зелёным.',
      '<strong>Практика</strong> — пишете код во встроенном редакторе и нажимаете «Проверить задание». Курс сверяет результат по точным критериям и показывает, что уже работает, а что нужно поправить.'
    ]},
    { note: { kind: 'tip', text: 'Урок засчитывается, когда решены все вопросы теста и пройдены все проверки практики. Прогресс и написанный код сохраняются в этом браузере автоматически.' } }
  ],
  quiz: [
    { q: 'Что отвечает за структуру и содержание страницы?', options: ['HTML', 'CSS', 'JavaScript'], answer: 0, explain: 'HTML задаёт разметку: заголовки, абзацы, ссылки, изображения и другие элементы страницы.' },
    { q: 'Что делает JavaScript?', options: ['Описывает внешний вид элементов', 'Реагирует на действия пользователя и меняет страницу', 'Хранит разметку документа'], answer: 1, explain: 'JavaScript — язык программирования для поведения страницы: событий, расчётов, изменения содержимого.' },
    { q: 'Чем открыть готовый файл <code>index.html</code>, чтобы увидеть страницу?', options: ['Браузером', 'Текстовым редактором', 'Проводником Windows'], answer: 0, explain: 'HTML-файл отображает браузер. Текстовый редактор нужен, чтобы код редактировать.' }
  ],
  practice: {
    title: 'Первая страница',
    subtitle: 'Соберите полноценный HTML-документ и убедитесь, что автопроверка видит результат.',
    full: true,
    tabs: ['html'],
    brief: '<p>Напишите HTML-документ, который:</p><ol><li>объявляет кодировку <code>&lt;meta charset="utf-8"&gt;</code> в <code>&lt;head&gt;</code>;</li><li>содержит в <code>&lt;body&gt;</code> заголовок <code>&lt;h1&gt;</code> с точным текстом <strong>Привет, мир!</strong>;</li><li>содержит абзац <code>&lt;p&gt;</code> с любым текстом длиной не меньше 10 символов.</li></ol><p>Всё остальное — заголовок вкладки, язык документа — уже есть в заготовке.</p>',
    starter: {
      html: L(
        '<!DOCTYPE html>',
        '<html lang="ru">',
        '<head>',
        '  <meta charset="utf-8">',
        '  <title>Первая страница</title>',
        '</head>',
        '<body>',
        '',
        '</body>',
        '</html>'
      )
    },
    checks: [
      { label: 'Указана кодировка UTF-8', hint: 'В <code>&lt;head&gt;</code> должен быть тег <code>&lt;meta charset="utf-8"&gt;</code>.', test: c => { const m = c.doc.querySelector('meta[charset]'); return !!m && (m.getAttribute('charset') || '').toLowerCase() === 'utf-8'; } },
      { label: 'Есть заголовок h1 с текстом «Привет, мир!»', hint: 'Добавьте в <code>&lt;body&gt;</code>: <code>&lt;h1&gt;Привет, мир!&lt;/h1&gt;</code>.', test: c => { const h = c.doc.querySelector('h1'); return !!h && h.textContent.trim() === 'Привет, мир!'; } },
      { label: 'Есть абзац p с текстом не короче 10 символов', hint: 'Добавьте абзац, например: <code>&lt;p&gt;Я учусь делать сайты с нуля.&lt;/p&gt;</code>.', test: c => { const p = c.doc.querySelector('body p'); return !!p && p.textContent.trim().length >= 10; } }
    ]
  }
},
{
  id: 'html-1', module: 'html', time: '15 мин',
  title: 'Первая страница: теги, элементы, атрибуты',
  lead: 'Заголовки, абзацы, списки, ссылки и изображения — базовый набор, из которого собирается почти любая страница.',
  goals: [
    'Понимать разницу между тегом, элементом и атрибутом',
    'Писать заголовки, абзацы, списки, ссылки и изображения',
    'Не путать парные и одиночные теги, следить за вложенностью'
  ],
  theory: [
    { h: 'Теги и элементы', p: 'HTML-разметка состоит из тегов. Большинство тегов парные: открывающий <code>&lt;p&gt;</code>, содержимое и закрывающий <code>&lt;/p&gt;</code>. Вместе с содержимым и атрибутами они образуют элемент. Некоторые теги одиночные — им закрывающая часть не нужна: <code>&lt;img&gt;</code>, <code>&lt;br&gt;</code>, <code>&lt;input&gt;</code>, <code>&lt;meta&gt;</code>.' },
    { p: 'Атрибуты уточняют поведение элемента и пишутся в открывающем теге парой <code>имя="значение"</code>. Например, у ссылки есть адрес <code>href</code>, у картинки — путь <code>src</code> и описание <code>alt</code>.' },
    { h: 'Скелет документа', p: 'Документ состоит из двух частей: <code>&lt;head&gt;</code> — служебная информация (кодировка, заголовок вкладки, подключение стилей) и <code>&lt;body&gt;</code> — всё, что видит пользователь. Атрибут <code>lang="ru"</code> сообщает браузеру и поисковикам язык страницы.' },
    { h: 'Текст и списки', p: 'Заголовки бывают шести уровней: <code>&lt;h1&gt;</code> — главный на странице (обычно один), <code>&lt;h2&gt;</code>–<code>&lt;h6&gt;</code> — подзаголовки по смыслу. Абзац создаётся тегом <code>&lt;p&gt;</code>. Списки бывают маркированные (<code>&lt;ul&gt;</code>) и нумерованные (<code>&lt;ol&gt;</code>); внутри них могут лежать только пункты <code>&lt;li&gt;</code>.' },
    { h: 'Ссылки и изображения', p: 'Ссылка: <code>&lt;a href="https://example.com"&gt;текст&lt;/a&gt;</code>. Чтобы открыть её в новой вкладке, добавляют <code>target="_blank"</code> и <code>rel="noopener"</code>. Изображение: <code>&lt;img src="cat.jpg" alt="Рыжий кот"&gt;</code>. Атрибут <code>alt</code> показывается, если картинка не загрузилась, и озвучивается программами для незрячих.' },
    { code: { lang: 'html', caption: 'пример разметки', text: L(
      '<h1>Мой первый сайт</h1>',
      '<p>Я учусь <strong>верстать</strong> с нуля.</p>',
      '',
      '<ul>',
      '  <li>HTML — структура</li>',
      '  <li>CSS — оформление</li>',
      '  <li>JavaScript — поведение</li>',
      '</ul>',
      '',
      '<a href="https://developer.mozilla.org/ru/" target="_blank" rel="noopener">Документация MDN</a>',
      '<img src="photo.jpg" alt="Учебная картинка">'
    )}},
    { note: { kind: 'warn', text: 'Следите за вложенностью: сначала закрывайте внутренние теги. Запись <code>&lt;p&gt;&lt;strong&gt;текст&lt;/p&gt;&lt;/strong&gt;</code> неверна — браузер исправит её по-своему, и результат может удивить.' } }
  ],
  quiz: [
    { q: 'Какой тег создаёт ссылку?', options: ['<a href="...">', '<link>', '<img src="...">'], answer: 0, explain: 'Ссылку создаёт тег <code>&lt;a&gt;</code> с атрибутом <code>href</code>. Тег <code>&lt;link&gt;</code> подключает внешние файлы, например стили.' },
    { q: 'Какой тег создаёт нумерованный список?', options: ['<ul>', '<ol>', '<li>'], answer: 1, explain: '<code>&lt;ol&gt;</code> (ordered list) — нумерованный список. <code>&lt;ul&gt;</code> — маркированный, <code>&lt;li&gt;</code> — один пункт списка.' },
    { q: 'Зачем изображению атрибут alt?', options: ['Чтобы задать ширину картинки', 'Чтобы показать текст, если картинка не загрузилась, и озвучить её незрячим', 'Чтобы сделать картинку ссылкой'], answer: 1, explain: 'alt — альтернативное текстовое описание изображения. Оно нужно и для доступности, и для поисковиков.' },
    { q: 'Какой тег содержит видимое содержимое страницы?', options: ['<head>', '<body>', '<meta>'], answer: 1, explain: 'Всё видимое размещается в <code>&lt;body&gt;</code>. В <code>&lt;head&gt;</code> лежит служебная информация.' }
  ],
  practice: {
    title: 'Страница о себе',
    subtitle: 'Соберите фрагмент страницы из заголовка, абзаца, списка, ссылки и картинки.',
    tabs: ['html'],
    brief: '<p>Создайте фрагмент страницы, в котором есть:</p><ol><li>заголовок <code>&lt;h1&gt;</code> с именем или темой (не короче 2 символов);</li><li>абзац <code>&lt;p&gt;</code> с текстом не короче 20 символов;</li><li>маркированный список <code>&lt;ul&gt;</code> минимум из трёх непустых пунктов <code>&lt;li&gt;</code>;</li><li>ссылка <code>&lt;a&gt;</code> с адресом <code>https://developer.mozilla.org/ru/</code> и текстом <code>MDN</code>;</li><li>изображение <code>&lt;img&gt;</code> с непустым <code>src</code> и атрибутом <code>alt</code> длиной от 3 символов (адрес картинки уже в заготовке — заполните только <code>alt</code>).</li></ol>',
    starter: {
      html: L(
        '<h1>Меня зовут ...</h1>',
        '<p></p>',
        '',
        '<!-- Список из трёх навыков -->',
        '',
        '<!-- Ссылка на MDN -->',
        '',
        '<img src="data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%27320%27%20height=%27180%27%3E%3Crect%20width=%27320%27%20height=%27180%27%20fill=%27%23dfe7ff%27/%3E%3Ccircle%20cx=%27250%27%20cy=%2750%27%20r=%2724%27%20fill=%27%23ffb703%27/%3E%3Cpath%20d=%27M0%20180L100%2080L170%20150L220%20110L320%20180Z%27%20fill=%27%232547e0%27/%3E%3C/svg%3E" alt="">'
      )
    },
    checks: [
      { label: 'Есть заголовок h1 не короче 2 символов', hint: 'Замените многоточие в <code>&lt;h1&gt;</code> на имя или тему.', test: c => { const h = c.doc.querySelector('h1'); return !!h && h.textContent.trim().length >= 2 && !/\.\.\.|…/.test(h.textContent); } },
      { label: 'Есть абзац p с текстом от 20 символов', hint: 'Напишите в абзаце пару предложений о себе — минимум 20 символов.', test: c => { const p = c.doc.querySelector('p'); return !!p && p.textContent.trim().length >= 20; } },
      { label: 'Список ul содержит минимум 3 непустых пункта li', hint: 'Внутри <code>&lt;ul&gt;...&lt;/ul&gt;</code> должно быть три <code>&lt;li&gt;...&lt;/li&gt;</code> с текстом.', test: c => { const lis = Array.from(c.doc.querySelectorAll('ul li')); return lis.length >= 3 && lis.every(li => li.textContent.trim().length > 0); } },
      { label: 'Ссылка ведёт на MDN и подписана «MDN»', hint: 'Например: <code>&lt;a href="https://developer.mozilla.org/ru/"&gt;MDN&lt;/a&gt;</code>.', test: c => { const a = Array.from(c.doc.querySelectorAll('a')).find(x => (x.getAttribute('href') || '').trim().replace(/\/$/, '') === 'https://developer.mozilla.org/ru'); return !!a && a.textContent.trim() === 'MDN'; } },
      { label: 'У изображения заполнен alt (от 3 символов)', hint: 'Например: <code>alt="Учебный пейзаж"</code>.', test: c => { const img = c.doc.querySelector('img'); return !!img && (img.getAttribute('src') || '').trim().length > 0 && (img.getAttribute('alt') || '').trim().length >= 3; } }
    ]
  }
},
{
  id: 'html-2', module: 'html', time: '18 мин',
  title: 'Семантика и формы',
  lead: 'Смысловые контейнеры делают страницу понятной людям, поисковикам и программам чтения с экрана. А формы позволяют пользователю вводить данные.',
  goals: [
    'Размечать страницу тегами header, nav, main, section, article, footer',
    'Собирать форму с подписями, полями и кнопкой',
    'Связывать label с полем через for и id'
  ],
  theory: [
    { h: 'Зачем нужна семантика', p: 'Тег <code>&lt;div&gt;</code> — бессмысленный контейнер: он ничего не говорит о содержимом. Смысловые теги описывают роль блока: <code>&lt;header&gt;</code> — шапка, <code>&lt;nav&gt;</code> — навигация, <code>&lt;main&gt;</code> — основное содержимое (один на страницу), <code>&lt;section&gt;</code> — раздел, <code>&lt;article&gt;</code> — самостоятельная единица (карточка, пост), <code>&lt;footer&gt;</code> — подвал. Это помогает поисковикам, скринридерам и вам самим, когда страница разрастётся.' },
    { code: { lang: 'html', caption: 'семантическая разметка', text: L(
      '<header>',
      '  <nav>',
      '    <a href="#">Главная</a>',
      '    <a href="#about">О проекте</a>',
      '  </nav>',
      '</header>',
      '',
      '<main>',
      '  <section id="about">',
      '    <h2>О проекте</h2>',
      '    <p>Учебный сайт курса «Код с нуля».</p>',
      '  </section>',
      '</main>',
      '',
      '<footer>',
      '  <p>© 2026 Учебный центр</p>',
      '</footer>'
    )}},
    { h: 'Форма и подписи', p: 'Форма собирается тегом <code>&lt;form&gt;</code>. У каждого поля должна быть понятная подпись. Тег <code>&lt;label&gt;</code> связывается с полем через атрибут <code>for</code>, совпадающий с <code>id</code> поля: клик по подписи поставит курсор в поле, а скринридер прочитает подпись вместе с полем.' },
    { code: { lang: 'html', caption: 'форма', text: L(
      '<form>',
      '  <label for="name">Имя</label>',
      '  <input id="name" type="text" placeholder="Анна" required>',
      '',
      '  <label for="email">Почта</label>',
      '  <input id="email" type="email" placeholder="you@example.ru" required>',
      '',
      '  <button type="submit">Отправить</button>',
      '</form>'
    )}},
    { p: 'У <code>&lt;input&gt;</code> много типов: <code>text</code>, <code>email</code>, <code>password</code>, <code>number</code>, <code>checkbox</code>, <code>radio</code>, <code>date</code>, <code>color</code>. Браузер сам проверит <code>email</code> и <code>required</code> перед отправкой. Радиокнопки с одинаковым <code>name</code> объединяются в группу с одним выбором. Для многострочного текста есть <code>&lt;textarea&gt;</code>, для списка — <code>&lt;select&gt;</code> с <code>&lt;option&gt;</code>.' },
    { p: 'Кнопка <code>type="submit"</code> отправляет форму, <code>type="button"</code> — просто кнопка для действий из JavaScript. Без обработчика форма с <code>submit</code> перезагрузит страницу, поэтому в следующих уроках мы научимся перехватывать отправку.' },
    { note: { kind: 'tip', text: 'У каждого поля <code>id</code> должен быть уникальным на странице, а <code>for</code> у подписи — совпадать с ним. Это самый частый источник ошибок в формах.' } }
  ],
  quiz: [
    { q: 'Какой тег обозначает основное содержимое страницы?', options: ['<main>', '<div>', '<footer>'], answer: 0, explain: '<code>&lt;main&gt;</code> содержит главное содержимое страницы и должен быть один. <code>&lt;div&gt;</code> смысла не несёт, <code>&lt;footer&gt;</code> — подвал.' },
    { q: 'Как связать подпись label с полем ввода?', options: ['for у label и такой же id у поля', 'name у label и id у поля', 'одинаковый class у обоих'], answer: 0, explain: 'Атрибут <code>for</code> у <code>&lt;label&gt;</code> должен совпадать с <code>id</code> поля.' },
    { q: 'Какой type у поля для ввода пароля?', options: ['password', 'secret', 'text'], answer: 0, explain: 'Символы поля <code>type="password"</code> скрываются точками. Типа secret в HTML нет.' },
    { q: 'Что произойдёт с формой без action и без JavaScript при нажатии кнопки submit?', options: ['Страница перезагрузится, а введённые данные пропадут', 'Браузер отправит письмо', 'Ничего не произойдёт'], answer: 0, explain: 'Без обработчика стандартная отправка перезагружает страницу. В уроке 10 мы отменим её через <code>event.preventDefault()</code>.' }
  ],
  practice: {
    title: 'Форма записи',
    subtitle: 'Соберите семантический блок записи с формой и связанными подписями.',
    tabs: ['html'],
    brief: '<p>Соберите блок записи:</p><ol><li><code>&lt;header&gt;</code> с <code>&lt;h1&gt;</code> — точный текст «Записаться на занятие»;</li><li>в <code>&lt;main&gt;</code> — форма <code>&lt;form&gt;</code> с двумя полями: почта (<code>type="email"</code>, атрибут <code>required</code>) и имя (<code>type="text"</code>);</li><li>у каждого поля должен быть свой <code>id</code>, а у подписи <code>&lt;label&gt;</code> — атрибут <code>for</code> с тем же значением и непустым текстом;</li><li>внутри формы — кнопка <code>&lt;button type="submit"&gt;</code> с текстом «Записаться»;</li><li><code>&lt;footer&gt;</code> с непустым абзацем <code>&lt;p&gt;</code>.</li></ol><p>Текст подписей и порядок полей — на ваш выбор.</p>',
    starter: {
      html: L(
        '<header>',
        '  <h1>Записаться на занятие</h1>',
        '</header>',
        '',
        '<main>',
        '  <!-- Добавьте форму с полями имени и почты -->',
        '</main>',
        '',
        '<footer>',
        '  <!-- Добавьте абзац с подписью -->',
        '</footer>'
      )
    },
    checks: [
      { label: 'В header есть h1 «Записаться на занятие»', hint: 'Проверьте точный текст заголовка: <code>&lt;h1&gt;Записаться на занятие&lt;/h1&gt;</code>.', test: c => { const h = c.doc.querySelector('header h1'); return !!h && h.textContent.trim() === 'Записаться на занятие'; } },
      { label: 'В main есть форма form', hint: 'Добавьте <code>&lt;form&gt;...&lt;/form&gt;</code> внутрь <code>&lt;main&gt;</code>.', test: c => !!c.doc.querySelector('main form') },
      { label: 'Поле email: type="email", id, required и связанный label', hint: 'Например: <code>&lt;label for="email"&gt;Почта&lt;/label&gt;&lt;input id="email" type="email" required&gt;</code>.', test: c => { const inp = c.doc.querySelector('form input[type="email"]'); return !!inp && !!inp.id && inp.hasAttribute('required') && labelFor(c.doc, inp.id); } },
      { label: 'Поле имени: type="text", id и связанный label', hint: 'Например: <code>&lt;label for="name"&gt;Имя&lt;/label&gt;&lt;input id="name" type="text"&gt;</code>.', test: c => { const inp = c.doc.querySelector('form input[type="text"]'); return !!inp && !!inp.id && labelFor(c.doc, inp.id); } },
      { label: 'В форме есть кнопка type="submit" с текстом «Записаться»', hint: 'Внутри <code>&lt;form&gt;</code> добавьте <code>&lt;button type="submit"&gt;Записаться&lt;/button&gt;</code>.', test: c => { const btn = Array.from(c.doc.querySelectorAll('form button')).find(b => (b.getAttribute('type') || 'submit').toLowerCase() === 'submit'); return !!btn && btn.textContent.trim() === 'Записаться'; } },
      { label: 'В footer есть непустой абзац p', hint: 'Добавьте в <code>&lt;footer&gt;</code> абзац, например: <code>&lt;p&gt;© 2026 Учебный центр&lt;/p&gt;</code>.', test: c => { const p = c.doc.querySelector('footer p'); return !!p && p.textContent.trim().length > 0; } }
    ]
  }
}
,
{
  id: 'css-1', module: 'css', time: '16 мин',
  title: 'CSS: подключение, селекторы, каскад',
  lead: 'CSS превращает набор тегов в оформленную страницу: задаёт цвета, шрифты, отступы и расположение блоков.',
  goals: [
    'Подключать стили к странице',
    'Выбирать элементы тегами, классами, id и вложенными селекторами',
    'Понимать, какое правило победит при конфликте'
  ],
  theory: [
    { h: 'Правило CSS', p: 'Стили описываются правилами: селектор выбирает элементы, а внутри фигурных скобок перечислены свойства и значения. Например, <code>h1 { color: #2547e0; font-size: 40px; }</code> окрасит все заголовки <code>h1</code> в синий и задаст размер 40 пикселей.' },
    { h: 'Три способа подключить стили', ol: [
      '<strong>Внешний файл</strong> — в <code>&lt;head&gt;</code> добавить <code>&lt;link rel="stylesheet" href="style.css"&gt;</code>. Лучший способ: стили хранятся отдельно и переиспользуются.',
      '<strong>Тег style</strong> — правила пишутся прямо в <code>&lt;head&gt;</code> внутри <code>&lt;style&gt;...&lt;/style&gt;</code>. В нашем тренажёре CSS подключается именно так.',
      '<strong>Атрибут style</strong> — <code>&lt;p style="color: red"&gt;</code> задаёт стиль одному элементу. Для постоянного оформления не подходит.'
    ]},
    { h: 'Селекторы', p: '<code>p</code> выбирает все абзацы по тегу. <code>.card</code> — все элементы с <code>class="card"</code>. <code>#header</code> — единственный элемент с <code>id="header"</code>. Вложенный селектор <code>.card h2</code> выбирает заголовки <code>h2</code> только внутри карточек. Можно комбинировать: <code>.btn.primary</code> — элемент с обоими классами; <code>a:hover</code> — ссылка под курсором.' },
    { p: 'Классы выбирают для повторяющегося оформления: один и тот же класс можно повесить на сколько угодно элементов. <code>id</code> должен быть уникальным на странице, его используют реже — для якорей и точечных обращений из JavaScript.' },
    { code: { lang: 'css', caption: 'style.css', text: L(
      '.card {',
      '  padding: 20px;',
      '  border: 1px solid #d9d4c7;',
      '  border-radius: 12px;',
      '}',
      '',
      '.card h2 {',
      '  color: #2547e0;',
      '  font-size: 22px;',
      '}',
      '',
      '.card p {',
      '  color: #4a515c;',
      '  line-height: 1.6;',
      '}'
    )}},
    { h: 'Каскад и специфичность', p: 'Если несколько правил задают одно свойство одному элементу, побеждает более специфичный селектор. Считайте так: <code>id</code> — вес 100, класс — 10, тег — 1. Поэтому <code>#title</code> перебивает <code>.title</code>, а <code>.title</code> перебивает <code>h1</code>. Свойство <code>!important</code> перебивает всё, но злоупотреблять им не стоит: код становится трудно поддерживать.' },
    { p: 'Некоторые свойства наследуются от родителя: <code>color</code>, <code>font-family</code>, <code>font-size</code>, <code>line-height</code>. А <code>margin</code>, <code>padding</code>, <code>border</code> не наследуются — их нужно задавать каждому элементу отдельно.' },
    { note: { kind: 'warn', text: 'Не забывайте точку перед классом: <code>.card</code> — это класс, а <code>card</code> без точки браузер ищет тег <code>&lt;card&gt;</code>, которого у вас нет.' } }
  ],
  quiz: [
    { q: 'Что означает селектор <code>.card</code>?', options: ['Элементы с class="card"', 'Тег <card>', 'Элемент с id="card"'], answer: 0, explain: 'Точка в начале — это класс. По id селектор начинался бы с решётки: <code>#card</code>.' },
    { q: 'У заголовка заданы <code>id="title"</code> и <code>class="title"</code>. Какое правило победит?</h2><code>h1 { color: red; }</code>', options: ['h1 { color: ... }', '.title { color: ... }', '#title { color: ... }'], answer: 2, explain: 'id имеет вес 100, класс — 10, тег — 1. Побеждает самое специфичное правило — с id.' },
    { q: 'Как подключить отдельный файл стилей style.css?', options: ['<link rel="stylesheet" href="style.css">', '<style src="style.css"></style>', '<script src="style.css"></script>'], answer: 0, explain: 'Внешние стили подключают в <code>&lt;head&gt;</code> тегом <code>&lt;link&gt;</code> с атрибутами <code>rel="stylesheet"</code> и <code>href</code>.' },
    { q: 'Какое свойство наследуется от родителя по умолчанию?', options: ['color', 'margin', 'border'], answer: 0, explain: 'Цвет текста и параметры шрифта наследуются. Отступы и рамки — нет.' }
  ],
  practice: {
    title: 'Стилизуем карточку',
    subtitle: 'Оформите готовую разметку только средствами CSS — по точным значениям из задания.',
    tabs: ['html', 'css'],
    brief: '<p>Не меняя HTML, опишите стили в файле CSS:</p><ol><li><code>.card</code> — цвет фона <code>#eef1ff</code>, внутренние отступы <code>24px</code> со всех сторон, скругление углов <code>16px</code>;</li><li><code>.card-title</code> — цвет текста <code>#2547e0</code>;</li><li><code>.card-text</code> — размер шрифта <code>18px</code>, межстрочный интервал <code>1.5</code>.</li></ol>',
    starter: {
      html: L(
        '<article class="card">',
        '  <h2 class="card-title">HTML</h2>',
        '  <p class="card-text">Язык разметки, который задаёт структуру страницы.</p>',
        '</article>'
      ),
      css: '/* Напишите стили для .card, .card-title и .card-text */\n'
    },
    checks: [
      { label: 'Карточка: фон #eef1ff, padding 24px, скругление 16px', hint: 'Для <code>.card</code> задайте <code>background: #eef1ff; padding: 24px; border-radius: 16px;</code>.', test: c => { const el = c.doc.querySelector('.card'); if (!el) return false; const s = c.win.getComputedStyle(el); return s.backgroundColor === 'rgb(238, 241, 255)' && s.paddingTop === '24px' && s.paddingLeft === '24px' && s.borderRadius === '16px'; } },
      { label: 'Заголовок .card-title цвета #2547e0', hint: 'Добавьте <code>.card-title { color: #2547e0; }</code>.', test: c => { const el = c.doc.querySelector('.card-title'); return !!el && c.win.getComputedStyle(el).color === 'rgb(37, 71, 224)'; } },
      { label: 'Текст .card-text: 18px и межстрочный интервал 1.5', hint: 'Добавьте <code>.card-text { font-size: 18px; line-height: 1.5; }</code>.', test: c => { const el = c.doc.querySelector('.card-text'); if (!el) return false; const s = c.win.getComputedStyle(el); return s.fontSize === '18px' && Math.abs(parseFloat(s.lineHeight) - 27) < 0.6; } }
    ]
  }
},
{
  id: 'css-2', module: 'css', time: '18 мин',
  title: 'Блочная модель и размеры',
  lead: 'Каждый элемент на странице — прямоугольник из содержимого, внутренних отступов, рамки и внешних отступов. Научимся управлять его размером точно.',
  goals: [
    'Понимать, из чего складывается размер блока',
    'Управлять отступами margin и padding и рамкой border',
    'Рассчитывать ширину через box-sizing: border-box и центрировать блок'
  ],
  theory: [
    { h: 'Четыре слоя блока', p: 'Любой элемент — это прямоугольник из четырёх слоёв. Изнутри наружу: <strong>content</strong> — содержимое (текст или картинка), <strong>padding</strong> — внутренний отступ от содержимого до рамки, <strong>border</strong> — рамка, <strong>margin</strong> — внешний отступ между этим блоком и соседними.' },
    { p: '<code>padding</code> и <code>margin</code> часто задают сокращённо. <code>padding: 20px</code> — со всех сторон. <code>padding: 10px 20px</code> — сверху и снизу 10px, слева и справа 20px. <code>padding: 10px 20px 30px</code> — сверху 10px, по бокам 20px, снизу 30px. Четыре значения перечисляют по часовой стрелке: верх, право, низ, лево.' },
    { code: { lang: 'css', caption: 'отступы и рамка', text: L(
      '.box {',
      '  padding: 24px;            /* внутри */',
      '  border: 2px solid #2547e0;',
      '  border-radius: 16px;',
      '  margin: 32px auto;        /* снаружи, по центру */',
      '}'
    )}},
    { h: 'box-sizing: border-box', p: 'По умолчанию действует <code>content-box</code>: свойство <code>width</code> задаёт ширину только содержимого, а <code>padding</code> и <code>border</code> добавляются сверху. Блок с <code>width: 360px; padding: 24px; border: 2px</code> займёт 360 + 48 + 4 = 412px. Если задать <code>box-sizing: border-box</code>, <code>width</code> станет полной шириной блока, включая отступы и рамку — тот же блок займёт ровно 360px. Поэтому в начале стилей часто пишут <code>* { box-sizing: border-box; }</code>.' },
    { p: 'Блок с заданной шириной центрируют по горизонтали через <code>margin: 0 auto</code>: браузер сам делит свободное место слева и справа поровну. Свойство <code>max-width</code> ограничивает ширину на больших экранах, но позволяет блоку сжиматься на маленьких.' },
    { h: 'Единицы и display', p: 'Размеры задают в <code>px</code>, процентах от родителя, <code>rem</code> (от базового размера шрифта, обычно 16px), <code>vw</code> и <code>vh</code> (от ширины и высоты окна). Свойство <code>display</code> определяет поведение элемента: <code>block</code> занимает всю доступную ширину с новой строки, <code>inline</code> идёт в строке текста, <code>inline-block</code> — в строке, но с размерами, <code>none</code> — полностью скрывает элемент.' },
    { note: { kind: 'tip', text: 'Если блок шире родителя или вылезает за экран, первым делом проверьте <code>box-sizing</code> и сумму <code>width + padding + border</code>.' } }
  ],
  quiz: [
    { q: 'Что задаёт свойство padding?', options: ['Внутренний отступ от содержимого до рамки', 'Внешний отступ до соседних блоков', 'Толщину рамки'], answer: 0, explain: 'padding — внутренний отступ. Внешний отступ — это margin, толщина рамки — border.' },
    { q: 'Как отцентрировать блок с заданной шириной по горизонтали?', options: ['margin: 0 auto;', 'text-align: center;', 'padding: auto;'], answer: 0, explain: 'При заданной ширине <code>margin: 0 auto</code> делит свободное место слева и справа поровну.' },
    { q: 'Что означает box-sizing: border-box?', options: ['width включает padding и border', 'width задаёт только внутренний отступ', 'Отступы и рамки перестают занимать место'], answer: 0, explain: 'При border-box заявленная ширина — это полная ширина блока вместе с отступами и рамкой.' },
    { q: 'Что задаёт запись margin: 10px 20px 30px?', options: ['Верх 10px, бока 20px, низ 30px', 'Верх 10px, право 20px, низ 30px, лево 10px', 'Все стороны 10px, затем 20px и 30px'], answer: 0, explain: 'Три значения: первое — верх, второе — лево и право, третье — низ.' }
  ],
  practice: {
    title: 'Карточка с точными размерами',
    subtitle: 'Добейтесь, чтобы ширина блока с отступами и рамкой была ровно 360px, а сам блок стоял по центру.',
    tabs: ['html', 'css'],
    brief: '<p>Оформите карточку по точным размерам:</p><ol><li><code>.card</code>: <code>box-sizing: border-box</code>, <code>width: 360px</code>, <code>padding: 24px</code>, <code>border: 2px solid #2547e0</code>, <code>border-radius: 16px</code>, <code>margin: 32px auto</code>;</li><li><code>.card h2</code>: внешние отступы <code>0 0 8px</code> (сверху 0, снизу 8px).</li></ol><p>Ширина 360px должна включать внутренние отступы и рамку.</p>',
    starter: {
      html: L(
        '<div class="card">',
        '  <h2>Курс HTML</h2>',
        '  <p>12 уроков и практика в каждом.</p>',
        '</div>'
      ),
      css: '/* Ваши стили */\n'
    },
    checks: [
      { label: 'Ширина карточки ровно 360px с учётом padding и border', hint: 'Добавьте <code>.card { box-sizing: border-box; width: 360px; }</code>.', test: c => { const el = c.doc.querySelector('.card'); if (!el) return false; const s = c.win.getComputedStyle(el); return s.boxSizing === 'border-box' && Math.round(el.getBoundingClientRect().width) === 360 && s.width === '360px'; } },
      { label: 'Внутренние отступы 24px со всех сторон', hint: 'Задайте <code>padding: 24px;</code>.', test: c => { const el = c.doc.querySelector('.card'); if (!el) return false; const s = c.win.getComputedStyle(el); return s.paddingTop === '24px' && s.paddingRight === '24px' && s.paddingBottom === '24px' && s.paddingLeft === '24px'; } },
      { label: 'Рамка 2px solid #2547e0 и скругление 16px', hint: 'Задайте <code>border: 2px solid #2547e0; border-radius: 16px;</code>.', test: c => { const el = c.doc.querySelector('.card'); if (!el) return false; const s = c.win.getComputedStyle(el); return samePx(s.borderTopWidth, borderWidth(c.win, 2)) && s.borderTopStyle === 'solid' && s.borderTopColor === 'rgb(37, 71, 224)' && s.borderRadius === '16px'; } },
      { label: 'Карточка стоит по центру по горизонтали', hint: 'Добавьте <code>margin: 32px auto;</code> — auto делит свободное место поровну.', test: c => { const el = c.doc.querySelector('.card'); if (!el) return false; const s = c.win.getComputedStyle(el); const l = parseFloat(s.marginLeft), r = parseFloat(s.marginRight); const rect = el.getBoundingClientRect(); const center = rect.left + rect.width / 2; const viewport = c.doc.documentElement.clientWidth; return l > 0 && Math.abs(l - r) < 0.6 && Math.abs(center - viewport / 2) <= 2; } },
      { label: 'У заголовка h2 отступы сверху 0, снизу 8px', hint: 'Добавьте <code>.card h2 { margin: 0 0 8px; }</code>.', test: c => { const el = c.doc.querySelector('.card h2'); if (!el) return false; const s = c.win.getComputedStyle(el); return s.marginTop === '0px' && s.marginBottom === '8px'; } }
    ]
  }
},
{
  id: 'css-3', module: 'css', time: '20 мин',
  title: 'Flexbox: выстраиваем элементы в ряд',
  lead: 'Flexbox решает главную задачу вёрстки — аккуратно расположить элементы в строке или колонке и выровнять их.',
  goals: [
    'Включать flex-контейнер и управлять направлением',
    'Распределять элементы через justify-content и выравнивать через align-items',
    'Задавать промежутки через gap и растягивать элементы через flex: 1'
  ],
  theory: [
    { h: 'Контейнер и элементы', p: 'Flexbox включается свойством <code>display: flex</code> у родителя. Его прямые дочерние элементы становятся flex-элементами и выстраиваются в строку. Ось строки называется главной; свойство <code>flex-direction: column</code> меняет её на вертикальную и ставит элементы друг под другом.' },
    { h: 'Выравнивание', p: '<code>justify-content</code> распределяет элементы по главной оси: <code>flex-start</code> — к началу, <code>center</code> — по центру, <code>flex-end</code> — к концу, <code>space-between</code> — первый к началу, последний к концу, остальные равномерно между ними, <code>space-around</code> и <code>space-evenly</code> — с равными промежутками. <code>align-items</code> выравнивает по поперечной оси: <code>stretch</code> (по умолчанию — растянуть по высоте), <code>center</code>, <code>flex-start</code>, <code>flex-end</code>.' },
    { p: '<code>gap</code> задаёт промежуток между элементами — это удобнее, чем margin у каждого. <code>flex-wrap: wrap</code> разрешает переносить элементы на новую строку, если им не хватает места. У дочерних элементов <code>flex: 1</code> заставляет их делить свободное место и растягиваться.' },
    { code: { lang: 'css', caption: 'шапка на flex', text: L(
      '.header {',
      '  display: flex;',
      '  justify-content: space-between;',
      '  align-items: center;',
      '  gap: 16px;',
      '  padding: 20px 32px;',
      '  background: #111a2e;',
      '  color: #ffffff;',
      '}',
      '',
      '.nav {',
      '  display: flex;',
      '  gap: 20px;',
      '}',
      '',
      '.header a {',
      '  color: #ffffff;',
      '  text-decoration: none;',
      '}'
    )}},
    { note: { kind: 'tip', text: 'Flexbox — инструмент для одного измерения: строки <em>или</em> колонки. Когда нужно управлять и строками, и колонками одновременно, используют CSS Grid — о нём следующий урок.' } }
  ],
  quiz: [
    { q: 'Какое свойство превращает элемент во flex-контейнер?', options: ['display: flex', 'flex: 1', 'position: flex'], answer: 0, explain: 'Flex-контейнер включается через <code>display: flex</code> (или <code>inline-flex</code>). <code>flex: 1</code> — свойство дочернего элемента.' },
    { q: 'Как разнести элементы по разным краям строки: первый слева, последний справа?', options: ['justify-content: space-between', 'align-items: center', 'gap: auto'], answer: 0, explain: '<code>space-between</code> прижимает первый элемент к началу, последний — к концу, а промежутки между ними делает равными.' },
    { q: 'Как выровнять элементы по вертикали по центру строки?', options: ['align-items: center', 'justify-content: center', 'text-align: center'], answer: 0, explain: 'В строке поперечная ось вертикальная, поэтому вертикальное выравнивание задаёт <code>align-items</code>.' },
    { q: 'Что делает flex: 1 у дочернего элемента?', options: ['Заставляет элемент растягиваться, деля свободное место', 'Задаёт отступ 1px', 'Включает перенос на новую строку'], answer: 0, explain: '<code>flex: 1</code> — сокращение для гибкого растягивания: элемент занимает доступную долю свободного места.' }
  ],
  practice: {
    title: 'Шапка сайта',
    subtitle: 'Соберите шапку с логотипом слева и навигацией справа — без единого лишнего отступа.',
    tabs: ['html', 'css'],
    brief: '<p>Оформите шапку по критериям:</p><ol><li><code>.header</code> — flex-контейнер, элементы по противоположным краям (<code>space-between</code>) и по центру по вертикали; внутренние отступы <code>20px 32px</code>; фон <code>#111a2e</code>;</li><li><code>.nav</code> — flex-контейнер с промежутком <code>20px</code>;</li><li>все ссылки <code>.header a</code> — белого цвета <code>#ffffff</code> и без подчёркивания.</li></ol>',
    starter: {
      html: L(
        '<header class="header">',
        '  <a class="logo" href="#">Код с нуля</a>',
        '  <nav class="nav">',
        '    <a href="#">Уроки</a>',
        '    <a href="#">Практика</a>',
        '    <a href="#">Контакты</a>',
        '  </nav>',
        '</header>'
      ),
      css: '/* Стили шапки */\n'
    },
    checks: [
      { label: '.header — flex с space-between, center, padding 20px 32px и фоном #111a2e', hint: 'Для <code>.header</code>: <code>display: flex; justify-content: space-between; align-items: center; padding: 20px 32px; background: #111a2e;</code>.', test: c => { const el = c.doc.querySelector('.header'); if (!el) return false; const s = c.win.getComputedStyle(el); return s.display === 'flex' && s.justifyContent === 'space-between' && s.alignItems === 'center' && s.paddingTop === '20px' && s.paddingLeft === '32px' && s.backgroundColor === 'rgb(17, 26, 46)'; } },
      { label: '.nav — flex с промежутком 20px', hint: 'Для <code>.nav</code>: <code>display: flex; gap: 20px;</code>.', test: c => { const el = c.doc.querySelector('.nav'); if (!el) return false; const s = c.win.getComputedStyle(el); return s.display === 'flex' && (s.columnGap === '20px' || s.gap === '20px'); } },
      { label: 'Все ссылки шапки белые и без подчёркивания', hint: 'Для <code>.header a</code>: <code>color: #ffffff; text-decoration: none;</code>.', test: c => { const links = Array.from(c.doc.querySelectorAll('.header a')); return links.length >= 4 && links.every(a => { const s = c.win.getComputedStyle(a); return s.color === 'rgb(255, 255, 255)' && s.textDecorationLine === 'none'; }); } }
    ]
  }
},
{
  id: 'css-4', module: 'css', time: '22 мин',
  title: 'Grid и адаптивность',
  lead: 'CSS Grid строит сетки из строк и колонок, а медиазапросы позволяют перестраивать страницу под ширину экрана.',
  goals: [
    'Строить сетку из равных колонок через grid-template-columns',
    'Настраивать промежутки и адаптивные колонки',
    'Перестраивать раскладку через @media (max-width: …)'
  ],
  theory: [
    { h: 'Сетка из колонок', p: 'CSS Grid — двумерная система раскладки. Свойство <code>display: grid</code> включает сетку, а <code>grid-template-columns</code> описывает колонки. Запись <code>repeat(3, 1fr)</code> создаёт три равные колонки: <code>1fr</code> означает одну долю свободного места. Строки сетка создаёт автоматически по мере наполнения.' },
    { code: { lang: 'css', caption: 'сетка карточек', text: L(
      '.cards {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, 1fr);',
      '  gap: 20px;',
      '}',
      '',
      '.card {',
      '  padding: 20px;',
      '  background: #eef1ff;',
      '  border-radius: 12px;',
      '}',
      '',
      '@media (max-width: 700px) {',
      '  .cards {',
      '    grid-template-columns: 1fr;',
      '  }',
      '}'
    )}},
    { h: 'Адаптивность', p: 'Медиазапрос <code>@media (max-width: 700px) { ... }</code> применяет правила только тогда, когда ширина окна не больше 700px. Так на широком экране карточки стоят в три колонки, а на узком — в одну. Подход mobile-first делает наоборот: базовые стили пишут для узкого экрана, а через <code>@media (min-width: 700px)</code> добавляют колонки для широкого.' },
    { p: 'Часто адаптивную сетку делают вообще без медиазапросов: <code>grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))</code>. Браузер сам добавляет колонки, пока каждая шире 220px, и переносит остальные на следующую строку.' },
    { p: 'Для адаптивных размеров полезны относительные единицы: <code>%</code>, <code>rem</code>, <code>vw</code>, а также функции <code>min()</code>, <code>max()</code> и <code>clamp(минимум, гибкое значение, максимум)</code>. Контейнер обычно ограничивают через <code>max-width</code> и центрируют через <code>margin: 0 auto</code>.' },
    { note: { kind: 'tip', text: 'В предпросмотре этого тренажёра окно узкое, поэтому медиазапрос для 700px сработает уже в предпросмотре. Автопроверка отдельно смотрит широкий экран (900px) и узкий (390px) — так она видит обе версии.' } }
  ],
  quiz: [
    { q: 'Что делает grid-template-columns: repeat(3, 1fr)?', options: ['Создаёт три равные колонки', 'Создаёт три строки', 'Добавляет три отступа'], answer: 0, explain: '<code>repeat(3, 1fr)</code> повторяет колонку шириной в одну долю три раза — получаются три равные колонки.' },
    { q: 'Какое правило применит стили только на экранах шириной до 700px?', options: ['@media (max-width: 700px) { ... }', '@media (min-width: 700px) { ... }', '@screen max 700px { ... }'], answer: 0, explain: '<code>max-width: 700px</code> означает «ширина не больше 700px». <code>min-width</code> — наоборот, от 700px и шире.' },
    { q: 'Что означает единица 1fr?', options: ['Одну долю свободного пространства', '1 пиксель', '1% ширины экрана'], answer: 0, explain: 'fr — fraction, доля свободного места в сетке. <code>1fr 1fr</code> делит ширину пополам.' },
    { q: 'Чем gap в Grid удобнее margin у карточек?', options: ['gap задаёт промежуток только между элементами, без отступов по краям', 'gap задаёт внутренние отступы карточки', 'Ничем, это одно и то же'], answer: 0, explain: '<code>gap</code> добавляет промежуток только между соседними элементами сетки или flex-контейнера — края остаются ровными.' }
  ],
  practice: {
    title: 'Адаптивная сетка карточек',
    subtitle: 'Три колонки на широком экране и одна — на узком. Проверка увидит обе версии.',
    tabs: ['html', 'css'],
    mobile: true,
    brief: '<p>Соберите адаптивную сетку:</p><ol><li><code>.cards</code> — grid из трёх равных колонок: <code>grid-template-columns: repeat(3, 1fr)</code>, промежуток <code>20px</code>;</li><li><code>.card</code> — фон <code>#eef1ff</code>, внутренние отступы <code>20px</code>, скругление <code>12px</code>;</li><li>на экранах шириной <code>700px</code> и меньше (через <code>@media (max-width: 700px)</code>) сетка должна перестраиваться в одну колонку.</li></ol><p>Проверка смотрит на широкий экран (900px) и на узкий (390px).</p>',
    starter: {
      html: L(
        '<div class="cards">',
        '  <article class="card"><h3>HTML</h3><p>Структура страницы</p></article>',
        '  <article class="card"><h3>CSS</h3><p>Оформление</p></article>',
        '  <article class="card"><h3>JavaScript</h3><p>Поведение</p></article>',
        '  <article class="card"><h3>Flexbox</h3><p>Выравнивание в строке</p></article>',
        '  <article class="card"><h3>Grid</h3><p>Сетки из колонок</p></article>',
        '  <article class="card"><h3>Адаптивность</h3><p>Подстройка под экран</p></article>',
        '</div>'
      ),
      css: '/* Стили сетки и медиазапрос */\n'
    },
    checks: [
      { label: 'На широком экране .cards — grid из трёх равных колонок', hint: 'Для <code>.cards</code>: <code>display: grid; grid-template-columns: repeat(3, 1fr);</code>.', test: c => { const el = c.doc.querySelector('.cards'); if (!el) return false; const s = c.win.getComputedStyle(el); const cols = s.gridTemplateColumns.split(' ').filter(Boolean); return s.display === 'grid' && cols.length === 3 && Math.max.apply(null, cols.map(parseFloat)) - Math.min.apply(null, cols.map(parseFloat)) < 1; } },
      { label: 'Промежуток между карточками 20px', hint: 'Добавьте <code>gap: 20px;</code> для <code>.cards</code>.', test: c => { const el = c.doc.querySelector('.cards'); if (!el) return false; const s = c.win.getComputedStyle(el); return s.columnGap === '20px' && s.rowGap === '20px'; } },
      { label: 'Карточка .card: фон #eef1ff, padding 20px, скругление 12px', hint: 'Для <code>.card</code>: <code>background: #eef1ff; padding: 20px; border-radius: 12px;</code>.', test: c => { const el = c.doc.querySelector('.card'); if (!el) return false; const s = c.win.getComputedStyle(el); return s.backgroundColor === 'rgb(238, 241, 255)' && s.paddingTop === '20px' && s.paddingLeft === '20px' && s.borderRadius === '12px'; } },
      { label: 'На узком экране 390px сетка в одну колонку', hint: 'Добавьте <code>@media (max-width: 700px) { .cards { grid-template-columns: 1fr; } }</code>.', test: c => { if (!c.mwin) return false; const el = c.mdoc.querySelector('.cards'); if (!el) return false; const s = c.mwin.getComputedStyle(el); const cols = s.gridTemplateColumns.split(' ').filter(Boolean); const cards = c.mdoc.querySelectorAll('.cards .card'); const stacked = cards.length > 1 && cards[1].getBoundingClientRect().top >= cards[0].getBoundingClientRect().bottom - 1; return s.display === 'grid' && cols.length === 1 && stacked; } }
    ]
  }
}
,
{
  id: 'js-1', module: 'js', time: '18 мин',
  title: 'JavaScript: переменные, типы, условия',
  lead: 'Первый шаг в программировании — научиться хранить значения, сравнивать их и принимать решения в коде.',
  goals: [
    'Объявлять переменные через const и let',
    'Различать строки, числа и логические значения, собирать шаблонные строки',
    'Писать условия if / else и сравнивать через ==='
  ],
  theory: [
    { h: 'Переменные', p: 'Переменная — это имя для значения. <code>const</code> объявляет переменную, которую нельзя переприсвоить, <code>let</code> — изменяемую. По умолчанию используйте <code>const</code>, а <code>let</code> — только когда значение действительно будет меняться. Ключевое слово <code>var</code> из старых учебников лучше не использовать.' },
    { code: { lang: 'js', caption: 'переменные и шаблонные строки', text: L(
      'const name = "Анна";',
      'let points = 10;',
      'points = points + 5; // 15',
      '',
      'console.log(`Привет, ${name}! У тебя ${points} баллов.`);',
      '',
      'if (points >= 15) {',
      '  console.log("Отличный результат!");',
      '} else {',
      '  console.log("Попробуй ещё раз.");',
      '}'
    )}},
    { h: 'Типы данных', p: 'Основные типы: <code>string</code> — строка в кавычках, <code>number</code> — число, <code>boolean</code> — <code>true</code> или <code>false</code>, <code>undefined</code> — значение не задано, <code>null</code> — намеренное отсутствие значения. Массивы и объекты — составные типы, о них в следующем уроке. Оператор <code>typeof</code> подскажет тип: <code>typeof 42</code> вернёт <code>"number"</code>.' },
    { p: 'Строки можно склеивать знаком <code>+</code>, но удобнее шаблонные строки в обратных кавычках: <code>`Итого: ${total} руб.`</code>. Внутри <code>${...}</code> можно писать любое выражение, и оно подставится в строку. Обратите внимание: обратная кавычка — это клавиша слева от цифры 1, а не обычная кавычка.' },
    { h: 'Операторы и условия', p: 'Арифметика: <code>+</code>, <code>-</code>, <code>*</code>, <code>/</code>, остаток от деления <code>%</code>. Для сравнения используйте строгое равенство <code>===</code> и неравенство <code>!==</code>, а также <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code>. Нестрогое <code>==</code> приводит типы: <code>"5" == 5</code> даёт <code>true</code>, а <code>"5" === 5</code> — <code>false</code>. Логические операторы: <code>&amp;&amp;</code> (и), <code>||</code> (или), <code>!</code> (не).' },
    { p: 'Конструкция <code>if (условие) { ... } else if (другое условие) { ... } else { ... }</code> выполняет ветку, условие которой истинно. Короткий вариант — тернарный оператор: <code>age &gt;= 18 ? "взрослый" : "ребёнок"</code>.' },
    { p: 'Вывод в консоль: <code>console.log(значение)</code>. В браузере консоль открывается клавишей F12 на вкладке Console, а в нашем тренажёре она видна прямо под предпросмотром.' },
    { note: { kind: 'warn', text: 'Не путайте <code>=</code> и <code>===</code>: одно присваивает значение, другое сравнивает. В условии <code>if (x = 5)</code> — ошибка, которая не выдаст себя сразу.' } }
  ],
  quiz: [
    { q: 'Чем объявить переменную, которую потом нужно изменить?', options: ['let', 'const', 'fixed'], answer: 0, explain: '<code>let</code> позволяет переприсваивать значение. <code>const</code> после объявления изменить нельзя.' },
    { q: 'Что выведет <code>console.log(2 + "2")</code>?', options: ['4', '"22" — строку', 'Ошибку'], answer: 1, explain: 'Если один из операндов — строка, <code>+</code> выполняет конкатенацию: число 2 превращается в строку и склеивается с "2".' },
    { q: 'Чем строгое сравнение === отличается от нестрогого ==?', options: ['=== сравнивает и значение, и тип', '=== сравнивает только значения', 'Разницы нет'], answer: 0, explain: '<code>===</code> не приводит типы: <code>"5" === 5</code> — это <code>false</code>. Поэтому в коде выбирают строгое сравнение.' },
    { q: 'Какое значение вернёт <code>typeof true</code>?', options: ['"boolean"', '"bool"', '"true"'], answer: 0, explain: '<code>typeof</code> возвращает строку с названием типа: для логических значений это <code>"boolean"</code>.' }
  ],
  practice: {
    title: 'Калькулятор скидки',
    subtitle: 'Посчитайте итоговую цену и выведите результат в консоль — проверка сверит строки дословно.',
    tabs: ['js'],
    brief: '<p>Напишите скрипт расчёта скидки:</p><ol><li>объявите <code>const price = 1200;</code> и <code>let discount = 15;</code> (это проценты);</li><li>посчитайте итоговую цену по формуле <code>price * (1 - discount / 100)</code> и сохраните в <code>const total</code>;</li><li>выведите в консоль строку ровно <code>Итого: 1020 руб.</code>;</li><li>если <code>total &gt;= 1000</code>, выведите <code>Доставка бесплатная</code>, иначе — <code>Доставка 200 руб.</code>.</li></ol><p>Результат смотрите в панели «Консоль» под предпросмотром. Первая строка консоли должна быть «Итого: 1020 руб.», вторая — «Доставка бесплатная».</p>',
    starter: {
      js: L(
        '// 1. Объявите цену и скидку',
        '// 2. Посчитайте итоговую стоимость в total',
        '// 3. Выведите две строки в консоль',
        ''
      )
    },
    checks: [
      { label: 'Первая строка консоли: «Итого: 1020 руб.»', hint: 'Используйте шаблонную строку: <code>console.log(`Итого: ${total} руб.`);</code>.', test: c => c.win.__logs[0] === 'Итого: 1020 руб.' },
      { label: 'Вторая строка консоли: «Доставка бесплатная»', hint: 'После расчёта добавьте условие <code>if (total &gt;= 1000) { console.log("Доставка бесплатная"); } else { console.log("Доставка 200 руб."); }</code>.', test: c => c.win.__logs[1] === 'Доставка бесплатная' },
      { label: 'В коде есть price, discount, total и условие if', hint: 'Объявите переменные с указанными именами и проверьте <code>total</code> через <code>if</code>.', test: c => /const\s+price\s*=\s*1200/.test(c.code.js) && /(let|const)\s+discount\s*=\s*15/.test(c.code.js) && /(const|let)\s+total\s*=/.test(c.code.js) && /if\s*\(/.test(c.code.js) }
    ]
  }
},
{
  id: 'js-2', module: 'js', time: '20 мин',
  title: 'Функции, массивы и циклы',
  lead: 'Функции собирают логику в переиспользуемые блоки, а массивы с методами map, filter и reduce позволяют обрабатывать списки данных.',
  goals: [
    'Создавать функции и возвращать результат через return',
    'Перебирать массив через forEach и цикл for...of',
    'Преобразовывать массив через map, отбирать через filter и считать итог через reduce'
  ],
  theory: [
    { h: 'Функции', p: 'Функция — именованный блок кода, который можно вызывать сколько угодно раз. Параметры — её входы, <code>return</code> — выход. Если <code>return</code> нет, функция вернёт <code>undefined</code>.' },
    { code: { lang: 'js', caption: 'две формы записи функции', text: L(
      'function rub(amount) {',
      '  return amount + " ₽";',
      '}',
      '',
      'const rub = (amount) => `${amount} ₽`;',
      '',
      'console.log(rub(1500)); // 1500 ₽'
    )}},
    { p: 'Стрелочная функция из одного выражения возвращает его неявно — без <code>return</code> и фигурных скобок. Если добавить фигурные скобки, понадобится явный <code>return</code>.' },
    { h: 'Массивы', p: 'Массив хранит упорядоченный список значений: <code>const topics = ["HTML", "CSS", "JS"];</code>. Нумерация начинается с нуля: <code>topics[0]</code> — это <code>"HTML"</code>. Свойство <code>length</code> возвращает количество элементов, метод <code>push()</code> добавляет элемент в конец.' },
    { h: 'Перебор и методы', p: 'Цикл <code>for (const topic of topics) { console.log(topic); }</code> проходит по всем элементам. Классический цикл <code>for (let i = 0; i &lt; topics.length; i++) { ... }</code> даёт доступ к индексу. Метод <code>forEach</code> тоже перебирает элементы, а <code>map</code> возвращает <strong>новый</strong> массив с преобразованными значениями, <code>filter</code> — новый массив только из подходящих значений, <code>reduce</code> сворачивает массив к одному значению.' },
    { code: { lang: 'js', caption: 'map, filter, reduce', text: L(
      'const prices = [1200, 800, 1500];',
      '',
      'const expensive = prices.filter(price => price >= 1000);',
      'const withVat = prices.map(price => price * 1.2);',
      'const sum = prices.reduce((acc, price) => acc + price, 0);',
      '',
      'console.log(expensive); // [1200, 1500]',
      'console.log(withVat);   // [1440, 960, 1800]',
      'console.log(sum);       // 3500'
    )}},
    { p: 'В <code>reduce</code> второй аргумент — стартовое значение аккумулятора (здесь <code>0</code>). На каждом шаге <code>acc</code> — накопленный итог, а <code>price</code> — текущий элемент. Если не передать стартовое значение, первым аккумулятором станет первый элемент массива — легко получить неожиданный результат.' },
    { note: { kind: 'tip', text: '<code>map</code> и <code>filter</code> не меняют исходный массив, а возвращают новый. Это безопасно: старые данные остаются нетронутыми.' } }
  ],
  quiz: [
    { q: 'Что вернёт функция, в которой нет return?', options: ['undefined', '0', 'null'], answer: 0, explain: 'Без <code>return</code> функция завершается со значением <code>undefined</code>.' },
    { q: 'Какой метод создаёт новый массив, преобразуя каждый элемент?', options: ['map', 'forEach', 'filter'], answer: 0, explain: '<code>map</code> возвращает новый массив той же длины с результатами функции для каждого элемента.' },
    { q: 'Что вернёт <code>[1, 2, 3].filter(n =&gt; n &gt; 1)</code>?', options: ['[2, 3]', '[1]', '3'], answer: 0, explain: '<code>filter</code> оставляет элементы, для которых условие истинно: 2 и 3.' },
    { q: 'Какой индекс у первого элемента массива?', options: ['0', '1', 'length'], answer: 0, explain: 'Нумерация массивов в JavaScript начинается с нуля.' }
  ],
  practice: {
    title: 'Список дел',
    subtitle: 'Преобразуйте массив задач и выведите ровно четыре строки консоли.',
    tabs: ['js'],
    brief: '<p>Дан массив из трёх задач. Допишите скрипт:</p><ol><li>через <code>map</code> получите новый массив строк вида <code>1. Выучить HTML</code> (номер с единицы, точка, пробел, название);</li><li>через <code>forEach</code> выведите каждую строку в консоль;</li><li>через <code>reduce</code> посчитайте сумму длин названий (<code>task.length</code>) и выведите строку <code>Всего символов: 36</code>.</li></ol><p>В консоли должны появиться ровно четыре строки в этом порядке: три пункта и итог.</p>',
    starter: {
      js: L(
        'const tasks = ["Выучить HTML", "Разобрать CSS", "Написать JS"];',
        '',
        '// 1. map: превратите задачи в строки вида "1. Выучить HTML"',
        '// 2. forEach: выведите каждую строку в консоль',
        '// 3. reduce: посчитайте сумму длин названий и выведите "Всего символов: 36"',
        ''
      )
    },
    checks: [
      { label: 'Первые три строки — нумерованный список задач', hint: 'Например: <code>const labels = tasks.map((task, i) =&gt; `${i + 1}. ${task}`); labels.forEach(label =&gt; console.log(label));</code>.', test: c => { const logs = c.win.__logs; return logs[0] === '1. Выучить HTML' && logs[1] === '2. Разобрать CSS' && logs[2] === '3. Написать JS'; } },
      { label: 'Четвёртая строка — «Всего символов: 36», всего строк четыре', hint: 'Сумма длин: <code>tasks.reduce((sum, task) =&gt; sum + task.length, 0)</code>. Затем <code>console.log(`Всего символов: ${total}`)</code>. Лишние console.log уберите.', test: c => { const logs = c.win.__logs; return logs.length === 4 && logs[3] === 'Всего символов: 36'; } },
      { label: 'Использованы методы map, forEach и reduce', hint: 'Каждый из трёх шагов должен быть выполнен соответствующим методом: <code>.map(</code>, <code>.forEach(</code>, <code>.reduce(</code>.', test: c => /\bmap\s*\(/.test(c.code.js) && /\.forEach\s*\(/.test(c.code.js) && /\.reduce\s*\(/.test(c.code.js) && /\.map\s*\(/.test(c.code.js) }
    ]
  }
},
{
  id: 'js-3', module: 'js', time: '22 мин',
  title: 'DOM и события',
  lead: 'DOM — это дерево страницы, доступное из JavaScript. Научимся находить элементы, менять их текст и классы и реагировать на клики.',
  goals: [
    'Находить элементы через querySelector и getElementById',
    'Менять текст, классы и стили элемента',
    'Подписываться на события через addEventListener'
  ],
  theory: [
    { h: 'Что такое DOM', p: 'Когда браузер загружает HTML, он строит DOM — объектную модель документа, дерево из элементов. JavaScript видит это дерево через глобальный объект <code>document</code> и может читать и менять его: заменять текст, добавлять классы, создавать и удалять элементы.' },
    { h: 'Поиск элементов', p: '<code>document.querySelector(".card")</code> возвращает первый элемент, подходящий под CSS-селектор, а <code>document.querySelectorAll(".card")</code> — все подходящие элементы. Работают любые селекторы: <code>#count</code>, <code>p</code>, <code>.list li</code>, <code>button[type="submit"]</code>. Если ничего не найдено, <code>querySelector</code> вернёт <code>null</code>.' },
    { h: 'Изменение элемента', p: 'Свойство <code>textContent</code> читает и заменяет текст внутри элемента — это безопасный способ вставить пользовательские данные. <code>innerHTML</code> разбирает строку как HTML (с ним нужно быть осторожным). Классами управляют через <code>classList.add("active")</code>, <code>remove</code>, <code>toggle("active")</code> и проверяют через <code>contains("active")</code>. Стили можно менять через <code>el.style.color = "red"</code>, но постоянное оформление лучше описывать классами в CSS.' },
    { code: { lang: 'html', caption: 'разметка счётчика', text: L(
      '<button id="like" type="button">Нравится</button>',
      '<p>Лайков: <span id="count">0</span></p>'
    )}},
    { code: { lang: 'js', caption: 'обработчик клика', text: L(
      'let count = 0;',
      'const button = document.getElementById("like");',
      'const output = document.getElementById("count");',
      '',
      'button.addEventListener("click", () => {',
      '  count++;',
      '  output.textContent = count;',
      '});'
    )}},
    { h: 'События', p: 'Метод <code>el.addEventListener("click", () =&gt; { ... })</code> вызывает функцию при каждом клике по элементу. Другие частые события: <code>input</code> (ввод в поле), <code>submit</code> (отправка формы), <code>keydown</code> (нажатие клавиши). В функцию-обработчик браузер передаёт объект события: например, <code>event.preventDefault()</code> отменяет стандартное действие браузера.' },
    { note: { kind: 'warn', text: 'Если скрипт подключён в <code>&lt;head&gt;</code> без <code>defer</code>, элементов ещё нет в DOM, и <code>querySelector</code> вернёт <code>null</code>. В тренажёре скрипт выполняется после разметки, а в своих проектах ставьте тег script в конец body.' } }
  ],
  quiz: [
    { q: 'Как найти первый элемент с классом .btn?', options: ['document.querySelector(".btn")', 'document.getElement(".btn")', 'document.querySelectorAll(".btn")'], answer: 0, explain: '<code>querySelector</code> возвращает первый подходящий элемент. <code>querySelectorAll</code> вернул бы список всех.' },
    { q: 'Какой способ безопасно вставить текст в элемент?', options: ['el.textContent = "текст"', 'el.innerHTML = "текст"', 'el.append("textContent")'], answer: 0, explain: '<code>textContent</code> работает как обычный текст и не разбирает HTML — это безопасно для пользовательских данных.' },
    { q: 'Как подписаться на событие клика?', options: ['el.addEventListener("click", () => { ... })', 'el.onClick(() => { ... })', 'el.click = fn()'], answer: 0, explain: 'Стандартный способ — <code>addEventListener</code> с именем события и функцией-обработчиком.' },
    { q: 'Что делает <code>classList.toggle("active")</code>?', options: ['Добавляет класс, если его нет, и удаляет, если он есть', 'Только добавляет класс', 'Удаляет элемент со страницы'], answer: 0, explain: '<code>toggle</code> переключает класс: первый вызов добавит, следующий — уберёт.' }
  ],
  practice: {
    title: 'Счётчик кликов',
    subtitle: 'Оживите счётчик: число, класс и цвет должны меняться по клику.',
    tabs: ['html', 'css', 'js'],
    brief: '<p>Оживите счётчик кликов:</p><ol><li>клик по кнопке «+1» увеличивает число в <code>.counter-value</code> на 1;</li><li>если число больше 0, у <code>.counter-value</code> есть класс <code>is-positive</code>; при нуле этого класса нет;</li><li>в CSS добавьте правило <code>.is-positive { color: #2547e0; }</code> — число станет синим;</li><li>клик по «Сбросить» возвращает <code>0</code>.</li></ol><p>Проверка сама нажмёт кнопки и посмотрит на число, класс и цвет.</p>',
    starter: {
      html: L(
        '<div class="counter">',
        '  <p class="counter-value">0</p>',
        '  <button class="btn-plus" type="button">+1</button>',
        '  <button class="btn-reset" type="button">Сбросить</button>',
        '</div>'
      ),
      css: L(
        '.counter { font-family: Arial, sans-serif; padding: 20px; }',
        '.counter-value { font-size: 48px; font-weight: 700; margin: 0 0 12px; }',
        'button { padding: 8px 16px; margin-right: 8px; font-size: 16px; cursor: pointer; }',
        '',
        '/* Добавьте правило .is-positive */',
        ''
      ),
      js: L(
        '// Найдите кнопки и значение счётчика, затем добавьте обработчики click',
        ''
      )
    },
    checks: [
      { label: 'Начальное значение счётчика — 0', hint: 'Не меняйте начальный текст в <code>.counter-value</code> — там должен остаться 0.', test: c => { const v = c.doc.querySelector('.counter-value'); return !!v && v.textContent.trim() === '0'; } },
      { label: 'Клик по «+1» увеличивает значение до 1', hint: 'Найдите <code>.btn-plus</code> и добавьте обработчик <code>click</code>, который увеличивает число в <code>.counter-value</code>.', test: c => { const btn = c.doc.querySelector('.btn-plus'); const v = c.doc.querySelector('.counter-value'); if (!btn || !v) return false; btn.click(); return v.textContent.trim() === '1'; } },
      { label: 'При значении больше 0 есть класс is-positive и синий цвет #2547e0', hint: 'Добавьте <code>value.classList.toggle("is-positive", count &gt; 0)</code> и правило <code>.is-positive { color: #2547e0; }</code>.', test: c => { const v = c.doc.querySelector('.counter-value'); if (!v) return false; return v.classList.contains('is-positive') && c.win.getComputedStyle(v).color === 'rgb(37, 71, 224)'; } },
      { label: 'Второй клик по «+1» увеличивает значение до 2', hint: 'Счётчик должен хранить текущее число в переменной, а не брать его из текста один раз.', test: c => { const btn = c.doc.querySelector('.btn-plus'); const v = c.doc.querySelector('.counter-value'); if (!btn || !v) return false; btn.click(); return v.textContent.trim() === '2'; } },
      { label: 'Кнопка «Сбросить» возвращает 0 и убирает класс is-positive', hint: 'Для <code>.btn-reset</code> задайте <code>count = 0; value.textContent = "0"; value.classList.remove("is-positive");</code> (или пересчитайте через toggle).', test: c => { const btn = c.doc.querySelector('.btn-reset'); const v = c.doc.querySelector('.counter-value'); if (!btn || !v) return false; btn.click(); return v.textContent.trim() === '0' && !v.classList.contains('is-positive'); } }
    ]
  }
}
,
{
  id: 'proj-1', module: 'proj', time: '25 мин',
  title: 'Практикум: список задач',
  lead: 'Соберём мини-приложение, в котором объединяются теория и события: добавление, отметка и удаление задач.',
  goals: [
    'Обрабатывать отправку формы и отменять перезагрузку страницы',
    'Создавать элементы через document.createElement и вставлять их в список',
    'Делегировать клики через closest и event.target'
  ],
  theory: [
    { h: 'Форма без перезагрузки', p: 'По умолчанию отправка формы перезагружает страницу. Чтобы обработать данные самим, подписываются на событие <code>submit</code> и вызывают <code>event.preventDefault()</code>. Значение поля читают через <code>input.value</code>, очищают присваиванием пустой строки, а лишние пробелы по краям убирает <code>trim()</code>.' },
    { code: { lang: 'js', caption: 'добавление задачи', text: L(
      'const form = document.querySelector(".todo-form");',
      'const input = document.querySelector(".todo-input");',
      'const list = document.querySelector(".todo-list");',
      '',
      'form.addEventListener("submit", (event) => {',
      '  event.preventDefault();',
      '  const text = input.value.trim();',
      '  if (!text) return;',
      '',
      '  const item = document.createElement("li");',
      '  item.textContent = text;',
      '  list.append(item);',
      '  input.value = "";',
      '  input.focus();',
      '});'
    )}},
    { h: 'Создание элементов', p: 'Метод <code>document.createElement("li")</code> создаёт новый элемент, но он ещё не на странице. <code>list.append(item)</code> добавляет его в конец списка, <code>prepend</code> — в начало. Текст внутрь кладут через <code>textContent</code>, а вложенные элементы — через <code>append</code>. Кнопку внутри пункта создают так же: <code>document.createElement("button")</code>.' },
    { h: 'Делегирование событий', p: 'Вместо отдельного обработчика на каждую задачу вешают один обработчик на родительский список. Клик всплывает от дочернего элемента к родителю, поэтому обработчик на <code>list</code> получает клики по всем пунктам. В объекте события <code>event.target</code> — элемент, по которому кликнули. Метод <code>closest("li")</code> поднимается от него к ближайшему <code>&lt;li&gt;</code>, а <code>event.target.closest(".remove")</code> помогает понять, что нажата именно кнопка удаления.' },
    { code: { lang: 'js', caption: 'клики по списку', text: L(
      'list.addEventListener("click", (event) => {',
      '  const item = event.target.closest("li");',
      '  if (!item) return;',
      '',
      '  if (event.target.closest(".remove")) {',
      '    item.remove();',
      '  } else {',
      '    item.classList.toggle("done");',
      '  }',
      '});'
    )}},
    { note: { kind: 'tip', text: 'Пользовательский текст вставляйте через <code>textContent</code>, а не <code>innerHTML</code>. Иначе символы вроде <code>&lt;</code> превратятся в разметку, и страница сломается.' } }
  ],
  quiz: [
    { q: 'Что делает <code>event.preventDefault()</code> в обработчике submit?', options: ['Отменяет стандартную отправку и перезагрузку страницы', 'Очищает все поля формы', 'Останавливает выполнение JavaScript'], answer: 0, explain: '<code>preventDefault()</code> отменяет действие браузера по умолчанию — здесь это отправка формы и перезагрузка.' },
    { q: 'Как безопасно создать пункт списка с текстом пользователя?', options: ['createElement("li") и item.textContent = text', 'list.innerHTML += text', 'list.textContent += "<li>" + text + "</li>"'], answer: 0, explain: 'Новый элемент плюс <code>textContent</code> не разбирает пользовательский текст как HTML.' },
    { q: 'Как в обработчике <code>list.addEventListener("click", event =&gt; ...)</code> узнать, по какому элементу кликнули?', options: ['event.target', 'event.currentTarget', 'list.target'], answer: 0, explain: '<code>event.target</code> — самый вложенный элемент, по которому пришёлся клик. <code>event.currentTarget</code> — элемент, к которому привязан обработчик (список).' },
    { q: 'Что делает <code>input.value.trim()</code>?', options: ['Убирает пробелы по краям строки', 'Очищает поле ввода', 'Преобразует строку в число'], answer: 0, explain: '<code>trim()</code> возвращает копию строки без пробелов в начале и конце. Поле при этом не меняется.' }
  ],
  practice: {
    title: 'Список задач',
    subtitle: 'Допишите JavaScript: добавление задач, отметка о выполнении и удаление — всё проверяется нажатиями.',
    tabs: ['html', 'css', 'js'],
    brief: '<p>Допишите JavaScript для списка задач:</p><ol><li>при отправке <code>.todo-form</code> отмените перезагрузку через <code>event.preventDefault()</code>; если текст из поля после <code>trim()</code> пустой — ничего не делайте;</li><li>создайте <code>&lt;li&gt;</code>: внутри текст задачи и кнопка удаления <code>&lt;button type="button" class="remove" aria-label="Удалить"&gt;×&lt;/button&gt;</code>; добавьте пункт в конец <code>.todo-list</code> и очистите поле;</li><li>клик по <code>&lt;li&gt;</code> переключает класс <code>done</code>, а клик по кнопке удаления удаляет пункт;</li><li>одни пробелы в поле не должны добавлять задачу.</li></ol><p>Проверка введёт задачи, нажмёт «Добавить», переключит статус и удалит пункты.</p>',
    starter: {
      html: L(
        '<div class="todo">',
        '  <h2>Мои задачи</h2>',
        '  <form class="todo-form">',
        '    <input class="todo-input" type="text" placeholder="Новая задача" aria-label="Новая задача">',
        '    <button type="submit">Добавить</button>',
        '  </form>',
        '  <ul class="todo-list"></ul>',
        '</div>'
      ),
      css: L(
        '.todo { font-family: Arial, sans-serif; max-width: 420px; padding: 20px; }',
        '.todo h2 { margin: 0 0 12px; font-size: 22px; }',
        '.todo-form { display: flex; gap: 8px; margin-bottom: 16px; }',
        '.todo-input { flex: 1; min-width: 0; padding: 10px 12px; font-size: 16px; border: 1px solid #c9c1ae; border-radius: 8px; }',
        '.todo-form button { padding: 10px 16px; font-size: 16px; border: 0; border-radius: 8px; background: #2547e0; color: #fff; cursor: pointer; }',
        '.todo-list { list-style: none; padding: 0; margin: 0; }',
        '.todo-list li { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 12px; border: 1px solid #e2dccd; border-radius: 8px; margin-bottom: 8px; cursor: pointer; }',
        '.todo-list li.done { text-decoration: line-through; color: #7a8290; background: #f1f0ea; }',
        '.todo-list button { border: 0; background: transparent; color: #c0392b; cursor: pointer; font-size: 18px; line-height: 1; padding: 2px 4px; }',
        ''
      ),
      js: L(
        '// 1. Найдите форму, поле ввода и список',
        '// 2. Обработайте submit: создайте li с текстом и кнопкой удаления, добавьте в список, очистите поле',
        '// 3. Делегируйте клики по списку: toggle "done" и удаление по кнопке .remove',
        ''
      )
    },
    checks: [
      { label: 'Форма добавляет задачу с текстом из поля', hint: 'В обработчике <code>submit</code> создайте <code>li</code>, положите в него текст и добавьте в <code>.todo-list</code>. Не забудьте <code>event.preventDefault()</code>.', test: c => { addTodo(c, 'Купить хлеб'); const items = c.doc.querySelectorAll('.todo-list li'); return items.length === 1 && items[0].textContent.includes('Купить хлеб'); } },
      { label: 'После добавления поле ввода очищается', hint: 'В конце обработчика добавьте <code>input.value = "";</code>.', test: c => { const input = c.doc.querySelector('.todo-input'); return !!input && input.value === ''; } },
      { label: 'Внутри задачи есть кнопка удаления', hint: 'Добавьте внутрь <code>li</code> кнопку: <code>&lt;button type="button" class="remove" aria-label="Удалить"&gt;×&lt;/button&gt;</code>.', test: c => { const item = c.doc.querySelector('.todo-list li'); return !!item && !!item.querySelector('button'); } },
      { label: 'Задача из одних пробелов не добавляется', hint: 'Проверяйте <code>const text = input.value.trim(); if (!text) return;</code> до создания элемента.', test: c => { const input = c.doc.querySelector('.todo-input'); const btn = c.doc.querySelector('.todo-form button'); if (!input || !btn) return false; input.value = '   '; btn.click(); input.value = ''; return c.doc.querySelectorAll('.todo-list li').length === 1; } },
      { label: 'Клик по задаче переключает класс done', hint: 'В обработчике клика списка найдите <code>event.target.closest("li")</code> и вызовите <code>item.classList.toggle("done")</code>.', test: c => { const item = c.doc.querySelector('.todo-list li'); if (!item) return false; item.click(); const on = item.classList.contains('done'); item.click(); const off = !item.classList.contains('done'); return on && off; } },
      { label: 'Вторая задача добавляется в конец списка', hint: 'Новые пункты добавляйте через <code>list.append(item)</code> — они встанут в конец.', test: c => { addTodo(c, 'Сделать зарядку'); const items = c.doc.querySelectorAll('.todo-list li'); return items.length === 2 && items[1].textContent.includes('Сделать зарядку'); } },
      { label: 'Кнопка удаления убирает задачу из списка', hint: 'Если клик пришёлся по <code>event.target.closest(".remove")</code>, вызовите <code>item.remove()</code>.', test: c => { const list = c.doc.querySelector('.todo-list'); if (!list) return false; const btn = list.querySelector('li button'); if (!btn) return false; btn.click(); const afterFirst = list.querySelectorAll('li').length === 1; const btn2 = list.querySelector('li button'); if (!btn2) return false; btn2.click(); return afterFirst && list.querySelectorAll('li').length === 0; } }
    ]
  }
},
{
  id: 'proj-2', module: 'proj', time: '30 мин',
  title: 'Итоговый проект: страница-портфолио',
  lead: 'Соберите всё вместе: семантическая разметка, flex-шапка, адаптивная grid-сетка и переключатель тёмной темы на JavaScript.',
  goals: [
    'Применить семантические теги и вложенные селекторы',
    'Собрать flex-шапку и адаптивную сетку проектов на Grid',
    'Добавить интерактивность: переключение класса темы по клику'
  ],
  theory: [
    { h: 'План проекта', p: 'Страница-портфолио состоит из шапки, двух разделов и подвала. В шапке — имя, кнопка темы и навигация не нужна. В первом разделе — список навыков, во втором — три карточки проектов. Вся страница обёрнута в контейнер <code>.wrap</code>, который ограничивает ширину и центрирует содержимое.' },
    { p: 'Семантика: <code>&lt;header&gt;</code> для шапки, <code>&lt;main&gt;</code> для основного содержимого, внутри — два <code>&lt;section&gt;</code> с заголовками <code>&lt;h2&gt;</code>, <code>&lt;footer&gt;</code> для подвала. Карточка проекта — <code>&lt;article class="project"&gt;</code> с <code>&lt;h3&gt;</code> и абзацем.' },
    { code: { lang: 'css', caption: 'контейнер, шапка и сетка', text: L(
      '.wrap {',
      '  max-width: 960px;',
      '  margin: 0 auto;',
      '  padding: 24px 20px;',
      '}',
      '',
      '.header {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  justify-content: space-between;',
      '  align-items: center;',
      '  gap: 12px;',
      '  padding: 20px 24px;',
      '  background: #2547e0;',
      '  color: #ffffff;',
      '  border-radius: 16px;',
      '}',
      '',
      '.projects {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, 1fr);',
      '  gap: 16px;',
      '}'
    )}},
    { h: 'Адаптивность и тёмная тема', p: 'На экранах до 700px сетка перестраивается в одну колонку, а шапке разрешено переносить элементы: <code>flex-wrap: wrap</code> не даст длинному имени и кнопке вылезти за экран. Для тёмной темы достаточно переключать класс <code>dark</code> у <code>body</code>: <code>document.body.classList.toggle("dark")</code>. Цвета для тёмного состояния описываются селектором <code>body.dark { ... }</code>.' },
    { code: { lang: 'js', caption: 'переключатель темы', text: L(
      'const button = document.getElementById("theme-btn");',
      '',
      'button.addEventListener("click", () => {',
      '  document.body.classList.toggle("dark");',
      '});'
    )}},
    { code: { lang: 'css', caption: 'тёмное состояние', text: L(
      'body.dark {',
      '  background: #111a2e;',
      '  color: #f6f3ea;',
      '}'
    )}},
    { note: { kind: 'tip', text: 'Проверка смотрит на страницу в двух размерах: 900px и 390px. На широком экране проекты стоят в три колонки, на узком — в одну, а горизонтальной прокрутки нет.' } }
  ],
  quiz: [
    { q: 'Какой минимальный набор стилей делает шапку flex-контейнером с элементами по разным краям?', options: ['display: flex; justify-content: space-between;', 'display: block; text-align: center;', 'display: grid; gap: 12px;'], answer: 0, explain: '<code>display: flex</code> включает flex, а <code>justify-content: space-between</code> разносит элементы по краям.' },
    { q: 'Зачем шапке flex-wrap: wrap?', options: ['Чтобы на узком экране элементы переносились на новую строку и не вылезали за пределы', 'Чтобы элементы выстроились в колонку на широком экране', 'Чтобы убрать промежутки между элементами'], answer: 0, explain: 'Без переноса имя и кнопка могут не поместиться на 390px и вызвать горизонтальную прокрутку.' },
    { q: 'Что делает <code>document.body.classList.toggle("dark")</code>?', options: ['Добавляет класс dark, если его нет, и убирает, если он есть', 'Красит body в тёмный цвет без CSS', 'Удаляет элемент body со страницы'], answer: 0, explain: '<code>toggle</code> переключает класс. Сами цвета должны быть описаны в CSS-правиле для <code>body.dark</code>.' },
    { q: 'Сколько равных колонок создаёт <code>grid-template-columns: repeat(3, 1fr)</code>?', options: ['Три', 'Одну', 'Девять'], answer: 0, explain: '<code>repeat(3, 1fr)</code> повторяет колонку <code>1fr</code> три раза.' }
  ],
  practice: {
    title: 'Страница-портфолио',
    subtitle: 'Финальная сборка: разметка, стили и JavaScript. Проверка оценит и широкий, и узкий экран.',
    tabs: ['html', 'css', 'js'],
    mobile: true,
    brief: '<p>Соберите страницу-портфолио по критериям:</p><ol><li><strong>Структура:</strong> в <code>&lt;main&gt;</code> минимум два <code>&lt;section&gt;</code>; в первой — <code>&lt;ul&gt;</code> из трёх непустых пунктов, во второй — <code>.projects</code> с тремя <code>&lt;article class="project"&gt;</code>, у каждой есть <code>&lt;h3&gt;</code> и <code>&lt;p&gt;</code>.</li><li><strong>Контейнер <code>.wrap</code>:</strong> <code>max-width: 960px</code>, <code>margin: 0 auto</code>, <code>padding: 24px 20px</code>.</li><li><strong>Шапка <code>.header</code>:</strong> flex, <code>justify-content: space-between</code>, <code>align-items: center</code>, <code>flex-wrap: wrap</code>, <code>gap: 12px</code>, <code>padding: 20px 24px</code>, фон <code>#2547e0</code>, текст <code>#ffffff</code>. Кнопка <code>#theme-btn</code>: белый текст <code>#ffffff</code>, прозрачный фон, рамка <code>1px solid #ffffff</code>, скругление <code>8px</code>, <code>padding: 8px 14px</code>.</li><li><strong>Сетка <code>.projects</code>:</strong> grid из трёх равных колонок, <code>gap: 16px</code>; карточка <code>.project</code>: фон <code>#eef1ff</code>, <code>padding: 20px</code>, <code>border-radius: 12px</code>. На ширине 700px и меньше — одна колонка.</li><li><strong>Тёмная тема:</strong> клик по <code>#theme-btn</code> переключает класс <code>dark</code> у <code>body</code>; для <code>body.dark</code> задайте фон <code>#111a2e</code> и цвет текста <code>#f6f3ea</code>.</li></ol><p>На мобильном экране страница не должна прокручиваться по горизонтали.</p>',
    starter: {
      html: L(
        '<div class="wrap">',
        '  <header class="header">',
        '    <h1>Алексей Соколов</h1>',
        '    <button id="theme-btn" type="button">Тёмная тема</button>',
        '  </header>',
        '',
        '  <main>',
        '    <section>',
        '      <h2>Навыки</h2>',
        '      <!-- добавьте список из трёх навыков -->',
        '    </section>',
        '',
        '    <section>',
        '      <h2>Проекты</h2>',
        '      <!-- добавьте .projects с тремя .project: h3 + p -->',
        '    </section>',
        '  </main>',
        '',
        '  <footer>',
        '    <p>Учебный проект курса «Код с нуля».</p>',
        '  </footer>',
        '</div>'
      ),
      css: L(
        '* { box-sizing: border-box; }',
        '',
        'body {',
        '  margin: 0;',
        '  font-family: Arial, sans-serif;',
        '  background: #f6f3ea;',
        '  color: #111827;',
        '}',
        '',
        '/* Ваши стили */',
        ''
      ),
      js: L(
        'const themeButton = document.getElementById("theme-btn");',
        '// Переключайте класс dark у document.body по клику',
        ''
      )
    },
    checks: [
      { label: 'Структура: main, минимум 2 section, список из 3 пунктов и 3 карточки .project с h3 и p', hint: 'Добавьте <code>&lt;ul&gt;</code> с тремя <code>&lt;li&gt;</code> в первую секцию и <code>&lt;div class="projects"&gt;</code> с тремя <code>&lt;article class="project"&gt;</code> во вторую. В каждой карточке — <code>&lt;h3&gt;</code> и <code>&lt;p&gt;</code>.', test: c => { const doc = c.doc; const main = doc.querySelector('main'); if (!main) return false; const sections = main.querySelectorAll('section'); const lis = main.querySelectorAll('ul li'); const cards = main.querySelectorAll('.projects .project'); return sections.length >= 2 && lis.length >= 3 && Array.from(lis).every(li => li.textContent.trim().length > 0) && cards.length === 3 && Array.from(cards).every(card => { const h = card.querySelector('h3'), p = card.querySelector('p'); return !!h && h.textContent.trim().length > 0 && !!p && p.textContent.trim().length > 0; }); } },
      { label: '.wrap: max-width 960px, отцентрирован, padding 24px 20px', hint: 'Добавьте <code>.wrap { max-width: 960px; margin: 0 auto; padding: 24px 20px; }</code>.', test: c => { const el = c.doc.querySelector('.wrap'); if (!el) return false; const s = c.win.getComputedStyle(el); const rect = el.getBoundingClientRect(); const center = rect.left + rect.width / 2; const vw = c.doc.documentElement.clientWidth; return s.maxWidth === '960px' && s.paddingTop === '24px' && s.paddingLeft === '20px' && Math.abs(center - vw / 2) <= 2; } },
      { label: '.header: flex, space-between, center, wrap, gap 12px, padding 20px 24px, фон #2547e0', hint: 'Задайте <code>.header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; padding: 20px 24px; background: #2547e0; color: #ffffff; }</code>.', test: c => { const el = c.doc.querySelector('.header'); if (!el) return false; const s = c.win.getComputedStyle(el); return s.display === 'flex' && s.justifyContent === 'space-between' && s.alignItems === 'center' && s.flexWrap === 'wrap' && (s.columnGap === '12px' || s.gap === '12px') && s.paddingTop === '20px' && s.paddingLeft === '24px' && s.backgroundColor === 'rgb(37, 71, 224)'; } },
      { label: 'Кнопка #theme-btn: белый текст, прозрачный фон, белая рамка 1px, скругление 8px, padding 8px 14px', hint: 'Стили кнопки: <code>#theme-btn { color: #ffffff; background: transparent; border: 1px solid #ffffff; border-radius: 8px; padding: 8px 14px; cursor: pointer; }</code>.', test: c => { const el = c.doc.querySelector('#theme-btn'); if (!el) return false; const s = c.win.getComputedStyle(el); const transparent = s.backgroundColor === 'rgba(0, 0, 0, 0)' || s.backgroundColor === 'transparent'; return transparent && s.color === 'rgb(255, 255, 255)' && samePx(s.borderTopWidth, borderWidth(c.win, 1)) && s.borderTopStyle === 'solid' && s.borderTopColor === 'rgb(255, 255, 255)' && s.borderRadius === '8px' && s.paddingTop === '8px' && s.paddingLeft === '14px'; } },
      { label: 'На широком экране .projects — 3 равные колонки, gap 16px; .project: фон #eef1ff, padding 20px, скругление 12px', hint: 'Для <code>.projects</code>: <code>display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;</code>. Для <code>.project</code>: <code>background: #eef1ff; padding: 20px; border-radius: 12px;</code>.', test: c => { const grid = c.doc.querySelector('.projects'); const card = c.doc.querySelector('.project'); if (!grid || !card) return false; const gs = c.win.getComputedStyle(grid); const cols = gs.gridTemplateColumns.split(' ').filter(Boolean); const cs = c.win.getComputedStyle(card); return gs.display === 'grid' && cols.length === 3 && Math.max.apply(null, cols.map(parseFloat)) - Math.min.apply(null, cols.map(parseFloat)) < 1 && gs.columnGap === '16px' && cs.backgroundColor === 'rgb(238, 241, 255)' && cs.paddingTop === '20px' && cs.paddingLeft === '20px' && cs.borderRadius === '12px'; } },
      { label: 'На экране 390px проекты в одну колонку, без горизонтальной прокрутки', hint: 'Добавьте <code>@media (max-width: 700px) { .projects { grid-template-columns: 1fr; } }</code>. Если есть прокрутка — проверьте <code>flex-wrap: wrap</code> у шапки и <code>box-sizing: border-box</code>.', test: c => { if (!c.mwin) return false; const grid = c.mdoc.querySelector('.projects'); if (!grid) return false; const gs = c.mwin.getComputedStyle(grid); const cols = gs.gridTemplateColumns.split(' ').filter(Boolean); const cards = c.mdoc.querySelectorAll('.projects .project'); const stacked = cards.length > 1 && cards[1].getBoundingClientRect().top >= cards[0].getBoundingClientRect().bottom - 1; const noOverflow = c.mdoc.documentElement.scrollWidth <= c.mdoc.documentElement.clientWidth + 1; return gs.display === 'grid' && cols.length === 1 && stacked && noOverflow; } },
      { label: 'Клик по #theme-btn включает тёмную тему: класс dark, фон #111a2e, текст #f6f3ea', hint: 'В обработчике клика вызовите <code>document.body.classList.toggle("dark")</code>, а в CSS добавьте <code>body.dark { background: #111a2e; color: #f6f3ea; }</code>.', test: c => { const btn = c.doc.querySelector('#theme-btn'); if (!btn) return false; btn.click(); const body = c.doc.body; const s = c.win.getComputedStyle(body); return body.classList.contains('dark') && s.backgroundColor === 'rgb(17, 26, 46)' && s.color === 'rgb(246, 243, 234)'; } },
      { label: 'Повторный клик возвращает светлую тему', hint: 'Используйте <code>classList.toggle("dark")</code>, чтобы класс снимался при повторном клике.', test: c => { const btn = c.doc.querySelector('#theme-btn'); if (!btn) return false; btn.click(); const body = c.doc.body; return !body.classList.contains('dark'); } }
    ]
  }
}
];

function addTodo(c, text) {
  const input = c.doc.querySelector('.todo-input');
  const btn = c.doc.querySelector('.todo-form button');
  if (!input || !btn) return;
  input.value = text;
  btn.click();
}

const REF = [
  { title: 'HTML: теги и структура', items: [
    ['<!DOCTYPE html>', 'Объявляет документ современным HTML5. Всегда первая строка файла.'],
    ['<html lang="ru">', 'Корневой элемент страницы; атрибут lang задаёт язык содержимого.'],
    ['<head>', 'Служебная информация: кодировка, заголовок вкладки, подключение стилей.'],
    ['<meta charset="utf-8">', 'Кодировка документа, чтобы кириллица отображалась правильно.'],
    ['<title>', 'Название страницы на вкладке браузера.'],
    ['<body>', 'Всё, что видит пользователь на странице.'],
    ['<h1>…<h6>', 'Заголовки шести уровней; h1 — главный и обычно один на странице.'],
    ['<p>', 'Абзац текста.'],
    ['<a href="...">', 'Ссылка; href — адрес. target="_blank" открывает в новой вкладке.'],
    ['<img src="..." alt="...">', 'Изображение; alt — текстовое описание для доступности.'],
    ['<ul>, <ol>, <li>', 'Маркированный и нумерованный списки; пункты — только li.'],
    ['<header>, <footer>', 'Шапка и подвал страницы или блока.'],
    ['<nav>', 'Группа навигационных ссылок.'],
    ['<main>', 'Основное содержимое страницы, один на страницу.'],
    ['<section>, <article>', 'Смысловой раздел и самостоятельная единица: карточка, пост.'],
    ['<div>, <span>', 'Контейнеры без смысла: блочный div и строчный span.'],
    ['<form>', 'Форма для ввода и отправки данных.'],
    ['<label for="id">', 'Подпись, связанная с полем по совпадающему id.'],
    ['<input type="...">', 'Поле ввода: text, email, password, number, checkbox, radio, date, color.'],
    ['<button type="submit">', 'Кнопка отправки формы; type="button" — обычная кнопка.'],
    ['<select>, <option>', 'Выпадающий список и его пункты.'],
    ['<textarea>', 'Многострочное поле ввода.']
  ]},
  { title: 'CSS: селекторы, свойства, раскладка', items: [
    ['селектор { свойство: значение; }', 'Правило CSS. Точка — класс, решётка — id, тег пишется без знака.'],
    ['color, background-color', 'Цвет текста и фона.'],
    ['font-family, font-size, font-weight, line-height', 'Шрифт, размер, насыщенность и межстрочный интервал.'],
    ['width, max-width, height, min-height', 'Размеры блока; max-width ограничивает ширину на больших экранах.'],
    ['margin', 'Внешний отступ; margin: 0 auto центрирует блок с заданной шириной.'],
    ['padding', 'Внутренний отступ от содержимого до рамки.'],
    ['border, border-radius', 'Рамка и скругление углов.'],
    ['box-sizing: border-box', 'width и height включают padding и border.'],
    ['display', 'Тип отображения: block, inline, inline-block, flex, grid, none.'],
    ['display: flex', 'Включает flex-контейнер. Дети выстраиваются в строку.'],
    ['flex-direction, flex-wrap, flex: 1', 'Направление, перенос и растягивание flex-элементов.'],
    ['justify-content', 'Распределение по главной оси: flex-start, center, space-between, space-around.'],
    ['align-items', 'Выравнивание по поперечной оси: stretch, center, flex-start, flex-end.'],
    ['gap', 'Промежуток между элементами flex или grid.'],
    ['display: grid', 'Включает grid-контейнер.'],
    ['grid-template-columns', 'Колонки сетки: repeat(3, 1fr) — три равные колонки.'],
    ['text-align, text-decoration, text-transform', 'Выравнивание, подчёркивание и регистр текста.'],
    [':hover', 'Состояние элемента при наведении курсора.'],
    ['@media (max-width: 700px) { ... }', 'Правила, которые применяются на экранах шириной до 700px.'],
    ['transition: 0.2s', 'Плавное изменение свойства за указанное время.'],
    ['!important', 'Перебивает специфичность. Приоритет по умолчанию: id > класс > тег.']
  ]},
  { title: 'JavaScript: синтаксис, DOM, события', items: [
    ['const, let', 'Переменные: const без переприсваивания, let — изменяемая.'],
    ['typeof value', 'Тип значения: "string", "number", "boolean", "undefined", "object".'],
    ['===, !==', 'Строгое сравнение без приведения типов. == лучше не использовать.'],
    ['if (условие) { ... } else { ... }', 'Ветвление. Тернарный оператор: условие ? да : нет.'],
    ['function name(a, b) { return ...; }', 'Объявление функции; (a) => a * 2 — стрелочная функция.'],
    ['[1, 2, 3]', 'Массив; length — длина, push() добавляет в конец, индекс с нуля.'],
    ['map, filter, reduce', 'Преобразовать массив, отобрать элементы, свернуть к одному значению.'],
    ['forEach', 'Перебрать элементы массива, ничего не возвращая.'],
    ['for (const x of arr) { ... }', 'Цикл по элементам массива.'],
    ['console.log(x)', 'Вывод значения в консоль браузера.'],
    ['document.querySelector(".btn")', 'Первый элемент по CSS-селектору; querySelectorAll — все элементы.'],
    ['el.textContent = "..."', 'Заменить текст элемента безопасно, без разбора HTML.'],
    ['el.classList.add / remove / toggle / contains', 'Добавить, убрать, переключить или проверить класс элемента.'],
    ['el.addEventListener("click", fn)', 'Подписаться на событие; event.preventDefault() отменяет действие по умолчанию.'],
    ['document.createElement("li")', 'Создать элемент; parent.append(el) вставит его, el.remove() удалит.'],
    ['input.value, .trim()', 'Значение поля и строка без пробелов по краям.'],
    ['event.target.closest("li")', 'Ближайший родительский li для элемента, по которому кликнули.'],
    ['document.body.classList.toggle("dark")', 'Переключить класс dark у body — основа переключателя темы.']
  ]}
];

// Итоговая проверка знаний после курса: 20 вопросов по всем модулям.
// Вопросы и варианты ответа перемешиваются при каждой попытке (см. app.js).
const EXAM = {
  pass: 16,
  minutes: 10,
  topics: { html: 'HTML', css: 'CSS', js: 'JavaScript' },
  questions: [
    { topic: 'html', lesson: 'html-1',
      q: 'Какой тег создаёт главный заголовок содержимого страницы?',
      options: ['<h1>', '<title>', '<header>', '<h6>'],
      answer: 0,
      explain: '<code>&lt;h1&gt;</code> — главный заголовок содержимого. <code>&lt;title&gt;</code> задаёт название вкладки, <code>&lt;header&gt;</code> — смысловой контейнер шапки, <code>&lt;h6&gt;</code> — самый младший заголовок.' },

    { topic: 'html', lesson: 'html-1',
      q: 'Какой атрибут изображения описывает картинку словами, если она не загрузилась, и озвучивается незрячим пользователям?',
      options: ['alt', 'src', 'href', 'title'],
      answer: 0,
      explain: '<code>alt</code> — альтернативный текст. <code>src</code> — адрес картинки, <code>href</code> — адрес ссылки.' },

    { topic: 'html', lesson: 'html-2',
      q: 'Как правильно связать подпись <code>&lt;label&gt;</code> с полем ввода?',
      options: ['for у label совпадает с id у поля', 'name у label совпадает с id у поля', 'у label и поля должен быть одинаковый class', 'label нужно вложить внутрь button'],
      answer: 0,
      explain: 'Атрибут <code>for</code> у <code>&lt;label&gt;</code> должен совпадать с <code>id</code> поля. Тогда клик по подписи фокусирует поле, а скринридер читает их вместе.' },

    { topic: 'html', lesson: 'html-2',
      q: 'Какой тег обозначает основное содержимое страницы и должен встречаться один раз?',
      options: ['<main>', '<section>', '<article>', '<div>'],
      answer: 0,
      explain: '<code>&lt;main&gt;</code> — основное содержимое страницы, один на страницу. <code>&lt;section&gt;</code> и <code>&lt;article&gt;</code> — смысловые блоки внутри.' },

    { topic: 'css', lesson: 'css-1',
      q: 'Какой селектор выберет все элементы с <code>class="btn"</code>?',
      options: ['.btn', '#btn', 'btn', '*btn'],
      answer: 0,
      explain: 'Класс в CSS обозначается точкой: <code>.btn</code>. Решётка — это id, а <code>btn</code> без знака — тег.' },

    { topic: 'css', lesson: 'css-1',
      q: 'Для элемента <code>&lt;p id="main" class="text"&gt;</code> заданы правила <code>p { color: red; }</code>, <code>.text { color: blue; }</code> и <code>#main { color: green; }</code>. Какой цвет победит?',
      options: ['Зелёный (#main)', 'Синий (.text)', 'Красный (p)', 'Цвет по умолчанию'],
      answer: 0,
      explain: 'Специфичность: id (100) > класс (10) > тег (1). Побеждает правило с <code>#main</code>.' },

    { topic: 'css', lesson: 'css-2',
      q: 'Что меняет свойство <code>box-sizing: border-box</code>?',
      options: ['width и height начинают включать padding и border', 'Отключает внешние отступы margin', 'Делает все элементы flex-элементами', 'Округляет размеры до целых пикселей'],
      answer: 0,
      explain: 'При <code>border-box</code> заявленная ширина — это полная ширина блока вместе с внутренними отступами и рамкой.' },

    { topic: 'css', lesson: 'css-2',
      q: 'Как отцентрировать блок с заданной шириной по горизонтали?',
      options: ['margin: 0 auto;', 'text-align: center;', 'padding: auto;', 'display: inline;'],
      answer: 0,
      explain: '<code>margin: 0 auto</code> делит свободное место слева и справа поровну. <code>text-align</code> выравнивает только текст внутри блока.' },

    { topic: 'css', lesson: 'css-3',
      q: 'Какое свойство распределяет flex-элементы по главной оси?',
      options: ['justify-content', 'align-items', 'flex-direction', 'gap'],
      answer: 0,
      explain: '<code>justify-content</code> отвечает за главную ось (space-between, center и другие значения). <code>align-items</code> — за поперечную, <code>gap</code> — за промежутки.' },

    { topic: 'css', lesson: 'css-4',
      q: 'Что создаёт <code>grid-template-columns: repeat(3, 1fr)</code>?',
      options: ['Три равные колонки', 'Три строки одинаковой высоты', 'Три промежутка по 1px', 'Одну колонку из трёх ячеек'],
      answer: 0,
      explain: '<code>repeat(3, 1fr)</code> повторяет колонку шириной в одну долю свободного места три раза.' },

    { topic: 'css', lesson: 'css-4',
      q: 'Какое правило применит стили только на экранах шириной до 700px включительно?',
      options: ['@media (max-width: 700px) { ... }', '@media (min-width: 700px) { ... }', '@media (width: 700px) { ... }', '@screen max 700px { ... }'],
      answer: 0,
      explain: '<code>max-width: 700px</code> означает «ширина не больше 700px». <code>min-width</code> применяет стили начиная с 700px и шире.' },

    { topic: 'js', lesson: 'js-1',
      q: 'Что выведет <code>console.log(2 + "2")</code>?',
      options: ['Строку "22"', 'Число 4', 'NaN', 'Ошибку'],
      answer: 0,
      explain: 'Если один из операндов — строка, оператор <code>+</code> склеивает значения: число 2 превращается в строку "2".' },

    { topic: 'js', lesson: 'js-1',
      q: 'Что означает объявление <code>const</code>?',
      options: ['Переменную, которую нельзя переприсвоить', 'Изменяемую переменную', 'Константу только для чисел', 'Объявление функции'],
      answer: 0,
      explain: '<code>const</code> запрещает переприсваивание после объявления. Для изменяемых значений используют <code>let</code>.' },

    { topic: 'js', lesson: 'js-1',
      q: 'Чем строгое сравнение <code>===</code> отличается от <code>==</code>?',
      options: ['Сравнивает и значение, и тип без приведения', 'Сравнивает только строки', 'Это то же самое', 'Оно присваивает значение'],
      answer: 0,
      explain: '<code>"5" === 5</code> даёт <code>false</code>, потому что типы разные. Нестрогое <code>==</code> приводит типы, поэтому его избегают.' },

    { topic: 'js', lesson: 'js-2',
      q: 'Что вернёт функция, в которой нет <code>return</code>?',
      options: ['undefined', '0', 'null', 'false'],
      answer: 0,
      explain: 'Без <code>return</code> функция завершается со значением <code>undefined</code>.' },

    { topic: 'js', lesson: 'js-2',
      q: 'Что вернёт <code>[1, 2, 3].filter(n =&gt; n &gt; 1)</code>?',
      options: ['[2, 3]', '[1]', '[false, true, true]', '2'],
      answer: 0,
      explain: '<code>filter</code> оставляет только те элементы, для которых условие истинно. Условию <code>n &gt; 1</code> подходят 2 и 3.' },

    { topic: 'js', lesson: 'js-2',
      q: 'Какой метод создаёт новый массив, преобразуя каждый элемент?',
      options: ['map', 'forEach', 'filter', 'push'],
      answer: 0,
      explain: '<code>map</code> возвращает новый массив той же длины с результатами функции для каждого элемента. <code>forEach</code> ничего не возвращает.' },

    { topic: 'js', lesson: 'js-3',
      q: 'Как найти первый элемент с классом <code>.card</code>?',
      options: ['document.querySelector(".card")', 'document.querySelectorAll(".card")', 'document.getElement(".card")', 'document.find(".card")'],
      answer: 0,
      explain: '<code>querySelector</code> возвращает первый подходящий элемент, <code>querySelectorAll</code> — список всех подходящих элементов.' },

    { topic: 'js', lesson: 'js-3',
      q: 'Как безопасно вставить пользовательский текст внутрь элемента?',
      options: ['el.textContent = text', 'el.innerHTML = text', 'el.outerHTML = text', 'document.write(text)'],
      answer: 0,
      explain: '<code>textContent</code> не разбирает HTML, поэтому символы вроде <code>&lt;</code> остаются текстом. <code>innerHTML</code> может превратить их в разметку.' },

    { topic: 'js', lesson: 'js-3',
      q: 'Как подписаться на клик по кнопке <code>button</code> в JavaScript?',
      options: ['button.addEventListener("click", () => { ... })', 'button.onClick("click", handler)', 'button.click(handler)', 'button.attach("click", handler)'],
      answer: 0,
      explain: 'Стандартный способ — <code>addEventListener</code> с названием события и функцией-обработчиком.' }
  ]
};
