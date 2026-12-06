(() => {
  const keyForLesson = (id) => `course-v3-lesson-${id}`;
  const keyForStep = (id, stepId) => `${keyForLesson(id)}-step-${stepId}`;
  const storage = {
    read(key) { try { return window.localStorage.getItem(key); } catch { return null; } },
    write(key, value) { try { window.localStorage.setItem(key, value); return true; } catch { return false; } },
    remove(key) { try { window.localStorage.removeItem(key); } catch { /* Storage is optional. */ } }
  };
  const migrationKey = 'course-v3-migration-lesson23-flex-grid-v1';
  if (storage.read(migrationKey) !== 'done') {
    if (storage.read(keyForLesson(23)) === 'done') storage.write(keyForLesson(29), 'done');
    for (let index = 0; index < 3; index += 1) {
      const oldKey = `${keyForLesson(23)}-can-${index}`;
      if (storage.read(oldKey) === 'yes') storage.write(`${keyForLesson(29)}-can-${index}`, 'yes');
      storage.remove(oldKey);
    }
    const oldGridCheck = `${keyForLesson(23)}-can-3`;
    if (storage.read(oldGridCheck) === 'yes') storage.write(`${keyForLesson(23)}-can-0`, 'yes');
    storage.remove(oldGridCheck);
    storage.write(migrationKey, 'done');
  }

  const changed = () => window.dispatchEvent(new CustomEvent('course-progress-updated'));
  window.courseProgress = {
    isComplete(id) { return storage.read(keyForLesson(id)) === 'done'; },
    markComplete(id, complete = true) { const saved = storage.write(keyForLesson(id), complete ? 'done' : ''); changed(); return saved; },
    isStepComplete(id, stepId) { return storage.read(keyForStep(id, stepId)) === 'yes'; },
    markStepComplete(id, stepId, complete = true) { storage.write(keyForStep(id, stepId), complete ? 'yes' : 'no'); changed(); },
    setLastOpened(id) { return storage.write('course-v3-last-opened', String(id)); },
    lastOpened() { return Number(storage.read('course-v3-last-opened')) || 0; },
    hydrate() { return Promise.resolve(null); },
    sync() {}
  };

  window.initLessonProgress = (root = document) => {
    const id = Number(root.querySelector('[data-lesson-id]')?.dataset.lessonId);
    if (!id) return;
    const checks = [...root.querySelectorAll('[data-can-check]')];
    const button = root.querySelector('[data-mark-complete]');
    const updateButton = () => {
      if (!button) return;
      const complete = window.courseProgress.isComplete(id);
      button.setAttribute('aria-pressed', String(complete));
      button.textContent = complete ? 'Урок отмечен пройденным' : 'Отметить урок пройденным';
    };
    checks.forEach((check, index) => {
      const key = `${keyForLesson(id)}-can-${index}`;
      check.checked = storage.read(key) === 'yes';
      check.addEventListener('change', () => { storage.write(key, check.checked ? 'yes' : 'no'); changed(); });
    });
    button?.addEventListener('click', () => {
      window.courseProgress.markComplete(id, !window.courseProgress.isComplete(id));
      updateButton();
    });
    updateButton();
  };
})();