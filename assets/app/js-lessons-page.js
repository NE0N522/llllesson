(() => {
  const root = document.querySelector('[data-js-lessons-root]');
  const data = window.JS_PROJECT_LESSONS_DATA;
  if (!root || !data) return;

  const esc = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const topicWord = (count) => {
    const last = count % 10;
    const hundred = count % 100;
    if (last === 1 && hundred !== 11) return 'урок';
    if (last >= 2 && last <= 4 && (hundred < 12 || hundred > 14)) return 'урока';
    return 'уроков';
  };
  const search = document.querySelector('[data-js-lessons-search]');
  const filter = document.querySelector('[data-js-lessons-filter]');
  const resultCount = document.querySelector('[data-js-lessons-result-count]');
  const empty = document.querySelector('[data-js-lessons-empty]');
  let completed = new Set();
  const readProgress = () => {
    try { completed = new Set(JSON.parse(localStorage.getItem('js-project-lessons-complete-v1') || '[]').map(Number)); }
    catch { completed = new Set(); }
  };
  readProgress();

  if (filter) {
    filter.insertAdjacentHTML('beforeend', data.modules.map((item) => `<option value="${esc(item.id)}">${esc(item.title)}</option>`).join(''));
  }
  document.querySelector('[data-js-lessons-count]')?.replaceChildren(String(data.lessons.length));
  document.querySelector('[data-js-lessons-modules]')?.replaceChildren(String(data.modules.length));

  const matchesQuery = (lesson, query) => {
    if (!query) return true;
    const module = data.modules.find((item) => item.id === lesson.module);
    const searchable = [lesson.title, lesson.goal, lesson.summary, lesson.source, module?.title, ...(lesson.topics || []), ...lesson.steps.flatMap((item) => [item.title, item.key, ...item.paragraphs])].join(' ');
    return searchable.toLocaleLowerCase('ru').includes(query);
  };

  const renderCard = (lesson) => {
    const finished = completed.has(lesson.id);
    return `<a class="home-card js-project-lesson-card" data-home-card data-project-lesson-id="${lesson.id}" data-type="project" href="project-lesson.html?lesson=${lesson.id}">
      <div class="home-card-top"><span class="home-card-number">УРОК ${String(lesson.number).padStart(2, '0')}</span><span class="home-card-type">${finished ? 'Пройден' : 'Урок'}</span></div>
      <h4>${esc(lesson.title)}</h4><p>${esc(lesson.summary)}</p>
      <div class="home-card-topics" aria-label="Ключевые понятия"><span class="home-card-topics-label">Разберём</span><span class="home-card-topic-list">${lesson.topics.map((topic) => `<code>${esc(topic)}</code>`).join('')}</span></div>
      <div class="home-card-bottom"><span>≈ ${lesson.minutes} минут</span><span class="home-card-status${finished ? '' : ' todo'}" data-card-status>${finished ? 'Пройден' : 'Не начат'}</span></div>
    </a>`;
  };

  const render = () => {
    const query = (search?.value || '').trim().toLocaleLowerCase('ru');
    const selectedModule = filter?.value || 'all';
    let shown = 0;
    root.innerHTML = data.modules.map((module, moduleIndex) => {
      if (selectedModule !== 'all' && selectedModule !== module.id) return '';
      const lessons = data.lessons.filter((item) => item.module === module.id && matchesQuery(item, query));
      if (!lessons.length) return '';
      shown += lessons.length;
      return `<section class="home-block js-lessons-module" id="js-unit-${esc(module.id)}" aria-labelledby="js-unit-heading-${esc(module.id)}">
        <header class="home-block-heading"><span class="home-block-number">${String(moduleIndex + 1).padStart(2, '0')}</span><div><h3 id="js-unit-heading-${esc(module.id)}">${esc(module.title)}</h3><p>${esc(module.description)}</p></div></header>
        <div class="home-cards">${lessons.map(renderCard).join('')}</div>
      </section>`;
    }).join('');
    if (resultCount) resultCount.textContent = `Показано ${shown} из ${data.lessons.length} уроков`;
    if (empty) empty.hidden = shown > 0;
    const progress = document.querySelector('[data-js-project-progress]');
    if (progress) progress.textContent = `${completed.size} из ${data.lessons.length} уроков пройдено`;
  };

  search?.addEventListener('input', render);
  filter?.addEventListener('change', render);
  window.addEventListener('js-course-progress-change', (event) => {
    if (event.detail?.ids) completed = new Set(event.detail.ids.map(Number));
    else readProgress();
    render();
  });
  window.addEventListener('storage', (event) => {
    if (event.key === 'js-project-lessons-complete-v1') { readProgress(); render(); }
  });
  window.addEventListener('pageshow', () => { readProgress(); render(); });
  render();
})();
