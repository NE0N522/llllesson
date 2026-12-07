(() => {
  const data = window.JS_COURSE_DATA;
  const root = document.querySelector('[data-js-course-root]');
  if (!data || !root) return;
  const progressKey = 'js-course-complete-v1';
  const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const countWithWord = (count, one, few, many) => {
    const value = Math.abs(Number(count)) % 100;
    const last = value % 10;
    const word = value > 10 && value < 20 ? many : last === 1 ? one : last >= 2 && last <= 4 ? few : many;
    return `${count} ${word}`;
  };
  const getDone = () => {
    try {
      const values = JSON.parse(localStorage.getItem(progressKey) || '[]');
      return new Set(Array.isArray(values) ? values.map(Number) : []);
    } catch { return new Set(); }
  };
  const done = getDone();
  const card = (item) => {
    const completed = done.has(item.id);
    const tagList = item.topics.slice(0, 5).map((topic) => `<code>${escapeHtml(topic)}</code>`).join('');
    const kind = item.id === 15 ? 'Практика Git' : item.id === 16 ? 'Повторение HTML/CSS' : 'JavaScript';
    return `<a class="js-course-card" href="lesson.html?lesson=${item.id}">
      <span class="js-course-card-head"><span class="js-course-card-number">Урок ${String(item.id).padStart(2, '0')} · ${kind}</span><span class="js-course-card-status${completed ? ' done' : ''}">${completed ? 'Пройден' : 'Открыть'}</span></span>
      <h4>${escapeHtml(item.title)}</h4><p>${escapeHtml(item.summary)}</p><span class="js-course-tags" aria-label="Темы урока">${tagList}</span><span class="js-course-card-foot"><span>${countWithWord(item.steps.length, 'шаг', 'шага', 'шагов')} · ${countWithWord(item.steps.reduce((n, s) => n + s.examples.length, 0), 'пример', 'примера', 'примеров')}</span><span aria-hidden="true">→</span></span>
    </a>`;
  };
  const render = () => {
    const query = (document.querySelector('[data-js-search]')?.value || '').trim().toLocaleLowerCase('ru');
    const filter = document.querySelector('[data-js-filter]')?.value || 'all';
    const visibleIds = new Set();
    const blocks = data.modules.map((module, moduleIndex) => {
      const lessons = module.lessons.map((id) => data.lessons.find((item) => item.id === id)).filter(Boolean).filter((item) => {
        const matchesQuery = !query || `${item.id} ${item.title} ${item.summary} ${item.topics.join(' ')} ${item.goal}`.toLocaleLowerCase('ru').includes(query);
        const matchesStatus = filter === 'all' || (filter === 'done' ? done.has(item.id) : !done.has(item.id));
        if (matchesQuery && matchesStatus) visibleIds.add(item.id);
        return matchesQuery && matchesStatus;
      });
      if (!lessons.length) return '';
      return `<section class="js-course-module" aria-labelledby="js-module-${escapeHtml(module.id)}"><header class="js-module-heading"><span class="js-module-number">${String(moduleIndex + 1).padStart(2, '0')}</span><div><h3 id="js-module-${escapeHtml(module.id)}">${escapeHtml(module.title)}</h3><p>${escapeHtml(module.description)}</p></div></header><div class="js-course-cards">${lessons.map(card).join('')}</div></section>`;
    }).join('');
    root.innerHTML = blocks;
    const empty = document.querySelector('[data-js-empty]');
    if (empty) empty.hidden = visibleIds.size !== 0;
  };
  const updateProgress = () => {
    const total = data.lessons.length;
    const count = done.size;
    const percent = total ? Math.round(count / total * 100) : 0;
    document.querySelectorAll('[data-js-lesson-count]').forEach((el) => { el.textContent = String(total); });
    document.querySelectorAll('[data-js-module-count]').forEach((el) => { el.textContent = String(data.modules.length); });
    document.querySelectorAll('[data-js-progress-count]').forEach((el) => { el.textContent = `${count} из ${total} уроков пройдено`; });
    document.querySelectorAll('[data-js-progress-copy]').forEach((el) => { el.textContent = count ? `Ты прошёл ${percent}% программы. Отметки сохраняются только в этом браузере.` : 'Пройди темы по порядку или выбери нужную. Отметки сохраняются только в этом браузере.'; });
    document.querySelectorAll('[data-js-progress-bar]').forEach((el) => { el.style.width = `${percent}%`; });
    document.querySelectorAll('[aria-label="Прогресс курса JavaScript"]').forEach((el) => el.setAttribute('aria-valuenow', String(percent)));
  };
  document.querySelector('[data-js-search]')?.addEventListener('input', render);
  document.querySelector('[data-js-filter]')?.addEventListener('change', render);
  window.addEventListener('js-course-progress-change', (event) => {
    done.clear();
    (event.detail?.ids || []).forEach((id) => done.add(Number(id)));
    updateProgress();
    render();
  });
  const refreshProgress = () => {
    done.clear();
    getDone().forEach((id) => done.add(id));
    updateProgress();
    render();
  };
  window.addEventListener('storage', (event) => {
    if (event.key === progressKey || event.key === null) refreshProgress();
  });
  window.addEventListener('pageshow', refreshProgress);
  render();
  updateProgress();
})();
