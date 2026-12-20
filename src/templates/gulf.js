import { esc, dateRange, yearRange, contactItems, personalDetails, sectionTitle, ordered, gradeText, bullets, LEVEL_WORDS } from './helpers.js';

const L = (x) => (Array.isArray(x) ? x : []);
const rgba = (hex, a) => {
  const h = String(hex || '#8B1E3F').replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0');
  const n = parseInt(f.slice(0, 6), 16) || 0;
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
const GOLD = '#C9A227';
const TITLES = { summary: 'Career Objective', skills: 'Core Competencies', experience: 'Professional Experience', education: 'Education' };

export default {
  id: 'gulf',
  name: 'Gulf / Overseas',
  category: 'Overseas',
  description: 'Compact format expected for UAE, KSA, Qatar and other GCC jobs — photo, nationality, passport and licence up front.',
  ats: false,
  supportsPhoto: true,
  defaultAccent: '#8B1E3F',
  render(cv = {}, { accent = '#8B1E3F', font = 'Inter' } = {}) {
    const p = cv.personal || {};
    const showPhoto = cv.meta?.photo !== false && !!p.photo;
    const keys = ordered(cv);
    const contact = contactItems(p);
    if (p.whatsapp && p.whatsapp !== p.phone) contact.splice(1, 0, { key: 'whatsapp', label: 'WhatsApp', value: p.whatsapp });

    // Key facts first (what GCC recruiters scan for), then the rest of personal details.
    const PRIORITY = ['Nationality', 'Passport', 'Driving Licence', 'Date of Birth', 'Marital Status'];
    const pdAll = personalDetails(p);
    const extra = [];
    if (p.visaStatus) extra.push({ label: 'Visa Status', value: p.visaStatus });
    if (p.noticePeriod) extra.push({ label: 'Availability', value: p.noticePeriod });
    const key = [...PRIORITY.map((l) => pdAll.find((d) => d.label === l)).filter(Boolean), ...extra];
    const rest = pdAll.filter((d) => !PRIORITY.includes(d.label));
    const facts = [...key, ...rest];

    const title = (k) => esc(TITLES[k] || sectionTitle(k));
    const section = (k, body) => `<section class="sec"><h2>${title(k)}</h2>${body}</section>`;

    const body = keys.map((k) => {
      switch (k) {
        case 'summary':
          return section(k, `<p>${esc(cv.summary)}</p>`);
        case 'skills':
          return section(k, `<ul class="grid3">${L(cv.skills).map((s) => `<li>${esc(s.name)}</li>`).join('')}</ul>`);
        case 'experience':
          return section(k, L(cv.experience).map((e) => {
            const b = bullets(e.bullets);
            return `<div class="entry"><div class="eh"><div><h3>${esc(e.role)}</h3><div class="co">${esc(e.company)}${e.city ? ` <span>| ${esc(e.city)}</span>` : ''}</div></div><span class="date">${esc(dateRange(e.start, e.end, e.current))}</span></div>
              ${b.length ? `<ul class="bl">${b.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`;
          }).join(''));
        case 'education':
          return section(k, L(cv.education).map((e) => {
            const g = gradeText(e);
            return `<div class="edu"><div><b>${esc([e.degree, e.field].filter(Boolean).join(' – '))}</b><span>${esc([e.institution, e.city].filter(Boolean).join(', '))}</span></div><div class="er">${esc(yearRange(e.start, e.end))}${g ? `<em>${esc(g)}</em>` : ''}</div></div>`;
          }).join(''));
        case 'projects':
          return section(k, L(cv.projects).map((pr) => `<div class="edu"><div><b>${esc(pr.name)}</b>${pr.description ? `<span>${esc(pr.description)}</span>` : ''}</div>${pr.link ? `<div class="er">${esc(String(pr.link).replace(/^https?:\/\//, ''))}</div>` : ''}</div>`).join(''));
        case 'certifications':
          return section(k, `<ul class="bl">${L(cv.certifications).map((c) => `<li><b>${esc(c.name)}</b>${c.issuer ? ` — ${esc(c.issuer)}` : ''}${c.year ? ` (${esc(c.year)})` : ''}</li>`).join('')}</ul>`);
        case 'languages':
          return section(k, `<div class="langs">${L(cv.languages).map((l) => `<span><b>${esc(l.name)}</b>${l.level ? ` · ${esc(l.level)}` : ''}</span>`).join('')}</div>`);
        case 'awards':
          return section(k, `<ul class="bl">${L(cv.awards).map((a) => `<li><b>${esc(a.title)}</b>${a.year ? ` (${esc(a.year)})` : ''}${a.description ? ` — ${esc(a.description)}` : ''}</li>`).join('')}</ul>`);
        case 'hobbies':
          return section(k, `<p>${L(cv.hobbies).filter((h) => h && h.trim()).map(esc).join(', ')}</p>`);
        case 'references': {
          const refs = L(cv.references);
          if (!refs.length) return section(k, '<p>Available upon request.</p>');
          return section(k, `<div class="refs">${refs.map((r) => `<div><b>${esc(r.name)}</b><span>${esc([r.designation, r.organization].filter(Boolean).join(', '))}</span><span>${esc([r.phone, r.email].filter(Boolean).join(' · '))}</span></div>`).join('')}</div>`);
        }
        default:
          return '';
      }
    }).join('');

    const t = '.t-gulf';
    const css = `
${t}{--ac:${accent};--tint:${rgba(accent, 0.06)};--soft:${rgba(accent, 0.2)};width:210mm;min-height:297mm;background:#fff;color:#222;font-family:'${font}',Inter,Arial,sans-serif;font-size:9.5pt;line-height:1.42;padding:9mm 15mm 14mm;box-sizing:border-box;-webkit-box-decoration-break:clone;box-decoration-break:clone;-webkit-print-color-adjust:exact;print-color-adjust:exact;margin:0 auto;border-top:4mm solid var(--ac);position:relative}
${t}::before{content:'';position:absolute;left:0;right:0;top:0;height:.9mm;background:${GOLD}}
${t} *{box-sizing:border-box;margin:0;padding:0}
${t} .head{display:flex;gap:6mm;align-items:center;padding:0 0 5mm}
${t} .photo{width:29mm;height:36mm;border-radius:1.5mm;overflow:hidden;flex:none;border:1px solid #ddd;box-shadow:0 0 0 1mm #fff,0 0 0 1.3mm var(--soft)}
${t} .photo img{width:100%;height:100%;object-fit:cover;display:block}
${t} .who{flex:1;min-width:0}
${t} h1{font-size:22pt;font-weight:800;color:var(--ac);line-height:1.1;letter-spacing:-.2px}
${t} .ptitle{font-size:11pt;font-weight:600;color:#333;margin-top:1mm;padding-bottom:2.4mm;border-bottom:1.5px solid ${GOLD};display:inline-block}
${t} .contact{display:grid;grid-template-columns:repeat(2,auto);justify-content:start;gap:.8mm 8mm;margin-top:2.6mm;font-size:8.8pt}
${t} .contact span{white-space:nowrap}
${t} .contact b{color:var(--ac);font-weight:600;margin-right:1.2mm}
${t} .facts{display:grid;grid-template-columns:repeat(4,1fr);background:var(--tint);border:1px solid var(--soft);border-radius:1.5mm;padding:2.6mm 3.5mm;gap:2mm 4mm;margin-bottom:1mm;break-inside:avoid}
${t} .facts div{display:flex;flex-direction:column;min-width:0}
${t} .facts div.wide{grid-column:span 2}
${t} .facts span{font-size:7pt;text-transform:uppercase;letter-spacing:.7px;color:#777}
${t} .facts b{font-size:9pt;font-weight:600;color:#111;word-break:break-word}
${t} .sec{margin-top:4.2mm}
${t} .sec h2{font-size:10pt;font-weight:800;text-transform:uppercase;letter-spacing:1.2px;color:#fff;background:var(--ac);display:inline-block;padding:.9mm 3.5mm .9mm 3mm;margin-bottom:2.2mm;border-radius:0 1.5mm 1.5mm 0;position:relative;break-after:avoid}
${t} .sec h2::after{content:'';position:absolute;left:100%;top:50%;width:150mm;height:.3mm;background:var(--soft);margin-left:2mm}
${t} .sec{overflow:hidden}
${t} .entry{margin-bottom:3mm;break-inside:avoid}
${t} .entry:last-child{margin-bottom:0}
${t} .eh{display:flex;justify-content:space-between;gap:4mm;align-items:flex-start}
${t} h3{font-size:10.2pt;font-weight:700;color:#111}
${t} .co{font-weight:600;color:var(--ac);font-size:9.2pt}
${t} .co span{color:#666;font-weight:400}
${t} .date{font-size:8.5pt;font-weight:600;color:#444;background:#f3f3f3;border-radius:1mm;padding:.4mm 2mm;white-space:nowrap}
${t} .bl{padding-left:4.5mm;margin-top:1mm}
${t} .bl li{margin-bottom:.5mm}
${t} .bl li::marker{color:${GOLD}}
${t} .grid3{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);gap:1.2mm 4mm}
${t} .grid3 li{position:relative;padding-left:4.2mm;font-size:9.2pt;break-inside:avoid}
${t} .grid3 li::before{content:'';position:absolute;left:0;top:.42em;width:2.2mm;height:1.2mm;border-left:.45mm solid var(--ac);border-bottom:.45mm solid var(--ac);transform:rotate(-45deg)}
${t} .edu{display:flex;justify-content:space-between;gap:4mm;margin-bottom:2mm;break-inside:avoid}
${t} .edu:last-child{margin-bottom:0}
${t} .edu b{display:block;font-size:9.8pt;color:#111}
${t} .edu span{display:block;color:#555;font-size:9pt}
${t} .er{text-align:right;font-size:8.8pt;color:#444;white-space:nowrap}
${t} .er em{display:block;font-style:normal;color:var(--ac);font-weight:600}
${t} .langs{display:flex;flex-wrap:wrap;gap:1mm 6mm}
${t} .langs b{color:#111}
${t} .refs{display:grid;grid-template-columns:1fr 1fr;gap:2.5mm 6mm}
${t} .refs div{display:flex;flex-direction:column;font-size:9pt;break-inside:avoid}
${t} .refs span{color:#555}`;

    return `<style>${css}</style><div class="cv t-gulf">
<header class="head">${showPhoto ? `<div class="photo"><img src="${esc(p.photo)}" alt=""></div>` : ''}<div class="who"><h1>${esc(p.fullName)}</h1>${p.title ? `<div class="ptitle">${esc(p.title)}</div>` : ''}
${contact.length ? `<div class="contact">${contact.map((c) => `<span><b>${esc(c.label)}</b>${esc(c.value)}</span>`).join('')}</div>` : ''}</div></header>
${facts.length ? `<div class="facts">${facts.map((d) => `<div${d.label === 'Address' ? ' class="wide"' : ''}><span>${esc(d.label)}</span><b>${esc(d.value)}</b></div>`).join('')}</div>` : ''}
${body}
</div>`;
  },
};
