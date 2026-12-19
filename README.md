# ProfileCheck

**Google Business Profile audit checklist for location managers**
[Digital HiFi](https://digitalhifi.com/) · Open source · v1.0.0

Open `index.html` in a modern browser to try it. No build, API key or runtime installation is needed. All example content is illustrative.

![ProfileCheck desktop preview](docs/preview.png)

ProfileCheck helps an owner or agency audit a listing in one sitting, agree on fixes and revisit the same branch next month. Open the listing separately, then record what you see. No Google login is required.

## Walk through a review

1. Open **New profile** and create a business for each branch. Choose Storefront, Service area or Hybrid. A service-area review checks whether a private address is hidden.
2. Select **Pass**, **Fix** or **N/A** for each check. Select the same answer again to clear it. Add evidence and an assignee under **Add note**.
3. Use **To fix** to discuss issues. On a desktop, **Priority fixes** links to the three highest-weight unresolved checks.
4. Save a snapshot before revisiting the profile. Update the date in **Edit** for the next review and compare with **History**. The working review remains editable.
5. Download the current profile as CSV or select **Print / PDF** to print a report with all notes and a prioritised action list. In History, expand a snapshot to print that review.

## How the score works

There are 21 checks in the catalogue. The profile type determines which apply. The checklist weights are Digital HiFi’s editorial priorities, from 1 to 5. The score is the sum of passed weights divided by the sum of all applicable weights, rounded to a percentage.

- An unanswered check earns zero until reviewed. N/A removes its weight from the denominator.
- A blank review or a review containing only N/A shows a dash. For example, 30 passed points out of 50 applicable points yields 60%.
- The comparison uses the last snapshot of the same profile when its type still matches the current review. New exclusions can also change the score.
- A snapshot captures date, type, notes and answers. The business and branch names in reports follow the current profile.

No listing is fetched, verified or modified. This independent checklist does not measure Google rank or guarantee visibility. Adapt it to the business and check [Google’s local ranking guidance](https://support.google.com/business/answer/7091) and [profile editing instructions](https://support.google.com/business/answer/3039617).

## Extend the checklist

In `src/core.js`, keep each check ID stable. A tuple holds the ID, group index, point value, label, action and optional scope. Add a test covering all three business types and document any scoring changes. Do not remove existing keys without a backup migration.

## Storage and privacy

The working copy uses this browser’s local storage. No account, database, analytics or external service is required. Anyone sharing the browser profile can access it. It is unencrypted and not designed for simultaneous editing in multiple tabs. Private browsing, clearing storage or moving to another origin may remove access. Storage behaviour for local files varies by browser.

Use **Data → Download JSON backup** regularly. Keep a private copy before a restore or reset. Restore validates the file and replaces the whole workspace after confirmation. Use a dedicated, trusted origin for client work. Sites under different paths on one host may share browser storage.

## Run locally

For consistent storage and a repeatable development origin, serve the repository folder with Python 3.

```sh
python3 -m http.server 8011 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8011/) on the same machine. On Windows you can use `py -m http.server 8011 --bind 127.0.0.1`. Stop the server with Ctrl+C.

## Run the tests

With Node.js 22 or newer, `npm test` runs unit tests without installing packages. To exercise the browser workflow, install the locked development dependency and run the checks with desktop Chrome present.

```sh
npm ci --ignore-scripts
npm test
npm run test:browser
```

If Chrome is installed elsewhere, set `CHROME_PATH` to its executable. The browser test uses a fresh profile and local files. The included GitHub Actions workflow runs on pushes and pull requests. No secrets are required.

## Host on GitHub Pages

Place `index.html` and its sibling folders at the repository root. In **Settings → Pages**, use **Deploy from a branch** and choose `main` and `/(root)`. All asset references are relative. Review the [GitHub Pages guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) if your account has different publishing settings.

## Contribute and reuse

See [Contributing](CONTRIBUTING.md) and [Security](SECURITY.md). The source, original artwork and documentation are available under the [MIT License](LICENSE). The bundled DM Sans and Noto Sans Telugu fonts retain their [DM Sans licence](assets/fonts/OFL.txt) and [Noto Sans Telugu licence](assets/fonts/OFL-NotoSansTelugu.txt) under the SIL Open Font License 1.1. Product names belong to their respective owners.
