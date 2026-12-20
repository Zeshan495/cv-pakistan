import { esc, dateRange, yearRange, contactItems, personalDetails, sectionTitle, ordered, gradeText, initials, bullets } from './helpers.js';

const L = (x) => (Array.isArray(x) ? x : []);
const rgba = (hex, a) => {
  const h = String(hex || '#0F766E').replace('#', '');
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

const SIDE = ['skills', 'languages', 'hobbies'];

export default {
  id: 'executive',
  name: 'Executive',
  category: 'Corporate',
  description: 'Two-column corporate layout with a tinted sidebar, photo, skill bars and personal details.',
  ats: false,
  supportsPhoto: true,
  defaultAccent: '#0F766E',
  render(cv = {}, { accent = '#0F766E', font = 'Inter' } = {}) {
    const p = cv.personal || {};
    const showPhoto = cv.meta?.photo !== false && !!p.photo;
    const keys = ordered(cv);
    const pd = personalDetails(p);

    const avatar = showPhoto
      ? `<div class="avatar"><img src="${esc(p.photo)}" alt=""></div>`
      : (initials(p.fullName) ? `<div class="avatar mono">${esc(initials(p.fullName))}</div>` : '');

    const contact = contactItems(p);
    const sideBlock = (title, body) => `<section class="sb"><h3>${title}</h3>${body}</section>`;

    let side = '';
    if (contact.length) {
      side += sideBlock('Contact', `<ul class="contact">${contact.map((c) => `<li>${icon(c.key)}<span>${esc(c.value)}</span></li>`).join('')}</ul>`);
    }
    for (const k of keys.filter((k) => SIDE.includes(k))) {
      if (k === 'skills') {
        side += sideBlock('Skills', L(cv.skills).map((s) => {
          const lv = Math.max(0, Math.min(5, Number(s.level) || 0));
          return `<div class="skill"><span>${esc(s.name)}</span>${lv ? `<div class="bar"><i style="width:${lv * 20}%"></i></div>` : ''}</div>`;
        }).join(''));
      } else if (k === 'languages') {
        side += sideBlock('Languages', L(cv.languages).map((l) => `<div class="lang"><span>${esc(l.name)}</span><em>${esc(l.level)}</em></div>`).join(''));
      } else if (k === 'hobbies') {
        side += sideBlock('Interests', `<div class="tags">${L(cv.hobbies).filter((h) => h && h.trim()).map((h) => `<span>${esc(h)}</span>`).join('')}</div>`);
      }
    }
    if (pd.length) {
      side += sideBlock('Personal Details', `<dl class="pd">${pd.map((d) => `<dt>${esc(d.label)}</dt><dd>${esc(d.value)}</dd>`).join('')}</dl>`);
    }

    const section = (k, body) => `<section class="ms"><h2><span>${esc(sectionTitle(k))}</span></h2>${body}</section>`;
    const main = keys.filter((k) => !SIDE.includes(k)).map((k) => {
      switch (k) {
        case 'summary':
          return section(k, `<p class="summary">${esc(cv.summary)}</p>`);
        case 'experience':
          return section(k, L(cv.experience).map((e) => {
            const b = bullets(e.bullets);
            return `<div class="entry"><div class="row"><h4>${esc(e.role)}</h4><span class="date">${esc(dateRange(e.start, e.end, e.current))}</span></div>
              <div class="org">${esc(e.company)}${e.city ? `<span class="city"> · ${esc(e.city)}</span>` : ''}</div>
              ${b.length ? `<ul class="bl">${b.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`;
          }).join(''));
        case 'education':
          return section(k, L(cv.education).map((e) => {
            const g = gradeText(e);
            const deg = [e.degree, e.field].filter(Boolean).join(' in ');
            return `<div class="entry"><div class="row"><h4>${esc(deg)}</h4><span class="date">${esc(yearRange(e.start, e.end))}</span></div>
              <div class="org">${esc(e.institution)}${e.city ? `<span class="city"> · ${esc(e.city)}</span>` : ''}</div>
              ${g ? `<div class="grade">${esc(g)}</div>` : ''}</div>`;
          }).join(''));
        case 'projects':
          return section(k, L(cv.projects).map((pr) => `<div class="entry"><div class="row"><h4>${esc(pr.name)}</h4>${pr.link ? `<span class="link">${esc(String(pr.link).replace(/^https?:\/\//, ''))}</span>` : ''}</div>
            ${pr.description ? `<p class="desc">${esc(pr.description)}</p>` : ''}</div>`).join(''));
        case 'certifications':
          return section(k, `<div class="certs">${L(cv.certifications).map((c) => `<div class="cert"><b>${esc(c.name)}</b><span>${esc([c.issuer, c.year].filter(Boolean).join(' · '))}</span></div>`).join('')}</div>`);
        case 'awards':
          return section(k, L(cv.awards).map((a) => `<div class="entry"><div class="row"><h4>${esc(a.title)}</h4><span class="date">${esc(a.year)}</span></div>${a.description ? `<p class="desc">${esc(a.description)}</p>` : ''}</div>`).join(''));
        case 'references': {
          const refs = L(cv.references);
          if (!refs.length) return section(k, '<p class="muted">Available on request.</p>');
          return section(k, `<div class="refs">${refs.map((r) => `<div class="ref"><b>${esc(r.name)}</b><span>${esc([r.designation, r.organization].filter(Boolean).join(', '))}</span>${r.phone ? `<span>${esc(r.phone)}</span>` : ''}${r.email ? `<span>${esc(r.email)}</span>` : ''}</div>`).join('')}</div>`);
        }
        default:
          return '';
      }
    }).join('');

    const t = '.t-executive';
    const css = `
${t}{--ac:${accent};--tint:${rgba(accent, 0.075)};--soft:${rgba(accent, 0.18)};width:210mm;min-height:297mm;background:#fff;color:#1f2933;font-family:'${font}',Inter,'Segoe UI',Arial,sans-serif;font-size:9.6pt;line-height:1.45;display:grid;grid-template-columns:68mm 1fr;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;margin:0 auto}
${t} *{box-sizing:border-box;margin:0;padding:0}
${t} .side{background:var(--tint);padding:16mm 8mm 14mm 10mm;-webkit-box-decoration-break:clone;box-decoration-break:clone;border-right:1px solid var(--soft)}
${t} .avatar{width:36mm;height:36mm;border-radius:50%;margin:0 auto 7mm;overflow:hidden;border:3px solid #fff;box-shadow:0 0 0 1.5px var(--ac)}
${t} .avatar img{width:100%;height:100%;object-fit:cover;display:block}
${t} .avatar.mono{display:flex;align-items:center;justify-content:center;background:var(--ac);color:#fff;font-size:28pt;font-weight:700;letter-spacing:1px}
${t} .sb{margin-bottom:6.5mm;break-inside:avoid}
${t} .sb h3{font-size:8.6pt;text-transform:uppercase;letter-spacing:1.6px;color:var(--ac);font-weight:700;padding-bottom:1.6mm;margin-bottom:2.6mm;border-bottom:1.5px solid var(--ac)}
${t} .contact{list-style:none}
${t} .contact li{display:flex;gap:2.4mm;align-items:flex-start;font-size:8.7pt;margin-bottom:1.9mm;word-break:break-word}
${t} .contact svg{width:3.4mm;height:3.4mm;flex:none;color:var(--ac);margin-top:.5mm}
${t} .skill{margin-bottom:2.2mm;font-size:8.9pt}
${t} .skill span{display:block;margin-bottom:.8mm}
${t} .bar{height:1.5mm;background:var(--soft);border-radius:1mm;overflow:hidden}
${t} .bar i{display:block;height:100%;background:var(--ac);border-radius:1mm}
${t} .lang{display:flex;justify-content:space-between;gap:2mm;font-size:8.9pt;margin-bottom:1.5mm}
${t} .lang em{font-style:normal;color:#52606d;font-size:8.3pt}
${t} .tags{display:flex;flex-wrap:wrap;gap:1.4mm}
${t} .tags span{background:#fff;border:1px solid var(--soft);border-radius:3mm;padding:.5mm 2.2mm;font-size:8.2pt}
${t} .pd dt{font-size:7.4pt;text-transform:uppercase;letter-spacing:.8px;color:#52606d;margin-top:1.3mm}
${t} .pd dt:first-child{margin-top:0}
${t} .pd dd{font-size:8.9pt;font-weight:500;word-break:break-word}
${t} .main{padding:16mm 13mm 14mm 11mm;-webkit-box-decoration-break:clone;box-decoration-break:clone}
${t} header{margin-bottom:7mm;padding-bottom:5mm;border-bottom:1px solid #e4e7eb}
${t} header h1{font-size:25pt;line-height:1.1;font-weight:800;color:#111827;letter-spacing:-.3px}
${t} header .title{margin-top:2mm;font-size:10.5pt;text-transform:uppercase;letter-spacing:2.4px;color:var(--ac);font-weight:600}
${t} .ms{margin-bottom:6mm}
${t} .ms h2{font-size:10.5pt;text-transform:uppercase;letter-spacing:1.8px;color:#111827;font-weight:700;margin-bottom:3mm;display:flex;align-items:center;gap:3mm}
${t} .ms h2::before{content:'';width:5mm;height:1.2mm;background:var(--ac);border-radius:1mm;flex:none}
${t} .ms h2::after{content:'';flex:1;height:1px;background:#e4e7eb}
${t} .summary{color:#323f4b}
${t} .entry{margin-bottom:4mm;break-inside:avoid}
${t} .entry:last-child{margin-bottom:0}
${t} .row{display:flex;justify-content:space-between;align-items:baseline;gap:4mm}
${t} h4{font-size:10.6pt;font-weight:700;color:#111827}
${t} .date{font-size:8.6pt;color:#52606d;white-space:nowrap;font-weight:500}
${t} .link{font-size:8.4pt;color:var(--ac);white-space:nowrap}
${t} .org{color:var(--ac);font-weight:600;font-size:9.4pt;margin-top:.4mm}
${t} .org .city{color:#7b8794;font-weight:400}
${t} .grade{font-size:8.8pt;color:#323f4b;margin-top:.6mm}
${t} .bl{margin-top:1.6mm;padding-left:4.2mm}
${t} .bl li{margin-bottom:.9mm;color:#323f4b}
${t} .bl li::marker{color:var(--ac)}
${t} .desc{margin-top:1mm;color:#323f4b}
${t} .certs{display:grid;grid-template-columns:1fr 1fr;gap:2.5mm 5mm}
${t} .cert{break-inside:avoid;border-left:2px solid var(--ac);padding-left:2.5mm}
${t} .cert b{display:block;font-size:9.4pt;color:#111827}
${t} .cert span{font-size:8.5pt;color:#52606d}
${t} .refs{display:grid;grid-template-columns:1fr 1fr;gap:3mm 5mm}
${t} .ref{break-inside:avoid;font-size:8.8pt;display:flex;flex-direction:column}
${t} .ref b{font-size:9.6pt;color:#111827}
${t} .ref span{color:#52606d}
${t} .muted{color:#52606d;font-style:italic}
@media print{${t}{margin:0}}`;

    return `<style>${css}</style><div class="cv t-executive">
<aside class="side">${avatar}${side}</aside>
<main class="main"><header><h1>${esc(p.fullName)}</h1>${p.title ? `<div class="title">${esc(p.title)}</div>` : ''}</header>${main}</main>
</div>`;
  },
};
