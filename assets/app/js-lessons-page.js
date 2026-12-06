(() => {
  const root = document.querySelector('[data-js-lessons-root]');
  if (!root) return;

  const units = [
    {
      id: 'basics', title: '01 · Основы языка и алгоритмы',
      description: 'Научиться читать скрипт, хранить данные и последовательно решать задачи.',
      practice: 'Практика из 0.ДЗ: массивы, поиск оператора связи, конвертация валют и задача про банкомат.',
      lessons: [
        { title: 'Файлы проекта и первая программа', summary: 'Как HTML подключает отдельный JavaScript-файл, где увидеть console.log и как читать сообщения в консоли браузера.', explain: 'Связь index.html и script.js, тег script, src, defer, console.log и первые шаги в DevTools.', tags: ['script src', 'defer', 'console.log', 'DevTools'], source: '1.Введение · пары 1.boss.html / 1.boss.js', kind: 'СТАРТ' },
        { title: 'Переменные и типы данных', summary: 'Как дать значение имя, изменить его и понять, какой тип данных хранится внутри.', explain: 'let и const; для сравнения — var; строки, числа, boolean, undefined, null и объекты; typeof.', tags: ['let', 'const', 'string', 'number', 'boolean', 'typeof'], source: '1.Введение/1.boss.js', kind: 'БАЗА' },
        { title: 'Ввод данных и преобразование', summary: 'Как получить ответ человека и превратить введённый текст в число для вычислений.', explain: 'prompt, alert, confirm; почему prompt возвращает строку; Number() и проверка введённого значения.', tags: ['prompt()', 'alert()', 'confirm()', 'Number()'], source: '1.Введение · задания 2.Пропуск', kind: 'БАЗА' },
        { title: 'Операторы и сравнения', summary: 'Из чего составляется выражение и как JavaScript сравнивает значения.', explain: 'Арифметические операторы, остаток %, присваивание, === и !==, логические && и ||, порядок вычисления.', tags: ['+ − × ÷', '%', '===', '&&', '||'], source: '1.Введение/1.boss.js', kind: 'БАЗА' },
        { title: 'Условия и несколько сценариев', summary: 'Как программа выбирает действие для разных ответов, возраста, цены или статуса.', explain: 'if, else if, else, вложенные условия, логические проверки и понятная обработка каждого варианта.', tags: ['if / else', 'else if', 'условия', 'сценарии'], source: '2.Пропуск · клуб, отель и выбор автомобиля', kind: 'БАЗА' },
        { title: 'Массивы и объекты', summary: 'Как хранить список значений и описывать сущность набором именованных свойств.', explain: 'Индексы с нуля, length, изменение и поиск элемента, вложенные массивы, свойства объекта и строки.', tags: ['массивы', 'индекс', 'length', 'объекты', 'slice', 'split'], source: '3.Масивы/3.boss.js · 5.Регистрация/5.boss.js', kind: 'БАЗА' },
        { title: 'Циклы и подсчёт результатов', summary: 'Как повторять действие для списка, считать сумму, проверять ответы и ограничивать попытки.', explain: 'for и while, счётчик, аккумулятор суммы, break, условие остановки и защита от бесконечного цикла.', tags: ['for', 'while', 'break', 'счётчик', 'сумма'], source: '4.Циклы/4.boss.js · 0.ДЗ', kind: 'БАЗА' },
      ],
    },
    {
      id: 'browser', title: '02 · JavaScript в браузере и DOM',
      description: 'Находить элементы HTML и менять страницу в ответ на действия пользователя.',
      lessons: [
        { title: 'Функции, параметры и повторное использование', summary: 'Как вынести действие в именованный блок кода и передать ему нужные данные.', explain: 'Объявление и вызов функции, параметры, return, область действия и короткие стрелочные функции в обработчиках.', tags: ['function', 'параметр', 'return', 'стрелочная функция'], source: '6.Dom.js · скрипты таймера, меню и проектов', kind: 'ПЕРЕХОД' },
        { title: 'Поиск элемента и изменение текста', summary: 'Как JavaScript находит кнопку или заголовок в разметке и изменяет содержимое страницы.', explain: 'DOM как модель страницы, querySelector, textContent, innerHTML и безопасное обновление обычного текста.', tags: ['DOM', 'querySelector()', 'textContent', 'innerHTML'], source: '6.Dom.js/1.Введение', kind: 'DOM' },
        { title: 'События: нажатие, ввод и выбор', summary: 'Как реагировать на клик, ввод текста, выбор значения и нажатия клавиш.', explain: 'addEventListener, click, input, change, получение value и связь события с функцией-обработчиком.', tags: ['addEventListener()', 'click', 'input', 'change'], source: '6.Dom.js · меню, слайдеры, формы', kind: 'DOM' },
        { title: 'Классы и состояния интерфейса', summary: 'Как показывать меню, включать лампочки и отмечать активный пункт без ручной правки стилей.', explain: 'classList.add/remove/toggle/contains, CSS-классы как состояния и aria-expanded для доступных кнопок.', tags: ['classList', 'toggle()', 'CSS-класс', 'aria-expanded'], source: '6.Dom.js/4.Меню · 5..Светофор', kind: 'DOM' },
        { title: 'Таймеры и часы', summary: 'Как запускать повторяющееся действие, обновлять часы и правильно останавливать таймер.', explain: 'setTimeout, setInterval, clearInterval, задержка в миллисекундах и очистка таймера при остановке.', tags: ['setTimeout()', 'setInterval()', 'clearInterval()'], source: '6.Dom.js/2.Таймер · 3..Часы', kind: 'DOM' },
        { title: 'Слайдеры и управление состоянием', summary: 'Как переключать изображения и фоны, считать активный слайд и управлять автопрокруткой.', explain: 'Текущий индекс, кнопки назад/вперёд, точки навигации, случайный цвет и синхронизация интерфейса с данными.', tags: ['индекс', 'слайдер', 'автопрокрутка', 'события'], source: '6.Dom.js/3.1.Слайдер · 5.1.СлайдерФона', kind: 'ПРАКТИКА' },
        { title: 'Создание элементов и анимация', summary: 'Как собрать список или карточку из данных, добавить их на страницу и оживить переходом.', explain: 'createElement, textContent, append/appendChild, classList и управление классами для анимации.', tags: ['createElement()', 'append()', 'classList', 'анимация'], source: '6.Dom.js/11.Animation · 7.Проект', kind: 'ПРАКТИКА' },
      ],
    },
    {
      id: 'data-projects', title: '03 · Формы, данные и прикладные проекты',
      description: 'Собирать данные из форм, хранить состояние и взаимодействовать со списками и API.',
      practice: 'В сетевых проектах часть API требует подключения к интернету или собственного ключа. Это отмечено в темах.',
      lessons: [
        { title: 'Формы и регистрация', summary: 'Как прочитать поля формы, проверить обязательные значения и показать понятную обратную связь.', explain: 'submit, preventDefault, значения полей, простая проверка ввода и отображение ошибок рядом с формой.', tags: ['form', 'submit', 'preventDefault()', 'валидация'], source: '6.Dom.js/10.Регистрация', kind: 'ПРАКТИКА' },
        { title: 'localStorage и JSON', summary: 'Как сохранить настройки или состояние в браузере и восстановить их после перезагрузки.', explain: 'localStorage, setItem/getItem, JSON.stringify/parse, формат хранения и проверка отсутствующих данных.', tags: ['localStorage', 'JSON.stringify()', 'JSON.parse()'], source: '6.Dom.js/10.Регистрация · 8.Проект№2.1', kind: 'ПРАКТИКА' },
        { title: 'Список задач: добавить, изменить, удалить', summary: 'Как построить интерактивный список, в котором действия применяются к отдельной задаче.', explain: 'Массив данных, отрисовка DOM, обработчики событий и CRUD: создать, прочитать, обновить, удалить.', tags: ['CRUD', 'массив данных', 'DOM', 'события'], source: '6.Dom.js/9.TODOlist', kind: 'ПРОЕКТ' },
        { title: 'Запросы fetch и формат JSON', summary: 'Как получить данные из внешнего сервиса и превратить ответ сервера в объекты JavaScript.', explain: 'fetch, Promise, then/catch или async/await, response.json(), состояния загрузки и обработка ошибок.', tags: ['fetch()', 'Promise', 'async / await', 'JSON'], source: '6.Dom.js/6..ВведениеИНАСА · 6..API · 6.1.Погода', kind: 'ПРАКТИКА' },
        { title: 'Проекты с внешними API', summary: 'Как показать погоду, данные NASA, геолокацию или результаты футбольных матчей на странице.', explain: 'Параметры запроса, обработка списка результатов, создание DOM-карточек и состояния загрузки/ошибки.', tags: ['API', 'fetch()', 'JSON', 'рендер списка'], source: '6.Dom.js/6.1.Погода · 7.Проект', kind: 'ПРОЕКТ', note: 'Для реальных запросов нужен интернет; у некоторых сервисов требуется API-ключ.' },
        { title: 'Интерфейс доставки еды', summary: 'Большой проект с вкладками, модальным окном, таймером акции, калькулятором калорий и корзиной.', explain: 'Как соединить DOM-события, формы, вычисления, повторно используемые функции и хранение пользовательского состояния.', tags: ['вкладки', 'модальное окно', 'корзина', 'localStorage'], source: '6.Dom.js/8.Проект№2 · 8.Проект№2.1/FOOD-main', kind: 'ПРОЕКТ' },
      ],
    },
    {
      id: 'integrations', title: '04 · Интеграции и большие проекты',
      description: 'Разобрать, как базовые темы соединяются в многостраничном сайте с внешними сервисами.',
      practice: 'Эти темы лучше проходить после основ, DOM, событий, массивов и запросов. Внешние интеграции могут требовать конфигурации автора проекта.',
      lessons: [
        { title: 'Сайт-путешествие: интерфейс хакатона', summary: 'Практика на слайдах, выборе направления, переключении разделов, поиске и уведомлениях.', explain: 'Разделение интерфейса на компоненты, обработчики, активные состояния, слайдер и пользовательские сообщения.', tags: ['слайдер', 'табы', 'поиск', 'уведомления'], source: '7.Hakaton/Home-1 · 7.Hakaton/Home-5', kind: 'ПРОЕКТ' },
        { title: 'Многостраничный портал службы спасения', summary: 'Как повторно использовать интерфейсные приёмы в новостях, вакансиях, безопасности и на карте.', explain: 'Структура нескольких HTML-страниц, работа с данными, Leaflet-карта, диаграммы Chart.js и анимация при прокрутке.', tags: ['несколько страниц', 'Leaflet', 'Chart.js', 'DOM'], source: '6.Dom.js/12.2.fire', kind: 'ПРОЕКТ', note: 'Карты и диаграммы используют внешние библиотеки; для загрузки нужен интернет.' },
        { title: 'Автосалон: каталог и кабинет', summary: 'Финальный проект на несколько страниц: автомобили, адреса, поддержка, расчёт платежа и панель управления.', explain: 'Навигация между страницами, формы, логика калькулятора, Firebase Realtime Database и карта Leaflet.', tags: ['Firebase', 'Realtime Database', 'формы', 'калькулятор'], source: '8.Hakaton · index, about, admin, calculator, locations, support', kind: 'ФИНАЛ', note: 'Для запуска с базой нужна настройка Firebase. Учебный код архива не содержит готовой конфигурации вашего проекта.' },
        { title: 'Telegram Mini App: меню и заказ', summary: 'Как веб-страница взаимодействует с Telegram и собирает заказ из списка блюд.', explain: 'Telegram WebApp SDK, данные меню, категории, корзина, подсчёт суммы и подтверждение заказа.', tags: ['Telegram WebApp', 'SDK', 'API', 'корзина'], source: '6.Dom.js/12.Telegram', kind: 'ФИНАЛ', note: 'Этот пример запускается внутри Telegram Mini App; копии папки объединены в одну тему.' },
      ],
    },
  ];

  const esc = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const topicWord = (count) => {
    const tail = count % 10;
    const hundred = count % 100;
    if (tail === 1 && hundred !== 11) return 'тема';
    if (tail >= 2 && tail <= 4 && (hundred < 12 || hundred > 14)) return 'темы';
    return 'тем';
  };
  const allLessons = units.flatMap((unit) => unit.lessons.map((lesson) => ({ ...lesson, unitId: unit.id, unitTitle: unit.title })));
  const search = document.querySelector('[data-js-lessons-search]');
  const filter = document.querySelector('[data-js-lessons-filter]');
  const resultCount = document.querySelector('[data-js-lessons-result-count]');
  const empty = document.querySelector('[data-js-lessons-empty]');
  const optionMarkup = units.map((unit) => `<option value="${unit.id}">${esc(unit.title.replace(/^\d+\s*·\s*/, ''))}</option>`).join('');
  if (filter) filter.insertAdjacentHTML('beforeend', optionMarkup);
  document.querySelector('[data-js-lessons-count]')?.replaceChildren(String(allLessons.length));
  document.querySelector('[data-js-lessons-modules]')?.replaceChildren(String(units.length));

  const renderCard = (lesson, index) => `<article class="js-lessons-card">
    <header class="js-lessons-card-head"><span class="js-lessons-number">ТЕМА ${String(index + 1).padStart(2, '0')}</span><span class="js-lessons-kind">${esc(lesson.kind)}</span></header>
    <h3>${esc(lesson.title)}</h3><p class="js-lessons-card-summary">${esc(lesson.summary)}</p>
    <div class="js-lessons-explain"><strong>Что объяснить</strong><span>${esc(lesson.explain)}</span></div>
    <div class="js-lessons-tags" aria-label="Ключевые понятия">${lesson.tags.map((tag) => `<span>${esc(tag)}</span>`).join('')}</div>
    <footer class="js-lessons-origin"><span>ИСТОЧНИК В АРХИВЕ</span><code>${esc(lesson.source)}</code></footer>
    ${lesson.note ? `<aside class="js-lessons-card-note">${esc(lesson.note)}</aside>` : ''}
  </article>`;

  const render = () => {
    const query = (search?.value || '').trim().toLocaleLowerCase('ru');
    const selectedUnit = filter?.value || 'all';
    let shown = 0;
    root.innerHTML = units.map((unit, unitIndex) => {
      if (selectedUnit !== 'all' && selectedUnit !== unit.id) return '';
      const lessons = unit.lessons.filter((lesson) => !query || [lesson.title, lesson.summary, lesson.explain, lesson.source, lesson.kind, ...(lesson.tags || []), lesson.note || ''].join(' ').toLocaleLowerCase('ru').includes(query));
      if (!lessons.length) return '';
      shown += lessons.length;
      return `<section class="js-lessons-unit" id="js-unit-${unit.id}" aria-labelledby="js-unit-heading-${unit.id}">
        <header class="js-lessons-unit-head"><span class="js-lessons-unit-number">${String(unitIndex + 1).padStart(2, '0')}</span><div><h3 id="js-unit-heading-${unit.id}">${esc(unit.title.replace(/^\d+\s*·\s*/, ''))}</h3><p>${esc(unit.description)}</p></div><span class="js-lessons-unit-count">${lessons.length} ${topicWord(lessons.length)}</span></header>
        ${unit.practice ? `<aside class="js-lessons-practice"><strong>Связанные материалы</strong><span>${esc(unit.practice)}</span></aside>` : ''}
        <div class="js-lessons-grid">${lessons.map((lesson) => renderCard(lesson, allLessons.findIndex((item) => item.title === lesson.title))).join('')}</div>
      </section>`;
    }).join('');
    if (resultCount) resultCount.textContent = `Показано ${shown} из ${allLessons.length} тем`;
    if (empty) empty.hidden = shown !== 0;
  };

  search?.addEventListener('input', render);
  filter?.addEventListener('change', render);
  render();
})();
