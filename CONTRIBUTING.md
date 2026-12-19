# Contributing to ProfileCheck

Small bug reports, accessibility improvements, documentation corrections and focused pull requests are welcome.

1. Start with a reproducible example and the expected behaviour. Use invented names, addresses and metrics.
2. Fork the repository, create a short-lived feature branch and keep the patch focused on one change.
3. Keep the browser app install-free. Use relative asset paths and avoid remote tracking, hosted libraries and secrets.
4. Add a regression test in `tests/` for a logic change. Cover user-facing behaviour in `qa/browser.cjs` where practical.
5. Follow the test commands in the README. Check both desktop and a 360-pixel viewport, keyboard navigation and Telugu text.
6. Summarise the change, expected impact, tests performed and any data migration in your pull request.

## Manual check

Create a new service-area profile, review one item and save a snapshot. Change the item, reload, then compare its original answer in History.

## Source layout

- `index.html` contains the accessible page shell and guide.
- `src/core.js` holds the domain logic. `src/app.js` connects it to browser controls.
- `src/common.js` contains date and export utilities. `src/ui.js` handles shared UI behaviour.
- `src/base.css` and `src/style.css` define layout and responsive presentation.
- `assets/` includes the product icon and locally served font files with their licences.

Use the existing two-space formatting and preserve original copyright notices. By contributing you agree that your contribution can be distributed under the project’s MIT licence.
