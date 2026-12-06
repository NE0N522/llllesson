(() => {
  const loaderSource = document.currentScript?.src;
  const editorSource = loaderSource ? new URL('../vendor/code-editor.js', loaderSource).href : 'assets/vendor/code-editor.js';
  const fontKey = 'course-code-editor-font-size';
  let modulePromise;
  const clamp = (value) => Math.max(12, Math.min(24, Math.round(Number(value) || 15)));
  const readLocal = () => { try { return clamp(localStorage.getItem(fontKey) || 15); } catch { return 15; } };
  const writeLocal = (value) => { try { localStorage.setItem(fontKey, String(clamp(value))); } catch { /* Keep the current page usable. */ } };
  window.loadCourseCodeEditor = () => {
    if (window.CourseCodeEditor) return Promise.resolve(window.CourseCodeEditor);
    if (!modulePromise) modulePromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = editorSource;
      script.async = true;
      script.onload = () => window.CourseCodeEditor ? resolve(window.CourseCodeEditor) : reject(new Error('Библиотека редактора не загрузилась.'));
      script.onerror = () => reject(new Error('Не удалось загрузить редактор. Перезагрузи страницу.'));
      document.head.append(script);
    });
    return modulePromise;
  };
  window.loadCourseEditorFontSize = () => Promise.resolve(readLocal());
  window.setCourseEditorFontSize = (size) => {
    const next = clamp(size);
    writeLocal(next);
    window.dispatchEvent(new CustomEvent('course-editor-font-size-change', { detail: { fontSize: next } }));
    return Promise.resolve(next);
  };
})();