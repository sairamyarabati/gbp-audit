'use strict';

// A restore is explicit and schema-checked. A storage error never silently
// replaces an unreadable workspace or claims a successful write.
function workspace(app, initial, validate) {
  const key = 'digitalhifi.' + app + '.v1';
  let data = initial(),
    blocked = false;
  function decode(text) {
    const input = JSON.parse(text);
    if (input?.app !== app || input.version !== 1 || !validate(input.data)) {
      throw new Error('Expected a valid ' + app + ' v1 backup.');
    }
    return input.data;
  }
  function warn(text) {
    $('warning').textContent = text;
    $('warning').hidden = false;
    $('saveInfo').textContent = 'Session only';
  }
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) data = decode(raw);
  } catch {
    blocked = true;
    warn('Saved data unavailable. Changes stay in this tab. Download a backup before leaving.');
  }
  const backup = () => ({ app, version: 1, data });
  function save() {
    if (blocked) return;
    try {
      localStorage.setItem(key, JSON.stringify(backup()));
      $('warning').hidden = true;
      $('saveInfo').textContent = 'Saved locally';
    } catch {
      warn('Storage is full or blocked. Download a backup before leaving.');
    }
  }
  $('data').onclick = () => {
    modal(
      'Workspace data',
      `<p>This workspace stays in this browser. Keep a backup before clearing data or moving to another device. Files can contain private client information.</p>
      <div class="stack">
        <button id="backup">${icon('download')} Download JSON backup</button>
        <button id="restore">${icon('upload')} Restore a backup</button>
        <button class="danger" id="reset">${icon('trash')} Reset to initial workspace</button>
      </div>`,
    );
    $('backup').onclick = () => asJSON(app + '-' + Common.today(), backup());
    $('restore').onclick = () =>
      readFile(
        '.json',
        (raw) => {
          const next = decode(raw);
          if (!confirm('Replace this entire workspace with the checked backup?')) return;
          replace(next);
        },
        24000000,
      );
    $('reset').onclick = () => {
      if (confirm('Remove all your changes and return to the initial workspace?')) replace(initial());
    };
  };
  function replace(next) {
    localStorage.setItem(key, JSON.stringify({ app, version: 1, data: next }));
    location.reload();
  }
  return { data, save };
}
