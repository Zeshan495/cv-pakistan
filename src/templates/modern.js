import { esc, dateRange, yearRange, contactItems, personalDetails, sectionTitle, ordered, gradeText, initials, bullets } from './helpers.js';

const L = (x) => (Array.isArray(x) ? x : []);
const rgba = (hex, a) => {
  const h = String(hex || '#2563EB').replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0');
  const n = parseInt(f.slice(0, 6), 16) || 0;
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
const ICON = {
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  email: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  location: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
  github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3.1-.4 6.4-1.5 6.4-7A5.4 5.4 0 0 0 20 4.8 5 5 0 0 0 19.9 1S18.7.6 16 2.5a13.4 13.4 0 0 0-7 0C6.3.6 5.1 1 5.1 1A5 5 0 0 0 5 4.8a5.4 5.4 0 0 0-1.5 3.7c0 5.4 3.3 6.6 6.4 7A3.4 3.4 0 0 0 9 18.1V22"/>',
  website: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10z"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k] || ''}</svg>`;

export default {
  id: 'modern',
  name: 'Modern',
  category: 'Creative',
  description: 'Bold accent header band, clean single column and a timeline for experience and education.',
  ats: false,
  supportsPhoto: true,
  defaultAccent: '#2563EB',
  render(cv = {}, { accent = '#2563EB', font = 'Inter' } = {}) {
    const p = cv.personal || {};
    const showPhoto = cv.meta?.photo !== false && !!p.photo;
    const keys = ordered(cv);
    const pd = personalDetails(p);
    const contact = contactItems(p);
    const section = (k, body, label) => `<section class="sec"><h2>${esc(label || sectionTitle(k))}</h2>${body}</section>`;

    const timeline = (items) => `<div class="tl">${items.join('')}</div>`;

    const body = keys.map((k) => {
      switch (k) {
        case 'summary':
          return section(k, `<p class="sum">${esc(cv.summary)}</p>`, 'Profile');
        case 'experience':
          return section(k, timeline(L(cv.experience).map((e) => {
            const b = bullets(e.bullets);
            return `<div class="ti"><div class="th"><h3>${esc(e.role)}</h3><span class="pill">${esc(dateRange(e.start, e.end, e.current))}</span></div>
              <div class="org">${esc(e.company)}${e.city ? `<span> · ${esc(e.city)}</span>` : ''}</div>
              ${b.length ? `<ul>${b.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`;
          })));
        case 'education':
          return section(k, timeline(L(cv.education).map((e) => {
            const g = gradeText(e);
            return `<div class="ti"><div class="th"><h3>${esc([e.degree, e.field].filter(Boolean).join(' — '))}</h3><span class="pill">${esc(yearRange(e.start, e.end))}</span></div>
              <div class="org">${esc(e.institution)}${e.city ? `<span> · ${esc(e.city)}</span>` : ''}${g ? `<b class="grade">${esc(g)}</b>` : ''}</div></div>`;
          })));
        case 'skills':
          return section(k, `<div class="skills">${L(cv.skills).map((s) => {
            const lv = Math.max(0, Math.min(5, Number(s.level) || 0));
            return `<div class="sk"><span>${esc(s.name)}</span>${lv ? `<i class="dots">${[1, 2, 3, 4, 5].map((n) => `<b class="${n <= lv ? 'on' : ''}"></b>`).join('')}</i>` : ''}</div>`;
          }).join('')}</div>`);
        case 'projects':
          return section(k, `<div class="cards">${L(cv.projects).map((pr) => `<div class="card"><h3>${esc(pr.name)}</h3>${pr.link ? `<div class="link">${esc(String(pr.link).replace(/^https?:\/\//, ''))}</div>` : ''}${pr.description ? `<p>${esc(pr.description)}</p>` : ''}</div>`).join('')}</div>`);
        case 'certifications':
          return section(k, `<div class="list2">${L(cv.certifications).map((c) => `<div class="li2"><b>${esc(c.name)}</b><span>${esc([c.issuer, c.year].filter(Boolean).join(' · '))}</span></div>`).join('')}</div>`);
        case 'languages':
          return section(k, `<div class="chips">${L(cv.languages).map((l) => `<span class="chip"><b>${esc(l.name)}</b>${l.level ? ` ${esc(l.level)}` : ''}</span>`).join('')}</div>`);
        case 'awards':
          return section(k, `<div class="list2">${L(cv.awards).map((a) => `<div class="li2"><b>${esc(a.title)}${a.year ? ` <em>${esc(a.year)}</em>` : ''}</b>${a.description ? `<span>${esc(a.description)}</span>` : ''}</div>`).join('')}</div>`);
        case 'hobbies':
          return section(k, `<div class="chips">${L(cv.hobbies).filter((h) => h && h.trim()).map((h) => `<span class="chip">${esc(h)}</span>`).join('')}</div>`);
        case 'references': {
          const refs = L(cv.references);
          if (!refs.length) return section(k, '<p class="muted">Available on request.</p>');
          return section(k, `<div class="list2">${refs.map((r) => `<div class="li2"><b>${esc(r.name)}</b><span>${esc([r.designation, r.organization].filter(Boolean).join(', '))}</span><span>${esc([r.phone, r.email].filter(Boolean).join(' · '))}</span></div>`).join('')}</div>`);
        }
        default:
          return '';
      }
    }).join('');

    const personal = pd.length ? section('personal', `<div class="pd">${pd.map((d) => `<div><span>${esc(d.label)}</span><b>${esc(d.value)}</b></div>`).join('')}</div>`) : '';

    const t = '.t-modern';
    const css = `
${t}{--ac:${accent};--tint:${rgba(accent, 0.08)};--soft:${rgba(accent, 0.22)};width:210mm;min-height:297mm;background:#fff;color:#1e293b;font-family:'${font}',Inter,'Segoe UI',Arial,sans-serif;font-size:9.8pt;line-height:1.45;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;margin:0 auto}
${t} *{box-sizing:border-box;margin:0;padding:0}
${t} .band{background:var(--ac);color:#fff;padding:13mm 16mm 10mm;display:flex;align-items:center;gap:8mm;position:relative;overflow:hidden}
${t} .band::after{content:'';position:absolute;right:-30mm;top:-40mm;width:90mm;height:90mm;border-radius:50%;background:rgba(255,255,255,.07)}
${t} .band::before{content:'';position:absolute;right:20mm;bottom:-55mm;width:70mm;height:70mm;border-radius:50%;background:rgba(255,255,255,.05)}
${t} .who{flex:1;position:relative;z-index:1}
${t} h1{font-size:27pt;font-weight:800;line-height:1.05;letter-spacing:-.5px}
${t} .ptitle{font-size:11.5pt;font-weight:500;opacity:.92;margin-top:1.8mm}
${t} .contact{display:flex;flex-wrap:wrap;gap:1.6mm 5mm;margin-top:5mm;font-size:8.7pt}
${t} .contact span{display:inline-flex;align-items:center;gap:1.6mm;white-space:nowrap}
${t} .contact svg{width:3.3mm;height:3.3mm;opacity:.9}
${t} .photo{width:33mm;height:33mm;border-radius:50%;overflow:hidden;border:2.5px solid rgba(255,255,255,.85);flex:none;position:relative;z-index:1}
${t} .photo img{width:100%;height:100%;object-fit:cover;display:block}
${t} .body{padding:8mm 16mm 14mm;-webkit-box-decoration-break:clone;box-decoration-break:clone}
${t} .sec{margin-top:5.5mm}
${t} .sec:first-child{margin-top:0}
${t} .sec h2{font-size:11pt;font-weight:800;color:var(--ac);text-transform:uppercase;letter-spacing:1.5px;margin-bottom:3mm;display:flex;align-items:center;gap:3mm;break-after:avoid}
${t} .sec h2::after{content:'';flex:1;height:2px;background:linear-gradient(90deg,var(--soft),transparent)}
${t} .sum{color:#334155;font-size:10pt}
${t} .tl{position:relative;padding-left:6mm}
${t} .tl::before{content:'';position:absolute;left:1.15mm;top:1.5mm;bottom:1.5mm;width:.5mm;background:var(--soft)}
${t} .ti{position:relative;margin-bottom:4mm;break-inside:avoid}
${t} .ti:last-child{margin-bottom:0}
${t} .ti::before{content:'';position:absolute;left:-6mm;top:1.1mm;width:2.8mm;height:2.8mm;border-radius:50%;background:#fff;border:.7mm solid var(--ac);box-sizing:border-box}
${t} .th{display:flex;justify-content:space-between;align-items:center;gap:4mm}
${t} h3{font-size:10.6pt;font-weight:700;color:#0f172a}
${t} .pill{font-size:8pt;font-weight:600;color:var(--ac);background:var(--tint);border-radius:3mm;padding:.5mm 2.6mm;white-space:nowrap}
${t} .org{font-weight:600;color:#475569;font-size:9.4pt;margin-top:.4mm}
${t} .org span{font-weight:400;color:#64748b}
${t} .grade{margin-left:2.5mm;font-weight:600;color:var(--ac);font-size:8.8pt}
${t} ul{margin-top:1.5mm;padding-left:4mm;color:#334155}
${t} li{margin-bottom:.8mm}
${t} li::marker{color:var(--ac);content:'▸  '}
${t} .skills{display:grid;grid-template-columns:1fr 1fr;gap:2mm 10mm}
${t} .sk{display:flex;justify-content:space-between;align-items:center;gap:3mm;padding-bottom:1.4mm;border-bottom:1px dashed #e2e8f0;break-inside:avoid}
${t} .dots{display:inline-flex;gap:1.1mm;flex:none}
${t} .dots b{width:2.2mm;height:2.2mm;border-radius:50%;background:var(--soft)}
${t} .dots b.on{background:var(--ac)}
${t} .cards{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
${t} .card{border:1px solid #e2e8f0;border-top:2px solid var(--ac);border-radius:1.5mm;padding:2.6mm 3mm;break-inside:avoid}
${t} .card .link{font-size:8.2pt;color:var(--ac);margin-top:.3mm;word-break:break-all}
${t} .card p{font-size:9pt;color:#475569;margin-top:1mm}
${t} .list2{display:grid;grid-template-columns:1fr 1fr;gap:2.6mm 8mm}
${t} .li2{display:flex;flex-direction:column;break-inside:avoid;font-size:9.2pt}
${t} .li2 b{color:#0f172a}
${t} .li2 em{font-style:normal;color:var(--ac);font-weight:600;font-size:8.6pt;margin-left:1mm}
${t} .li2 span{color:#64748b;font-size:8.8pt}
${t} .chips{display:flex;flex-wrap:wrap;gap:1.8mm}
${t} .chip{background:var(--tint);color:#334155;border-radius:4mm;padding:.8mm 3mm;font-size:8.8pt}
${t} .chip b{color:var(--ac);font-weight:700}
${t} .pd{display:grid;grid-template-columns:repeat(3,1fr);gap:2.4mm 6mm;background:#f8fafc;border-radius:2mm;padding:3mm 4mm}
${t} .pd div{display:flex;flex-direction:column;break-inside:avoid}
${t} .pd span{font-size:7.4pt;text-transform:uppercase;letter-spacing:.8px;color:#64748b}
${t} .pd b{font-size:9.2pt;font-weight:600;color:#0f172a}
${t} .muted{color:#64748b;font-style:italic}`;

    return `<style>${css}</style><div class="cv t-modern">
<header class="band"><div class="who"><h1>${esc(p.fullName)}</h1>${p.title ? `<div class="ptitle">${esc(p.title)}</div>` : ''}
${contact.length ? `<div class="contact">${contact.map((c) => `<span>${icon(c.key)}${esc(c.value)}</span>`).join('')}</div>` : ''}</div>
${showPhoto ? `<div class="photo"><img src="${esc(p.photo)}" alt=""></div>` : ''}</header>
<div class="body">${body}${personal}</div>
</div>`;
  },
};
