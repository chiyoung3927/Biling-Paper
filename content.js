(() => {
  'use strict';

  if (window.__biParallelViewer) {
    return;
  }

  // =========================================================================
  // Constants & Selectors
  // =========================================================================

  const CONTAINER_SELECTORS = [
    // arXiv HTML / ar5iv
    'article.ltx_document',
    '.ltx_page_main',
    '.ltx_page_content',
    // ScienceDirect (prefer full <article> containing title/abstract/highlights + #body)
    'article:has(#body)',
    'article:has(.Body)',
    '#mathjax-container article',
    '.article-wrapper article',
    '#body',
    'article .Body',
    // Springer / Nature
    '.c-article-body',
    'main.c-article-main-column',
    'article[data-track-component="article body"]',
    // Wiley Online Library
    'section.article-section__full',
    '.article__body',
    // Taylor & Francis / SAGE
    '.hlFld-Fulltext',
    '.NLM_sec',
    'article .body',
    // PubMed Central (PMC)
    'article.pmc-layout__main',
    '#maincontent .article',
    'div.article',
    // Oxford Academic / Cambridge Core / JSTOR
    '[data-widgetname="ArticleFulltext"]',
    '#article-body',
    '.article-body',
    '#page-scan-container',
    // IEEE / ACM / PLOS / MDPI / Frontiers / BioRxiv
    '.article-content',
    '.JournalFullText',
    '.html-body',
    '#article',
    // Generic semantic containers
    'article',
    'main',
    '[role="main"]'
  ];

  // Include ScienceDirect/publisher div-based paragraphs alongside semantic blocks
  const BLOCK_SELECTOR = [
    'p',
    'h1',
    'h2',
    'h3',
    'h4',
    'li',
    'blockquote',
    'div.u-margin-s-bottom',
    'div[id^="p0"]',
    'div[id^="sp0"]',
    'div[id^="par"]',
    'div.para',
    'div.paragraph',
    'div.Paragraph',
    'div.ltx_p'
  ].join(', ');

  const CHILD_BLOCK_TAGS_SELECTOR =
    'div, p, h1, h2, h3, h4, h5, h6, ul, ol, li, table, figure, section, article, blockquote, pre, form, nav, header, footer, aside';

  const EXCLUDED_ANCESTOR_SELECTOR = [
    'nav',
    'header',
    'footer',
    'aside',
    'table',
    'figure',
    'figcaption',
    'script',
    'style',
    'noscript',
    'template',
    'svg',
    'math',
    'mjx-container',
    '.MathJax',
    '.MathJax_Display',
    '.katex',
    '.katex-display',
    'pre',
    'form',
    'dialog',
    '[role="toolbar"]',
    '[role="navigation"]',
    '[role="banner"]',
    '[role="complementary"]',
    '.AuthorGroups',
    '.author-group',
    '.ArticleIdentifierLinks',
    '.Publication',
    '.JournalBranding',
    '.Toolbar',
    '.Banner',
    '.AccessBanner',
    '.ArticleHeader-actions',
    '[data-aa-region="article-header-tools"]',
    '.bi-row',
    '#bi-toast-host'
  ].join(', ');

  const PROTECTED_INLINE_SELECTOR = [
    'math',
    'mjx-container',
    '.MathJax',
    '.MathJax_Display',
    '.MathJax_Preview',
    '.katex',
    '.katex-display',
    '.ltx_Math',
    '.ltx_equation',
    '.ltx_eqn_table',
    '[role="math"]',
    'code',
    'pre',
    'kbd',
    'samp',
    'var',
    '.ltx_verbatim',
    'svg',
    'img',
    'br',
    'hr',
    'script',
    'style',
    'noscript'
  ].join(', ');

  const CITATION_LINK_SELECTOR = [
    'a[href*="#ref" i]',
    'a[href*="#bib" i]',
    'a[href*="#cit" i]',
    'a[href*="#fn" i]',
    'a[href*="#eq" i]',
    'a[href*="#fig" i]',
    'a[href*="#tab" i]',
    'a.ltx_ref',
    'a.cite',
    'a.citation',
    'a.bibref',
    'a.ref',
    '[role="doc-noteref"]',
    '[role="doc-biblioref"]'
  ].join(', ');

  const REFERENCES_CONTAINER_SELECTOR = [
    '#references',
    '#bibliography',
    '#ref-list',
    '#reference-list',
    '.references',
    '.ref-list',
    '.reference-list',
    '.bibliography',
    '.ltx_bibliography',
    '.c-article-references',
    '[data-title*="Reference" i]',
    '[aria-label*="Reference" i]',
    '[aria-labelledby*="ref" i]',
    'section[id*="ref" i]',
    'section[id*="bib" i]'
  ].join(', ');

  const SIDEBAR_SELECTOR = [
    'aside',
    '[role="complementary"]',
    '.c-article-extras',
    '.ltx_page_navbar',
    '.article-tools',
    '.article-sidebar',
    '.right-rail',
    '#right-rail',
    '#right-sidebar',
    '.sidebar',
    '.related-content',
    '.article-metrics-sidebar',
    // ScienceDirect & Publisher TOC / Outline / AI Assistant rails
    '#toc',
    '.toc',
    '.TableOfContents',
    '.ArticleOutline',
    '.Outline',
    '.RecommendedArticles',
    '.RelatedContent',
    '.Workspace',
    '.SidePanel',
    '[class*="TableOfContents"]',
    '[class*="ArticleOutline"]',
    '[class*="LeapSpace" i]',
    '[class*="SidePanel"]',
    '[aria-label*="Table of contents" i]',
    '[aria-label*="Outline" i]',
    '[data-aa-region="outline"]'
  ].join(', ');

  const ACADEMIC_ABBREVS = new Set([
    'al', 'fig', 'figs', 'eq', 'eqs', 'sec', 'secs', 'tab', 'tabs', 'table',
    'ref', 'refs', 'vol', 'vols', 'no', 'nos', 'pp', 'p', 'ch', 'chap', 'app',
    'thm', 'lem', 'def', 'prop', 'cor', 'alg', 'ex', 'eg', 'ie', 'vs', 'cf',
    'etc', 'et', 'approx', 'est', 'min', 'max', 'avg', 'std', 'var', 'resp',
    'viz', 'ca', 'dr', 'prof', 'mr', 'mrs', 'ms', 'st', 'jr', 'sr', 'inc',
    'ltd', 'co', 'corp', 'dept', 'univ', 'inst', 'proc', 'conf', 'symp',
    'trans', 'int', 'natl', 'acad', 'sci', 'rev', 'ed', 'eds', 'jan', 'feb',
    'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'sept', 'oct', 'nov', 'dec',
    'e.g', 'i.e', 'u.s', 'u.k', 'ph.d', 'm.d', 'b.s', 'm.s'
  ]);

  const STRUCTURAL_LABEL_PRECEDERS = new Set([
    'appendix', 'section', 'figure', 'table', 'part', 'group', 'model',
    'method', 'case', 'dataset', 'type', 'class', 'set', 'phase', 'stage',
    'layer', 'step', 'algorithm', 'theorem', 'lemma', 'proposition', 'experiment'
  ]);

  const REF_HEADING_REGEX = /^(references|bibliography|works cited|literature cited|참고문헌)$/i;
  const PURE_CITATION_TEXT_REGEX = /^[\[(]?\s*\d+(?:\s*[-–,]\s*\d+)*\s*[\])]?$/;
  const INTERACTIVE_CLICK_SELECTOR = 'a, button, input, select, textarea, summary, label, [role="button"], [role="link"]';

  // =========================================================================
  // Internal State
  // =========================================================================

  const state = {
    active: false,
    settings: {
      layout: 'side',
      ratio: 50,
      expandWidth: true,
      excludeReferences: true,
      sentenceHover: true
    },
    mainContainer: null,
    // Map<HTMLElement (.bi-row), BlockRecord>
    blockRecords: new Map(),
    widenedAncestors: new Set(),
    hiddenSidebars: new Set(),
    observer: null,
    observerTimer: null,
    // Hover & pin state
    hovered: null, // { row, sentId }
    pinned: null,  // { row, sentId }
    // Toast timer handles
    toastTimer: null,
    toastFadeTimer: null
  };

  // =========================================================================
  // Shadow DOM Toast Notification
  // =========================================================================

  function removeToastNow() {
    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
      state.toastTimer = null;
    }
    if (state.toastFadeTimer) {
      clearTimeout(state.toastFadeTimer);
      state.toastFadeTimer = null;
    }
    const existing = document.getElementById('bi-toast-host');
    if (existing) {
      existing.remove();
    }
  }

  function showToast(message, durationMs = 2500, variant = 'info') {
    removeToastNow();

    const host = document.createElement('div');
    host.id = 'bi-toast-host';
    host.setAttribute('translate', 'no');
    host.className = 'notranslate';
    host.style.cssText =
      'position:fixed;top:18px;right:18px;z-index:2147483647;pointer-events:none;';

    const shadow = host.attachShadow({ mode: 'open' });
    const bg = variant === 'warning' ? '#92400E' : '#1B2A4A';
    const border = variant === 'warning' ? '#F59E0B' : '#3B82F6';
    const iconSvg =
      variant === 'warning'
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

    shadow.innerHTML = `
      <style>
        .toast {
          display: flex;
          align-items: center;
          gap: 10px;
          max-width: 380px;
          padding: 12px 16px;
          border-radius: 10px;
          background: ${bg};
          color: #FFFFFF;
          border-left: 4px solid ${border};
          box-shadow: 0 10px 28px rgba(15, 23, 42, 0.28);
          font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", "Segoe UI", sans-serif;
          font-size: 13.5px;
          line-height: 1.45;
          font-weight: 500;
          letter-spacing: -0.01em;
          opacity: 0;
          transform: translateY(-8px);
          transition: opacity 0.2s ease, transform 0.2s ease;
        }
        .toast.visible {
          opacity: 1;
          transform: translateY(0);
        }
        .icon {
          flex: 0 0 auto;
          display: inline-flex;
          align-items: center;
          color: ${variant === 'warning' ? '#FDE68A' : '#93C5FD'};
        }
      </style>
      <div class="toast" role="status" aria-live="polite">
        <span class="icon">${iconSvg}</span>
        <span class="msg"></span>
      </div>
    `;

    shadow.querySelector('.msg').textContent = message;
    (document.body || document.documentElement).appendChild(host);

    const toastEl = shadow.querySelector('.toast');
    requestAnimationFrame(() => {
      toastEl.classList.add('visible');
    });

    state.toastTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
      state.toastFadeTimer = setTimeout(() => {
        removeToastNow();
      }, 220);
    }, durationMs);
  }

  // =========================================================================
  // Detection Helpers
  // =========================================================================

  function isPageAlreadyTranslated(container) {
    const html = document.documentElement;
    if (html.classList.contains('translated-ltr') || html.classList.contains('translated-rtl')) {
      return true;
    }

    const searchRoot = container || document.body;
    if (!searchRoot) return false;

    const gtFonts = searchRoot.querySelectorAll('font[style*="vertical-align"], font > font');
    for (const fontEl of gtFonts) {
      if (!fontEl.closest('.bi-row') && !fontEl.closest('#bi-toast-host')) {
        return true;
      }
    }

    return false;
  }

  function isCitationLink(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
    if (el.matches(CITATION_LINK_SELECTOR)) return true;
    if (el.tagName === 'A') {
      const txt = (el.textContent || '').trim();
      if (txt && PURE_CITATION_TEXT_REGEX.test(txt)) return true;
      if (el.parentElement && el.parentElement.tagName === 'SUP') return true;
      if (el.querySelector('sup')) return true;
    }
    return false;
  }

  function isAtomicInlineNode(node) {
    if (!node || node.nodeType !== Node.ELEMENT_NODE) return false;
    if (node.matches(PROTECTED_INLINE_SELECTOR)) return true;
    if (isCitationLink(node)) return true;
    if (node.tagName === 'SUP' || node.tagName === 'SUB') return true;
    return false;
  }

  function isElementVisible(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
    if (el.getAttribute('aria-hidden') === 'true') return false;
    if (el.hidden) return false;
    const style = window.getComputedStyle(el);
    if (!style) return true;
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    return true;
  }

  function isInReferencesSection(el, stopAt) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
    if (/^H[1-4]$/.test(el.tagName) && REF_HEADING_REGEX.test((el.textContent || '').trim())) {
      return true;
    }
    if (el.closest(REFERENCES_CONTAINER_SELECTOR)) {
      return true;
    }

    // Check section/div ancestor whose first heading is "References" / "Bibliography"
    // or whose immediately preceding sibling heading is "References"
    let cur = el;
    let depth = 0;
    while (cur && cur !== stopAt && cur !== document.body && cur !== document.documentElement && depth < 6) {
      if (cur !== el && (cur.tagName === 'SECTION' || cur.tagName === 'DIV')) {
        const heading = cur.querySelector(':scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > header > h1, :scope > header > h2, :scope > header > h3');
        if (heading && REF_HEADING_REGEX.test((heading.textContent || '').trim())) {
          return true;
        }
      }

      // Check preceding sibling heading at this level (handles flat <h2>References</h2><ol><li>...)
      let sib = cur.previousElementSibling;
      let steps = 0;
      while (sib && steps < 40) {
        if (/^H[1-4]$/.test(sib.tagName)) {
          if (REF_HEADING_REGEX.test((sib.textContent || '').trim())) {
            return true;
          }
          break;
        }
        sib = sib.previousElementSibling;
        steps += 1;
      }

      cur = cur.parentElement;
      depth += 1;
    }

    return false;
  }

  function findMainContainer() {
    for (const selector of CONTAINER_SELECTORS) {
      let candidates;
      try {
        candidates = document.querySelectorAll(selector);
      } catch {
        continue;
      }
      let best = null;
      let bestLen = 0;
      for (const cand of candidates) {
        if (!isElementVisible(cand)) continue;
        const blocks = cand.querySelectorAll(BLOCK_SELECTOR);
        const textLen = (cand.textContent || '').trim().length;
        if (blocks.length >= 2 && textLen >= 200 && textLen > bestLen) {
          best = cand;
          bestLen = textLen;
        }
      }
      if (best) return best;
    }
    return document.body;
  }

  function isProseLeafDiv(el) {
    if (!el || el.tagName !== 'DIV') return false;
    // Must not contain nested block elements (otherwise it is a layout wrapper, not a paragraph)
    if (el.querySelector(CHILD_BLOCK_TAGS_SELECTOR)) return false;
    // Skip button/control-only bars
    if (el.querySelector('button, input, select, textarea')) return false;
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (text.length < 25) {
      // Allow shorter explicitly-ID'd publisher paragraphs (e.g., short hypothesis line)
      const id = el.id || '';
      if (!/^(?:p|sp|par)\d+/i.test(id) || text.length < 8) return false;
    }
    return true;
  }

  function shouldSkipBlock(el, container, excludeReferences) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return true;
    if (el.closest(EXCLUDED_ANCESTOR_SELECTOR)) return true;
    if (el.classList.contains('bi-li-host')) return true;
    if (!isElementVisible(el)) return true;

    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    const isHeading = /^H[1-4]$/.test(el.tagName);
    if (!text || (!isHeading && text.length < 2)) return true;

    // For <div> elements, only accept genuine leaf prose paragraphs (never layout wrappers)
    if (el.tagName === 'DIV') {
      if (!isProseLeafDiv(el)) return true;
    }

    // Prevent nesting duplication inside <li> and <blockquote>
    if (el.tagName === 'LI' || el.tagName === 'BLOCKQUOTE') {
      if (el.querySelector('p, ul, ol, h1, h2, h3, h4, table, figure, div.u-margin-s-bottom, div[id^="p0"], div[id^="sp0"]')) {
        return true;
      }
    }

    // Skip if block contains nested candidate blocks (e.g., malformed p inside p)
    if (el.querySelector('p, h1, h2, h3, h4')) {
      return true;
    }

    if (excludeReferences && isInReferencesSection(el, container)) {
      return true;
    }

    return false;
  }

  function collectCandidateBlocks(root, container, excludeReferences, onlyReferences = false) {
    const raw = [];
    if ((root.matches && root.matches(BLOCK_SELECTOR)) || isProseLeafDiv(root)) {
      raw.push(root);
    }
    const found = root.querySelectorAll(BLOCK_SELECTOR);
    for (const el of found) {
      raw.push(el);
    }

    // Fallback: also capture generic leaf prose <div>s inside sections/article bodies (e.g., publisher custom wrappers)
    const sectionDivs = root.querySelectorAll('section div, #body div, .Body div, .abstract div');
    for (const div of sectionDivs) {
      if (isProseLeafDiv(div)) {
        raw.push(div);
      }
    }

    const accepted = [];
    const acceptedSet = new Set();

    for (const el of raw) {
      if (acceptedSet.has(el)) continue;

      const inRef = isInReferencesSection(el, container);
      if (onlyReferences && !inRef) continue;
      if (shouldSkipBlock(el, container, onlyReferences ? false : excludeReferences)) continue;

      // Ensure no ancestor of el is already in acceptedSet
      let hasAcceptedAncestor = false;
      let p = el.parentElement;
      while (p && p !== root.parentElement) {
        if (acceptedSet.has(p)) {
          hasAcceptedAncestor = true;
          break;
        }
        p = p.parentElement;
      }
      if (hasAcceptedAncestor) continue;

      accepted.push({ el, isReference: inRef });
      acceptedSet.add(el);
    }

    return accepted;
  }

  // =========================================================================
  // Academic-Aware Sentence Segmentation (100% Reversible)
  // =========================================================================

  function isAbbreviationBoundary(text, dotIndex, sentenceStart) {
    const before = text.slice(0, dotIndex);

    // Do not split after a leading section/list numbering prefix (e.g. "1. Introduction", "2.1. Method", "IV. Results")
    const sinceStart = text.slice(sentenceStart, dotIndex).trim();
    if (/^(?:\d+(?:\.\d+)*|[IVX]{1,4})$/.test(sinceStart)) {
      return true;
    }

    const wordMatch = before.match(/(?:^|[\s(\["'“‘—–-])([A-Za-z][A-Za-z.]*)$/);
    if (!wordMatch) return false;

    const token = wordMatch[1];
    const lower = token.toLowerCase();

    if (ACADEMIC_ABBREVS.has(lower)) {
      return true;
    }

    // Multi-period abbreviations like "e.g" or "U.S"
    if (token.includes('.') && token.length <= 6) {
      return true;
    }

    // Single initial like "J." or "R." unless preceded by structural noun ("Appendix A.")
    if (token.length === 1 && /^[A-Za-z]$/.test(token)) {
      const prevChunk = before.slice(0, before.length - token.length).trimEnd();
      const prevWordMatch = prevChunk.match(/([A-Za-z]+)$/);
      if (prevWordMatch && STRUCTURAL_LABEL_PRECEDERS.has(prevWordMatch[1].toLowerCase())) {
        return false;
      }
      return true;
    }

    return false;
  }

  function findSentenceRanges(text) {
    const len = text.length;
    if (!len) return [];

    const ranges = [];
    let start = 0;

    let i = 0;
    while (i < len) {
      const ch = text[i];
      if (ch === '.' || ch === '!' || ch === '?') {
        // Consume consecutive terminal punctuation (e.g. '...', '?!')
        let punctEnd = i;
        while (
          punctEnd + 1 < len &&
          (text[punctEnd + 1] === '.' || text[punctEnd + 1] === '!' || text[punctEnd + 1] === '?')
        ) {
          punctEnd += 1;
        }
        const isEllipsis = ch === '.' && punctEnd > i;

        // Skip decimals / URLs / inline abbreviations without following space
        // Allow optional closing brackets/quotes and trailing inline atomic citations (\uFFFC)
        let afterPunct = punctEnd + 1;
        while (afterPunct < len && /[)"'\]”’»\uFFFC]/.test(text[afterPunct])) {
          afterPunct += 1;
        }

        const isEndOfText = afterPunct >= len;
        const hasWhitespaceAfter = !isEndOfText && /\s/.test(text[afterPunct]);

        if (hasWhitespaceAfter) {
          // Find next non-whitespace character
          let nextNonWs = afterPunct;
          while (nextNonWs < len && /\s/.test(text[nextNonWs])) {
            nextNonWs += 1;
          }

          if (nextNonWs < len) {
            const nextChar = text[nextNonWs];
            const startsLowercase = /^[a-z]$/.test(nextChar);
            const isAbbrev = ch === '.' && !isEllipsis && isAbbreviationBoundary(text, i, start);

            if (!startsLowercase && !isAbbrev) {
              // Trim outer whitespace from [start, afterPunct)
              let s = start;
              let e = afterPunct;
              while (s < e && /\s/.test(text[s])) s += 1;
              while (e > s && /\s/.test(text[e - 1])) e -= 1;
              if (e > s) {
                ranges.push({ start: s, end: e });
              }
              start = nextNonWs;
              i = nextNonWs;
              continue;
            }
          }
        }
        i = punctEnd + 1;
        continue;
      }
      i += 1;
    }

    // Remainder
    let s = start;
    let e = len;
    while (s < e && /\s/.test(text[s])) s += 1;
    while (e > s && /\s/.test(text[e - 1])) e -= 1;
    if (e > s) {
      ranges.push({ start: s, end: e });
    }

    return ranges;
  }

  function segmentBlockSentences(el) {
    // 1. Collect flattened linear items (text nodes & atomic inline elements)
    const items = [];
    let fullText = '';

    function walk(node) {
      for (let child = node.firstChild; child; child = child.nextSibling) {
        if (child.nodeType === Node.TEXT_NODE) {
          const val = child.nodeValue || '';
          if (val.length > 0) {
            items.push({
              type: 'text',
              node: child,
              start: fullText.length,
              end: fullText.length + val.length
            });
            fullText += val;
          }
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          if (isAtomicInlineNode(child)) {
            items.push({
              type: 'atomic',
              node: child,
              start: fullText.length,
              end: fullText.length + 1
            });
            fullText += '\uFFFC';
          } else {
            walk(child);
          }
        }
      }
    }

    walk(el);
    if (!fullText.trim()) return 0;

    const ranges = findSentenceRanges(fullText);
    if (ranges.length === 0) return 0;

    // 2. Map every leaf text node (splitting only those crossing boundaries) and atomic node to a sentence ID
    const nodeSentenceId = new Map();

    // Collect split offsets per text node
    const splitsByNode = new Map();
    for (const item of items) {
      if (item.type !== 'text') continue;
      const cutOffsets = [];
      for (const r of ranges) {
        if (r.start > item.start && r.start < item.end) {
          cutOffsets.push(r.start - item.start);
        }
        if (r.end > item.start && r.end < item.end) {
          cutOffsets.push(r.end - item.start);
        }
      }
      if (cutOffsets.length > 0) {
        const unique = Array.from(new Set(cutOffsets)).sort((a, b) => a - b);
        splitsByNode.set(item.node, { item, offsets: unique });
      }
    }

    // Build post-split piece list with exact global offsets
    const pieces = [];
    for (const item of items) {
      if (item.type === 'atomic') {
        pieces.push(item);
        continue;
      }

      const splitInfo = splitsByNode.get(item.node);
      if (!splitInfo) {
        pieces.push(item);
        continue;
      }

      // Split text node from left to right using splitText
      let currentNode = item.node;
      let prevLocal = 0;
      for (const localCut of splitInfo.offsets) {
        const delta = localCut - prevLocal;
        const rightNode = currentNode.splitText(delta);
        pieces.push({
          type: 'text',
          node: currentNode,
          start: item.start + prevLocal,
          end: item.start + localCut
        });
        currentNode = rightNode;
        prevLocal = localCut;
      }
      pieces.push({
        type: 'text',
        node: currentNode,
        start: item.start + prevLocal,
        end: item.end
      });
    }

    // Assign each piece to its containing sentence range
    for (const piece of pieces) {
      const mid = piece.start + (piece.end - piece.start) / 2;
      for (let sIdx = 0; sIdx < ranges.length; sIdx += 1) {
        const r = ranges[sIdx];
        if (mid >= r.start && mid <= r.end) {
          nodeSentenceId.set(piece.node, sIdx);
          break;
        }
      }
    }

    // 3. Recursively wrap contiguous sibling runs belonging to the same sentence ID
    const subtreeCache = new Map();

    function getSubtreeSentenceIds(node) {
      if (subtreeCache.has(node)) return subtreeCache.get(node);
      const set = new Set();
      if (nodeSentenceId.has(node)) {
        set.add(nodeSentenceId.get(node));
      } else if (node.nodeType === Node.ELEMENT_NODE && !isAtomicInlineNode(node)) {
        for (let c = node.firstChild; c; c = c.nextSibling) {
          for (const sid of getSubtreeSentenceIds(c)) {
            set.add(sid);
          }
        }
      }
      subtreeCache.set(node, set);
      return set;
    }

    function wrapRun(parent, nodes, sid) {
      if (nodes.length === 0) return;
      const span = document.createElement('span');
      span.className = 'bi-sent';
      span.dataset.biS = String(sid);
      span.dataset.biGen = '1';
      parent.insertBefore(span, nodes[0]);
      for (const n of nodes) {
        span.appendChild(n);
      }
    }

    function wrapChildren(parent) {
      const children = Array.from(parent.childNodes);
      let runNodes = [];
      let runSid = null;
      let pendingWhitespace = [];

      function flushRun() {
        if (runNodes.length > 0 && runSid !== null) {
          wrapRun(parent, runNodes, runSid);
        }
        runNodes = [];
        runSid = null;
        pendingWhitespace = [];
      }

      for (const child of children) {
        const sids = getSubtreeSentenceIds(child);

        if (sids.size === 0) {
          // Whitespace or empty/comment node
          if (runSid !== null) {
            pendingWhitespace.push(child);
          }
          continue;
        }

        if (sids.size === 1) {
          const sid = sids.values().next().value;
          if (runSid === sid) {
            if (pendingWhitespace.length > 0) {
              runNodes.push(...pendingWhitespace);
              pendingWhitespace = [];
            }
            runNodes.push(child);
          } else {
            flushRun();
            runSid = sid;
            runNodes = [child];
          }
        } else {
          // Element spans multiple sentences -> flush outer run and recurse inside without cloning element
          flushRun();
          if (child.nodeType === Node.ELEMENT_NODE) {
            wrapChildren(child);
          }
        }
      }

      flushRun();
    }

    wrapChildren(el);
    return ranges.length;
  }

  function unwrapGeneratedSentences(root) {
    const generated = root.querySelectorAll('span.bi-sent[data-bi-gen="1"]');
    for (const span of generated) {
      const parent = span.parentNode;
      if (!parent) continue;
      while (span.firstChild) {
        parent.insertBefore(span.firstChild, span);
      }
      parent.removeChild(span);
    }
    root.normalize();
  }

  // =========================================================================
  // Academic Protection for Translated Clone
  // =========================================================================

  function sanitizeAndProtectClone(cloneRoot) {
    // Strip duplicate IDs
    if (cloneRoot.nodeType === Node.ELEMENT_NODE) {
      if (cloneRoot.hasAttribute('id')) {
        cloneRoot.removeAttribute('id');
      }
      cloneRoot.removeAttribute('data-bi-gen');
    }

    const withIds = cloneRoot.querySelectorAll('[id]');
    for (const node of withIds) {
      node.removeAttribute('id');
    }

    const genSpans = cloneRoot.querySelectorAll('[data-bi-gen]');
    for (const span of genSpans) {
      span.removeAttribute('data-bi-gen');
    }

    // Protect math, code, and citation links inside the translated clone
    const protectedNodes = cloneRoot.querySelectorAll(
      `${PROTECTED_INLINE_SELECTOR}, ${CITATION_LINK_SELECTOR}`
    );
    for (const node of protectedNodes) {
      node.setAttribute('translate', 'no');
      node.classList.add('notranslate');
    }

    // Also catch numeric/bracketed citation links like [1], [2, 3], sup > a
    const links = cloneRoot.querySelectorAll('a');
    for (const a of links) {
      if (isCitationLink(a)) {
        a.setAttribute('translate', 'no');
        a.classList.add('notranslate');
      }
    }
  }

  // =========================================================================
  // Block Wrapping & Clean Restore
  // =========================================================================

  function wrapBlock(el, isReference) {
    const parent = el.parentNode;
    if (!parent) return null;

    const record = {
      el,
      isLiHost: el.tagName === 'LI',
      isReference: Boolean(isReference),
      hadTranslateAttr: el.hasAttribute('translate'),
      prevTranslateVal: el.getAttribute('translate'),
      hadNotranslateClass: el.classList.contains('notranslate'),
      hadClassAttr: el.hasAttribute('class')
    };

    // Segment sentences in-place first so original & clone share identical data-bi-s indices
    segmentBlockSentences(el);

    const row = document.createElement('div');
    row.className = record.isLiHost ? 'bi-row bi-row-in-li' : 'bi-row';
    if (record.isReference) {
      row.dataset.biSection = 'references';
    }

    const origBox = document.createElement('div');
    origBox.className = 'bi-orig notranslate';
    origBox.setAttribute('translate', 'no');

    const transBox = document.createElement('div');
    transBox.className = 'bi-trans';

    if (record.isLiHost) {
      // Keep <li> in <ol>/<ul> so list markers & counters remain intact
      const origFrag = document.createDocumentFragment();
      while (el.firstChild) {
        origFrag.appendChild(el.firstChild);
      }
      origBox.appendChild(origFrag);

      const cloneHolder = document.createElement('div');
      cloneHolder.appendChild(origBox.cloneNode(true));
      const clonedOrig = cloneHolder.firstChild;
      sanitizeAndProtectClone(clonedOrig);
      while (clonedOrig.firstChild) {
        transBox.appendChild(clonedOrig.firstChild);
      }

      row.appendChild(origBox);
      row.appendChild(transBox);

      el.classList.add('bi-li-host');
      el.appendChild(row);
    } else {
      const clone = el.cloneNode(true);
      sanitizeAndProtectClone(clone);

      // Lock original element against translation
      el.setAttribute('translate', 'no');
      el.classList.add('notranslate');

      parent.insertBefore(row, el);
      origBox.appendChild(el);
      transBox.appendChild(clone);
      row.appendChild(origBox);
      row.appendChild(transBox);
    }

    state.blockRecords.set(row, record);
    return row;
  }

  function restoreSingleRow(row) {
    const record = state.blockRecords.get(row);
    if (!record) return false;

    // Clear active hover/pin if pointing to this row
    if (state.hovered && state.hovered.row === row) {
      clearHighlightState('hover');
    }
    if (state.pinned && state.pinned.row === row) {
      clearHighlightState('pin');
    }

    const { el, isLiHost, hadTranslateAttr, prevTranslateVal, hadNotranslateClass, hadClassAttr } = record;
    const origBox = row.querySelector(':scope > .bi-orig');

    if (isLiHost) {
      if (origBox && el.isConnected) {
        while (origBox.firstChild) {
          el.insertBefore(origBox.firstChild, row);
        }
      }
      row.remove();
      el.classList.remove('bi-li-host');
    } else {
      const rowParent = row.parentNode;
      if (rowParent) {
        rowParent.insertBefore(el, row);
        rowParent.removeChild(row);
      }
    }

    // Unwrap temporary sentence spans and merge text nodes back
    unwrapGeneratedSentences(el);

    // Restore original translate attribute & notranslate class
    if (hadTranslateAttr) {
      el.setAttribute('translate', prevTranslateVal);
    } else {
      el.removeAttribute('translate');
    }
    if (!hadNotranslateClass) {
      el.classList.remove('notranslate');
    }
    if (!hadClassAttr && el.classList.length === 0) {
      el.removeAttribute('class');
    }

    state.blockRecords.delete(row);
    return true;
  }

  // =========================================================================
  // Bidirectional Sentence Hover & Click-to-Pin
  // =========================================================================

  function setHighlightClasses(row, sentId, mode, enabled) {
    if (!row || !row.isConnected) return;
    const sentClass = mode === 'pin' ? 'bi-sent-pinned' : 'bi-sent-hover';
    const rowClass = mode === 'pin' ? 'bi-row-pinned' : 'bi-row-hover';

    const escapedId = typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
      ? CSS.escape(sentId)
      : String(sentId).replace(/"/g, '\\"');
    const matches = row.querySelectorAll(`.bi-sent[data-bi-s="${escapedId}"]`);
    for (const span of matches) {
      span.classList.toggle(sentClass, enabled);
    }
    row.classList.toggle(rowClass, enabled);
  }

  function clearHighlightState(mode) {
    const target = mode === 'pin' ? state.pinned : state.hovered;
    if (!target) return;
    setHighlightClasses(target.row, target.sentId, mode, false);
    if (mode === 'pin') {
      state.pinned = null;
    } else {
      state.hovered = null;
    }
  }

  function handleMouseOver(e) {
    if (!state.active || !state.settings.sentenceHover) return;
    const target = e.target;
    if (!target || typeof target.closest !== 'function') return;

    const sentEl = target.closest('.bi-sent');
    if (!sentEl) {
      if (state.hovered) clearHighlightState('hover');
      return;
    }

    const row = sentEl.closest('.bi-row');
    const sentId = sentEl.dataset.biS;
    if (!row || sentId === undefined) return;

    if (state.hovered && state.hovered.row === row && state.hovered.sentId === sentId) {
      return;
    }

    clearHighlightState('hover');
    state.hovered = { row, sentId };
    setHighlightClasses(row, sentId, 'hover', true);
  }

  function handleMouseOut(e) {
    if (!state.hovered) return;
    const related = e.relatedTarget;
    if (related && typeof related.closest === 'function') {
      const nextSent = related.closest('.bi-sent');
      if (
        nextSent &&
        nextSent.closest('.bi-row') === state.hovered.row &&
        nextSent.dataset.biS === state.hovered.sentId
      ) {
        return;
      }
    }
    clearHighlightState('hover');
  }

  function handleClick(e) {
    if (!state.active || !state.settings.sentenceHover) return;
    if (e.button !== 0) return;

    // Do not interfere with text drag selection
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) {
      return;
    }

    const target = e.target;
    if (!target || typeof target.closest !== 'function') return;

    // Do not interfere with links, buttons, or interactive controls
    if (target.closest(INTERACTIVE_CLICK_SELECTOR)) {
      return;
    }

    const sentEl = target.closest('.bi-sent');
    if (!sentEl) {
      if (state.pinned) clearHighlightState('pin');
      return;
    }

    const row = sentEl.closest('.bi-row');
    const sentId = sentEl.dataset.biS;
    if (!row || sentId === undefined) return;

    // Toggle off if clicking the already pinned sentence
    if (state.pinned && state.pinned.row === row && state.pinned.sentId === sentId) {
      clearHighlightState('pin');
      return;
    }

    clearHighlightState('pin');
    state.pinned = { row, sentId };
    setHighlightClasses(row, sentId, 'pin', true);
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape' && state.pinned) {
      clearHighlightState('pin');
    }
  }

  function attachHoverListeners() {
    document.addEventListener('mouseover', handleMouseOver, true);
    document.addEventListener('mouseout', handleMouseOut, true);
    document.addEventListener('click', handleClick, true);
    document.addEventListener('keydown', handleKeyDown, true);
  }

  function detachHoverListeners() {
    document.removeEventListener('mouseover', handleMouseOver, true);
    document.removeEventListener('mouseout', handleMouseOut, true);
    document.removeEventListener('click', handleClick, true);
    document.removeEventListener('keydown', handleKeyDown, true);
    clearHighlightState('hover');
    clearHighlightState('pin');
  }

  // =========================================================================
  // Width Expansion & Sidebar Hiding
  // =========================================================================

  function clearLayoutEnhancements() {
    for (const el of state.widenedAncestors) {
      el.classList.remove('bi-wide-ancestor');
      if (el.getAttribute('class') === '') el.removeAttribute('class');
    }
    state.widenedAncestors.clear();

    for (const el of state.hiddenSidebars) {
      el.classList.remove('bi-hidden-sidebar');
      if (el.getAttribute('class') === '') el.removeAttribute('class');
    }
    state.hiddenSidebars.clear();
  }

  function hideSidebarElement(sb, container) {
    if (!sb || sb.nodeType !== Node.ELEMENT_NODE) return;
    if (sb === container || sb.contains(container)) return;
    if (sb.closest('#bi-toast-host')) return;
    const tag = sb.tagName;
    if (tag === 'HEADER' || tag === 'FOOTER' || tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK' || tag === 'META') {
      return;
    }
    sb.classList.add('bi-hidden-sidebar');
    state.hiddenSidebars.add(sb);
  }

  function applyLayoutEnhancements(container, enabled) {
    clearLayoutEnhancements();
    if (!enabled || !container) return;

    const vw = window.innerWidth || document.documentElement.clientWidth || 1280;

    // 1. Hide known platform sidebars (TOC, Outline, LeapSpace, related panels, <aside>)
    let sidebars;
    try {
      sidebars = document.querySelectorAll(SIDEBAR_SELECTOR);
    } catch {
      sidebars = [];
    }
    for (const sb of sidebars) {
      hideSidebarElement(sb, container);
    }

    // 2. Geometry-based flanking sidebar detection along container's ancestor chain
    //    Measure all siblings BEFORE mutating display so hiding a left rail never shifts right-rail rects!
    const geometrySidebarsToHide = [];
    let cur = container;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const parent = cur.parentElement;
      const curRect = cur.getBoundingClientRect();

      if (parent && curRect.width > 200) {
        for (const sib of parent.children) {
          if (sib === cur || state.hiddenSidebars.has(sib)) continue;
          if (!isElementVisible(sib)) continue;
          const sibTag = sib.tagName;
          if (sibTag === 'HEADER' || sibTag === 'FOOTER' || sibTag === 'SCRIPT' || sibTag === 'STYLE') continue;

          const sibRect = sib.getBoundingClientRect();
          if (sibRect.width < 80 || sibRect.width > Math.min(480, vw * 0.4)) continue;

          const sibStyle = window.getComputedStyle(sib);
          const isStickyOrFixed = sibStyle && (sibStyle.position === 'fixed' || sibStyle.position === 'sticky');
          const isLeftFlank = sibRect.right <= curRect.left + 60;
          const isRightFlank = sibRect.left >= curRect.right - 60;
          const verticallyAdjacent = sibRect.bottom > curRect.top && sibRect.top < curRect.bottom + 240;

          if ((isLeftFlank || isRightFlank) && (verticallyAdjacent || isStickyOrFixed)) {
            geometrySidebarsToHide.push(sib);
          }
        }
      }

      cur = parent;
    }

    for (const sib of geometrySidebarsToHide) {
      hideSidebarElement(sib, container);
    }

    // 3. Detect floating fixed/sticky side panels overlapping the left/right edges of the viewport
    const containerRect = container.getBoundingClientRect();
    const candidates = document.querySelectorAll('div, section, nav, aside');
    for (const el of candidates) {
      if (state.hiddenSidebars.has(el) || el === container || el.contains(container) || container.contains(el)) {
        continue;
      }
      const st = window.getComputedStyle(el);
      if (!st || (st.position !== 'fixed' && st.position !== 'sticky')) continue;
      if (st.display === 'none' || st.visibility === 'hidden') continue;

      const r = el.getBoundingClientRect();
      if (r.width < 120 || r.width > Math.min(460, vw * 0.38)) continue;
      if (r.height < 140) continue;

      const onLeftEdge = r.left <= 40;
      const onRightEdge = r.right >= vw - 40;
      const overlapsArticleY = r.bottom > Math.max(0, containerRect.top) && r.top < containerRect.bottom;
      if ((onLeftEdge || onRightEdge) && overlapsArticleY) {
        hideSidebarElement(el, container);
      }
    }

    // 4. Widen constraining ancestors from mainContainer up to (but not including) body
    cur = container;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const style = window.getComputedStyle(cur);
      const maxW = style ? parseFloat(style.maxWidth) : NaN;
      const rect = cur.getBoundingClientRect();
      if (
        (Number.isFinite(maxW) && maxW > 0 && maxW < 1380) ||
        (rect.width > 0 && rect.width < Math.min(vw * 0.86, 1280))
      ) {
        cur.classList.add('bi-wide-ancestor');
        state.widenedAncestors.add(cur);
      }
      cur = cur.parentElement;
    }
  }

  function applyRootSettings(settings) {
    const html = document.documentElement;
    html.classList.add('bi-active');
    html.classList.toggle('bi-layout-side', settings.layout === 'side');
    html.classList.toggle('bi-layout-stacked', settings.layout === 'stacked');
    html.classList.toggle('bi-hover-enabled', Boolean(settings.sentenceHover));

    const left = Math.min(60, Math.max(40, Math.round(Number(settings.ratio) || 50)));
    const right = 100 - left;
    html.style.setProperty('--bi-left-ratio', `${left}fr`);
    html.style.setProperty('--bi-right-ratio', `${right}fr`);

    if (!settings.sentenceHover) {
      clearHighlightState('hover');
      clearHighlightState('pin');
    }
  }

  function clearRootSettings() {
    const html = document.documentElement;
    html.classList.remove('bi-active', 'bi-layout-side', 'bi-layout-stacked', 'bi-hover-enabled');
    if (html.getAttribute('class') === '') html.removeAttribute('class');
    html.style.removeProperty('--bi-left-ratio');
    html.style.removeProperty('--bi-right-ratio');
    if (html.getAttribute('style') === '') html.removeAttribute('style');
  }

  // =========================================================================
  // Smart MutationObserver (Lazy-Loaded Academic Sections)
  // =========================================================================

  function isIgnoredMutationTarget(node) {
    if (!node || node.nodeType !== Node.ELEMENT_NODE) return true;
    if (node.tagName === 'FONT') return true;
    if (node.id === 'bi-toast-host') return true;
    if (node.closest('.bi-row') || node.closest('#bi-toast-host')) return true;
    if (node.matches('script, style, noscript, mjx-assistive-mml')) return true;
    return false;
  }

  function startObserver(container) {
    stopObserver();
    if (!container) return;

    const pendingRoots = new Set();

    state.observer = new MutationObserver((mutations) => {
      if (!state.active) return;

      for (const m of mutations) {
        if (m.type !== 'childList' || m.addedNodes.length === 0) continue;
        if (m.target && m.target.nodeType === Node.ELEMENT_NODE && m.target.closest('.bi-row')) {
          continue;
        }
        for (const added of m.addedNodes) {
          if (added.nodeType !== Node.ELEMENT_NODE) continue;
          if (isIgnoredMutationTarget(added)) continue;
          pendingRoots.add(added);
        }
      }

      if (pendingRoots.size === 0) return;

      if (state.observerTimer) {
        clearTimeout(state.observerTimer);
      }

      state.observerTimer = setTimeout(() => {
        state.observerTimer = null;
        if (!state.active) {
          pendingRoots.clear();
          return;
        }
        const roots = Array.from(pendingRoots);
        pendingRoots.clear();

        for (const root of roots) {
          if (!root.isConnected || root.closest('.bi-row')) continue;
          const candidates = collectCandidateBlocks(
            root,
            state.mainContainer,
            state.settings.excludeReferences
          );
          for (const { el, isReference } of candidates) {
            if (!el.isConnected || el.closest('.bi-row')) continue;
            wrapBlock(el, isReference);
          }
        }
      }, 250);
    });

    state.observer.observe(container, { childList: true, subtree: true });
  }

  function stopObserver() {
    if (state.observerTimer) {
      clearTimeout(state.observerTimer);
      state.observerTimer = null;
    }
    if (state.observer) {
      state.observer.disconnect();
      state.observer = null;
    }
  }

  // =========================================================================
  // Incremental References Update (Preserves Body Translations)
  // =========================================================================

  function syncReferencesSetting(excludeReferences) {
    if (!state.active || !state.mainContainer) return;

    if (excludeReferences) {
      // Restore only reference rows, keeping translated body rows intact
      const refRows = [];
      for (const [row, rec] of state.blockRecords.entries()) {
        if (rec.isReference) refRows.push(row);
      }
      for (const row of refRows) {
        restoreSingleRow(row);
      }
    } else {
      // Transform only untransformed reference blocks
      const refCandidates = collectCandidateBlocks(
        state.mainContainer,
        state.mainContainer,
        false,
        true
      );
      for (const { el } of refCandidates) {
        if (!el.isConnected || el.closest('.bi-row')) continue;
        wrapBlock(el, true);
      }
    }
  }

  // =========================================================================
  // Public Lifecycle: enable / disable / updateSettings
  // =========================================================================

  function enable(settings) {
    if (state.active) {
      updateSettings(settings);
      return { ok: true, active: true, wrappedCount: state.blockRecords.size };
    }

    const container = findMainContainer();

    if (isPageAlreadyTranslated(container)) {
      showToast(
        "이미 번역된 페이지입니다. 구글 번역에서 '원본 보기'로 돌린 뒤 다시 실행해 주세요.",
        4000,
        'warning'
      );
      return {
        ok: false,
        active: false,
        reason: 'already_translated',
        message: "이미 번역된 페이지입니다. 구글 번역에서 '원본 보기'로 돌린 뒤 다시 실행해 주세요."
      };
    }

    state.settings = { ...state.settings, ...(settings || {}) };
    state.mainContainer = container;

    const candidates = collectCandidateBlocks(
      container,
      container,
      state.settings.excludeReferences
    );

    if (candidates.length === 0) {
      showToast('분할할 본문 문단을 찾지 못했습니다.', 3000, 'warning');
      return {
        ok: false,
        active: false,
        reason: 'no_blocks',
        message: '분할할 본문 문단을 찾지 못했습니다.'
      };
    }

    applyRootSettings(state.settings);
    applyLayoutEnhancements(container, state.settings.expandWidth);

    let wrappedCount = 0;
    for (const { el, isReference } of candidates) {
      if (!el.isConnected || el.closest('.bi-row')) continue;
      if (wrapBlock(el, isReference)) {
        wrappedCount += 1;
      }
    }

    state.active = true;
    attachHoverListeners();
    startObserver(container);

    showToast('병렬 모드 활성화됨 — 이제 구글 번역을 실행하세요.', 2500, 'info');

    return { ok: true, active: true, wrappedCount };
  }

  function disable() {
    stopObserver();
    detachHoverListeners();

    const rows = Array.from(state.blockRecords.keys());
    let restoredCount = 0;
    for (const row of rows) {
      if (restoreSingleRow(row)) {
        restoredCount += 1;
      }
    }

    // Safety sweep in case any row was detached
    state.blockRecords.clear();
    clearLayoutEnhancements();
    clearRootSettings();

    state.mainContainer = null;
    state.active = false;

    return { ok: true, active: false, restoredCount };
  }

  function updateSettings(nextSettings) {
    const prev = state.settings;
    state.settings = { ...prev, ...(nextSettings || {}) };

    if (!state.active) {
      return { ok: true, active: false };
    }

    applyRootSettings(state.settings);

    if (prev.expandWidth !== state.settings.expandWidth) {
      applyLayoutEnhancements(state.mainContainer, state.settings.expandWidth);
    }

    if (prev.excludeReferences !== state.settings.excludeReferences) {
      syncReferencesSetting(state.settings.excludeReferences);
    }

    return { ok: true, active: true };
  }

  // =========================================================================
  // Message Bridge (Chrome Extension Runtime)
  // =========================================================================

  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (!message || typeof message.type !== 'string') return false;

      switch (message.type) {
        case 'PING':
          sendResponse({ ok: true });
          break;
        case 'GET_STATE':
          sendResponse({ ok: true, active: state.active, wrappedCount: state.blockRecords.size });
          break;
        case 'ENABLE':
          sendResponse(enable(message.settings));
          break;
        case 'DISABLE':
          sendResponse(disable());
          break;
        case 'UPDATE_SETTINGS':
          sendResponse(updateSettings(message.settings));
          break;
        default:
          sendResponse({ ok: false, reason: 'unknown_message' });
      }
      return false;
    });
  }

  // Expose internal API for diagnostics & automated testing
  window.__biParallelViewer = {
    enable,
    disable,
    updateSettings,
    getState: () => ({
      active: state.active,
      wrappedCount: state.blockRecords.size,
      settings: { ...state.settings }
    }),
    _internals: {
      findSentenceRanges,
      isPageAlreadyTranslated,
      isInReferencesSection,
      segmentBlockSentences,
      unwrapGeneratedSentences
    }
  };
})();
