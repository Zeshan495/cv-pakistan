// Export engine: PDF (designed + ATS text), DOCX, PNG, HTML, Markdown, TXT, JSON, JSON Resume.
import { getTemplate } from './templates/index.js';
import { dateRange, yearRange, gradeText, contactItems, personalDetails, ordered, sectionTitle, bullets, LEVEL_WORDS } from './templates/helpers.js';
import { toJsonResume } from './state.js';
import { saveFile, isElectron, desktopPrintToPdf } from './platform.js';
import { paginate, PAGED_CSS, PAGES_CSS, toPageWindows } from './paginate.js';

export const fontsHref = () => new URL('fonts/fonts.css', document.baseURI).href;

const slug = (s) => String(s || 'CV').trim().replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_|_$/g, '') || 'CV';
export const baseName = (cv) => `${slug(cv.personal.fullName || cv.name)}_CV`;

export function renderCV(cv) {
  const tpl = getTemplate(cv.meta.template);
  const accent = cv.meta.accent || tpl.defaultAccent || '#0F766E';
  const font = cv.meta.font || 'Inter';
  const view = { ...cv, personal: { ...cv.personal, photo: cv.meta.photo && tpl.supportsPhoto !== false ? cv.personal.photo : '' } };
  return tpl.render(view, { accent, font });
}

/** Full standalone HTML document for one CV. */
export function buildDocument(cv, { fonts = fontsHref(), extraHead = '', bodyStyle = '', body = null } = {}) {
  const name = cv.personal.fullName || 'CV';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name.replace(/</g, '')} — CV</title><meta name="generator" content="CV Pakistan">
<link rel="stylesheet" href="${fonts}">
<style>@page{size:A4;margin:0}html,body{margin:0;padding:0;background:#fff}*{box-sizing:border-box}
body{-webkit-print-color-adjust:exact;print-color-adjust:exact;${bodyStyle}}
@media print{.cv{box-shadow:none!important;margin:0!important}}${PAGED_CSS}${PAGES_CSS}</style>${extraHead}
</head><body>${body ?? renderCV(cv)}</body></html>`;
}

// ---------- PDF (designed) ----------
/**
 * Desktop: native vector PDF. Web/Android: image PDF rendered from the live preview,
 * with page cuts nudged into whitespace so lines of text are not sliced in half.
 */
export async function exportDesignedPdf(cv) {
  const filename = `${baseName(cv)}.pdf`;
  if (isElectron()) {
    const html = buildDocument(cv, { fonts: './fonts/fonts.css', body: await paginatedBody(cv) });
    return desktopPrintToPdf(html, filename);
  }
  const { jsPDF } = await import('jspdf');
  const canvas = await snapshot(cv);
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const pageH = canvas.width * (297 / 210);
  const cuts = pageCuts(canvas, pageH);
  cuts.forEach(([y0, y1], i) => {
    const slice = document.createElement('canvas');
    slice.width = canvas.width; slice.height = Math.round(pageH);
    const ctx = slice.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, slice.width, slice.height);
    ctx.drawImage(canvas, 0, Math.round(y0), canvas.width, Math.round(y1 - y0), 0, 0, canvas.width, Math.round(y1 - y0));
    if (i > 0) pdf.addPage();
    pdf.addImage(slice.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297);
  });
  pdf.setProperties({ title: `${cv.personal.fullName} — CV`, creator: 'CV Pakistan' });
  return saveFile(pdf.output('blob'), filename);
}

/** Opens the system print dialog (choose “Save as PDF”) with the exact paginated pages. */
export async function printCV(cv) {
  const html = buildDocument(cv, { body: await paginatedBody(cv) });
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(f);
  f.srcdoc = html;
  await new Promise((r) => (f.onload = r));
  await f.contentDocument.fonts?.ready;
  f.contentWindow.focus();
  f.contentWindow.print();
  setTimeout(() => f.remove(), 60000);
}

// Render off-screen in the main document (html2canvas is unreliable on srcdoc iframes),
// isolated from app styles with `all: initial`, then paginate.
async function withPaginatedHost(cv, fn) {
  const host = document.createElement('div');
  host.style.cssText = 'all:initial;display:block;position:fixed;left:-12000px;top:0;width:793.7px;background:#fff;z-index:-1';
  host.innerHTML = renderCV(cv);
  document.body.appendChild(host);
  try {
    await new Promise((r) => requestAnimationFrame(r));
    await document.fonts?.ready;
    const el = host.querySelector('.cv') || host;
    const pages = paginate(el);
    return await fn(el, host, pages);
  } finally { host.remove(); }
}

/** HTML of the CV after smart pagination (used for desktop PDF and HTML export). */
export const paginatedBody = (cv) => withPaginatedHost(cv, (el, host, pages) =>
  toPageWindows([...host.querySelectorAll('style')].map((x) => x.outerHTML).join(''), el.outerHTML, pages));

async function snapshot(cv) {
  const html2canvas = (await import('html2canvas')).default;
  return withPaginatedHost(cv, (el) => html2canvas(el, { scale: 2, backgroundColor: '#ffffff', logging: false, windowWidth: 1200 }));
}

function pageCuts(canvas, pageH) {
  const cuts = [];
  for (let y = 0; y < canvas.height - 4; y += pageH) cuts.push([y, Math.min(y + pageH, canvas.height)]);
  return cuts;
}

export async function exportPng(cv) {
  const canvas = await snapshot(cv);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  return saveFile(blob, `${baseName(cv)}.png`);
}

// ---------- ATS PDF (real text, single column, machine-readable) ----------
export async function exportAtsPdf(cv) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 50;
  const width = W - M * 2;
  let y = M;
  const accent = hexToRgb(cv.meta.accent || getTemplate(cv.meta.template).defaultAccent || '#0F766E');
  const clean = (s) => String(s || '').replace(/[–—]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/•/g, '-');
  const ensure = (h) => { if (y + h > H - M) { doc.addPage(); y = M; } };
  const text = (s, { size = 10, bold = false, color = [33, 37, 41], indent = 0, gap = 2 } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(...color);
    const lines = doc.splitTextToSize(clean(s), width - indent);
    for (const line of lines) { ensure(size * 1.25); doc.text(line, M + indent, y + size); y += size * 1.25; }
    y += gap;
  };
  const row = (left, right, { size = 10.5, bold = true } = {}) => {
    ensure(size * 1.4);
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(20, 20, 20);
    const rw = right ? doc.getTextWidth(clean(right)) : 0;
    const lines = doc.splitTextToSize(clean(left), width - rw - 12);
    doc.text(lines[0] || '', M, y + size);
    if (right) { doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(90, 90, 90); doc.text(clean(right), W - M, y + size, { align: 'right' }); }
    y += size * 1.35;
    if (lines.length > 1) text(lines.slice(1).join(' '), { size, bold });
  };
  const heading = (s) => {
    ensure(34); y += 8;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); doc.setTextColor(...accent);
    doc.text(s.toUpperCase(), M, y + 11.5); y += 16;
    doc.setDrawColor(...accent); doc.setLineWidth(0.8); doc.line(M, y, W - M, y); y += 7;
  };
  const bullet = (s) => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(33, 37, 41);
    const lines = doc.splitTextToSize(clean(s), width - 14);
    lines.forEach((line, i) => { ensure(12.5); if (i === 0) doc.text('-', M + 3, y + 10); doc.text(line, M + 14, y + 10); y += 12.5; });
    y += 1.5;
  };

  const p = cv.personal;
  text(p.fullName || 'Your Name', { size: 22, bold: true, color: [15, 23, 42], gap: 0 });
  if (p.title) text(p.title, { size: 12, color: accent, gap: 2 });
  const contacts = contactItems(p).map((c) => c.value).join('  |  ');
  if (contacts) text(contacts, { size: 9.5, color: [70, 70, 70], gap: 4 });

  for (const key of ordered(cv)) {
    heading(sectionTitle(key));
    if (key === 'summary') text(cv.summary, { size: 10 });
    if (key === 'experience') for (const e of cv.experience) {
      row([e.role, e.company].filter(Boolean).join(' - '), dateRange(e.start, e.end, e.current));
      if (e.city) text(e.city, { size: 9.5, color: [90, 90, 90], gap: 1 });
      bullets(e.bullets).forEach(bullet); y += 4;
    }
    if (key === 'education') for (const e of cv.education) {
      row([e.degree, e.field].filter(Boolean).join(' in '), yearRange(e.start, e.end));
      text([e.institution, e.city, gradeText(e)].filter(Boolean).join(' | '), { size: 9.5, color: [80, 80, 80], gap: 5 });
    }
    if (key === 'skills') text(cv.skills.map((s) => s.name).filter(Boolean).join(', '));
    if (key === 'languages') text(cv.languages.map((l) => `${l.name}${l.level ? ` (${l.level})` : ''}`).join(', '));
    if (key === 'certifications') cv.certifications.forEach((c) => bullet([c.name, c.issuer, c.year].filter(Boolean).join(' - ')));
    if (key === 'projects') for (const x of cv.projects) { row(x.name, x.link || '', { size: 10.5 }); if (x.description) text(x.description, { size: 10, gap: 4 }); }
    if (key === 'awards') cv.awards.forEach((a) => bullet([a.title, a.year, a.description].filter(Boolean).join(' - ')));
    if (key === 'hobbies') text(cv.hobbies.filter(Boolean).join(', '));
    if (key === 'references') {
      if (!cv.references.length) text('Available on request.');
      cv.references.forEach((r) => text([r.name, r.designation, r.organization, r.phone, r.email].filter(Boolean).join(', '), { gap: 3 }));
    }
  }
  const pd = personalDetails(p);
  if (pd.length && ['classic', 'gulf'].includes(cv.meta.template)) {
    heading('Personal Details');
    pd.forEach((d) => text(`${d.label}: ${d.value}`, { gap: 1 }));
  }
  doc.setProperties({ title: `${p.fullName} — CV`, subject: p.title, author: p.fullName, keywords: cv.skills.map((s) => s.name).join(', '), creator: 'CV Pakistan' });
  return saveFile(doc.output('blob'), `${baseName(cv)}_ATS.pdf`);
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// ---------- DOCX (Microsoft Word / Google Docs / LibreOffice) ----------
export async function exportDocx(cv) {
  const d = await import('docx');
  const { Document, Packer, Paragraph, TextRun, AlignmentType, BorderStyle, TabStopType, ImageRun } = d;
  const accent = (cv.meta.accent || getTemplate(cv.meta.template).defaultAccent || '#0F766E').replace('#', '');
  const font = ['JetBrains Mono', 'Source Serif 4', 'Merriweather'].includes(cv.meta.font) ? 'Calibri' : (cv.meta.font || 'Calibri');
  const p = cv.personal;
  const RIGHT = 9638; // twips, text width of A4 with ~2cm margins
  const kids = [];
  const H = (t) => kids.push(new Paragraph({
    spacing: { before: 240, after: 80 }, keepNext: true,
    border: { bottom: { color: accent, style: BorderStyle.SINGLE, size: 8, space: 2 } },
    children: [new TextRun({ text: t.toUpperCase(), bold: true, size: 23, color: accent, font })],
  }));
  const P = (t, o = {}) => kids.push(new Paragraph({ spacing: { after: o.after ?? 60 }, children: [new TextRun({ text: t, size: o.size || 21, bold: o.bold, italics: o.italics, color: o.color || '222222', font })] }));
  const R = (left, right, sub) => {
    kids.push(new Paragraph({ keepNext: true, spacing: { before: 100, after: 20 }, tabStops: [{ type: TabStopType.RIGHT, position: RIGHT }],
      children: [new TextRun({ text: left, bold: true, size: 22, font }), ...(right ? [new TextRun({ text: `\t${right}`, size: 19, color: '666666', font })] : [])] }));
    if (sub) P(sub, { size: 19, color: '555555', after: 40, italics: true });
  };
  const B = (t) => kids.push(new Paragraph({ bullet: { level: 0 }, spacing: { after: 30 }, children: [new TextRun({ text: t, size: 21, font })] }));

  const head = [];
  if (p.photo && cv.meta.photo && /^data:image\/(png|jpe?g)/.test(p.photo)) {
    try {
      const bin = Uint8Array.from(atob(p.photo.split(',')[1]), (c) => c.charCodeAt(0));
      head.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ data: bin, type: p.photo.includes('png') ? 'png' : 'jpg', transformation: { width: 96, height: 96 } })] }));
    } catch { /* skip photo */ }
  }
  head.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: p.fullName || 'Your Name', bold: true, size: 44, font, color: '111827' })] }));
  if (p.title) head.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: p.title, size: 25, color: accent, font })] }));
  const contacts = contactItems(p).map((c) => c.value).join('  |  ');
  if (contacts) head.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: contacts, size: 19, color: '555555', font })] }));
  kids.push(...head);

  for (const key of ordered(cv)) {
    H(sectionTitle(key));
    if (key === 'summary') P(cv.summary);
    if (key === 'experience') for (const e of cv.experience) { R([e.role, e.company].filter(Boolean).join(' — '), dateRange(e.start, e.end, e.current), e.city); bullets(e.bullets).forEach(B); }
    if (key === 'education') for (const e of cv.education) R([e.degree, e.field].filter(Boolean).join(' in '), yearRange(e.start, e.end), [e.institution, e.city, gradeText(e)].filter(Boolean).join(' · '));
    if (key === 'skills') P(cv.skills.map((s) => (s.level ? `${s.name} (${LEVEL_WORDS[s.level]})` : s.name)).join(' · '));
    if (key === 'languages') P(cv.languages.map((l) => `${l.name}${l.level ? ` — ${l.level}` : ''}`).join(' · '));
    if (key === 'certifications') cv.certifications.forEach((c) => B([c.name, c.issuer, c.year].filter(Boolean).join(' — ')));
    if (key === 'projects') for (const x of cv.projects) { R(x.name, x.link); if (x.description) P(x.description); }
    if (key === 'awards') cv.awards.forEach((a) => B([a.title, a.year, a.description].filter(Boolean).join(' — ')));
    if (key === 'hobbies') P(cv.hobbies.filter(Boolean).join(' · '));
    if (key === 'references') { if (!cv.references.length) P('Available on request.'); cv.references.forEach((r) => P([r.name, r.designation, r.organization, r.phone, r.email].filter(Boolean).join(', '))); }
  }
  const pd = personalDetails(p);
  if (pd.length && ['classic', 'gulf'].includes(cv.meta.template)) {
    H('Personal Details');
    pd.forEach((x) => kids.push(new Paragraph({ tabStops: [{ type: TabStopType.LEFT, position: 2600 }], spacing: { after: 30 }, children: [new TextRun({ text: x.label, bold: true, size: 21, font }), new TextRun({ text: `\t${x.value}`, size: 21, font })] })));
  }
  const doc = new Document({
    creator: 'CV Pakistan', title: `${p.fullName} — CV`, description: 'Created with CV Pakistan',
    styles: { default: { document: { run: { font, size: 21 } } } },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 1000, left: 1134, right: 1134 } } }, children: kids }],
  });
  return saveFile(await Packer.toBlob(doc), `${baseName(cv)}.docx`);
}

// ---------- Text formats ----------
export function toMarkdown(cv) {
  const p = cv.personal;
  const out = [`# ${p.fullName || 'Your Name'}`];
  if (p.title) out.push(`**${p.title}**`);
  const c = contactItems(p).map((x) => (x.href && !x.href.startsWith('tel') ? `[${x.value}](${x.href})` : x.value));
  if (c.length) out.push(c.join(' · '));
  for (const key of ordered(cv)) {
    out.push('', `## ${sectionTitle(key)}`, '');
    if (key === 'summary') out.push(cv.summary);
    if (key === 'experience') cv.experience.forEach((e) => { out.push(`### ${[e.role, e.company].filter(Boolean).join(' — ')}`, `*${[dateRange(e.start, e.end, e.current), e.city].filter(Boolean).join(' · ')}*`, ''); bullets(e.bullets).forEach((b) => out.push(`- ${b}`)); out.push(''); });
    if (key === 'education') cv.education.forEach((e) => out.push(`- **${[e.degree, e.field].filter(Boolean).join(' in ')}** — ${[e.institution, e.city, yearRange(e.start, e.end), gradeText(e)].filter(Boolean).join(', ')}`));
    if (key === 'skills') out.push(cv.skills.map((s) => s.name).join(' · '));
    if (key === 'languages') out.push(cv.languages.map((l) => `${l.name} (${l.level})`).join(' · '));
    if (key === 'certifications') cv.certifications.forEach((x) => out.push(`- ${[x.name, x.issuer, x.year].filter(Boolean).join(' — ')}`));
    if (key === 'projects') cv.projects.forEach((x) => out.push(`- **${x.link ? `[${x.name}](${x.link})` : x.name}** — ${x.description}`));
    if (key === 'awards') cv.awards.forEach((a) => out.push(`- **${a.title}** ${a.year ? `(${a.year})` : ''} ${a.description || ''}`.trim()));
    if (key === 'hobbies') out.push(cv.hobbies.filter(Boolean).join(' · '));
    if (key === 'references') { if (!cv.references.length) out.push('Available on request.'); cv.references.forEach((r) => out.push(`- ${[r.name, r.designation, r.organization, r.phone, r.email].filter(Boolean).join(', ')}`)); }
  }
  const pd = personalDetails(p);
  if (pd.length && ['classic', 'gulf'].includes(cv.meta.template)) { out.push('', '## Personal Details', ''); pd.forEach((d) => out.push(`- **${d.label}:** ${d.value}`)); }
  return out.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
}

export function toPlainText(cv) {
  return toMarkdown(cv)
    .replace(/^### (.*)$/gm, '$1').replace(/^## (.*)$/gm, (_, t) => `\n${t.toUpperCase()}\n${'-'.repeat(t.length)}`)
    .replace(/^# (.*)$/gm, (_, t) => t.toUpperCase())
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*?([^*]+)\*\*?/g, '$1').replace(/^- /gm, '• ');
}

const blob = (s, type) => new Blob([s], { type });
export const exportMarkdown = (cv) => saveFile(blob(toMarkdown(cv), 'text/markdown'), `${baseName(cv)}.md`);
export const exportTxt = (cv) => saveFile(blob(toPlainText(cv), 'text/plain'), `${baseName(cv)}.txt`);
export const exportHtml = async (cv) => saveFile(blob(buildDocument(cv, { body: await paginatedBody(cv), fonts: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Lato:wght@400;700&family=Roboto:wght@400;500;700&family=Open+Sans:wght@400;600;700&family=Montserrat:wght@400;500;600;700&family=Merriweather:wght@400;700&family=Source+Serif+4:wght@400;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap' }), 'text/html'), `${baseName(cv)}.html`);
export const exportJson = (cv) => saveFile(blob(JSON.stringify({ format: 'cv-pakistan', version: 1, cv }, null, 2), 'application/json'), `${baseName(cv)}.cvpk.json`);
export const exportJsonResume = (cv) => saveFile(blob(JSON.stringify(toJsonResume(cv), null, 2), 'application/json'), `${baseName(cv)}.resume.json`);

export async function exportCoverLetter(text, cv, kind) {
  const name = `${baseName(cv).replace(/_CV$/, '')}_Cover_Letter`;
  if (kind === 'txt') return saveFile(blob(text, 'text/plain'), `${name}.txt`);
  if (kind === 'docx') {
    const { Document, Packer, Paragraph, TextRun } = await import('docx');
    const doc = new Document({ sections: [{ properties: { page: { margin: { top: 1300, bottom: 1300, left: 1300, right: 1300 } } }, children: text.split('\n').map((l) => new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: l, size: 22, font: 'Calibri' })] })) }] });
    return saveFile(await Packer.toBlob(doc), `${name}.docx`);
  }
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(11);
  let y = 72;
  for (const para of text.replace(/[–—]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').split('\n')) {
    const lines = para.trim() ? pdf.splitTextToSize(para, 451) : [''];
    for (const l of lines) { if (y > 770) { pdf.addPage(); y = 72; } pdf.text(l, 72, y); y += 16; }
  }
  return saveFile(pdf.output('blob'), `${name}.pdf`);
}
