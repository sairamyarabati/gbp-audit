'use strict';

// Dates are civil calendar days. Do not parse them as local instants.
const Common = (() => {
  const iso = (d) => d.toISOString().slice(0, 10);
  const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
  function validDay(day) {
    if (typeof day !== 'string') return false;
    const time = Date.parse(day + 'T00:00Z');
    return /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(time) && iso(new Date(time)) === day;
  }
  function shift(day, count) {
    if (!validDay(day)) throw new Error('Invalid calendar date');
    return iso(new Date(Date.parse(day + 'T00:00Z') + count * 86400000));
  }
  function display(day, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
    return new Date(day + 'T00:00Z').toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' });
  }
  function escape(value) {
    const chars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value ?? '').replace(/[&<>"']/g, (c) => chars[c]);
  }
  // Quote every cell and guard user input that spreadsheets may execute as a formula.
  function csv(rows) {
    function cell(value) {
      let s = String(value ?? '');
      if (typeof value === 'string' && /^[\s\x00-\x1f]*[=+\-@＝＋－＠]/u.test(s)) s = "'" + s;
      return '"' + s.replaceAll('"', '""') + '"';
    }
    return '\uFEFF' + rows.map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n';
  }
  return { today, validDay, shift, display, escape, csv };
})();
if (typeof module !== 'undefined') module.exports = Common;
