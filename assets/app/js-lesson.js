(() => {
  const projectLessonPage = document.body.classList.contains('js-project-lesson-page');
  const data = projectLessonPage ? window.JS_PROJECT_LESSONS_DATA : window.JS_COURSE_DATA;
  const root = document.querySelector('#js-lesson-root');
  if (!data || !root) return;
  const esc = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const progressKey = projectLessonPage ? 'js-project-lessons-complete-v1' : 'js-course-complete-v1';
  const id = Number(new URLSearchParams(location.search).get('lesson'));
  const lesson = data.lessons.find((item) => item.id === id);
  const module = lesson ? data.modules.find((item) => item.id === lesson.module) : null;
  if (!lesson) {
    document.title = 'Урок не найден — JavaScript';
    root.innerHTML = `<section class="v3-message"><p class="v3-block-label">${projectLessonPage ? 'LESSONS ПО ПРОЕКТАМ' : 'КУРС JAVASCRIPT'}</p><h1>Урок не найден</h1><p>Вернись к программе и выбери урок из списка.</p><a class="v3-button" href="${projectLessonPage ? 'lessons.html' : 'index.html'}">К программе курса</a></section>`;
    return;
  }
  const displayNumber = lesson.number ?? lesson.id;
  document.title = `Урок ${displayNumber}: ${lesson.title} — JavaScript | Код по полочкам`;
  const formatList = (items) => items.map((item) => `<li>${esc(item)}</li>`).join('');
  const escapeScriptJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const makeDocument = (html, css, js, token) => {
    const policy = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline' data:; img-src data:; font-src data:; connect-src 'none'; media-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'; frame-src 'none'";
    const safeCss = String(css || '').replace(/<\/style/gi, '<\\/style');
    const starter = '*,*::before,*::after{box-sizing:border-box}html{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#26334a;background:#fff}body{min-height:100vh;margin:0;padding:20px;font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26334a;background:#fff}button,input,select,textarea{font:inherit}img{max-width:100%;height:auto}';
    const safeToken = escapeScriptJson(token);
    const projectStorage = projectLessonPage ? `try{const values=new Map();Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:(key)=>values.has(String(key))?values.get(String(key)):null,setItem:(key,value)=>values.set(String(key),String(value)),removeItem:(key)=>values.delete(String(key)),clear:()=>values.clear()}})}catch{}window.prompt=(message,initial="")=>{console.info("[prompt]",message,"→",initial||"16");return initial||"16"};window.alert=(message)=>console.info("[alert]",message);window.confirm=(message)=>{console.info("[confirm]",message,"→ Да");return true}` : '';
    const bootstrap = `(function(){const token=${safeToken};${projectStorage};const describe=(value)=>{if(value instanceof Error)return value.name+": "+value.message;if(typeof value==="string")return value;if(value===undefined)return "undefined";if(typeof value==="function")return "[Function "+(value.name||"anonymous")+"]";try{const json=JSON.stringify(value);return json===undefined?String(value):json}catch{return String(value)}};const send=(kind,args)=>{parent.postMessage({channel:"js-course-console",token,kind,text:Array.from(args).map(describe).join(" ")},"*")};for(const kind of ["log","info","warn","error","debug"]){console[kind]=(...args)=>send(kind,args)}window.addEventListener("error",(event)=>send("error",[event.message||"Ошибка JavaScript"]));window.addEventListener("unhandledrejection",(event)=>send("error",[event.reason]));const nativeInterval=window.setInterval;const nativeClear=window.clearInterval;window.setInterval=(...args)=>{const timer=nativeInterval(...args);window.setTimeout(()=>nativeClear(timer),60000);return timer}})();`;
    const execution = `try{(0,eval)(${escapeScriptJson(String(js || ''))})}catch(error){console.error(error)}finally{parent.postMessage({channel:"js-course-console",token:${safeToken},kind:"done"},"*")}`;
    const body = html || '<main><p>Запусти код и посмотри результат в консоли.</p></main>';
    return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${policy}"><style>${starter}\n${safeCss}</style></head><body>${body}<script>${bootstrap}<\/script><script>${execution}<\/script></body></html>`;
  };
  const copyText = async (value) => {
    try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(value); return true; } } catch { /* Use the local fallback. */ }
    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { copied = false; }
    field.remove();
    return copied;
  };
  let done = new Set();
  try { done = new Set(JSON.parse(localStorage.getItem(progressKey) || '[]').map(Number)); } catch { /* Progress remains available for this page. */ }
  const stepsHtml = lesson.steps.map((item, index) => `<a href="#js-step-${index + 1}">${String(index + 1).padStart(2, '0')} · ${esc(item.title)}</a>`).join('');
  const examplesHtml = lesson.steps.map((item, stepIndex) => {
    const buttons = item.examples.map((example, exampleIndex) => `<button type="button" data-example-select="${stepIndex}-${exampleIndex}" aria-pressed="${exampleIndex === 0}">Пример ${exampleIndex + 1}<span>${esc(example.title)}</span></button>`).join('');
    const panels = item.examples.map((example, exampleIndex) => {
      const key = `${stepIndex}-${exampleIndex}`;
      const mode = example.mode || 'console';
      if (mode === 'terminal') return `<section class="js-example js-terminal-example" data-js-example="${key}" data-js-mode="terminal"${exampleIndex ? ' hidden' : ''}><header class="js-example-head"><div><h3>${esc(example.title)}</h3><p class="js-example-note">${esc(example.note)}</p></div><span class="js-example-mode">Командная строка</span></header><pre><code>${esc(example.terminal)}</code></pre><p>Команды показаны как последовательность действий. Их выполняют в терминале из папки проекта.</p></section>`;
      const languages = ['html', 'css', 'js'].filter((language) => language === 'js' || String(example[language] || '').trim());
      const tabs = languages.map((language, tabIndex) => `<button type="button" role="tab" id="js-${key}-tab-${language}" aria-controls="js-${key}-panel-${language}" aria-selected="${tabIndex === 0}" data-js-tab="${language}">${language === 'js' ? 'JavaScript' : language.toUpperCase()}</button>`).join('');
      const panelsMarkup = languages.map((language, tabIndex) => `<section class="js-code-panel-inner" role="tabpanel" id="js-${key}-panel-${language}" aria-labelledby="js-${key}-tab-${language}" data-js-panel="${language}"${tabIndex ? ' hidden' : ''}><div class="js-editor-heading"><strong>${language === 'js' ? 'JavaScript' : language.toUpperCase()} · ${language === 'js' ? 'script.js' : language === 'html' ? 'index.html' : 'style.css'}</strong><button type="button" data-js-copy="${language}">Копировать</button></div><div class="js-editor-host" data-editor-host="${language}" aria-label="Редактор ${language}"></div></section>`).join('');
      return `<section class="js-example" data-js-example="${key}" data-js-mode="${mode}"${exampleIndex ? ' hidden' : ''}><header class="js-example-head"><div><h3>${esc(example.title)}</h3><p class="js-example-note">${esc(example.note)}</p></div><span class="js-example-mode">${mode === 'browser' ? 'Страница + консоль' : 'Консоль'}</span></header><div class="js-mobile-switcher" role="group" aria-label="Показать код или результат"><button type="button" data-js-mobile="code" aria-pressed="true">Код</button><button type="button" data-js-mobile="result" aria-pressed="false">${mode === 'browser' ? 'Результат' : 'Консоль'}</button></div><div class="js-code-output" data-js-mobile-view="code"><section class="js-code-panel"><div class="js-code-tabs" role="tablist" aria-label="Файлы примера">${tabs}</div>${panelsMarkup}<div class="js-run-controls"><button class="js-run-button" type="button" data-js-run>Запустить ▶</button><button type="button" data-js-reset>Вернуть пример</button><button type="button" data-js-clear>Очистить консоль</button>${mode === 'browser' ? '<button type="button" data-js-fullscreen>Предпросмотр во весь экран</button>' : ''}<span class="js-run-status" aria-live="polite"></span></div></section><section class="js-output-panel" aria-label="Результат JavaScript"><header class="js-output-heading"><span>${mode === 'browser' ? 'Предпросмотр страницы' : 'Консоль JavaScript'}</span><span class="js-output-label">${mode === 'browser' ? 'изолированная страница' : 'вывод программы'}</span></header><div class="js-preview-stage"${mode === 'console' ? ' hidden' : ''}><iframe class="js-browser-frame" title="Предпросмотр: ${esc(example.title)}" sandbox="allow-scripts" referrerpolicy="no-referrer" data-js-frame></iframe></div><iframe class="js-console-runner" title="Изолированный запуск кода" sandbox="allow-scripts" referrerpolicy="no-referrer" data-js-frame-runner${mode === 'console' ? '' : ' hidden'}></iframe><div class="js-console-log" role="log" aria-live="polite" data-js-console><span class="js-console-placeholder">Нажми «Запустить», чтобы увидеть результат.</span></div></section></div></section>`;
    }).join('');
    return `<section class="v3-step js-step" id="js-step-${stepIndex + 1}"><div class="v3-step-number">Шаг ${String(stepIndex + 1).padStart(2, '0')}</div><h2 tabindex="-1">${esc(item.title)}</h2><div class="v3-step-copy"><p><strong>${esc(item.key)}</strong></p>${item.paragraphs.map((text) => `<p>${esc(text)}</p>`).join('')}</div>${item.teacher ? `<aside class="js-teacher-note"><strong>Подсказка учителю</strong>${esc(item.teacher)}</aside>` : ''}${item.checks?.length ? `<details class="js-check-details"><summary>Проверь, что понял</summary><ul>${formatList(item.checks)}</ul></details>` : ''}<section class="js-step-examples" aria-label="Примеры к шагу"><div class="js-example-switcher" role="group" aria-label="Переключить пример">${buttons}</div>${panels}</section></section>`;
  }).join('');
  const practiceHtml = lesson.practice ? `<section class="js-project-task" id="js-practice"><span class="v3-block-label">ПРАКТИКА ПОСЛЕ УРОКА</span><h2>${esc(lesson.practice.title)}</h2><p>${esc(lesson.practice.task)}</p><h3>Проверь результат</h3><ul>${(lesson.practice.criteria || []).map((item) => `<li>${esc(item)}</li>`).join('')}</ul>${lesson.practice.hint ? `<details><summary>Подсказка для начала</summary><p>${esc(lesson.practice.hint)}</p></details>` : ''}${lesson.practice.challenge ? `<p class="js-project-challenge"><strong>Если готово:</strong> ${esc(lesson.practice.challenge)}</p>` : ''}</section>` : '';
  const previous = data.lessons.find((item) => item.id === id - 1);
  const next = data.lessons.find((item) => item.id === id + 1);
  root.innerHTML = `<div class="v3-container js-lesson-container"><nav class="v3-breadcrumbs"><a href="../index.html">Главная</a><span>/</span><a href="index.html">Курс JavaScript</a><span>/</span><span>Урок ${displayNumber}</span></nav><header class="v3-hero js-lesson-hero"><span class="v3-block-label">${esc(module?.title || 'КУРС JAVASCRIPT')} · УРОК ${displayNumber}</span><h1>${esc(lesson.title)}</h1><p class="v3-goal">${esc(lesson.goal)}</p>${lesson.source ? `<p class="js-lesson-source"><strong>По материалам архива:</strong> ${esc(lesson.source)}</p>` : ''}<div class="v3-chips"><span class="v3-chip">JavaScript · урок ${displayNumber}</span><span class="v3-chip">${lesson.steps.length} шага</span>${lesson.minutes ? `<span class="v3-chip">≈ ${lesson.minutes} минут</span>` : ''}</div></header><section class="v3-learn js-lesson-learn"><h2>Что изучим</h2><ul class="v3-learn-list">${lesson.steps.map((item) => `<li><strong>${esc(item.key)}</strong></li>`).join('')}</ul></section><div class="v3-lesson-layout"><details class="v3-contents" data-contents><summary>Содержание</summary><nav class="v3-contents-nav" aria-label="Содержание урока">${stepsHtml}<a href="reference.html">Справочник JavaScript →</a><a href="#js-practice">Практика</a><a href="#js-check">Проверка понимания</a></nav></details><article class="v3-lesson-body js-lesson-main">${examplesHtml}${practiceHtml}<section class="js-lesson-can" id="js-check"><h2>Проверка понимания</h2>${lesson.checks.map((check) => `<label><input type="checkbox"><span>${esc(check)}</span></label>`).join('')}<div class="js-lesson-actions"><button type="button" class="v3-button" data-js-complete>${done.has(id) ? 'Урок пройден ✓' : 'Отметить урок пройденным'}</button><a class="home-secondary" href="index.html">К программе</a><a class="home-secondary" href="reference.html">Открыть справочник</a><span class="js-complete-status" aria-live="polite"></span></div></section><nav class="js-lesson-nav" aria-label="Переход между уроками">${previous ? `<a href="lesson.html?lesson=${previous.id}"><span>← Предыдущий · урок ${previous.number ?? previous.id}</span><strong>${esc(previous.title)}</strong></a>` : '<a href="index.html"><span>← К программе</span><strong>Все уроки JavaScript</strong></a>'}${next ? `<a href="lesson.html?lesson=${next.id}"><span>Следующий · урок ${next.number ?? next.id} →</span><strong>${esc(next.title)}</strong></a>` : '<a href="index.html"><span>Завершить блок</span><strong>К программе курса ↑</strong></a>'}</nav></article></div></div>`;
  if (projectLessonPage) {
    const programLink = root.querySelector('.v3-breadcrumbs a[href="index.html"]');
    if (programLink) { programLink.href = 'lessons.html'; programLink.textContent = 'Lessons по проектам'; }
    const navLinks = [...root.querySelectorAll('.js-lesson-nav a')];
    navLinks.forEach((link) => { link.href = link.getAttribute('href').replace(/^lesson\.html/, 'project-lesson.html').replace(/^index\.html/, 'lessons.html'); });
    const programAction = root.querySelector('.js-lesson-actions a[href="index.html"]');
    if (programAction) { programAction.href = 'lessons.html'; programAction.textContent = 'К Lessons'; }
    const number = String(displayNumber).padStart(2, '0');
    const label = root.querySelector('.js-lesson-hero .v3-block-label');
    if (label) label.textContent = `${module?.title || 'LESSONS'} · УРОК ${number}`;
    const chip = root.querySelector('.js-lesson-hero .v3-chip');
    if (chip) chip.textContent = `Lessons · урок ${number}`;
  }
  if (window.matchMedia('(min-width: 960px)').matches) root.querySelector('[data-contents]')?.setAttribute('open', '');

  const exampleMap = new Map();
  let runToken = '';
  lesson.steps.forEach((item, stepIndex) => item.examples.forEach((example, exampleIndex) => exampleMap.set(`${stepIndex}-${exampleIndex}`, example)));
  const setStatus = (exampleCard, message) => { const status = exampleCard.querySelector('.js-run-status'); if (status) status.textContent = message; };
  const appendConsole = (box, kind, text) => {
    box.querySelector('.js-console-placeholder')?.remove();
    const row = document.createElement('div');
    row.className = `js-console-line ${kind === 'warn' ? 'warn' : kind === 'error' ? 'error' : ''}`;
    row.textContent = text || ' ';
    box.append(row);
    box.scrollTop = box.scrollHeight;
  };
  let activeFrame = null;
  window.addEventListener('message', (event) => {
    if (!activeFrame || event.source !== activeFrame.contentWindow) return;
    const message = event.data;
    if (!message || message.channel !== 'js-course-console' || message.token !== runToken) return;
    if (message.kind === 'done') return;
    document.querySelectorAll('[data-js-console]').forEach((box) => {
      if (box.dataset.runToken === runToken) appendConsole(box, message.kind, message.text);
    });
  });

  const examples = [...root.querySelectorAll('[data-js-example]')];
  const ensureMount = async (card, example) => {
    if (card.dataset.jsMode === 'terminal') return;
    if (card.dataset.editorReady === 'true') return;
    if (card.dataset.editorLoading === 'true') return card._mountPromise;
    card.dataset.editorLoading = 'true';
    card._mountPromise = (async () => {
      const api = await window.loadCourseCodeEditor();
      const fontSize = await (window.loadCourseEditorFontSize?.() || Promise.resolve(15));
      if (!card.isConnected) return;
      card._editors = {};
      const editorHosts = [...card.querySelectorAll('[data-editor-host]')];
      editorHosts.forEach((host) => {
        const language = host.dataset.editorHost;
        host.replaceChildren();
        card._editors[language] = api.createEditor(host, {
          value: example[language] || '',
          language: language === 'js' ? 'javascript' : language,
          lineWrapping: true,
          fontSize,
          ariaLabel: `${language === 'js' ? 'JavaScript' : language.toUpperCase()} · ${example.title}`,
          onStatus: (message) => setStatus(card, message),
        });
      });
      card.dataset.editorReady = 'true';
    })().catch((error) => {
      setStatus(card, error?.message || 'Редактор не загрузился. Можно обновить страницу.');
    }).finally(() => { card.dataset.editorLoading = 'false'; });
    return card._mountPromise;
  };
  const readSource = (card, example, language) => card._editors?.[language]?.getValue() ?? example[language] ?? '';
  const run = async (card, example) => {
    await ensureMount(card, example);
    const consoleBox = card.querySelector('[data-js-console]');
    const frame = card.dataset.jsMode === 'browser' ? card.querySelector('[data-js-frame]') : card.querySelector('[data-js-frame-runner]');
    if (!frame || !consoleBox) return;
    consoleBox.replaceChildren();
    runToken = `${lesson.id}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    activeFrame = frame;
    consoleBox.dataset.runToken = runToken;
    frame.dataset.jsRunner = 'true';
    frame.srcdoc = makeDocument(readSource(card, example, 'html'), readSource(card, example, 'css'), readSource(card, example, 'js'), runToken);
    setStatus(card, 'Пример запущен. Результат останется на экране.');
    if (card.dataset.jsMode === 'browser') {
      const stage = card.querySelector('.js-preview-stage');
      stage?.addEventListener('fullscreenchange', () => {
        const button = card.querySelector('[data-js-fullscreen]');
        if (button) button.textContent = document.fullscreenElement === stage ? 'Свернуть предпросмотр' : 'Предпросмотр во весь экран';
      }, { once: true });
    }
  };

  examples.forEach((card) => {
    const key = card.dataset.jsExample;
    const example = exampleMap.get(key);
    if (!example) return;
    const load = async () => {
      await ensureMount(card, example);
      await run(card, example);
    };
    card.querySelectorAll('[data-js-tab]').forEach((tab) => tab.addEventListener('click', async () => {
      const language = tab.dataset.jsTab;
      card.querySelectorAll('[data-js-tab]').forEach((button) => button.setAttribute('aria-selected', String(button === tab)));
      card.querySelectorAll('[data-js-panel]').forEach((panel) => { panel.hidden = panel.dataset.jsPanel !== language; });
      await ensureMount(card, example);
      card._editors?.[language]?.focus?.();
    }));
    card.querySelector('[data-js-run]')?.addEventListener('click', () => run(card, example));
    card.querySelector('[data-js-reset]')?.addEventListener('click', async () => {
      await ensureMount(card, example);
      Object.entries(card._editors || {}).forEach(([language, editor]) => editor.setValue(example[language] || '', { silent: true }));
      setStatus(card, 'Исходный код примера восстановлен.');
      run(card, example);
    });
    card.querySelector('[data-js-clear]')?.addEventListener('click', () => {
      const box = card.querySelector('[data-js-console]');
      if (box) { box.replaceChildren(); box.innerHTML = '<span class="js-console-placeholder">Консоль очищена.</span>'; }
    });
    card.querySelectorAll('[data-js-copy]').forEach((button) => button.addEventListener('click', async () => {
      await ensureMount(card, example);
      const language = button.dataset.jsCopy;
      const copied = await copyText(readSource(card, example, language));
      setStatus(card, copied ? `${language === 'js' ? 'JavaScript' : language.toUpperCase()} скопирован.` : 'Не удалось скопировать код. Выдели его вручную.');
    }));
    card.querySelector('[data-js-fullscreen]')?.addEventListener('click', async () => {
      const stage = card.querySelector('.js-preview-stage');
      try {
        if (document.fullscreenElement === stage) await document.exitFullscreen();
        else await stage.requestFullscreen();
      } catch { setStatus(card, 'Полный экран недоступен в этом браузере.'); }
    });
    card.querySelectorAll('[data-js-mobile]').forEach((button) => button.addEventListener('click', () => {
      const view = button.dataset.jsMobile;
      const layout = card.querySelector('[data-js-mobile-view]');
      layout.dataset.jsMobileView = view;
      card.querySelectorAll('[data-js-mobile]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      if (view === 'result') run(card, example);
    }));
    card.querySelectorAll('[data-editor-host]').forEach((host) => host.addEventListener('focusin', () => ensureMount(card, example), { once: true }));
  });
  root.querySelectorAll('[data-example-select]').forEach((button) => button.addEventListener('click', async () => {
    const [stepIndex, exampleIndex] = button.dataset.exampleSelect.split('-').map(Number);
    const stepRoot = button.closest('.js-step-examples');
    stepRoot.querySelectorAll('[data-example-select]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    stepRoot.querySelectorAll('[data-js-example]').forEach((panel) => { panel.hidden = panel.dataset.jsExample !== `${stepIndex}-${exampleIndex}`; });
    const active = stepRoot.querySelector(`[data-js-example="${stepIndex}-${exampleIndex}"]`);
    const example = exampleMap.get(`${stepIndex}-${exampleIndex}`);
    if (active && example) { await ensureMount(active, example); run(active, example); }
  }));

  const completeButton = root.querySelector('[data-js-complete]');
  completeButton?.addEventListener('click', () => {
    const allChecks = [...root.querySelectorAll('.js-lesson-can input[type="checkbox"]')];
    if (allChecks.length && !allChecks.every((checkbox) => checkbox.checked)) {
      root.querySelector('.js-complete-status').textContent = 'Сначала отметь пункты самопроверки.';
      root.querySelector('.js-lesson-can').classList.add('needs-check');
      root.querySelector('.js-lesson-can').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (!done.has(id)) done.add(id);
    try { localStorage.setItem(progressKey, JSON.stringify([...done])); } catch { /* Progress remains updated for this page. */ }
    completeButton.textContent = 'Урок пройден ✓';
    root.querySelector('.js-complete-status').textContent = 'Отметка хранится в этом браузере.';
    window.dispatchEvent(new CustomEvent('js-course-progress-change', { detail: { ids: [...done] } }));
  });
  root.querySelectorAll('.js-lesson-can input[type="checkbox"]').forEach((checkbox) => checkbox.addEventListener('change', () => root.querySelector('.js-lesson-can')?.classList.remove('needs-check')));

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const card = entry.target;
        const example = exampleMap.get(card.dataset.jsExample);
        if (example) { ensureMount(card, example).then(() => { if (card.hidden) return; if (card.dataset.autoRun !== 'true') { card.dataset.autoRun = 'true'; run(card, example); } }); }
        observer.unobserve(card);
      });
    }, { rootMargin: '240px 0px' });
    examples.filter((card) => !card.hidden).forEach((card) => observer.observe(card));
  } else {
    const first = examples.find((card) => !card.hidden);
    if (first) { const example = exampleMap.get(first.dataset.jsExample); ensureMount(first, example).then(() => { first.dataset.autoRun = 'true'; run(first, example); }); }
  }
})();
