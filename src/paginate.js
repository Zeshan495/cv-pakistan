// Smart A4 pagination for any template.
// Walks the rendered CV and pushes any block that would be cut by a page edge
// (job entries, bullets, table rows, paragraphs) to the top of the next page,
// keeps section headings with the content below them, and leaves proper
// top/bottom page margins. The result is identical on screen, in print,
// in the desktop vector PDF and in the image PDF/PNG.

export const PAGE_H = (297 * 96) / 25.4; // 297mm @ 96 CSS px/in (exact)
export const PAGE_W = (210 * 96) / 25.4; // 210mm
const MM = 3.7795;
export const MARGIN_TOP = 14 * MM; // space above content on pages 2+
export const MARGIN_BOTTOM = 12 * MM; // keep-clear zone at the bottom of every page

// Once paginated, the browser's own fragmentation must not move anything again.
export const PAGED_CSS = `.pk-paged,.pk-paged *{break-inside:auto!important;break-before:auto!important;break-after:auto!important;page-break-inside:auto!important;page-break-before:auto!important;page-break-after:auto!important;-webkit-box-decoration-break:slice!important;box-decoration-break:slice!important}`;

const ATOMIC_TAGS = /^(H[1-6]|P|LI|TR|DT|DD|BLOCKQUOTE|FIGURE|IMG|SVG)$/;
const BLOCK_CHILD = 'div,p,li,ul,ol,table,section,article,header,footer,h1,h2,h3,h4,h5,h6,dl';

function isHeading(el) {
  return /^H[1-6]$/.test(el.tagName) || /(^|\s)(ptitle|sec-title|section-title|heading)(\s|$)/.test(el.className || '');
}

/**
 * @param {HTMLElement} root  the `.cv` element
 * @returns {number} page count
 */
export function paginate(root) {
  if (!root) return 1;
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  if (!doc.getElementById('pk-paged-css')) {
    const st = doc.createElement('style');
    st.id = 'pk-paged-css';
    st.textContent = PAGED_CSS;
    doc.head.appendChild(st);
  }
  const cs = (el) => win.getComputedStyle(el);

  // 1. choose candidate blocks (read styles BEFORE we neutralise break rules)
  const candidates = [];
  for (const el of root.querySelectorAll('*')) {
    const s = cs(el);
    if (s.display === 'none' || s.display === 'inline' || s.display === 'contents' || s.position === 'absolute' || s.position === 'fixed') continue;
    const avoid = /avoid/.test(s.breakInside) || /avoid/.test(s.pageBreakInside || '');
    const leaf = !el.querySelector(BLOCK_CHILD);
    if (ATOMIC_TAGS.test(el.tagName) || avoid || leaf || isHeading(el)) candidates.push(el);
  }
  root.classList.add('pk-paged');
  root.style.minHeight = '';

  const rootTop = () => root.getBoundingClientRect().top;
  const candidateSet = new Set(candidates);
  const hasCandidateChild = (el) => [...el.querySelectorAll('*')].some((c) => candidateSet.has(c));

  // If a block sits side-by-side with siblings (e.g. title | date in a flex row),
  // move the whole row so the two halves stay aligned.
  const moveTarget = (el) => {
    const maxH = PAGE_H * (isHeading(el) ? 0.55 : 0.25); // a heading drags its row/section along
    let e = el;
    while (e.parentElement && e.parentElement !== root) {
      const p = e.parentElement;
      const ps = cs(p);
      const rowFlex = ps.display.includes('flex') && !ps.flexDirection.startsWith('column');
      const multiGrid = ps.display.includes('grid') && ps.gridTemplateColumns.trim().split(/\s+/).length > 1;
      if ((rowFlex || multiGrid) && p.getBoundingClientRect().height < maxH) e = p;
      else break;
    }
    return e;
  };

  const shift = (el, delta) => {
    if (delta <= 0.5) return;
    if (el.tagName === 'TR') {
      const sp = doc.createElement('tr');
      sp.className = 'pk-spacer';
      sp.innerHTML = `<td colspan="99" style="height:${delta}px;padding:0;border:0;background:transparent"></td>`;
      el.parentNode.insertBefore(sp, el);
      return;
    }
    // Margins are truncated at printed page breaks, so use real content (a spacer)
    // in normal flow, and padding where a spacer would become a grid/flex cell.
    const ps = el.parentElement ? cs(el.parentElement) : null;
    const sideBySide = ps && ((ps.display.includes('flex') && !ps.flexDirection.startsWith('column')) || (ps.display.includes('grid') && ps.gridTemplateColumns.trim().split(/\s+/).length > 1));
    if (sideBySide) {
      const pt = parseFloat(cs(el).paddingTop) || 0;
      el.style.setProperty('padding-top', `${pt + delta}px`, 'important');
      return;
    }
    const prev = el.previousElementSibling;
    if (prev && prev.classList.contains('pk-spacer')) {
      prev.style.height = `${parseFloat(prev.style.height) + delta}px`;
      return;
    }
    const sp = doc.createElement('div');
    sp.className = 'pk-spacer';
    sp.setAttribute('aria-hidden', 'true');
    sp.style.cssText = `display:block;height:${delta}px;margin:0;padding:0;border:0;flex:none`;
    el.parentNode.insertBefore(sp, el);
  };

  // 2. walk in document order, pushing blocks that cross a page edge
  for (const el of candidates) {
    if (!el.isConnected) continue;
    // Headings are measured by their text: grid/flex cells can stretch far taller than the label.
    let r = el.getBoundingClientRect();
    if (isHeading(el) && el.firstChild) {
      const range = doc.createRange();
      range.selectNodeContents(el);
      const tr = range.getBoundingClientRect();
      if (tr.height > 0 && tr.height < r.height) r = { top: r.top, bottom: tr.bottom, height: tr.bottom - r.top };
    }
    if (r.height === 0) continue;
    const top0 = rootTop();
    let t = r.top - top0;
    const b = r.bottom - top0;
    const page = Math.floor(t / PAGE_H);
    const pageStart = page * PAGE_H;
    const pageEnd = pageStart + PAGE_H;
    const limit = pageEnd - MARGIN_BOTTOM;
    const effBottom = isHeading(el) ? b + 64 : b; // keep headings with ~2 lines of what follows

    let target = null;
    if (page > 0 && t < pageStart + MARGIN_TOP) target = pageStart + MARGIN_TOP; // starts in the top margin
    else if (effBottom > limit) { // crosses or starts inside the bottom margin
      if (b - t > PAGE_H * 0.4 && hasCandidateChild(el)) continue; // too tall: let its children break
      target = pageEnd + MARGIN_TOP;
    }
    if (target === null) continue;

    const mover = moveTarget(el);
    const moverTop = mover.getBoundingClientRect().top - top0;
    const offset = t - moverTop; // keep el's relative position inside a moved row
    for (let i = 0; i < 4; i++) {
      const cur = mover.getBoundingClientRect().top - rootTop() + offset;
      const delta = target - cur;
      if (delta <= 0.5) break;
      shift(mover, delta); // margins can collapse — re-measure and top up
    }
  }

  // 3. pad the last page so backgrounds/sidebars fill whole A4 sheets
  const h = root.scrollHeight;
  const pages = Math.max(1, Math.ceil((h - 2) / PAGE_H));
  root.style.minHeight = `${pages * PAGE_H}px`;
  return pages;
}

// Each printed page is a fixed A4 "window" onto the paginated layout, so the print
// engine never has to break anything itself — the PDF matches the preview exactly.
export const PAGES_CSS = `.pk-page{width:210mm;height:297mm;overflow:hidden;position:relative;break-after:page;page-break-after:always;background:#fff}
.pk-page:last-child{break-after:auto;page-break-after:auto}
.pk-page>.pk-shift{position:absolute;left:0;width:210mm}
@media screen{body{background:#e9ecea}.pk-page{margin:8mm auto;box-shadow:0 2px 14px rgba(0,0,0,.15)}}`;

/** Wrap a paginated `.cv` (outerHTML) into N fixed A4 page windows. */
export function toPageWindows(styleHTML, cvHTML, pages) {
  let out = styleHTML;
  for (let k = 0; k < pages; k++) out += `<div class="pk-page"><div class="pk-shift" style="top:${-297 * k}mm">${cvHTML}</div></div>`;
  return out;
}
