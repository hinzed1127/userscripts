// ==UserScript==
// @name         Hacker News — Refined
// @namespace    https://github.com/hinzed1127/userStyles
// @version      1.1.1
// @description  Centered layout, better typography, dark mode, comment pill
// @author       Dan Hinze
// @homepageURL  https://github.com/hinzed1127/userStyles
// @match        https://news.ycombinator.com/*
// @grant        none
// @run-at       document-start
// @noframes
// ==/UserScript==

// Injects the stylesheet as a <style> tag. Runs at document-start so the page
// never paints unstyled. At that point even <html> may not exist yet, so wait
// for it before attaching.
(function () {
  "use strict";

  const css = `
  /* ── Layout ── */
  body {
    font-family:
      system-ui,
      -apple-system,
      sans-serif !important;
    background: #555;
  }

  #hnmain {
    max-width: 720px !important;
    margin: 0 auto !important;
    padding: 0 12px !important;
    box-sizing: border-box !important;
  }

  /* ── Typography ── */
  .titlelink {
    font-size: 14px !important;
    font-weight: 500 !important;
    color: #1a1a1a !important;
  }

  .subtext {
    font-size: 12px !important;
    padding-bottom: 8px !important;
  }

  .rank {
    color: #aaa !important;
  }

  .sitebit.comhead,
  .sitebit.comhead a {
    color: #aaa !important;
    font-size: 11px !important;
  }

  /* ── Spacing ── */

  /* Spacer rows between stories */
  .itemlist tr[style*="height: 5px"],
  .itemlist tr[height="5"] {
    height: 14px !important;
  }

  /* Divider line below each story */
  tr:not(:first-child) .subtext {
    border-bottom: 1px solid #e8e8e0 !important;
  }

  /* Header: slightly more breathing room */
  td[bgcolor="#ff6600"] {
    padding: 6px 8px !important;
  }

  /* ── Header ── */
  td[bgcolor="#ff6600"],
  td[bgcolor="#ff6600"] table td {
    background: #e85d00 !important;
  }

  .hnname a,
  td[bgcolor="#ff6600"] a {
    color: white !important;
    text-decoration: none !important;
  }

  /* ── Comment count pill ── */
  .subline > a[href^="item?id="] {
    color: #e85d00 !important;
    font-weight: 600 !important;
    background: rgba(232, 93, 0, 0.08) !important;
    border-radius: 10px !important;
    padding: 1px 7px !important;
    font-size: 11.5px !important;
  }

  /* ── Dark mode ── */
  @media (prefers-color-scheme: dark) {
    body,
    td,
    .itemlist {
      background: #1c1c1c !important;
      color: #d4d4d4 !important;
    }

    .titlelink {
      color: #d4d4d4 !important;
    }

    a:visited .titlelink,
    .titlelink:visited {
      color: #888 !important;
    }

    .subtext,
    .subtext a {
      color: #777 !important;
    }

    .rank {
      color: #777 !important;
    }

    .sitebit.comhead,
    .sitebit.comhead a {
      color: #777 !important;
    }

    tr:not(:first-child) .subtext {
      border-bottom-color: #2a2a2a !important;
    }

    td[bgcolor="#ff6600"],
    td[bgcolor="#ff6600"] table td {
      background: #b84700 !important;
    }

    td[bgcolor="#ff6600"] a {
      color: rgba(255, 255, 255, 0.75) !important;
    }

    .subline > a[href^="item?id="] {
      color: #e07030 !important;
      background: rgba(224, 112, 48, 0.12) !important;
    }
  }
`;

  const style = document.createElement("style");
  style.id = "hn-refined-styles";
  style.textContent = css;

  function attach() {
    if (!document.documentElement) return false;
    document.documentElement.appendChild(style);
    return true;
  }

  if (!attach()) {
    const observer = new MutationObserver(() => {
      if (attach()) observer.disconnect();
    });
    observer.observe(document, { childList: true });
  }
})();
