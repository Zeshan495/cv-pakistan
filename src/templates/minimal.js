import { esc, dateRange, yearRange, contactItems, personalDetails, sectionTitle, ordered, gradeText, bullets } from './helpers.js';

const L = (x) => (Array.isArray(x) ? x : []);
const SERIF = "Georgia,'Times New Roman',Cambria,serif";

export default {
  id: 'minimal',
  name: 'Minimal',
  category: 'Minimal',
  description: 'Quiet, airy layout with elegant serif headings, a label column and hairline rules.',
  ats: false,
  supportsPhoto: true,
  defaultAccent: '#7F5539',
  render(cv = {}, { accent = '#7F5539', font = 'Inter' } = {}) {
    const p = cv.personal || {};
    const showPhoto = cv.meta?.photo !== false && !!p.photo;
    const keys = ordered(cv);
    const pd = personalDetails(p);
    const contact = contactItems(p);
    const section = (k, body, label) => `<section class="sec${['experience', 'education', 'projects'].includes(k) ? '' : ' short'}"><h2>${esc(label || sectionTitle(k))}</h2><div class="c">${body}</div></section>`;
    const item = (title, meta, sub, rest = '') => `<div class="entry"><div class="row"><h3>${title}</h3>${meta ? `<span class="meta">${meta}</span>` : ''}</div>${sub ? `<div class="sub">${sub}</div>` : ''}${rest}</div>`;

    const body = keys.map((k) => {
      switch (k) {
        case 'summary':
          return section(k, `<p class="sum">${esc(cv.summary)}</p>`, 'Profile');
        case 'experience':
          return section(k, L(cv.experience).map((e) => {
            const b = bullets(e.bullets);
            return item(esc(e.role), esc(dateRange(e.start, e.end, e.current)), esc([e.company, e.city].filter(Boolean).join(', ')),
              b.length ? `<ul>${b.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
          }).join(''), 'Experience');
        case 'education':
          return section(k, L(cv.education).map((e) => {
            const g = gradeText(e);
            return item(esc([e.degree, e.field].filter(Boolean).join(', ')), esc(yearRange(e.start, e.end)), esc([e.institution, e.city].filter(Boolean).join(', ')) + (g ? ` <span class="g">${esc(g)}</span>` : ''));
          }).join(''));
        case 'skills':
          return section(k, `<p class="inline">${L(cv.skills).map((s) => `<span>${esc(s.name)}</span>`).join('')}</p>`);
        case 'languages':
          return section(k, `<p class="inline">${L(cv.languages).map((l) => `<span>${esc(l.name)}${l.level ? ` <i>${esc(l.level)}</i>` : ''}</span>`).join('')}</p>`);
        case 'projects':
          return section(k, L(cv.projects).map((pr) => item(esc(pr.name), pr.link ? esc(String(pr.link).replace(/^https?:\/\//, '')) : '', '', pr.description ? `<p class="d">${esc(pr.description)}</p>` : '')).join(''));
        case 'certifications':
          return section(k, L(cv.certifications).map((c) => item(esc(c.name), esc(c.year), esc(c.issuer))).join(''));
        case 'awards':
          return section(k, L(cv.awards).map((a) => item(esc(a.title), esc(a.year), '', a.description ? `<p class="d">${esc(a.description)}</p>` : '')).join(''), 'Awards');
        case 'hobbies':
          return section(k, `<p class="inline">${L(cv.hobbies).filter((h) => h && h.trim()).map((h) => `<span>${esc(h)}</span>`).join('')}</p>`);
        case 'references': {
          const refs = L(cv.references);
          if (!refs.length) return section(k, '<p class="d"><i>Available on request.</i></p>');
          return section(k, `<div class="refs">${refs.map((r) => `<div class="ref"><h3>${esc(r.name)}</h3><div class="sub">${esc([r.designation, r.organization].filter(Boolean).join(', '))}</div><div class="d">${esc([r.phone, r.email].filter(Boolean).join(' · '))}</div></div>`).join('')}</div>`);
        }
        default:
          return '';
      }
    }).join('');

    const personal = pd.length ? section('personal', `<dl class="pd">${pd.map((d) => `<div><dt>${esc(d.label)}</dt><dd>${esc(d.value)}</dd></div>`).join('')}</dl>`, 'Personal') : '';

    const t = '.t-minimal';
    const css = `
${t}{--ac:${accent};width:210mm;min-height:297mm;background:#fff;color:#2b2b2b;font-family:'${font}',Inter,'Helvetica Neue',Arial,sans-serif;font-size:9.6pt;line-height:1.5;padding:18mm 19mm 15mm;box-sizing:border-box;-webkit-box-decoration-break:clone;box-decoration-break:clone;-webkit-print-color-adjust:exact;print-color-adjust:exact;margin:0 auto}
${t} *{box-sizing:border-box;margin:0;padding:0}
${t} header{display:flex;justify-content:space-between;align-items:flex-end;gap:8mm;padding-bottom:6mm;border-bottom:.3mm solid #1a1a1a}
${t} h1{font-family:${SERIF};font-weight:400;font-size:30pt;line-height:1.05;color:#111;letter-spacing:-.3px}
${t} .ptitle{font-family:${SERIF};font-style:italic;font-size:12.5pt;color:var(--ac);margin-top:2.2mm}
${t} .contact{margin-top:4mm;font-size:8.6pt;color:#555;display:flex;flex-wrap:wrap;gap:.8mm 5mm}
${t} .photo{width:27mm;height:27mm;border-radius:50%;overflow:hidden;flex:none;filter:grayscale(.15)}
${t} .photo img{width:100%;height:100%;object-fit:cover;display:block}
${t} .sec{display:grid;grid-template-columns:36mm 1fr;gap:6mm;padding:4.6mm 0;border-bottom:.2mm solid #e2e2e2}
${t} .sec:last-child{border-bottom:0}
${t} .sec.short{break-inside:avoid}
${t} h2{font-family:${SERIF};font-weight:400;font-size:11pt;color:var(--ac);font-variant:small-caps;letter-spacing:1.4px;text-transform:lowercase;line-height:1.3;padding-top:.2mm}
${t} .entry{margin-bottom:4mm;break-inside:avoid}
${t} .entry:last-child{margin-bottom:0}
${t} .row{display:flex;justify-content:space-between;align-items:baseline;gap:4mm}
${t} h3{font-size:10.2pt;font-weight:600;color:#111}
${t} .meta{font-size:8.6pt;color:#777;white-space:nowrap;letter-spacing:.3px}
${t} .sub{color:#555;font-size:9.2pt}
${t} .g{color:var(--ac);margin-left:1.5mm}
${t} .sum{font-size:10pt;color:#333}
${t} ul{list-style:none;margin-top:1.4mm}
${t} li{position:relative;padding-left:4mm;margin-bottom:.8mm;color:#3a3a3a}
${t} li::before{content:'';position:absolute;left:0;top:.62em;width:2mm;height:.25mm;background:var(--ac)}
${t} .d{color:#555;margin-top:.5mm}
${t} .inline{display:flex;flex-wrap:wrap;gap:1mm 0}
${t} .inline span{white-space:nowrap}
${t} .inline span:not(:last-child)::after{content:'·';margin:0 2.6mm;color:var(--ac)}
${t} .inline i{color:#888;font-size:8.8pt}
${t} .refs{display:grid;grid-template-columns:1fr 1fr;gap:3mm 6mm}
${t} .ref{break-inside:avoid}
${t} .pd{display:grid;grid-template-columns:1fr 1fr;gap:1.6mm 6mm}
${t} .pd div{display:flex;gap:2mm;break-inside:avoid}
${t} .pd dt{color:#888;min-width:26mm;font-size:8.8pt}
${t} .pd dd{color:#222}`;

    return `<style>${css}</style><div class="cv t-minimal">
<header><div><h1>${esc(p.fullName)}</h1>${p.title ? `<div class="ptitle">${esc(p.title)}</div>` : ''}
${contact.length ? `<div class="contact">${contact.map((c) => `<span>${esc(c.value)}</span>`).join('')}</div>` : ''}</div>
${showPhoto ? `<div class="photo"><img src="${esc(p.photo)}" alt=""></div>` : ''}</header>
${body}${personal}
</div>`;
  },
};
