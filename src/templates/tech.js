import { esc, dateRange, yearRange, contactItems, personalDetails, sectionTitle, ordered, gradeText, bullets } from './helpers.js';

const L = (x) => (Array.isArray(x) ? x : []);
const MONO = "'JetBrains Mono','Fira Code','SFMono-Regular',Consolas,'DejaVu Sans Mono',monospace";
const rgba = (hex, a) => {
  const h = String(hex || '#7C3AED').replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0');
  const n = parseInt(f.slice(0, 6), 16) || 0;
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
const GH = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0C17.3 4.8 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z"/></svg>';

const SIDE = ['skills', 'languages', 'certifications', 'hobbies'];

export default {
  id: 'tech',
  name: 'Tech',
  category: 'Tech',
  description: 'Developer-focused: terminal-style header, monospace accents, skill chips, prominent projects and GitHub.',
  ats: false,
  supportsPhoto: false,
  defaultAccent: '#7C3AED',
  render(cv = {}, { accent = '#7C3AED', font = 'Inter' } = {}) {
    const p = cv.personal || {};
    const keys = ordered(cv);
    const pd = personalDetails(p);
    const contact = contactItems(p);
    const gh = contact.find((c) => c.key === 'github');
    const others = contact.filter((c) => c.key !== 'github');
    const section = (k, body, label, cls = '') => `<section class="sec ${cls}"><h2><span class="hash">#</span> ${esc(label || sectionTitle(k))}</h2>${body}</section>`;

    const sideHtml = keys.filter((k) => SIDE.includes(k)).map((k) => {
      switch (k) {
        case 'skills': {
          const sk = L(cv.skills).slice().sort((a, b) => (Number(b.level) || 0) - (Number(a.level) || 0));
          return section(k, `<div class="chips">${sk.map((s) => `<span class="chip${Number(s.level) >= 4 ? ' strong' : ''}">${esc(s.name)}</span>`).join('')}</div>`, 'Stack');
        }
        case 'languages':
          return section(k, L(cv.languages).map((l) => `<div class="kv"><span>${esc(l.name)}</span><em>${esc(l.level)}</em></div>`).join(''));
        case 'certifications':
          return section(k, L(cv.certifications).map((c) => `<div class="cert"><b>${esc(c.name)}</b><span>${esc([c.issuer, c.year].filter(Boolean).join(' · '))}</span></div>`).join(''));
        case 'hobbies':
          return section(k, `<div class="chips">${L(cv.hobbies).filter((h) => h && h.trim()).map((h) => `<span class="chip ghost">${esc(h)}</span>`).join('')}</div>`);
        default:
          return '';
      }
    }).join('') + (pd.length ? section('personal', pd.map((d) => `<div class="kv col"><span>${esc(d.label)}</span><b>${esc(d.value)}</b></div>`).join(''), 'Details') : '');

    const mainHtml = keys.filter((k) => !SIDE.includes(k)).map((k) => {
      switch (k) {
        case 'summary':
          return section(k, `<p class="sum">${esc(cv.summary)}</p>`, 'About');
        case 'experience':
          return section(k, L(cv.experience).map((e) => {
            const b = bullets(e.bullets);
            return `<div class="entry"><div class="row"><h3>${esc(e.role)} <span class="at">@ ${esc(e.company)}</span></h3><span class="date">${esc(dateRange(e.start, e.end, e.current))}</span></div>
              ${e.city ? `<div class="city">${esc(e.city)}</div>` : ''}
              ${b.length ? `<ul>${b.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`;
          }).join(''));
        case 'projects':
          return section(k, `<div class="projects">${L(cv.projects).map((pr) => `<div class="proj"><div class="ph"><span class="pn">${esc(pr.name)}</span></div>${pr.link ? `<div class="plink">${esc(String(pr.link).replace(/^https?:\/\//, ''))}</div>` : ''}${pr.description ? `<p>${esc(pr.description)}</p>` : ''}</div>`).join('')}</div>`, 'Projects', 'feature');
        case 'education':
          return section(k, L(cv.education).map((e) => {
            const g = gradeText(e);
            return `<div class="entry"><div class="row"><h3>${esc([e.degree, e.field].filter(Boolean).join(' '))}</h3><span class="date">${esc(yearRange(e.start, e.end))}</span></div>
              <div class="city">${esc([e.institution, e.city].filter(Boolean).join(', '))}${g ? ` <span class="g">${esc(g)}</span>` : ''}</div></div>`;
          }).join(''));
        case 'awards':
          return section(k, L(cv.awards).map((a) => `<div class="entry"><div class="row"><h3>${esc(a.title)}</h3><span class="date">${esc(a.year)}</span></div>${a.description ? `<div class="city">${esc(a.description)}</div>` : ''}</div>`).join(''), 'Awards');
        case 'references': {
          const refs = L(cv.references);
          if (!refs.length) return section(k, '<p class="muted">Available on request.</p>');
          return section(k, `<div class="refs">${refs.map((r) => `<div class="ref"><b>${esc(r.name)}</b><span>${esc([r.designation, r.organization].filter(Boolean).join(', '))}</span><span class="m">${esc([r.phone, r.email].filter(Boolean).join(' · '))}</span></div>`).join('')}</div>`);
        }
        default:
          return '';
      }
    }).join('');

    const t = '.t-tech';
    const css = `
${t}{--ac:${accent};--tint:${rgba(accent, 0.09)};--soft:${rgba(accent, 0.25)};width:210mm;min-height:297mm;background:#fff;color:#1f2430;font-family:'${font}',Inter,'Segoe UI',Arial,sans-serif;font-size:9.5pt;line-height:1.45;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;margin:0 auto}
${t} *{box-sizing:border-box;margin:0;padding:0}
${t} .term{background:#0d1117;color:#e6edf3;padding:10mm 15mm 9mm;position:relative}
${t} .dots{display:flex;gap:1.6mm;margin-bottom:5mm}
${t} .dots i{width:2.6mm;height:2.6mm;border-radius:50%;background:#ff5f56}
${t} .dots i:nth-child(2){background:#ffbd2e}
${t} .dots i:nth-child(3){background:#27c93f}
${t} .prompt{font-family:${MONO};font-size:8.4pt;color:#7d8590;margin-bottom:1.5mm}
${t} .prompt b{color:${rgba(accent, 1)};filter:brightness(1.6);font-weight:600}
${t} h1{font-size:25pt;font-weight:800;letter-spacing:-.4px;line-height:1.1;color:#fff}
${t} .ptitle{font-family:${MONO};font-size:10pt;margin-top:1.8mm;color:#c9d1d9}
${t} .ptitle::before{content:'> ';color:#27c93f}
${t} .contact{display:flex;flex-wrap:wrap;gap:1.6mm 2mm;margin-top:4.5mm}
${t} .contact span{font-family:${MONO};font-size:7.9pt;color:#c9d1d9;border:1px solid #30363d;border-radius:1.2mm;padding:.6mm 2mm;white-space:nowrap}
${t} .contact span i{font-style:normal;color:#7d8590}
${t} .gh{position:absolute;right:15mm;top:10mm;display:flex;align-items:center;gap:2mm;background:#fff;color:#0d1117;border-radius:1.5mm;padding:1.6mm 3mm;font-family:${MONO};font-size:8.4pt;font-weight:600}
${t} .gh svg{width:4.2mm;height:4.2mm}
${t} .cols{display:grid;grid-template-columns:1fr 58mm}
${t} .cols.one{grid-template-columns:1fr}
${t} .cols.one .main{padding-right:15mm}
${t} .main{padding:8mm 8mm 12mm 15mm;-webkit-box-decoration-break:clone;box-decoration-break:clone}
${t} .side{padding:8mm 13mm 12mm 6mm;border-left:1px solid #eceef2;-webkit-box-decoration-break:clone;box-decoration-break:clone}
${t} .sec{margin-bottom:5.5mm}
${t} .sec h2{font-family:${MONO};font-size:9.6pt;font-weight:700;color:#0d1117;text-transform:lowercase;letter-spacing:.2px;margin-bottom:2.6mm;padding-bottom:1.2mm;border-bottom:1px dashed #d0d7de;break-after:avoid}
${t} .hash{color:var(--ac)}
${t} .sum{color:#3d4451}
${t} .entry{margin-bottom:3.8mm;break-inside:avoid}
${t} .entry:last-child{margin-bottom:0}
${t} .row{display:flex;justify-content:space-between;align-items:baseline;gap:3mm}
${t} h3{font-size:10.2pt;font-weight:700;color:#0d1117}
${t} .at{color:var(--ac);font-weight:600}
${t} .date{font-family:${MONO};font-size:7.9pt;color:#656d76;white-space:nowrap}
${t} .city{font-size:8.8pt;color:#656d76;margin-top:.2mm}
${t} .g{font-family:${MONO};font-size:8pt;color:var(--ac);margin-left:1.5mm}
${t} ul{margin-top:1.3mm;list-style:none}
${t} li{position:relative;padding-left:4mm;margin-bottom:.8mm;color:#3d4451}
${t} li::before{content:'›';position:absolute;left:.6mm;top:-.2mm;color:var(--ac);font-weight:700;font-family:${MONO}}
${t} .projects{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
${t} .proj{border:1px solid #d0d7de;border-radius:2mm;padding:2.8mm 3.2mm;break-inside:avoid;background:#fbfcfd}
${t} .pn{font-family:${MONO};font-weight:700;font-size:9.4pt;color:var(--ac)}
${t} .pn::before{content:'';display:inline-block;width:2mm;height:2mm;border-radius:50%;background:var(--ac);margin-right:1.6mm;vertical-align:.2mm}
${t} .plink{font-family:${MONO};font-size:7.6pt;color:#656d76;margin-top:.5mm;word-break:break-all}
${t} .proj p{font-size:8.8pt;color:#3d4451;margin-top:1.2mm}
${t} .chips{display:flex;flex-wrap:wrap;gap:1.4mm}
${t} .chip{font-family:${MONO};font-size:7.8pt;padding:.6mm 1.9mm;border-radius:1.2mm;background:#f2f4f7;color:#3d4451;border:1px solid #e4e7ec}
${t} .chip.strong{background:var(--tint);color:var(--ac);border-color:var(--soft);font-weight:600}
${t} .chip.ghost{background:#fff}
${t} .kv{display:flex;justify-content:space-between;gap:2mm;font-size:8.9pt;margin-bottom:1.2mm}
${t} .kv em{font-style:normal;font-family:${MONO};font-size:7.8pt;color:#656d76}
${t} .kv.col{flex-direction:column;gap:0;margin-bottom:1.6mm}
${t} .kv.col span{font-family:${MONO};font-size:7.3pt;color:#656d76;text-transform:lowercase}
${t} .kv.col b{font-weight:500;word-break:break-word}
${t} .cert{display:flex;flex-direction:column;margin-bottom:2mm;font-size:8.8pt;break-inside:avoid}
${t} .cert span{font-family:${MONO};font-size:7.5pt;color:#656d76}
${t} .refs{display:grid;grid-template-columns:1fr 1fr;gap:3mm 5mm}
${t} .ref{display:flex;flex-direction:column;font-size:8.8pt;break-inside:avoid}
${t} .ref span{color:#656d76}
${t} .ref .m{font-family:${MONO};font-size:7.6pt}
${t} .muted{color:#656d76;font-style:italic}`;

    const handle = (p.fullName || 'me').toLowerCase().split(/\s+/)[0].replace(/[^a-z0-9]/g, '') || 'me';
    return `<style>${css}</style><div class="cv t-tech">
<header class="term"><div class="dots"><i></i><i></i><i></i></div>
<div class="prompt">~/${esc(handle)} <b>$</b> whoami</div>
<h1>${esc(p.fullName)}</h1>${p.title ? `<div class="ptitle">${esc(p.title)}</div>` : ''}
${others.length ? `<div class="contact">${others.map((c) => `<span><i>${esc(c.key)}:</i> ${esc(c.value)}</span>`).join('')}</div>` : ''}
${gh ? `<div class="gh">${GH}${esc(gh.value.replace(/^github\.com\//, ''))}</div>` : ''}</header>
<div class="cols${sideHtml ? '' : ' one'}"><main class="main">${mainHtml}</main>${sideHtml ? `<aside class="side">${sideHtml}</aside>` : ''}</div>
</div>`;
  },
};
