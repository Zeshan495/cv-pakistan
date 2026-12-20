import { esc, dateRange, yearRange, contactItems, personalDetails, sectionTitle, ordered, gradeText, bullets } from './helpers.js';

const L = (x) => (Array.isArray(x) ? x : []);

export default {
  id: 'ats',
  name: 'ATS Pro',
  category: 'ATS',
  description: 'Strict single-column layout with standard headings that applicant tracking systems parse perfectly.',
  ats: true,
  supportsPhoto: false,
  defaultAccent: '#1F3A5F',
  render(cv = {}, { accent = '#1F3A5F', font = 'Inter' } = {}) {
    const p = cv.personal || {};
    const keys = ordered(cv);
    const pd = personalDetails(p);
    const contact = contactItems(p);
    const section = (k, body, label) => `<section class="sec"><h2>${esc(label || sectionTitle(k))}</h2>${body}</section>`;
    const line = (left, right) => `<div class="ln"><span class="l">${left}</span>${right ? `<span class="r">${right}</span>` : ''}</div>`;

    const body = keys.map((k) => {
      switch (k) {
        case 'summary':
          return section(k, `<p>${esc(cv.summary)}</p>`);
        case 'experience':
          return section(k, L(cv.experience).map((e) => {
            const b = bullets(e.bullets);
            return `<div class="entry">${line(`<b>${esc(e.role)}</b>`, esc(dateRange(e.start, e.end, e.current)))}
              <div class="sub">${esc([e.company, e.city].filter(Boolean).join(', '))}</div>
              ${b.length ? `<ul>${b.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`;
          }).join(''));
        case 'education':
          return section(k, L(cv.education).map((e) => {
            const g = gradeText(e);
            return `<div class="entry">${line(`<b>${esc([e.degree, e.field].filter(Boolean).join(', '))}</b>`, esc(yearRange(e.start, e.end)))}
              <div class="sub">${esc([e.institution, e.city].filter(Boolean).join(', '))}${g ? ` | ${esc(g)}` : ''}</div></div>`;
          }).join(''));
        case 'skills':
          return section(k, `<p>${L(cv.skills).map((s) => esc(s.name)).filter(Boolean).join(', ')}</p>`);
        case 'languages':
          return section(k, `<p>${L(cv.languages).map((l) => esc(l.name) + (l.level ? ` (${esc(l.level)})` : '')).join(', ')}</p>`);
        case 'projects':
          return section(k, L(cv.projects).map((pr) => `<div class="entry">${line(`<b>${esc(pr.name)}</b>`, pr.link ? esc(String(pr.link).replace(/^https?:\/\//, '')) : '')}${pr.description ? `<p>${esc(pr.description)}</p>` : ''}</div>`).join(''));
        case 'certifications':
          return section(k, `<ul>${L(cv.certifications).map((c) => `<li>${esc(c.name)}${c.issuer ? `, ${esc(c.issuer)}` : ''}${c.year ? ` (${esc(c.year)})` : ''}</li>`).join('')}</ul>`);
        case 'awards':
          return section(k, `<ul>${L(cv.awards).map((a) => `<li>${esc(a.title)}${a.year ? ` (${esc(a.year)})` : ''}${a.description ? ` - ${esc(a.description)}` : ''}</li>`).join('')}</ul>`);
        case 'hobbies':
          return section(k, `<p>${L(cv.hobbies).filter((h) => h && h.trim()).map(esc).join(', ')}</p>`);
        case 'references': {
          const refs = L(cv.references);
          if (!refs.length) return section(k, '<p>Available on request.</p>');
          return section(k, refs.map((r) => `<div class="entry"><b>${esc(r.name)}</b>${r.designation || r.organization ? `, ${esc([r.designation, r.organization].filter(Boolean).join(', '))}` : ''}<div class="sub">${esc([r.phone, r.email].filter(Boolean).join(' | '))}</div></div>`).join(''));
        }
        default:
          return '';
      }
    }).join('');

    const personal = pd.length ? section('personal', `<p class="pd">${pd.map((d) => `<span><b>${esc(d.label)}:</b> ${esc(d.value)}</span>`).join('<br>')}</p>`) : '';

    const t = '.t-ats';
    const css = `
${t}{--ac:${accent};width:210mm;min-height:297mm;background:#fff;color:#111;font-family:'${font}',Arial,Helvetica,sans-serif;font-size:10.2pt;line-height:1.42;padding:16mm 18mm;box-sizing:border-box;-webkit-box-decoration-break:clone;box-decoration-break:clone;-webkit-print-color-adjust:exact;print-color-adjust:exact;margin:0 auto}
${t} *{box-sizing:border-box;margin:0;padding:0}
${t} h1{font-size:21pt;font-weight:700;line-height:1.15;color:#111}
${t} .ptitle{font-size:11.5pt;margin-top:.8mm;color:#111}
${t} .contact{margin-top:2mm;font-size:9.6pt;color:#111}
${t} .sec{margin-top:5mm}
${t} h2{font-size:11pt;font-weight:700;text-transform:uppercase;letter-spacing:.8px;color:var(--ac);border-bottom:1px solid var(--ac);padding-bottom:.8mm;margin-bottom:2.2mm;break-after:avoid}
${t} .entry{margin-bottom:3mm;break-inside:avoid}
${t} .entry:last-child{margin-bottom:0}
${t} .ln{display:flex;justify-content:space-between;gap:4mm;align-items:baseline}
${t} .ln .r{white-space:nowrap;font-size:9.8pt}
${t} .sub{font-style:italic}
${t} ul{padding-left:5mm;margin-top:1mm}
${t} li{margin-bottom:.6mm}
${t} .entry p{margin-top:.6mm}
${t} .pd{line-height:1.6}`;

    return `<style>${css}</style><div class="cv t-ats">
<header><h1>${esc(p.fullName)}</h1>${p.title ? `<div class="ptitle">${esc(p.title)}</div>` : ''}
${contact.length ? `<div class="contact">${contact.map((c) => esc(c.value)).join(' | ')}</div>` : ''}</header>
${body}${personal}
</div>`;
  },
};
