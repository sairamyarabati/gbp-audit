'use strict';

const Audit = (() => {
  const dates = typeof module === 'undefined' ? Common : require('./common.js');
  const types = ['Storefront', 'Service area', 'Hybrid'];
  const groups = ['Identity', 'Location & hours', 'Products & media', 'Reviews & activity'];
  const statuses = { todo: 'Unchecked', ok: 'Pass', fix: 'Fix', skip: 'N/A' };
  // Stable keys keep past audits readable as the checklist grows.
  const checks = [
    [
      'verified',
      0,
      5,
      'Ownership verified',
      'Confirm the correct business has a verified profile and the owner retains access.',
    ],
    [
      'name',
      0,
      4,
      'Real-world business name',
      'Use the name customers see on signage or official stationery. Remove extra search terms.',
    ],
    [
      'category',
      0,
      5,
      'Primary category fits',
      'Choose the most specific available category that describes the core business.',
    ],
    [
      'phone',
      0,
      4,
      'Phone reaches this business',
      'Call the displayed number and confirm the correct location answers.',
    ],
    [
      'url',
      0,
      3,
      'Website opens the right page',
      'Test the link on a phone. Use the business’s own local landing page.',
    ],
    [
      'duplicate',
      0,
      3,
      'Single profile per eligible location',
      'Check Maps for duplicates and resolve conflicts through official support.',
    ],
    [
      'address',
      1,
      5,
      'Address and map pin match',
      'Verify the entrance, street, building number and pin against the actual location.',
      'shop',
    ],
    [
      'private',
      1,
      5,
      'Non-public address hidden',
      'Hide the address if customers are not served there.',
      'service',
    ],
    [
      'areas',
      1,
      4,
      'Coverage matches real service area',
      'List only the areas the team actually serves.',
      'mobile',
    ],
    [
      'hours',
      1,
      4,
      'Regular opening hours correct',
      'Check every weekday and weekend against actual customer-facing hours.',
    ],
    [
      'special',
      1,
      3,
      'Upcoming holiday hours confirmed',
      'Confirm festival closures or changes and set applicable special hours.',
    ],
    [
      'access',
      1,
      1,
      'Visitor attributes accurate',
      'Verify applicable parking and accessibility details before enabling attributes.',
      'shop',
    ],
    [
      'intro',
      2,
      2,
      'Description explains the business',
      'Describe the main offering in plain language without links or promotional pricing.',
    ],
    [
      'offer',
      2,
      3,
      'Products or services up to date',
      'Review available product or service sections and remove discontinued items.',
    ],
    [
      'identity',
      2,
      2,
      'Recognisable logo and cover',
      'Upload a current logo and a clear photo representing the business.',
    ],
    [
      'photos',
      2,
      3,
      'Photos reflect current work',
      'Add accurate recent photos of the team, service, premises or products with permission.',
    ],
    [
      'outside',
      2,
      2,
      'Entrance easy to recognise',
      'Show how the exterior looks from the street to help new customers find the entrance.',
      'shop',
    ],
    [
      'responses',
      3,
      3,
      'Recent reviews answered',
      'Respond constructively. Move sensitive details to a private conversation.',
    ],
    [
      'link',
      3,
      2,
      'Review request process in place',
      'Test the review link. Invite honest feedback without incentives or filtering by sentiment.',
    ],
    [
      'updates',
      3,
      2,
      'Updates still relevant',
      'Check published offers and updates. Remove expired or misleading details.',
    ],
    [
      'measure',
      3,
      1,
      'Performance baseline recorded',
      'Log calls, directions and website clicks for a defined reporting period.',
    ],
  ].map(([id, group, weight, label, action, scope]) => ({ id, group, weight, label, action, scope }));
  function applicable(type) {
    return checks.filter(
      (c) =>
        !c.scope ||
        (c.scope === 'service' && type === 'Service area') ||
        (c.scope === 'shop' && type !== 'Service area') ||
        (c.scope === 'mobile' && type !== 'Storefront'),
    );
  }
  function evaluate(profile) {
    const rows = applicable(profile.type).map((c) => ({
      ...c,
      status: profile.answers[c.id] || 'todo',
      note: profile.notes[c.id] || '',
    }));
    const possible = rows.filter((r) => r.status !== 'skip').reduce((n, r) => n + r.weight, 0);
    const earned = rows.filter((r) => r.status === 'ok').reduce((n, r) => n + r.weight, 0);
    const count = (key) => rows.filter((r) => r.status === key).length;
    const done = rows.length - count('todo');
    const score = !possible || done === count('skip') ? null : Math.round((100 * earned) / possible);
    const fixes = rows.filter((r) => r.status === 'fix').sort((a, b) => b.weight - a.weight);
    return { rows, possible, earned, done, score, fixes, pass: count('ok'), skipped: count('skip') };
  }
  function valid(data) {
    const obj = (x) => x && typeof x === 'object' && !Array.isArray(x);
    const text = (s, max) => typeof s === 'string' && s.length <= max;
    const fields = (x, check) =>
      obj(x) && Object.entries(x).every(([k, v]) => checks.some((c) => c.id === k) && check(v));
    const review = (p) =>
      obj(p) &&
      types.includes(p.type) &&
      dates.validDay(p.date) &&
      fields(p.answers, (v) => typeof v === 'string' && Object.hasOwn(statuses, v)) &&
      fields(p.notes, (v) => text(v, 1000));
    return (
      obj(data) &&
      Array.isArray(data.profiles) &&
      data.profiles.length > 0 &&
      data.profiles.every(
        (p) =>
          review(p) &&
          text(p.name, 90) &&
          p.name.trim() &&
          text(p.city, 90) &&
          /^[a-z0-9-]{1,64}$/.test(p.id) &&
          typeof p.id === 'string' &&
          Array.isArray(p.history) &&
          p.history.every(review),
      ) &&
      new Set(data.profiles.map((p) => p.id)).size === data.profiles.length &&
      data.profiles.some((p) => p.id === data.active)
    );
  }
  return { types, groups, statuses, checks, applicable, evaluate, valid };
})();
if (typeof module !== 'undefined') module.exports = Audit;
