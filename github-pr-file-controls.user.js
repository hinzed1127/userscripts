// ==UserScript==
// @name         GitHub PR File Controls
// @namespace    https://github.com/hinzed1127
// @version      2.2.0
// @description  Adds collapse/expand buttons for file diffs in GitHub PR "Files changed" view
// @author       Dan Hinze
// @match        https://github.com/*/*/pull/*/files*
// @match        https://github.com/*/*/pull/*/changes*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  // Supports both GitHub PR file views:
  //  - New view (2025+): files are [role="region"][data-estimated-height];
  //    "42" = collapsed. First button = chevron toggle. Viewed = button[aria-pressed].
  //  - Classic view: files are .file.js-file; collapsed = no "open" class.
  //    Toggle = .js-details-target. Viewed = input.js-reviewed-checkbox.

  const COLLAPSED_HEIGHT = '42';

  // GitHub's hashed class names change between deploys (e.g. "toolbar__UgdeAp"),
  // so prefer the toolbar's accessible heading and fall back to class matches.
  function findNewToolbar() {
    const heading = [...document.querySelectorAll('h2.sr-only')]
      .find((h) => h.textContent.trim() === 'Pull request toolbar');
    if (heading?.parentElement) return heading.parentElement;
    return document.querySelector(
      '[class*="PullRequestFilesToolbar-module__toolbar"], section[class*="toolbar__"]'
    );
  }

  const NEW_VIEW = {
    toolbar: findNewToolbar,
    files: () => [...document.querySelectorAll('[role="region"][data-estimated-height]')],
    isCollapsed: (f) => f.getAttribute('data-estimated-height') === COLLAPSED_HEIGHT,
    isReviewed: (f) => f.querySelector('button[aria-pressed]')?.getAttribute('aria-pressed') === 'true',
    toggle: (f) => f.querySelector('button'),
    insert: (toolbar, el) => toolbar.insertBefore(el, toolbar.lastElementChild),
  };

  const CLASSIC_VIEW = {
    toolbar: () => document.querySelector('.pr-toolbar .diffbar'),
    files: () => [...document.querySelectorAll('.file.js-file')],
    isCollapsed: (f) => !f.classList.contains('open'),
    isReviewed: (f) => !!f.querySelector('input.js-reviewed-checkbox')?.checked,
    toggle: (f) => f.querySelector('.file-header .js-details-target'),
    insert: (toolbar, el) => {
      const tools = toolbar.querySelector('.pr-review-tools');
      toolbar.insertBefore(el, tools || null);
    },
  };

  function currentView() {
    if (NEW_VIEW.toolbar()) return NEW_VIEW;
    if (CLASSIC_VIEW.toolbar()) return CLASSIC_VIEW;
    return null;
  }

  function run(filterFn) {
    const view = currentView();
    if (!view) return;
    view.files().filter((f) => filterFn(view, f)).forEach((f) => view.toggle(f)?.click());
  }

  const BUTTONS = [
    { label: '⊖ All', title: 'Collapse all files',
      filter: (v, f) => !v.isCollapsed(f) },
    { label: '⊕ All', title: 'Expand all files',
      filter: (v, f) => v.isCollapsed(f) },
    { label: '⊖ Unreviewed', title: 'Collapse unreviewed files',
      filter: (v, f) => !v.isCollapsed(f) && !v.isReviewed(f) },
    { label: '⊕ Unreviewed', title: 'Expand unreviewed files',
      filter: (v, f) => v.isCollapsed(f) && !v.isReviewed(f) },
  ];

  function injectStyles() {
    if (document.getElementById('pr-file-controls-styles')) return;
    const style = document.createElement('style');
    style.id = 'pr-file-controls-styles';
    style.textContent = `
      #pr-file-controls {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-right: 8px;
      }
      #pr-file-controls .btn {
        background-color: #dbeafe;
        border-color: #93c5fd;
        color: #1e40af;
        font-size: 12px;
        padding: 3px 10px;
        line-height: 20px;
        white-space: nowrap;
      }
      #pr-file-controls .btn:hover {
        background-color: #bfdbfe;
        border-color: #60a5fa;
      }
    `;
    document.head.appendChild(style);
  }

  function injectButtons() {
    if (document.getElementById('pr-file-controls')) return;
    const view = currentView();
    if (!view) return;

    const wrapper = document.createElement('span');
    wrapper.id = 'pr-file-controls';

    BUTTONS.forEach(({ label, title, filter }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.title = title;
      btn.className = 'btn btn-sm';
      btn.addEventListener('click', () => run(filter));
      wrapper.appendChild(btn);
    });

    view.insert(view.toolbar(), wrapper);
  }

  injectStyles();
  injectButtons();

  document.addEventListener('turbo:render', injectButtons);
  document.addEventListener('pjax:end', injectButtons);

  // Fallback for late-loading toolbars and SPA navigation
  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      if (!document.getElementById('pr-file-controls') && currentView()) {
        injectStyles();
        injectButtons();
      }
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();