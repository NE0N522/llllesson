(() => {
  const data = window.JS_COURSE_DATA;
  const list = document.querySelector('[data-js-ref-list]');
  if (!data || !list) return;
  const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const groups = {
    'Основа языка': ['JavaScript','script','console.log()','Комментарий','let','const','camelCase','string','number','boolean','undefined','null','typeof','NaN','Приведение типа'],
    'Операторы и условия': ['Остаток %','Строгое равенство ===','Логическое И &&','Логическое ИЛИ ||','Короткое замыкание','if','else','else if','Truthy / falsy','switch','case','break','default','Тернарный оператор'],
    'Циклы и алгоритмы': ['for','continue','while','do...while','Итерация','Алгоритм','Накопитель'],
    'Функции': ['function','Параметр','Аргумент','return','Область видимости','Стрелочная функция','this'],
    'Данные и методы': ['Массив','Индекс','length','push()','pop()','unshift()','shift()','splice()','includes()','indexOf()','Объект','Свойство','Метод объекта','for...in','Массив объектов','map()','filter()','find()','some()','every()','reduce()','Аккумулятор','Деструктуризация','Spread ...','Rest ...'],
    'Браузер и DOM': ['DOM','document','querySelector()','querySelectorAll()','textContent','innerHTML','XSS','classList','createElement()','append()','addEventListener()','event','input','change','submit','preventDefault()','removeEventListener()','setTimeout()','setInterval()','clearInterval()'],
  };
  const categoryFor = (term) => Object.entries(groups).find(([, terms]) => terms.includes(term))?.[0] || 'Разное';
  const entries = data.reference.map((item) => ({ ...item, category: categoryFor(item.term), frequency: new Set(item.lessonIds).size }));
  const categorySelect = document.querySelector('[data-js-ref-category]');
  Object.keys(groups).forEach((category) => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    categorySelect?.append(option);
  });
  const courseLesson = (id) => data.lessons.find((item) => item.id === id);
  const render = () => {
    const query = (document.querySelector('[data-js-ref-search]')?.value || '').trim().toLocaleLowerCase('ru');
    const category = categorySelect?.value || 'all';
    const frequency = document.querySelector('[data-js-ref-frequency]')?.value || 'all';
    const sort = document.querySelector('[data-js-ref-sort]')?.value || 'desc';
    const visible = entries.filter((item) => {
      const haystack = `${item.term} ${item.description} ${item.example} ${item.category}`.toLocaleLowerCase('ru');
      const matchesQuery = !query || haystack.includes(query);
      const matchesCategory = category === 'all' || item.category === category;
      const matchesFrequency = frequency === 'all' || (frequency === 'frequent' ? item.frequency >= 6 : frequency === 'several' ? item.frequency >= 3 && item.frequency <= 5 : item.frequency <= 2);
      return matchesQuery && matchesCategory && matchesFrequency;
    }).sort((a, b) => sort === 'alpha' ? a.term.localeCompare(b.term, 'ru') : sort === 'asc' ? a.frequency - b.frequency || a.term.localeCompare(b.term, 'ru') : b.frequency - a.frequency || a.term.localeCompare(b.term, 'ru'));
    list.innerHTML = visible.map((item) => {
      const countClass = item.frequency >= 6 ? 'frequent' : item.frequency >= 3 ? 'several' : 'unused';
      const lessonLinks = item.lessonIds.map((id) => {
        const lesson = courseLesson(id);
        return lesson ? `<a href="lesson.html?lesson=${id}" aria-label="Открыть урок ${id}: ${escapeHtml(lesson.title)}">Урок ${id}</a>` : '';
      }).join('');
      return `<article class="reference-card"><header><div><span class="reference-type">${escapeHtml(item.category)}</span><h2>${escapeHtml(item.term)}</h2></div><span class="reference-frequency ${countClass}">${item.frequency} ${item.frequency === 1 ? 'урок' : item.frequency < 5 ? 'урока' : 'уроков'}</span></header><p>${escapeHtml(item.description)}</p><pre><code>${escapeHtml(item.example)}</code></pre><footer class="reference-links"><span>Встречается:</span>${lessonLinks}</footer></article>`;
    }).join('');
    const count = document.querySelector('[data-js-ref-count]');
    const empty = document.querySelector('[data-js-ref-empty]');
    if (count) count.textContent = `Показано ${visible.length} из ${entries.length} понятий · частота считается по разным урокам`;
    if (empty) empty.hidden = visible.length > 0;
  };
  ['[data-js-ref-search]', '[data-js-ref-category]', '[data-js-ref-frequency]', '[data-js-ref-sort]'].forEach((selector) => {
    document.querySelector(selector)?.addEventListener(selector.includes('search') ? 'input' : 'change', render);
  });
  render();
})();
