import { esc, dateRange, yearRange, contactItems, personalDetails, sectionTitle, ordered, gradeText, bullets, LEVEL_WORDS } from './helpers.js';

const L = (x) => (Array.isArray(x) ? x : []);
const rgba = (hex, a) => {
  const h = String(hex || '#01411C').replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0');
  const n = parseInt(f.slice(0, 6), 16) || 0;
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const TITLES = { summary: 'Career Objective', experience: 'Professional Experience', education: 'Academic Qualification' };

export default {
  id: 'classic',
  name: 'Classic Pakistan',
  category: 'Government',
  description: 'Traditional Pakistani CV with personal information and education tables — ideal for FPSC, PPSC, NTS and local jobs.',
  ats: false,
  supportsPhoto: true,
  defaultAccent: '#01411C',
  render(cv = {}, { accent = '#01411C', font = 'Inter' } = {}) {
    const p = cv.personal || {};
    const showPhoto = cv.meta?.photo !== false && !!p.photo;
    const keys = ordered(cv);
    const pd = personalDetails(p);
    const contact = contactItems(p);
    const title = (k) => esc(TITLES[k] || sectionTitle(k));
    const section = (k, body, label) => `<section class="sec"><h2>${label || title(k)}</h2>${body}</section>`;

    const personalSec = pd.length
      ? section('personal', `<div class="pt${pd.length > 4 ? ' two' : ''}">${pd.map((d) => `<div class="pi${d.label === 'Address' ? ' wide' : ''}"><b>${esc(d.label)}</b><span>${esc(d.value)}</span></div>`).join('')}</div>`, 'Personal Information')
      : '';

    const body = (k) => {
      switch (k) {
        case 'summary':
          return section(k, `<p class="sum">${esc(cv.summary)}</p>`);
        case 'education':
          return section(k, `<table class="et"><thead><tr><th style="width:30%">Degree / Certificate</th><th>Institution / Board</th><th style="width:15%">Year</th><th style="width:17%">Grade</th></tr></thead><tbody>${L(cv.education).map((e) => `<tr>
            <td><b>${esc(e.degree)}</b>${e.field ? `<div class="sub">${esc(e.field)}</div>` : ''}</td>
            <td>${esc(e.institution)}${e.city ? `<div class="sub">${esc(e.city)}</div>` : ''}</td>
            <td>${esc(yearRange(e.start, e.end))}</td>
            <td>${esc(gradeText(e))}</td></tr>`).join('')}</tbody></table>`);
        case 'experience':
          return section(k, L(cv.experience).map((e) => {
            const b = bullets(e.bullets);
            return `<div class="entry"><div class="row"><div><b class="role">${esc(e.role)}</b>${e.company ? ` — <span class="co">${esc(e.company)}${e.city ? `, ${esc(e.city)}` : ''}</span>` : ''}</div><span class="date">${esc(dateRange(e.start, e.end, e.current))}</span></div>
              ${b.length ? `<ul>${b.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`;
          }).join(''));
        case 'skills':
          return section(k, `<ul class="cols">${L(cv.skills).map((s) => `<li>${esc(s.name)}${s.level ? ` <span class="lv">(${esc(LEVEL_WORDS[s.level] || '')})</span>` : ''}</li>`).join('')}</ul>`);
        case 'languages':
          return section(k, `<ul class="cols">${L(cv.languages).map((l) => `<li>${esc(l.name)}${l.level ? ` <span class="lv">(${esc(l.level)})</span>` : ''}</li>`).join('')}</ul>`);
        case 'projects':
          return section(k, L(cv.projects).map((pr) => `<div class="entry"><b class="role">${esc(pr.name)}</b>${pr.link ? ` <span class="lv">— ${esc(pr.link)}</span>` : ''}${pr.description ? `<p>${esc(pr.description)}</p>` : ''}</div>`).join(''));
        case 'certifications':
          return section(k, `<ul>${L(cv.certifications).map((c) => `<li><b>${esc(c.name)}</b>${c.issuer || c.year ? ` — ${esc([c.issuer, c.year].filter(Boolean).join(', '))}` : ''}</li>`).join('')}</ul>`);
        case 'awards':
          return section(k, `<ul>${L(cv.awards).map((a) => `<li><b>${esc(a.title)}</b>${a.year ? ` (${esc(a.year)})` : ''}${a.description ? ` — ${esc(a.description)}` : ''}</li>`).join('')}</ul>`);
        case 'hobbies':
          return section(k, `<p>${L(cv.hobbies).filter((h) => h && h.trim()).map(esc).join(' • ')}</p>`);
        case 'references': {
          const refs = L(cv.references);
          if (!refs.length) return section(k, '<p><i>References will be furnished on request.</i></p>');
          return section(k, `<div class="refs">${refs.map((r) => `<div class="ref"><b>${esc(r.name)}</b>${r.designation ? `<div>${esc(r.designation)}</div>` : ''}${r.organization ? `<div>${esc(r.organization)}</div>` : ''}${r.phone ? `<div>Cell: ${esc(r.phone)}</div>` : ''}${r.email ? `<div>${esc(r.email)}</div>` : ''}</div>`).join('')}</div>`);
        }
        default:
          return '';
      }
    };

    // Traditional placement: Personal Information right after the objective (or first if no objective).
    let html = '';
    let placed = !personalSec;
    keys.forEach((k, i) => {
      if (!placed && k !== 'summary') { html += personalSec; placed = true; }
      html += body(k);
      if (!placed && k === 'summary') { html += personalSec; placed = true; }
    });
    if (!placed) html += personalSec;

    const t = '.t-classic';
    const css = `
${t}{--ac:${accent};--tint:${rgba(accent, 0.09)};width:210mm;min-height:297mm;background:#fff;color:#1a1a1a;font-family:'${font}',Inter,Arial,sans-serif;font-size:10pt;line-height:1.45;padding:14mm 16mm 16mm;box-sizing:border-box;-webkit-box-decoration-break:clone;box-decoration-break:clone;-webkit-print-color-adjust:exact;print-color-adjust:exact;margin:0 auto}
${t} *{box-sizing:border-box;margin:0;padding:0}
${t} .head{display:grid;grid-template-columns:30mm 1fr 30mm;align-items:center;gap:4mm;padding-bottom:4mm;border-bottom:3px double var(--ac)}
${t} .head.nophoto{grid-template-columns:1fr}
${t} .cvlabel{font-size:8.5pt;letter-spacing:4px;text-transform:uppercase;color:#555;margin-bottom:1.5mm}
${t} .mid{text-align:center}
${t} h1{font-size:22pt;font-weight:800;color:var(--ac);text-transform:uppercase;letter-spacing:1px;line-height:1.15}
${t} .ptitle{font-size:11pt;font-weight:600;color:#333;margin-top:1mm}
${t} .contact{margin-top:2.5mm;font-size:9pt;color:#333;display:grid;grid-template-columns:auto auto;justify-content:center;gap:.5mm 7mm;text-align:left}
${t} .contact span{white-space:nowrap}
${t} .contact b{font-weight:600;color:#111}
${t} .addr{font-size:9pt;color:#333;margin-top:.8mm}
${t} .photo{width:30mm;height:37mm;border:1px solid #999;padding:1mm;background:#fff}
${t} .photo img{width:100%;height:100%;object-fit:cover;display:block}
${t} .sec{margin-top:5mm}
${t} .sec h2{font-size:10.5pt;text-transform:uppercase;letter-spacing:1px;font-weight:700;color:var(--ac);background:var(--tint);border-left:4px solid var(--ac);padding:1.2mm 3mm;margin-bottom:2.6mm;break-after:avoid}
${t} .sec>p,${t} .sec>ul,${t} .sec>table,${t} .sec>.entry,${t} .sec>.refs,${t} .sec>.pt{margin-left:1mm;margin-right:1mm}
${t} .sum{text-align:justify}
${t} table{width:calc(100% - 2mm);border-collapse:collapse}
${t} .pt{display:grid;grid-template-columns:1fr;gap:1.1mm 8mm}
${t} .pt.two{grid-template-columns:1fr 1fr}
${t} .pi{display:grid;grid-template-columns:36mm 1fr;break-inside:avoid}
${t} .pt.two .pi.wide{grid-column:1/-1}
${t} .pi b{font-weight:600;position:relative}
${t} .pi b::after{content:':';position:absolute;right:2mm}
${t} .et th{background:var(--ac);color:#fff;font-weight:600;font-size:9pt;text-align:left;padding:1.6mm 2mm;border:1px solid var(--ac)}
${t} .et td{border:1px solid #c9c9c9;padding:1.6mm 2mm;vertical-align:top;font-size:9.4pt}
${t} .et tr{break-inside:avoid}
${t} .et tbody tr:nth-child(even) td{background:#f7f7f7}
${t} .sub{font-size:8.6pt;color:#555}
${t} .entry{margin-bottom:3mm;break-inside:avoid}
${t} .row{display:flex;justify-content:space-between;align-items:baseline;gap:4mm}
${t} .role{font-weight:700;font-size:10.2pt}
${t} .co{font-weight:600;color:#333}
${t} .date{font-size:9pt;font-weight:600;color:var(--ac);white-space:nowrap}
${t} ul{padding-left:5mm}
${t} li{margin:.6mm 0}
${t} .entry ul{margin-top:1mm}
${t} .entry p{margin-top:.6mm}
${t} ul.cols{columns:2;column-gap:8mm}
${t} ul.cols li{break-inside:avoid}
${t} .lv{color:#555;font-size:9pt}
${t} .refs{display:grid;grid-template-columns:1fr 1fr;gap:3mm 8mm}
${t} .ref{break-inside:avoid;font-size:9.4pt;line-height:1.4}
${t} .ref b{font-size:10pt}
${t} .decl{margin-top:8mm;display:flex;justify-content:flex-end;font-size:9pt;color:#555;break-inside:avoid}
${t} .decl span{border-top:1px solid #777;padding-top:1mm;min-width:45mm;text-align:center}`;

    const contactLine = contact.length
      ? `<div class="contact">${contact.map((c) => `<span><b>${esc(c.label)}:</b> ${esc(c.value)}</span>`).join('')}</div>`
      : '';

    return `<style>${css}</style><div class="cv t-classic">
<div class="head${showPhoto ? '' : ' nophoto'}">${showPhoto ? '<div></div>' : ''}<div class="mid"><div class="cvlabel">Curriculum Vitae</div><h1>${esc(p.fullName)}</h1>${p.title ? `<div class="ptitle">${esc(p.title)}</div>` : ''}${contactLine}</div>
${showPhoto ? `<div class="photo"><img src="${esc(p.photo)}" alt=""></div>` : ''}</div>
${html}
${p.fullName ? `<div class="decl"><span>${esc(p.fullName)}</span></div>` : ''}
</div>`;
  },
};
