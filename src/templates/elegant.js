import { esc, dateRange, yearRange, contactItems, personalDetails, sectionTitle, ordered, gradeText, bullets } from './helpers.js';

const L = (x) => (Array.isArray(x) ? x : []);
const SERIF = "'Cormorant Garamond',Georgia,'Times New Roman',serif";
const rgba = (hex, a) => {
  const h = String(hex || '#3D3B6E').replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0');
  const n = parseInt(f.slice(0, 6), 16) || 0;
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const SIDE = ['skills', 'languages', 'certifications', 'hobbies'];

export default {
  id: 'elegant',
  name: 'Elegant',
  category: 'Premium',
  description: 'Refined premium layout: centred letter-spaced header, small-caps headings and a slim right-hand column.',
  ats: false,
  supportsPhoto: true,
  defaultAccent: '#3D3B6E',
  render(cv = {}, { accent = '#3D3B6E', font = 'Inter' } = {}) {
    const p = cv.personal || {};
    const showPhoto = cv.meta?.photo !== false && !!p.photo;
    const keys = ordered(cv);
    const pd = personalDetails(p);
    const contact = contactItems(p);
    const section = (k, body, label) => `<section class="sec"><h2>${esc(label || sectionTitle(k))}</h2>${body}</section>`;

    const side = keys.filter((k) => SIDE.includes(k)).map((k) => {
      switch (k) {
        case 'skills':
          return section(k, L(cv.skills).map((s) => {
            const lv = Math.max(0, Math.min(5, Number(s.level) || 0));
            return `<div class="sk"><span>${esc(s.name)}</span>${lv ? `<i>${[1, 2, 3, 4, 5].map((n) => `<b class="${n <= lv ? 'on' : ''}"></b>`).join('')}</i>` : ''}</div>`;
          }).join(''), 'Expertise');
        case 'languages':
          return section(k, L(cv.languages).map((l) => `<div class="kv"><span>${esc(l.name)}</span><em>${esc(l.level)}</em></div>`).join(''));
        case 'certifications':
          return section(k, L(cv.certifications).map((c) => `<div class="cert"><b>${esc(c.name)}</b><span>${esc([c.issuer, c.year].filter(Boolean).join(', '))}</span></div>`).join(''));
        case 'hobbies':
          return section(k, `<p class="hob">${L(cv.hobbies).filter((h) => h && h.trim()).map((h) => `<span>${esc(h)}</span>`).join(' <i>◆</i> ')}</p>`);
        default:
          return '';
      }
    }).join('') + (pd.length ? section('personal', pd.map((d) => `<div class="pd"><span>${esc(d.label)}</span><b>${esc(d.value)}</b></div>`).join(''), 'Personal') : '');

    const main = keys.filter((k) => !SIDE.includes(k)).map((k) => {
      switch (k) {
        case 'summary':
          return section(k, `<p class="sum">${esc(cv.summary)}</p>`, 'Profile');
        case 'experience':
          return section(k, L(cv.experience).map((e) => {
            const b = bullets(e.bullets);
            return `<div class="entry"><div class="date">${esc(dateRange(e.start, e.end, e.current))}</div><h3>${esc(e.role)}</h3>
              <div class="org">${esc(e.company)}${e.city ? `<span>, ${esc(e.city)}</span>` : ''}</div>
              ${b.length ? `<ul>${b.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`;
          }).join(''), 'Experience');
        case 'education':
          return section(k, L(cv.education).map((e) => {
            const g = gradeText(e);
            return `<div class="entry"><div class="date">${esc(yearRange(e.start, e.end))}</div><h3>${esc([e.degree, e.field].filter(Boolean).join(' in '))}</h3>
              <div class="org">${esc(e.institution)}${e.city ? `<span>, ${esc(e.city)}</span>` : ''}${g ? `<em> · ${esc(g)}</em>` : ''}</div></div>`;
          }).join(''));
        case 'projects':
          return section(k, L(cv.projects).map((pr) => `<div class="entry">${pr.link ? `<div class="date">${esc(String(pr.link).replace(/^https?:\/\//, ''))}</div>` : ''}<h3>${esc(pr.name)}</h3>${pr.description ? `<p class="d">${esc(pr.description)}</p>` : ''}</div>`).join(''));
        case 'awards':
          return section(k, L(cv.awards).map((a) => `<div class="entry">${a.year ? `<div class="date">${esc(a.year)}</div>` : ''}<h3>${esc(a.title)}</h3>${a.description ? `<p class="d">${esc(a.description)}</p>` : ''}</div>`).join(''), 'Honours');
        case 'references': {
          const refs = L(cv.references);
          if (!refs.length) return section(k, '<p class="d"><i>Available on request.</i></p>');
          return section(k, `<div class="refs">${refs.map((r) => `<div class="ref"><h3>${esc(r.name)}</h3><div class="org">${esc([r.designation, r.organization].filter(Boolean).join(', '))}</div><div class="d">${esc([r.phone, r.email].filter(Boolean).join(' · '))}</div></div>`).join('')}</div>`);
        }
        default:
          return '';
      }
    }).join('');

    const t = '.t-elegant';
    const css = `
${t}{--ac:${accent};--soft:${rgba(accent, 0.18)};--tint:${rgba(accent, 0.045)};width:210mm;min-height:297mm;background:#fff;color:#2a2a33;font-family:'${font}',Inter,'Helvetica Neue',Arial,sans-serif;font-size:9.4pt;line-height:1.5;padding:15mm 16mm 14mm;box-sizing:border-box;-webkit-box-decoration-break:clone;box-decoration-break:clone;-webkit-print-color-adjust:exact;print-color-adjust:exact;margin:0 auto;position:relative}
${t}::before{content:'';position:absolute;left:16mm;right:16mm;top:0;height:1.6mm;background:var(--ac)}
${t} *{box-sizing:border-box;margin:0;padding:0}
${t} header{text-align:center;padding:2mm 0 6mm;position:relative}
${t} .photo{width:24mm;height:24mm;border-radius:50%;overflow:hidden;margin:0 auto 3.5mm;border:.4mm solid var(--ac);padding:.8mm;background:#fff}
${t} .photo img{width:100%;height:100%;object-fit:cover;display:block;border-radius:50%}
${t} h1{font-family:${SERIF};font-weight:500;font-size:28pt;letter-spacing:5px;text-transform:uppercase;color:#1c1c24;line-height:1.1}
${t} .ptitle{display:flex;align-items:center;justify-content:center;gap:4mm;margin-top:2.6mm;text-transform:uppercase;letter-spacing:3.5px;font-size:9pt;font-weight:500;color:var(--ac)}
${t} .ptitle::before,${t} .ptitle::after{content:'';width:14mm;height:.25mm;background:var(--ac);opacity:.6}
${t} .contact{display:flex;flex-wrap:wrap;justify-content:center;gap:1mm 0;margin-top:4mm;font-size:8.4pt;color:#555;letter-spacing:.3px}
${t} .contact span{white-space:nowrap;padding:0 2.6mm;border-left:.25mm solid var(--soft)}
${t} .contact span:first-child{border-left:0}
${t} .cols{display:grid;grid-template-columns:1fr 54mm;gap:0;border-top:.25mm solid var(--soft)}
${t} .main{padding:5.5mm 7mm 0 0;min-width:0}
${t} .side{min-width:0;padding:5.5mm 0 0 6mm;border-left:.25mm solid var(--soft)}
${t} .sec{margin-bottom:5.5mm}
${t} h2{font-family:${SERIF};text-transform:uppercase;font-weight:600;letter-spacing:3px;font-size:11pt;color:var(--ac);margin-bottom:2.8mm;padding-bottom:1.4mm;position:relative;break-after:avoid}
${t} h2::after{content:'';position:absolute;left:0;bottom:0;width:9mm;height:.5mm;background:var(--ac)}
${t} .sum{color:#3a3a44;font-size:9.8pt}
${t} .entry{margin-bottom:4mm;break-inside:avoid}
${t} .entry:last-child{margin-bottom:0}
${t} .date{float:right;font-size:8.2pt;color:#7a7a86;letter-spacing:1px;margin-left:3mm;text-transform:uppercase;font-size:7.4pt;line-height:2}
${t} h3{font-size:10.2pt;font-weight:600;color:#1c1c24}
${t} .org{font-family:${SERIF};font-style:italic;font-size:11pt;color:var(--ac);line-height:1.3}
${t} .org span{color:#666}
${t} .org em{font-style:italic;color:#555}
${t} ul{list-style:none;margin-top:1.4mm}
${t} li{position:relative;padding-left:4mm;margin-bottom:.7mm;color:#3a3a44}
${t} li::before{content:'';position:absolute;left:.4mm;top:.6em;width:1.3mm;height:1.3mm;background:var(--ac);transform:rotate(45deg);opacity:.8}
${t} .d{color:#555;margin-top:.4mm}
${t} .refs{display:grid;grid-template-columns:1fr 1fr;gap:3mm 6mm}
${t} .ref{break-inside:avoid}
${t} .ref .org{font-size:10pt}
${t} .sk{margin-bottom:2mm;font-size:8.9pt;break-inside:avoid}
${t} .sk span{display:block}
${t} .sk i{display:grid;grid-template-columns:repeat(5,1fr);gap:.8mm;margin-top:.8mm}
${t} .sk b{height:.9mm;background:var(--soft)}
${t} .sk b.on{background:var(--ac)}
${t} .kv{display:flex;justify-content:space-between;gap:2mm;font-size:8.9pt;margin-bottom:1.3mm}
${t} .kv em{font-family:${SERIF};font-size:10pt;color:#666}
${t} .cert{margin-bottom:2.2mm;font-size:8.8pt;line-height:1.35;break-inside:avoid}
${t} .cert b{display:block;font-weight:600;color:#1c1c24}
${t} .cert span{font-family:${SERIF};font-style:italic;font-size:9.8pt;color:#666}
${t} .hob{font-size:8.9pt;line-height:1.7}
${t} .hob span{white-space:nowrap}
${t} .hob i{font-style:normal;color:var(--ac);font-size:5pt;margin:0 .8mm;vertical-align:.4mm}
${t} .pd{display:flex;flex-direction:column;margin-bottom:1.5mm;font-size:8.8pt;break-inside:avoid}
${t} .pd span{text-transform:uppercase;letter-spacing:1px;color:#8a8a96;font-size:6.8pt;line-height:1.4}
${t} .pd b{font-weight:500;color:#2a2a33;word-break:break-word}`;

    const hasSide = !!side;
    return `<style>${css}</style><div class="cv t-elegant">
<header>${showPhoto ? `<div class="photo"><img src="${esc(p.photo)}" alt=""></div>` : ''}<h1>${esc(p.fullName)}</h1>${p.title ? `<div class="ptitle">${esc(p.title)}</div>` : ''}
${contact.length ? `<div class="contact">${contact.map((c) => `<span>${esc(c.value)}</span>`).join('')}</div>` : ''}</header>
<div class="cols"${hasSide ? '' : ' style="grid-template-columns:1fr"'}><main class="main"${hasSide ? '' : ' style="padding-right:0"'}>${main}</main>${hasSide ? `<aside class="side">${side}</aside>` : ''}</div>
</div>`;
  },
};
