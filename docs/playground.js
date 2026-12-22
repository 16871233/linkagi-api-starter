'use strict';

for (const button of document.querySelectorAll('button[data-for]')) {
  const source = document.getElementById(button.dataset.for);
  if (!source || !navigator.clipboard?.writeText) continue;
  button.hidden = false;
  const initial = button.textContent;
  let timer;
  button.addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(source.textContent);
      button.textContent = '已复制';
    } catch {
      const selection = window.getSelection();
      selection?.selectAllChildren(source);
      button.textContent = '请手动复制上方文字';
    }
    timer = setTimeout(() => { button.textContent = initial; }, 2200);
  });
}
