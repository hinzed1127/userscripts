# userscripts

Personal userscripts that tweak sites I use every day. They run in [Ardia](https://github.com/mantrakp04/ardia) via `ardia scripts`, but they use plain `==UserScript==` headers with `@grant none`, so Tampermonkey or Violentmonkey can run them too.

## Scripts

| Script                                                               | Site                      | What it does                                                                                                                     |
| -------------------------------------------------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| [`github-pr-file-controls.user.js`](github-pr-file-controls.user.js) | GitHub PR "Files changed" | Adds buttons to collapse or expand all files, or only unreviewed ones. Works in both the classic and the new PR files view.      |
| [`hn-sort.user.js`](hn-sort.user.js)                                 | Hacker News front page    | Adds a "Sort: Default · Most Comments" toggle under the header. The choice is saved in `localStorage`.                           |
| [`hn-style.user.js`](hn-style.user.js)                               | Hacker News               | Restyles HN: centred layout, cleaner typography, a pill around the comment count, and dark mode that follows the system setting. |

## Using them with Ardia

Test a script against a real page before installing it:

```sh
ardia scripts test hn-style.user.js --url https://news.ycombinator.com/
```

Install (or update after an edit):

```sh
ardia scripts install hn-style.user.js
```

Ardia builds a copy at install time, so re-run `install` after every change. `ardia scripts list` shows what's installed and where each script's source lives.

`ardia scripts test` also runs the installed copy of a script in its test tab. When testing a change to a script that's already installed, install it first, or the old version can mask the result.

## Notes

- Ardia doesn't support Stylus user CSS, so `hn-style.user.js` injects its stylesheet as a `<style>` tag at `document-start`.
- Ardia has no `GM_*` APIs. Keep scripts on `@grant none` and use `localStorage` for state.
