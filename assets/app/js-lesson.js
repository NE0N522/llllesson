(() => {
  const projectLessonPage = document.body.classList.contains('js-project-lesson-page');
  const data = projectLessonPage ? window.JS_PROJECT_LESSONS_DATA : window.JS_COURSE_DATA;
  const root = document.querySelector('#js-lesson-root');
  if (!data || !root) return;
  const esc = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const progressKey = projectLessonPage ? 'js-project-lessons-complete-v1' : 'js-course-complete-v1';
  const id = Number(new URLSearchParams(location.search).get('lesson'));
  const checkKey = projectLessonPage ? `${progressKey}-checks-${id}` : `${progressKey}-checks-pdf-guide-v1-${id}`;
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
  const countWithWord = (count, one, few, many) => {
    const value = Math.abs(Number(count)) % 100;
    const last = value % 10;
    const word = value > 10 && value < 20 ? many : last === 1 ? one : last >= 2 && last <= 4 ? few : many;
    return `${count} ${word}`;
  };
  const escapeScriptJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const makeDocument = (html, css, js, token, mode = 'console') => {
    const policy = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; worker-src blob:; style-src 'unsafe-inline' data:; img-src data:; font-src data:; connect-src 'none'; media-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'; frame-src 'none'";
    const safeCss = String(css || '').replace(/<\/style/gi, '<\\/style');
    const starter = '*,*::before,*::after{box-sizing:border-box}html{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#26334a;background:#fff}body{min-height:100vh;margin:0;padding:20px;font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26334a;background:#fff}button,input,select,textarea{font:inherit}img{max-width:100%;height:auto}';
    const safeToken = escapeScriptJson(token);
    const storageShim = `try{const createStorage=()=>{const values=new Map();return{getItem:(key)=>values.has(String(key))?values.get(String(key)):null,setItem:(key,value)=>values.set(String(key),String(value)),removeItem:(key)=>values.delete(String(key)),clear:()=>values.clear()}};Object.defineProperty(window,"localStorage",{configurable:true,value:createStorage()});Object.defineProperty(window,"sessionStorage",{configurable:true,value:createStorage()})}catch{}`;
    const bootstrap = `(function(){
      const token=${safeToken};${storageShim};
      let sent=0,limitShown=false,timerCount=0;
      const describe=(value)=>{
        if(value instanceof Error)return value.name+": "+value.message;
        if(typeof value==="string")return value;
        if(value===undefined)return "undefined";
        if(typeof value==="function")return "[Function "+(value.name||"anonymous")+"]";
        try{const json=JSON.stringify(value);return json===undefined?String(value):json}catch{return String(value)}
      };
      const send=(kind,args)=>{
        if(sent>=499){
          if(!limitShown){limitShown=true;parent.postMessage({channel:"js-course-console",token,kind:"warn",text:"Вывод ограничен 500 строками."},"*")}
          return;
        }
        sent++;
        parent.postMessage({channel:"js-course-console",token,kind,text:Array.from(args).map(describe).join(" ")},"*");
      };
      for(const kind of ["log","info","warn","error","debug"])console[kind]=(...args)=>send(kind,args);
      window.addEventListener("error",(event)=>send("error",[event.message||"Ошибка JavaScript"]));
      window.addEventListener("unhandledrejection",(event)=>send("error",[event.reason]));
      window.prompt=(message,initial="")=>{send("info",["[prompt]",message,"→",initial||""]);return initial||""};
      window.alert=(message)=>send("info",["[alert]",message]);
      window.confirm=(message)=>{send("info",["[confirm]",message,"→ Да"]);return true};
      const started=Date.now(),nativeTimeout=window.setTimeout.bind(window),nativeInterval=window.setInterval.bind(window),nativeClearInterval=window.clearInterval.bind(window),intervals=new Set();
      window.setTimeout=(callback,delay,...args)=>{
        if(timerCount>=100||Date.now()-started>=5000)return-1;
        timerCount++;
        return nativeTimeout(callback,Math.min(Math.max(Number(delay)||0,0),5000),...args);
      };
      window.setInterval=(callback,delay,...args)=>{
        if(timerCount>=100||Date.now()-started>=5000)return-1;
        timerCount++;
        const timer=nativeInterval(callback,delay,...args);
        intervals.add(timer);
        nativeTimeout(()=>{if(intervals.delete(timer))nativeClearInterval(timer)},5000);
        return timer;
      };
      window.clearInterval=(timer)=>{intervals.delete(timer);nativeClearInterval(timer)};
    })();`;
    const workerSource = String.raw`(function(){
      self.window=self;
      let sent=0,limitShown=false,timerCount=0,scriptDone=false,idleScheduled=false;
      const timeouts=new Set(),intervals=new Set();
      const nativeTimeout=self.setTimeout.bind(self),nativeInterval=self.setInterval.bind(self);
      const nativeClearTimeout=self.clearTimeout.bind(self),nativeClearInterval=self.clearInterval.bind(self);
      const post=(message)=>self.postMessage(message);
      const describe=(value)=>{
        if(value instanceof Error)return value.name+": "+value.message;
        if(typeof value==="string")return value;
        if(value===undefined)return "undefined";
        if(typeof value==="function")return "[Function "+(value.name||"anonymous")+"]";
        try{const json=JSON.stringify(value);return json===undefined?String(value):json}catch{return String(value)}
      };
      const send=(kind,args)=>{
        if(sent>=499){if(!limitShown){limitShown=true;post({kind:"warn",text:"Вывод ограничен 500 строками."})}return}
        sent++;
        post({kind,text:Array.from(args).map(describe).join(" ")});
      };
      const signalIdle=()=>{
        if(!scriptDone||timeouts.size||intervals.size||idleScheduled)return;
        idleScheduled=true;
        nativeTimeout(()=>{
          idleScheduled=false;
          if(scriptDone&&!timeouts.size&&!intervals.size)post({kind:"idle"});
        },0);
      };
      for(const kind of ["log","info","warn","error","debug"])console[kind]=(...args)=>send(kind,args);
      self.prompt=(message,initial="")=>{send("info",["[prompt]",message,"→",initial||""]);return initial||""};
      self.alert=(message)=>send("info",["[alert]",message]);
      self.confirm=(message)=>{send("info",["[confirm]",message,"→ Да"]);return true};
      self.addEventListener("error",(event)=>send("error",[event.message||"Ошибка JavaScript"]));
      const started=Date.now();
      self.setTimeout=(callback,delay,...args)=>{
        if(timerCount>=100||Date.now()-started>=5000)return-1;
        timerCount++;
        let timer;
        timer=nativeTimeout((...callbackArgs)=>{
          timeouts.delete(timer);
          try{callback(...callbackArgs)}finally{signalIdle()}
        },Math.min(Math.max(Number(delay)||0,0),5000),...args);
        timeouts.add(timer);
        return timer;
      };
      self.clearTimeout=(timer)=>{timeouts.delete(timer);nativeClearTimeout(timer);signalIdle()};
      self.setInterval=(callback,delay,...args)=>{
        if(timerCount>=100||Date.now()-started>=5000)return-1;
        timerCount++;
        let timer;
        timer=nativeInterval((...callbackArgs)=>{
          try{callback(...callbackArgs)}finally{signalIdle()}
        },delay,...args);
        intervals.add(timer);
        nativeTimeout(()=>{
          if(intervals.delete(timer)){nativeClearInterval(timer);signalIdle()}
        },5000);
        return timer;
      };
      self.clearInterval=(timer)=>{intervals.delete(timer);nativeClearInterval(timer);signalIdle()};
      self.addEventListener("message",(event)=>{
        try{(0,eval)(String(event.data?.code||""))}
        catch(error){send("error",[error])}
        finally{scriptDone=true;post({kind:"done"});signalIdle()}
      });
    })();`;
    const consoleRunner = `(function(){
      const token=${safeToken},source=${escapeScriptJson(workerSource)},code=${escapeScriptJson(String(js||''))};
      let worker,url,watchdog,idleTimer,finished=false;
      const send=(kind,text)=>parent.postMessage({channel:"js-course-console",token,kind,text},"*");
      const stop=(timedOut=false)=>{
        if(finished)return;
        finished=true;
        clearTimeout(watchdog);clearTimeout(idleTimer);
        if(worker)worker.terminate();
        if(url)URL.revokeObjectURL(url);
        if(timedOut)send("error","Код остановлен: превышено время запуска.");
        parent.postMessage({channel:"js-course-console",token,kind:"done"},"*");
      };
      try{
        url=URL.createObjectURL(new Blob([source],{type:"text/javascript"}));
        worker=new Worker(url);
        watchdog=setTimeout(()=>stop(true),6200);
        worker.addEventListener("message",(event)=>{
          const message=event.data||{};
          if(message.kind==="done")return;
          if(message.kind==="idle"){
            idleTimer=setTimeout(()=>stop(false),120);
            return;
          }
          send(message.kind||"log",String(message.text||""));
          clearTimeout(idleTimer);
        });
        worker.addEventListener("error",(event)=>{
          send("error",event.message||"Не удалось выполнить JavaScript.");
          stop(false);
        });
        worker.postMessage({code});
      }catch(error){
        send("error",error?.message||"Не удалось запустить безопасный редактор примеров.");
        stop(false);
      }
    })();`;
    const execution = mode === 'console' ? consoleRunner : `try{(0,eval)(${escapeScriptJson(String(js || ''))})}catch(error){console.error(error)}finally{parent.postMessage({channel:"js-course-console",token:${safeToken},kind:"done"},"*")}`;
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
      const buttons = item.examples.map((example, exampleIndex) => `<button type="button" data-example-select="${stepIndex}-${exampleIndex}" aria-pressed="${exampleIndex === 0}"><strong>Пример ${exampleIndex + 1}</strong><span>${esc(example.title)}</span></button>`).join('');
    const pdfSections = lesson.pdfSections?.[stepIndex] || [];
    const pdfSectionsHtml = pdfSections.length ? `<div class="js-pdf-topic-list" aria-label="Разделы PDF к шагу ${stepIndex + 1}">${pdfSections.map((section) => `<section class="js-pdf-topic"><h3>${esc(section.title)}</h3>${String(section.text || '').split(/\n\s*\n/).filter(Boolean).map((text) => `<p>${esc(text)}</p>`).join('')}${section.subsections?.length ? `<ul class="js-pdf-subtopics">${section.subsections.map((subsection) => `<li><strong>${esc(subsection.title)}</strong> — ${esc(subsection.text)}</li>`).join('')}</ul>` : ''}</section>`).join('')}</div>` : '';
    const panels = item.examples.map((example, exampleIndex) => {
      const key = `${stepIndex}-${exampleIndex}`;
      const mode = example.mode || 'console';
      if (mode === 'terminal') return `<section class="js-example js-terminal-example" data-js-example="${key}" data-js-mode="terminal"${exampleIndex ? ' hidden' : ''}><header class="js-example-head"><div><h3>${esc(example.title)}</h3><p class="js-example-note">${esc(example.note)}</p></div><span class="js-example-mode">Командная строка</span></header><pre><code>${esc(example.terminal)}</code></pre><p>Команды показаны как последовательность действий. Их выполняют в терминале из папки проекта.</p></section>`;
      const languageOrder = mode === 'console' ? ['js', 'html', 'css'] : ['html', 'css', 'js'];
      const languages = languageOrder.filter((language) => language === 'js' || String(example[language] || '').trim());
      const tabs = languages.map((language, tabIndex) => `<button type="button" role="tab" id="js-${key}-tab-${language}" aria-controls="js-${key}-panel-${language}" aria-selected="${tabIndex === 0}" data-js-tab="${language}">${language === 'js' ? 'JavaScript' : language.toUpperCase()}</button>`).join('');
      const panelsMarkup = languages.map((language, tabIndex) => `<section class="js-code-panel-inner" role="tabpanel" id="js-${key}-panel-${language}" aria-labelledby="js-${key}-tab-${language}" data-js-panel="${language}"${tabIndex ? ' hidden' : ''}><div class="js-editor-heading"><strong>${language === 'js' ? 'JavaScript' : language.toUpperCase()} · ${language === 'js' ? 'script.js' : language === 'html' ? 'index.html' : 'style.css'}</strong><button type="button" data-js-copy="${language}">Копировать</button></div><div class="js-editor-host" data-editor-host="${language}" aria-label="Редактор ${language}"></div></section>`).join('');
      return `<section class="js-example" data-js-example="${key}" data-js-mode="${mode}"${exampleIndex ? ' hidden' : ''}><header class="js-example-head"><div><h3>${esc(example.title)}</h3><p class="js-example-note">${esc(example.note)}</p></div><span class="js-example-mode">${mode === 'browser' ? 'Страница + консоль' : 'Консоль'}</span></header><div class="js-mobile-switcher" role="group" aria-label="Показать код или результат"><button type="button" data-js-mobile="code" aria-pressed="true">Код</button><button type="button" data-js-mobile="result" aria-pressed="false">${mode === 'browser' ? 'Результат' : 'Консоль'}</button></div><div class="js-code-output" data-js-mobile-view="code"><section class="js-code-panel"><div class="js-code-tabs" role="tablist" aria-label="Файлы примера">${tabs}</div>${panelsMarkup}<div class="js-run-controls"><button class="js-run-button" type="button" data-js-run>Запустить ▶</button><button type="button" data-js-reset>Вернуть пример</button><button type="button" data-js-clear>Очистить консоль</button>${mode === 'browser' ? '<button type="button" data-js-fullscreen>Предпросмотр во весь экран</button>' : ''}<span class="js-run-status" aria-live="polite"></span></div></section><section class="js-output-panel" aria-label="Результат JavaScript"><header class="js-output-heading"><span>${mode === 'browser' ? 'Предпросмотр страницы' : 'Консоль JavaScript'}</span><span class="js-output-label">${mode === 'browser' ? 'изолированная страница' : 'вывод программы'}</span></header><div class="js-preview-stage"${mode === 'console' ? ' hidden' : ''}><iframe class="js-browser-frame" title="Предпросмотр: ${esc(example.title)}" sandbox="allow-scripts" referrerpolicy="no-referrer" data-js-frame></iframe></div><iframe class="js-console-runner" title="Изолированный запуск кода" sandbox="allow-scripts" referrerpolicy="no-referrer" data-js-frame-runner${mode === 'console' ? '' : ' hidden'}></iframe><div class="js-console-log" role="log" aria-live="polite" data-js-console><span class="js-console-placeholder">Нажми «Запустить», чтобы увидеть результат.</span></div></section></div></section>`;
    }).join('');
    return `<section class="v3-step js-step" id="js-step-${stepIndex + 1}"><div class="v3-step-number">Шаг ${String(stepIndex + 1).padStart(2, '0')}</div><h2 tabindex="-1">${esc(item.title)}</h2><div class="js-step-copy v3-step-copy"><p><strong>${esc(item.key)}</strong></p>${item.paragraphs.map((text) => `<p>${esc(text)}</p>`).join('')}</div>${pdfSectionsHtml}${item.teacher ? `<details class="js-teacher-note"><summary><strong>Заметка учителю</strong></summary><p>${esc(item.teacher)}</p></details>` : ''}${item.checks?.length ? `<details class="js-check-details"><summary>Проверь, что понял</summary><ul>${formatList(item.checks)}</ul></details>` : ''}<section class="js-step-examples" aria-label="Примеры к шагу"><div class="js-example-switcher" role="group" aria-label="Переключить пример">${buttons}</div>${panels}</section></section>`;
  }).join('');
  const pdfPracticeHtml = lesson.pdfPractice?.length ? `<section class="js-pdf-practice" id="js-pdf-practice"><span class="v3-block-label">ПРАКТИКА ИЗ ИСХОДНОГО PDF</span><h2>${esc(lesson.pdfPracticeTitle || 'Практика по материалу урока')}</h2><p>Эти задания следуют практике и требованиям исходного материала. Сначала составь план, затем проверь результат на разных данных.</p><ol>${formatList(lesson.pdfPractice)}</ol></section>` : '';
  const practiceHtml = lesson.practice ? `<section class="js-project-task" id="js-practice"><span class="v3-block-label">ПРАКТИКА ПОСЛЕ УРОКА</span><h2>${esc(lesson.practice.title)}</h2><p>${esc(lesson.practice.task)}</p><h3>Проверь результат</h3><ul>${(lesson.practice.criteria || []).map((item) => `<li>${esc(item)}</li>`).join('')}</ul>${lesson.practice.hint ? `<details><summary>Подсказка для начала</summary><p>${esc(lesson.practice.hint)}</p></details>` : ''}${lesson.practice.challenge ? `<p class="js-project-challenge"><strong>Если готово:</strong> ${esc(lesson.practice.challenge)}</p>` : ''}</section>` : '';
  const lessonIndex = data.lessons.findIndex((item) => item.id === id);
  const previous = data.lessons[lessonIndex - 1] || null;
  const next = data.lessons[lessonIndex + 1] || null;
  root.innerHTML = `<div class="v3-container js-lesson-container"><nav class="v3-breadcrumbs"><a href="../index.html">Главная</a><span>/</span><a href="index.html">Курс JavaScript</a><span>/</span><span>Урок ${displayNumber}</span></nav><header class="v3-hero js-lesson-hero"><span class="v3-block-label">${esc(module?.title || 'КУРС JAVASCRIPT')} · УРОК ${displayNumber}</span><h1>${esc(lesson.title)}</h1><p class="v3-goal">${esc(lesson.goal)}</p>${lesson.pdfTitle ? `<p class="js-pdf-source"><span>Структура и темы сверены по PDF</span><strong>${esc(lesson.pdfTitle)}</strong></p>` : ''}${lesson.pdfTeacherNote ? `<details class="js-teacher-note js-pdf-teacher-note"><summary><strong>Примечание по исходному файлу</strong></summary><p>${esc(lesson.pdfTeacherNote)}</p></details>` : ''}${lesson.source ? `<details class="js-lesson-source"><summary>Материал для преподавателя</summary><p>${esc(lesson.source)}</p></details>` : ''}<div class="v3-chips"><span class="v3-chip">JavaScript · урок ${displayNumber}</span><span class="v3-chip">${countWithWord(lesson.steps.length, 'шаг', 'шага', 'шагов')}</span>${lesson.minutes ? `<span class="v3-chip">≈ ${lesson.minutes} минут</span>` : ''}</div></header><section class="v3-learn js-lesson-learn"><h2>Что изучим</h2><ul class="v3-learn-list">${lesson.steps.map((item) => `<li><strong>${esc(item.key)}</strong></li>`).join('')}</ul></section><div class="v3-lesson-layout"><details class="v3-contents" data-contents><summary>Содержание</summary><nav class="v3-contents-nav" aria-label="Содержание урока">${stepsHtml}<a href="reference.html">Справочник JavaScript →</a>${lesson.practice ? '<a href="#js-practice">Практика</a>' : ''}${lesson.pdfPractice?.length ? '<a href="#js-pdf-practice">Практика из PDF</a>' : ''}<a href="#js-check">Проверка понимания</a></nav></details><article class="v3-lesson-body js-lesson-main">${examplesHtml}${pdfPracticeHtml}${practiceHtml}<section class="js-lesson-can" id="js-check"><h2>Проверка понимания</h2>${lesson.checks.map((check, checkIndex) => `<label><input type="checkbox" data-js-check="${checkIndex}"><span>${esc(check)}</span></label>`).join('')}<div class="js-lesson-actions"><button type="button" class="v3-button" data-js-complete aria-pressed="${done.has(id)}">${done.has(id) ? 'Снять отметку о прохождении' : 'Отметить урок пройденным'}</button><a class="home-secondary" href="index.html">К программе</a><a class="home-secondary" href="reference.html">Открыть справочник</a><span class="js-complete-status" aria-live="polite"></span></div></section><nav class="js-lesson-nav" aria-label="Переход между уроками">${previous ? `<a href="lesson.html?lesson=${previous.id}"><span>← Предыдущий · урок ${previous.number ?? previous.id}</span><strong>${esc(previous.title)}</strong></a>` : '<a href="index.html"><span>← К программе</span><strong>Все уроки JavaScript</strong></a>'}${next ? `<a href="lesson.html?lesson=${next.id}"><span>Следующий · урок ${next.number ?? next.id} →</span><strong>${esc(next.title)}</strong></a>` : '<a href="index.html"><span>Завершить блок</span><strong>К программе курса ↑</strong></a>'}</nav></article></div></div>`;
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
  const runStates = new WeakMap();
  lesson.steps.forEach((item, stepIndex) => item.examples.forEach((example, exampleIndex) => exampleMap.set(`${stepIndex}-${exampleIndex}`, example)));
  const setStatus = (exampleCard, message) => { const status = exampleCard.querySelector('.js-run-status'); if (status) status.textContent = message; };
  const appendConsole = (box, kind, text) => {
    box.querySelector('.js-console-placeholder')?.remove();
    const count = Number(box.dataset.lineCount || 0);
    if (count >= 500) {
      if (box.dataset.limitShown !== 'true') {
        box.dataset.limitShown = 'true';
        const limit = document.createElement('div');
        limit.className = 'js-console-line warn';
        limit.textContent = 'Вывод ограничен 500 строками.';
        box.append(limit);
      }
      return;
    }
    const row = document.createElement('div');
    row.className = `js-console-line ${kind === 'warn' ? 'warn' : kind === 'error' ? 'error' : ''}`;
    row.textContent = text || ' ';
    box.append(row);
    box.dataset.lineCount = String(count + 1);
    box.scrollTop = box.scrollHeight;
  };
  window.addEventListener('message', (event) => {
    const state = runStates.get(event.source);
    if (!state) return;
    const message = event.data;
    if (!message || message.channel !== 'js-course-console' || message.token !== state.token) return;
    if (message.kind === 'done') {
      state.finished = true;
      window.clearTimeout(state.timeoutId);
      return;
    }
    appendConsole(state.consoleBox, message.kind, message.text);
  });

  const examples = [...root.querySelectorAll('[data-js-example]')];
  document.addEventListener('fullscreenchange', () => {
    root.querySelectorAll('[data-js-fullscreen]').forEach((button) => {
      const stage = button.closest('.js-code-output')?.querySelector('.js-preview-stage');
      button.textContent = document.fullscreenElement === stage ? 'Свернуть предпросмотр' : 'Предпросмотр во весь экран';
      button.setAttribute('aria-pressed', String(document.fullscreenElement === stage));
    });
  });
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
      card._resizeEditors = {};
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
        const resizeEditor = () => {
          const lineCount = Math.max(1, card._editors[language].getValue().split('\n').length);
          const minimum = window.matchMedia('(max-width: 620px)').matches ? 6 : 4;
          const visibleLines = Math.min(12, Math.max(minimum, lineCount));
          host.style.setProperty('--js-editor-height', `${Math.ceil(visibleLines * fontSize * 1.55 + 14)}px`);
        };
        card._resizeEditors[language] = resizeEditor;
        host.addEventListener('input', resizeEditor);
        resizeEditor();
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
    consoleBox.dataset.lineCount = '0';
    delete consoleBox.dataset.limitShown;
    const runToken = `${lesson.id}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const previousRun = runStates.get(frame.contentWindow);
    if (previousRun) {
      previousRun.finished = true;
      window.clearTimeout(previousRun.timeoutId);
    }
    const state = { token: runToken, consoleBox, card, finished: false, timeoutId: 0 };
    runStates.set(frame.contentWindow, state);
    state.timeoutId = window.setTimeout(() => {
      if (state.finished) return;
      state.finished = true;
      frame.srcdoc = '<!doctype html><html lang="ru"><body></body></html>';
      appendConsole(consoleBox, 'error', 'Пример остановлен: он выполнялся слишком долго.');
      setStatus(card, 'Запуск остановлен по ограничению времени.');
    }, 7000);
    frame.dataset.jsRunner = 'true';
    frame.srcdoc = makeDocument(readSource(card, example, 'html'), readSource(card, example, 'css'), readSource(card, example, 'js'), runToken, card.dataset.jsMode);
    setStatus(card, 'Пример запущен. Результат останется на экране.');
  };

  examples.forEach((card) => {
    const key = card.dataset.jsExample;
    const example = exampleMap.get(key);
    if (!example) return;
    const tabs = [...card.querySelectorAll('[data-js-tab]')];
    tabs.forEach((tab) => { tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1; });
    tabs.forEach((tab, tabIndex) => tab.addEventListener('click', async () => {
      const language = tab.dataset.jsTab;
      tabs.forEach((button) => {
        const selected = button === tab;
        button.setAttribute('aria-selected', String(selected));
        button.tabIndex = selected ? 0 : -1;
      });
      card.querySelectorAll('[data-js-panel]').forEach((panel) => { panel.hidden = panel.dataset.jsPanel !== language; });
      await ensureMount(card, example);
      card._editors?.[language]?.focus?.();
    }));
    tabs.forEach((tab, tabIndex) => tab.addEventListener('keydown', (event) => {
      let nextIndex = tabIndex;
      if (event.key === 'ArrowRight') nextIndex = (tabIndex + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') nextIndex = (tabIndex - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[nextIndex].focus();
      tabs[nextIndex].click();
    }));
    card.querySelector('[data-js-run]')?.addEventListener('click', () => run(card, example));
    card.querySelector('[data-js-reset]')?.addEventListener('click', async () => {
      await ensureMount(card, example);
      Object.entries(card._editors || {}).forEach(([language, editor]) => {
        editor.setValue(example[language] || '', { silent: true });
        card._resizeEditors?.[language]?.();
      });
      setStatus(card, 'Исходный код примера восстановлен.');
      run(card, example);
    });
    card.querySelector('[data-js-clear]')?.addEventListener('click', () => {
      const box = card.querySelector('[data-js-console]');
      if (box) {
        box.replaceChildren();
        box.dataset.lineCount = '0';
        delete box.dataset.limitShown;
        const placeholder = document.createElement('span');
        placeholder.className = 'js-console-placeholder';
        placeholder.textContent = 'Консоль очищена.';
        box.append(placeholder);
      }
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

  // Prepare an example shortly before it enters the viewport. The editor stays
  // lazy-loaded for performance, but students never meet an empty code panel.
  if ('IntersectionObserver' in window) {
    const editorObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        editorObserver.unobserve(entry.target);
        const example = exampleMap.get(entry.target.dataset.jsExample);
        if (example) ensureMount(entry.target, example);
      });
    }, { rootMargin: '220px 0px' });
    examples.forEach((card) => editorObserver.observe(card));
  } else {
    examples.filter((card) => !card.hidden).forEach((card) => {
      const example = exampleMap.get(card.dataset.jsExample);
      if (example) ensureMount(card, example);
    });
  }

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
  const checkboxes = [...root.querySelectorAll('.js-lesson-can input[type="checkbox"]')];
  let savedChecks = [];
  try {
    const value = JSON.parse(localStorage.getItem(checkKey) || '[]');
    if (Array.isArray(value)) savedChecks = value;
  } catch { /* Self-checks remain available for this page. */ }
  checkboxes.forEach((checkbox, index) => { checkbox.checked = savedChecks[index] === true; });
  const updateCompleteButton = () => {
    if (!completeButton) return;
    const isComplete = done.has(id);
    completeButton.setAttribute('aria-pressed', String(isComplete));
    completeButton.textContent = isComplete ? 'Снять отметку о прохождении' : 'Отметить урок пройденным';
  };
  completeButton?.addEventListener('click', () => {
    if (done.has(id)) {
      done.delete(id);
      try { localStorage.setItem(progressKey, JSON.stringify([...done])); } catch { /* Progress remains updated for this page. */ }
      updateCompleteButton();
      root.querySelector('.js-complete-status').textContent = 'Отметка о прохождении снята.';
      window.dispatchEvent(new CustomEvent('js-course-progress-change', { detail: { ids: [...done] } }));
      return;
    }
    const allChecks = checkboxes;
    if (allChecks.length && !allChecks.every((checkbox) => checkbox.checked)) {
      root.querySelector('.js-complete-status').textContent = 'Сначала отметь пункты самопроверки.';
      root.querySelector('.js-lesson-can').classList.add('needs-check');
      root.querySelector('.js-lesson-can').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    done.add(id);
    try { localStorage.setItem(progressKey, JSON.stringify([...done])); } catch { /* Progress remains updated for this page. */ }
    updateCompleteButton();
    root.querySelector('.js-complete-status').textContent = 'Отметка хранится в этом браузере.';
    window.dispatchEvent(new CustomEvent('js-course-progress-change', { detail: { ids: [...done] } }));
  });
  checkboxes.forEach((checkbox) => checkbox.addEventListener('change', () => {
    root.querySelector('.js-lesson-can')?.classList.remove('needs-check');
    try { localStorage.setItem(checkKey, JSON.stringify(checkboxes.map((item) => item.checked))); } catch { /* Self-checks remain usable on this page. */ }
  }));
  updateCompleteButton();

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
