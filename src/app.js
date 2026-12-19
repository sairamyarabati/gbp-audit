'use strict';

function initial() {
  const sample = {
    id: 'sample',
    name: 'Riverbend Studio',
    city: 'Ongole',
    type: 'Storefront',
    date: Common.today(),
    answers: {},
    notes: { special: 'Confirm the January opening schedule with the owner.' },
    history: [],
  };
  for (const c of Audit.applicable(sample.type)) {
    if (!['link', 'measure', 'outside'].includes(c.id)) {
      sample.answers[c.id] = ['special', 'photos', 'responses', 'url'].includes(c.id) ? 'fix' : 'ok';
    }
  }
  return { active: sample.id, profiles: [sample] };
}
const { data, save } = workspace('gbp-audit', initial, Audit.valid);
const current = () => data.profiles.find((p) => p.id === data.active);
const percent = (score) => (score === null ? '—' : score + '%');
let filter = 'all';

function render() {
  const p = current(),
    result = Audit.evaluate(p);
  $('profiles').innerHTML = options(
    data.profiles.map((x) => [x.id, x.name + (x.city ? ' · ' + x.city : '')]),
    p.id,
  );
  $('details').innerHTML =
    `${p.id === 'sample' ? '<span class="tag accent">Demo</span>' : ''} ${p.type} · ${Common.display(p.date)}`;
  const previous = p.history[0];
  const prior = previous && Audit.evaluate(previous).score;
  let change = '';
  if (previous && previous.type === p.type && prior !== null && result.score !== null) {
    const diff = result.score - prior;
    change = `<small>${diff > 0 ? '+' : ''}${diff} pts since last snapshot</small>`;
  }
  $('score').innerHTML = `<div class="line gauge">
      <div class="ring" style="--value:${result.score ?? 0}%"><b>${percent(result.score)}</b></div>
      <div><h3>Audit score</h3><div class="small">${result.done} of ${result.rows.length} reviewed</div>${change}</div>
    </div>
    <div class="counts">
      <div><b>${result.pass}</b>Passed</div><div><b>${result.fixes.length}</b>To fix</div>
      <div><b>${result.rows.length - result.done}</b>Unchecked</div>
    </div>`;
  $('breakdown').innerHTML = Audit.groups
    .map((g, i) => {
      const items = result.rows.filter((r) => r.group === i && r.status !== 'skip');
      const ok = items.filter((r) => r.status === 'ok').length;
      return `<div><div class="between"><strong>${g}</strong><span class="small">${ok} / ${items.length} passed</span></div>
      <div class="track"><div style="width:${(100 * ok) / (items.length || 1)}%"></div></div></div>`;
    })
    .join('');
  $('urgent').innerHTML =
    `<div class="between"><h3>Priority fixes</h3><span class="tag warn">${result.fixes.length}</span></div>` +
    (result.fixes
      .slice(0, 3)
      .map((r) => `<button class="plain go" data-jump="${r.id}">${r.label}${icon('arrow')}</button>`)
      .join('') || '<p class="small">Items marked Fix will appear here in priority order.</p>');
  const filters = [
    ['all', 'All'],
    ['fix', 'To fix'],
    ['todo', 'Unchecked'],
    ['ok', 'Passed'],
  ];
  $('tabs').innerHTML = filters
    .map(
      ([id, label]) => `<button data-filter="${id}" aria-pressed="${id === filter}">${label}</button>`,
    )
    .join('');
  $('checks').innerHTML =
    Audit.groups
      .map((g, i) => {
        const rows = result.rows.filter(
          (r) => r.group === i && (filter === 'all' || filter === r.status),
        );
        if (!rows.length) return '';
        return (
          `<div class="section-title line"><b>0${i + 1}</b> ${g}</div>` +
          rows
            .map(
              (r) => `
      <article id="item-${r.id}" class="checkrow">
        <div class="between">
          <div class="grow"><h3>${r.label}</h3><p class="small">${r.action}</p></div>
          <div class="choice line" role="group" aria-label="${r.label}">
            ${['ok', 'fix', 'skip'].map((s) => `<button class="${s}" data-item="${r.id}" data-status="${s}" aria-pressed="${s === r.status}">${s === 'ok' ? icon('check') : ''}${Audit.statuses[s]}</button>`).join('')}
          </div>
        </div>
        <details><summary><span>${r.weight} pt${r.weight === 1 ? '' : 's'}</span>${icon('note')} <b>${r.note ? 'View note' : 'Add note'}</b></summary>
          <textarea data-note="${r.id}" aria-label="Note for ${r.label}" maxlength="1000" placeholder="Evidence, assignee or next action">${esc(r.note)}</textarea>
        </details>
      </article>`,
            )
            .join('')
        );
      })
      .join('') || empty('No checks in this view. Choose All to continue.');
}
$('checks').oninput = (e) => {
  const id = e.target.dataset.note;
  if (!id) return;
  current().notes[id] = e.target.value;
  e.target.previousElementSibling.querySelector('b').textContent = e.target.value
    ? 'View note'
    : 'Add note';
  save();
};
$('checks').onclick = (e) => {
  const btn = e.target.closest('[data-item]');
  if (!btn) return;
  const { item, status } = btn.dataset;
  const answers = current().answers;
  if (answers[item] === status) delete answers[item];
  else answers[item] = status;
  const open = [...document.querySelectorAll('details[open]')].map((d) => d.parentNode.id);
  save();
  render();
  open.forEach((id) => {
    if ($(id)) $(id).querySelector('details').open = true;
  });
  $('item-' + item)
    ?.querySelector('.' + status)
    .focus({ preventScroll: true });
};
$('urgent').onclick = (e) => {
  const btn = e.target.closest('[data-jump]');
  if (!btn) return;
  filter = 'all';
  render();
  const node = $('item-' + btn.dataset.jump);
  node.scrollIntoView({ block: 'center' });
  node.querySelector('button').focus({ preventScroll: true });
};
$('tabs').onclick = (e) => {
  if (!e.target.dataset.filter) return;
  filter = e.target.dataset.filter;
  render();
  $('tabs').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
};
function select(id) {
  data.active = id;
  filter = 'all';
  save();
  render();
}
$('profiles').onchange = (e) => select(e.target.value);
function editor(p) {
  modal(
    p ? 'Edit business' : 'New business profile',
    `<form id="profile">
    <div class="stack">
      <label>Business name<input name="name" required maxlength="90" pattern=".*\\S.*" value="${esc(p?.name)}"></label>
      <label>City or branch<input name="city" maxlength="90" value="${esc(p?.city)}"></label>
      <div class="grid2">
        <label>Business type<select name="type">${options(Audit.types, p?.type)}</select></label>
        <label>Audit date<input type="date" name="date" min="1900-01-01" max="9999-12-31" required value="${p?.date || Common.today()}"></label>
      </div>
    </div>
    <div class="actions">
      ${p ? '<button type="button" class="danger" id="delete">Delete profile</button>' : ''}
      <button class="primary">${p ? 'Save changes' : 'Start audit'}</button>
    </div></form>`,
  );
  $('profile').onsubmit = (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.target));
    fields.name = fields.name.trim();
    if (!fields.name) return;
    const next = p || { id: uid(), answers: {}, notes: {}, history: [] };
    Object.assign(next, fields);
    if (!p) data.profiles.push(next);
    select(next.id);
    closeModal();
  };
  if (p)
    $('delete').onclick = () => {
      if (!confirm('Permanently delete this profile and its snapshots?')) return;
      data.profiles = data.profiles.filter((x) => x.id !== p.id);
      closeModal();
      if (!data.profiles.length)
        data.profiles.push({
          id: uid(),
          name: 'New business',
          city: '',
          type: 'Storefront',
          date: Common.today(),
          answers: {},
          notes: {},
          history: [],
        });
      select(data.profiles[0].id);
    };
}
$('edit').onclick = () => editor(current());
$('new').onclick = () => editor(null);
$('snapshot').onclick = () => {
  const p = current();
  p.history.unshift({ date: p.date, type: p.type, answers: { ...p.answers }, notes: { ...p.notes } });
  save();
  render();
  toast('Snapshot added to history');
};
$('history').onclick = () => {
  const p = current();
  modal(
    'Review history',
    p.history.length
      ? p.history
          .map((snap, i) => {
            const r = Audit.evaluate(snap);
            return `<details class="history"><summary>${Common.display(snap.date)} · ${percent(r.score)} · ${snap.type}</summary>
      <p>${r.done} reviewed · ${r.pass} passed · ${r.fixes.length} to fix</p>
      <button data-report="${i}" class="compact">View print report</button></details>`;
          })
          .join('')
      : empty('Save a snapshot to keep a record of the current checks and notes.'),
  );
  $('dialogBody')
    .querySelectorAll('[data-report]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          closeModal();
          report({ ...p, ...p.history[+b.dataset.report] });
        }),
    );
};
function report(p) {
  const r = Audit.evaluate(p);
  $('print').innerHTML =
    `<b>Digital HiFi · Google Business Profile audit ${p.id === 'sample' ? '· Demo' : ''}</b>
    <h1>${esc(p.name)}</h1>${esc(p.city)} · ${p.type} · ${Common.display(p.date)}
    <h2>Audit score ${percent(r.score)}</h2>
    <p>${r.done} / ${r.rows.length} reviewed · ${r.pass} passed · ${r.fixes.length} to fix · ${r.skipped} N/A</p>
    <p>${r.earned} of ${r.possible} applicable points. Unchecked items earn zero. This manual score does not predict rankings.</p>
    <h2>Prioritised actions</h2>${r.fixes.map((x) => `<section><b>${x.label}</b><p>${x.action}</p></section>`).join('') || 'No fixes recorded.'}
    <h2>All checks</h2>${r.rows.map((x) => `<section><b>${Audit.statuses[x.status]} · ${x.label}</b> (${x.weight} pts)<p>${esc(x.note)}</p></section>`).join('')}`;
  window.print();
}
$('printReport').onclick = () => report(current());
$('csv').onclick = () => {
  const p = current(),
    r = Audit.evaluate(p);
  const rows = [
    [
      'Business',
      'Branch',
      'Date',
      'Type',
      'Group',
      'Check',
      'Points',
      'Status',
      'Guidance',
      'Note',
      'Score (%)',
    ],
    ...r.rows.map((x) => [
      p.name,
      p.city,
      p.date,
      p.type,
      Audit.groups[x.group],
      x.label,
      x.weight,
      Audit.statuses[x.status],
      x.action,
      x.note,
      r.score,
    ]),
  ];
  download('audit-' + p.date + '.csv', Common.csv(rows), 'text/csv');
};
render();
