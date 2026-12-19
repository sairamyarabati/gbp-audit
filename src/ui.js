'use strict';

const $ = (id) => document.getElementById(id);
const esc = Common.escape;
const glyphs = {
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M4 12l5 5L20 6',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  upload: 'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',
  print: 'M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6zM17 10.5h1',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3M12 17h.01',
  edit: 'M15 6l3 3M4 16l13-13 4 4-13 13-5 1z',
  trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
  db: 'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0M4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  pin: 'M6 3h12v18l-6-4-6 4z',
  note: 'M5 3h14v13l-5 5H5zM14 21v-5h5M9 8h6M9 12h4',
};
function icon(name) {
  return `<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="${glyphs[name]}"/></svg>`;
}
function options(list, value) {
  return list
    .map((item) => {
      const [k, label] = Array.isArray(item) ? item : [item, item];
      return `<option value="${esc(k)}" ${String(k) === String(value) ? 'selected' : ''}>${esc(label)}</option>`;
    })
    .join('');
}
function uid() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('');
}
let toastTimer;
function toast(message) {
  const parent = $('dialog').open ? $('dialog') : document.body;
  parent.append($('toast'));
  $('toast').textContent = message;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('toast').hidden = true), 3800);
}
function modal(title, content, wide = false) {
  const box = $('dialog');
  box.classList.toggle('wide', wide);
  $('dialogTitle').textContent = title;
  $('dialogBody').innerHTML = content;
  if (!box.open) box.showModal();
  box.scrollTop = 0;
}
function closeModal() {
  $('dialog').close();
}
function download(name, text, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function asJSON(name, value) {
  download(name + '.json', JSON.stringify(value, null, 2), 'application/json');
}
function readFile(accept, callback, max = 4000000) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = accept;
  input.onchange = async () => {
    const file = input.files[0];
    if (!file) return;
    try {
      if (file.size > max) throw new Error('File exceeds ' + max / 1000000 + ' MB.');
      await callback(await file.text(), file.name);
    } catch (error) {
      alert('Could not open file. ' + error.message);
    }
  };
  input.click();
}
function empty(text) {
  return `<div class="empty">${esc(text)}</div>`;
}

document
  .querySelectorAll('[data-icon]')
  .forEach((node) => node.insertAdjacentHTML('afterbegin', icon(node.dataset.icon)));
$('close').onclick = closeModal;
document.addEventListener('click', (event) => {
  if (event.target.closest('[data-close]')) closeModal();
});
$('help').onclick = () => modal('Quick guide', $('instructions').innerHTML);
