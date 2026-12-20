import './styles/app.css';
import * as PK from './data/pakistan.js';
import { templates, getTemplate } from './templates/index.js';
import { blankCV, normalize, load, save, uid, getPath, setPath, fromJsonResume } from './state.js';
import { renderCV, fontsHref, exportDesignedPdf, exportAtsPdf, exportDocx, exportPng, exportHtml, exportMarkdown, exportTxt, exportJson, exportJsonResume, printCV, exportCoverLetter } from './exporters.js';
import { checkCV, matchJob } from './ats.js';
import { isElectron, isNative } from './platform.js';
import { esc, sectionTitle } from './templates/helpers.js';

// ---------------------------------------------------------------- state
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let db = load();
if (!db) {
  const first = normalize(structuredClone(PK.sampleCVs?.software || blankCV()));
  first.id = uid(); first.name = 'Sample — Software Engineer';
  db = { cvs: { [first.id]: first }, activeId: first.id, theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light', firstRun: true };
}
const cv = () => db.cvs[db.activeId];
let step = 'personal';
let zoom = 0; // 0 = fit
const persist = () => { cv().updated = Date.now(); save(db); };

const allCities = Object.values(PK.cities || {}).flat().sort();
const roleTitles = (PK.roles || []).map((r) => r.title);

// ---------------------------------------------------------------- helpers
function toast(msg, ms = 2600) {
  if (!msg) return;
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), ms);
}
const field = (label, path, { type = 'text', placeholder = '', list = '', cls = '', hint = '' } = {}) => {
  const v = getPath(cv(), path) ?? '';
  return `<label class="field ${cls}"><span>${label}</span>
    <input type="${type}" data-path="${path}" value="${esc(v)}" placeholder="${esc(placeholder)}" ${list ? `list="${list}"` : ''} autocomplete="off">
    ${hint ? `<small>${hint}</small>` : ''}</label>`;
};
const select = (label, path, options, { cls = '' } = {}) => {
  const v = getPath(cv(), path) ?? '';
  return `<label class="field ${cls}"><span>${label}</span><select data-path="${path}">
    ${options.map((o) => { const [val, txt] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(txt)}</option>`; }).join('')}
  </select></label>`;
};
const area = (label, path, { rows = 4, placeholder = '', kind = '', hint = '' } = {}) => {
  let v = getPath(cv(), path) ?? '';
  if (kind === 'lines') v = (v || []).join('\n');
  return `<label class="field full"><span>${label}</span><textarea rows="${rows}" data-path="${path}" ${kind ? `data-kind="${kind}"` : ''} placeholder="${esc(placeholder)}">${esc(v)}</textarea>${hint ? `<small>${hint}</small>` : ''}</label>`;
};
const datalists = () => `
  <datalist id="dl-cities">${allCities.map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
  <datalist id="dl-unis">${(PK.universities || []).map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
  <datalist id="dl-degrees">${(PK.degrees || []).map((d) => `<option value="${esc(d.name)}">`).join('')}</datalist>
  <datalist id="dl-langs">${(PK.languages || []).map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
  <datalist id="dl-roles">${roleTitles.map((c) => `<option value="${esc(c)}">`).join('')}</datalist>`;

const STEPS = [
  ['personal', 'Profile', '👤'], ['summary', 'Summary', '✍'], ['experience', 'Experience', '💼'], ['education', 'Education', '🎓'],
  ['skills', 'Skills', '⚡'], ['extras', 'More', '➕'], ['design', 'Design', '🎨'], ['check', 'CV Score', '✔'], ['letter', 'Cover Letter', '✉'], ['apply', 'Apply', '🚀'],
];

// ---------------------------------------------------------------- list section definitions
const LISTS = {
  experience: { title: 'Work experience', add: 'Add job', blank: () => ({ id: uid(), role: '', company: '', city: '', start: '', end: '', current: false, bullets: [''] }),
    label: (e) => [e.role, e.company].filter(Boolean).join(' · ') || 'New position',
    body: (e, i) => `
      ${field('Job title', `experience.${i}.role`, { list: 'dl-roles', placeholder: 'e.g. Software Engineer' })}
      ${field('Company / Organisation', `experience.${i}.company`, { placeholder: 'e.g. Systems Ltd' })}
      ${field('City', `experience.${i}.city`, { list: 'dl-cities', placeholder: 'Lahore' })}
      ${field('Start', `experience.${i}.start`, { type: 'month' })}
      ${e.current ? '<div class="field"><span>End</span><div class="pill-present">Present</div></div>' : field('End', `experience.${i}.end`, { type: 'month' })}
      <label class="check"><input type="checkbox" data-path="experience.${i}.current" ${e.current ? 'checked' : ''} data-rerender> I currently work here</label>
      ${area('Achievements — one per line', `experience.${i}.bullets`, { rows: 5, kind: 'lines', placeholder: 'Increased monthly sales by 25% across 40 retail outlets in Lahore\nTrained and supervised a team of 6 sales officers', hint: 'Start with an action verb · add numbers (%, Rs., clients, users)' })}
      <div class="suggest-row"><button type="button" class="chip ghost" data-suggest-bullets="${i}">✨ Suggest bullet points</button></div>` },
  education: { title: 'Education', add: 'Add education', blank: () => ({ id: uid(), degree: '', field: '', institution: '', city: '', start: '', end: '', gradeType: 'CGPA', grade: '' }),
    label: (e) => [e.degree, e.institution].filter(Boolean).join(' · ') || 'New qualification',
    body: (e, i) => `
      ${field('Degree / Certificate', `education.${i}.degree`, { list: 'dl-degrees', placeholder: 'BS Computer Science · Matric · FSc' })}
      ${field('Major / Field', `education.${i}.field`, { placeholder: 'e.g. Software Engineering' })}
      ${field('Institution / Board', `education.${i}.institution`, { list: 'dl-unis', cls: 'full', placeholder: 'e.g. University of the Punjab · BISE Lahore' })}
      ${field('City', `education.${i}.city`, { list: 'dl-cities' })}
      ${field('Start year', `education.${i}.start`, { type: 'number', placeholder: '2019' })}
      ${field('End year', `education.${i}.end`, { type: 'number', placeholder: '2023' })}
      ${select('Grade type', `education.${i}.gradeType`, PK.gradeTypes || ['CGPA', 'Percentage', 'Division', 'Grade'])}
      ${field('Result', `education.${i}.grade`, { placeholder: e.gradeType === 'CGPA' ? '3.45' : e.gradeType === 'Percentage' ? '82' : e.gradeType === 'Division' ? '1st' : 'A' })}` },
  projects: { title: 'Projects', add: 'Add project', blank: () => ({ id: uid(), name: '', link: '', description: '' }), label: (x) => x.name || 'New project',
    body: (x, i) => `${field('Project name', `projects.${i}.name`)}${field('Link', `projects.${i}.link`, { placeholder: 'github.com/you/project' })}${area('Description', `projects.${i}.description`, { rows: 3, placeholder: 'What it does, your role, tech used and the result.' })}` },
  certifications: { title: 'Certifications', add: 'Add certification', blank: () => ({ id: uid(), name: '', issuer: '', year: '' }), label: (x) => x.name || 'New certification',
    body: (x, i) => `${field('Certification', `certifications.${i}.name`, { cls: 'full', placeholder: 'Google Data Analytics · DigiSkills Freelancing · ACCA F3' })}${field('Issued by', `certifications.${i}.issuer`)}${field('Year', `certifications.${i}.year`, { type: 'number' })}` },
  languages: { title: 'Languages', add: 'Add language', blank: () => ({ id: uid(), name: '', level: 'Fluent' }), label: (x) => x.name ? `${x.name} — ${x.level}` : 'New language',
    body: (x, i) => `${field('Language', `languages.${i}.name`, { list: 'dl-langs' })}${select('Level', `languages.${i}.level`, PK.languageLevels || ['Native', 'Fluent', 'Professional', 'Intermediate', 'Basic'])}` },
  awards: { title: 'Awards & achievements', add: 'Add award', blank: () => ({ id: uid(), title: '', year: '', description: '' }), label: (x) => x.title || 'New award',
    body: (x, i) => `${field('Title', `awards.${i}.title`, { placeholder: 'Gold Medal · Dean’s Honour List · Employee of the Month' })}${field('Year', `awards.${i}.year`, { type: 'number' })}${area('Details', `awards.${i}.description`, { rows: 2 })}` },
  references: { title: 'References', add: 'Add reference', blank: () => ({ id: uid(), name: '', designation: '', organization: '', phone: '', email: '' }), label: (x) => x.name || 'New reference',
    body: (x, i) => `${field('Name', `references.${i}.name`)}${field('Designation', `references.${i}.designation`)}${field('Organisation', `references.${i}.organization`)}${field('Phone', `references.${i}.phone`, { type: 'tel' })}${field('Email', `references.${i}.email`, { type: 'email', cls: 'full' })}` },
};
const openItems = new Set();

function listSection(key) {
  const def = LISTS[key];
  const items = cv()[key];
  return `<div class="list" data-list="${key}">
    ${items.map((it, i) => `
      <details class="item" ${openItems.has(it.id) || (items.length === 1 && !label0(def, it)) ? 'open' : ''} data-id="${it.id}">
        <summary><span class="grip">⋮⋮</span><span class="item-title">${esc(def.label(it))}</span>
          <span class="item-actions">
            <button type="button" class="icon-btn sm" data-move="${key}:${i}:-1" title="Move up" ${i === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" class="icon-btn sm" data-move="${key}:${i}:1" title="Move down" ${i === items.length - 1 ? 'disabled' : ''}>↓</button>
            <button type="button" class="icon-btn sm danger" data-remove="${key}:${i}" title="Remove">✕</button>
          </span></summary>
        <div class="grid">${def.body(it, i)}</div>
      </details>`).join('')}
    <button type="button" class="btn add" data-add="${key}">＋ ${def.add}</button>
  </div>`;
}
const label0 = (def, it) => def.label(it) !== def.label(def.blank());

// ---------------------------------------------------------------- panels
const PANELS = {
  personal() {
    const p = cv().personal;
    return `<h2>Your profile</h2><p class="lead">Start with the basics. Recruiters in Pakistan usually call or WhatsApp — make sure your number is right.</p>
    <div class="photo-row">
      <button type="button" class="photo" id="photoBtn" title="Upload photo">${p.photo ? `<img src="${p.photo}" alt="Your photo">` : '<span>＋<br>Photo</span>'}</button>
      <div><b>Profile photo</b><p class="muted small">Optional. Common for local & Gulf jobs; skip it for multinationals and ATS uploads.</p>
        <div class="row">${p.photo ? '<button type="button" class="btn sm" id="photoRemove">Remove</button>' : ''}
        <label class="check"><input type="checkbox" data-path="meta.photo" ${cv().meta.photo ? 'checked' : ''}> Show photo on CV</label></div></div>
    </div>
    <div class="grid">
      ${field('Full name', 'personal.fullName', { placeholder: 'Muhammad Ali Khan', cls: 'full' })}
      ${field('Job title / headline', 'personal.title', { list: 'dl-roles', placeholder: 'Software Engineer', cls: 'full' })}
      ${field('Email', 'personal.email', { type: 'email', placeholder: 'ali.khan@gmail.com' })}
      ${field('Mobile', 'personal.phone', { type: 'tel', placeholder: '+92 300 1234567' })}
      ${field('City', 'personal.city', { list: 'dl-cities', placeholder: 'Lahore' })}
      ${select('Province / Territory', 'personal.province', ['', ...(PK.provinces || [])])}
      ${field('LinkedIn', 'personal.linkedin', { placeholder: 'linkedin.com/in/yourname' })}
      ${field('GitHub / Portfolio', 'personal.github', { placeholder: 'github.com/yourname' })}
      ${field('Website', 'personal.website', { placeholder: 'yourname.com', cls: 'full' })}
    </div>
    <details class="more" ${p.cnic || p.fatherName || p.dob ? 'open' : ''}>
      <summary>Personal details <span class="tag">Government & Gulf jobs</span></summary>
      <p class="muted small">Only filled fields are printed. Private-sector employers don’t need CNIC, religion or marital status — leave them empty unless the job asks for them.</p>
      <div class="grid">
        ${field("Father's name", 'personal.fatherName')}
        ${field('Date of birth', 'personal.dob', { type: 'date' })}
        ${field('CNIC', 'personal.cnic', { placeholder: '35202-1234567-1', hint: 'Format: 5-7-1 digits' })}
        ${select('Gender', 'personal.gender', ['', 'Male', 'Female', 'Other'])}
        ${select('Marital status', 'personal.maritalStatus', ['', 'Single', 'Married'])}
        ${field('Nationality', 'personal.nationality', { placeholder: 'Pakistani' })}
        ${field('Domicile', 'personal.domicile', { placeholder: 'Lahore, Punjab' })}
        ${field('Driving licence', 'personal.drivingLicense', { placeholder: 'Pakistani LTV · UAE' })}
        ${field('Passport no. / validity', 'personal.passport', { placeholder: 'Valid till 2030' })}
        ${field('Address', 'personal.address', { cls: 'full' })}
      </div>
    </details>`;
  },
  summary() {
    return `<h2>Professional summary</h2><p class="lead">2–4 lines that answer: who are you, what are you great at, and what value do you bring?</p>
    ${area('Summary', 'summary', { rows: 6, placeholder: 'Results-driven Software Engineer with 4+ years of experience building scalable web applications…' })}
    <div class="counter" id="sumCount"></div>
    ${roleHelper('summary')}`;
  },
  experience() {
    return `<h2>Work experience</h2><p class="lead">Most recent first. Fresh graduate? Add internships, part-time work, freelancing or volunteering.</p>${listSection('experience')}${roleHelper('bullets')}`;
  },
  education() {
    return `<h2>Education</h2><p class="lead">Highest qualification first. Pakistani recruiters expect Matric & Intermediate for early-career roles.</p>${listSection('education')}`;
  },
  skills() {
    const s = cv().skills;
    return `<h2>Skills</h2><p class="lead">6–12 skills that match the job ad. These are the keywords ATS software scans for.</p>
    <div class="skills">${s.map((k, i) => `
      <div class="skill-row"><input data-path="skills.${i}.name" value="${esc(k.name)}" placeholder="Skill">
        <input type="range" min="1" max="5" data-path="skills.${i}.level" value="${k.level || 3}" title="Level">
        <span class="lvl">${['', 'Beginner', 'Elementary', 'Intermediate', 'Advanced', 'Expert'][k.level || 3]}</span>
        <button type="button" class="icon-btn sm danger" data-remove="skills:${i}">✕</button></div>`).join('')}
    </div>
    <form class="add-inline" id="skillAdd"><input placeholder="Type a skill and press Enter" id="skillInput"><button class="btn">Add</button></form>
    ${roleHelper('skills')}`;
  },
  extras() {
    const c = cv();
    return `<h2>More sections</h2><p class="lead">Add what strengthens your CV — leave the rest empty and it won’t appear.</p>
    ${['projects', 'certifications', 'languages', 'awards'].map((k) => `<h3>${LISTS[k].title}</h3>${listSection(k)}`).join('')}
    <h3>Interests</h3>
    <label class="field full"><span>Comma-separated</span><input data-path="hobbies" data-kind="csv" value="${esc(c.hobbies.join(', '))}" placeholder="Cricket, Reading, Community volunteering"></label>
    <h3>References</h3>
    <label class="check"><input type="checkbox" data-path="referencesOnRequest" ${c.referencesOnRequest ? 'checked' : ''}> Show “Available on request” when no references are listed</label>
    ${listSection('references')}`;
  },
  design() {
    const c = cv();
    const tpl = getTemplate(c.meta.template);
    const accents = ['#01411C', '#0F766E', '#1D4ED8', '#0E7490', '#7C3AED', '#B91C1C', '#C2410C', '#334155', '#111827', '#9D174D'];
    const fonts = ['Inter', 'Poppins', 'Lato', 'Roboto', 'Open Sans', 'Montserrat', 'Merriweather', 'Source Serif 4', 'JetBrains Mono'];
    return `<h2>Design</h2><p class="lead">Pick a template for the job you want. Your content stays the same — switch anytime.</p>
    <div class="tpl-grid">${templates.map((t) => `
      <button type="button" class="tpl-card ${t.id === tpl.id ? 'active' : ''}" data-template="${t.id}">
        <div class="tpl-thumb"><iframe tabindex="-1" loading="lazy" data-thumb="${t.id}" title="${esc(t.name)}"></iframe></div>
        <div class="tpl-meta"><b>${esc(t.name)}</b>${t.ats ? '<span class="tag ok">ATS</span>' : ''}<span class="tag">${esc(t.category || '')}</span></div>
        <small>${esc(t.description || '')}</small>
      </button>`).join('')}</div>
    <h3>Accent colour</h3>
    <div class="swatches">${accents.map((a) => `<button type="button" class="swatch ${(c.meta.accent || tpl.defaultAccent) === a ? 'active' : ''}" style="--c:${a}" data-accent="${a}" title="${a}"></button>`).join('')}
      <label class="swatch custom" title="Custom colour"><input type="color" data-path="meta.accent" value="${c.meta.accent || tpl.defaultAccent || '#0F766E'}"></label>
      <button type="button" class="btn sm ghost" data-accent="">Reset</button></div>
    <h3>Font</h3>
    <div class="font-row">${fonts.map((f) => `<button type="button" class="font-chip ${c.meta.font === f ? 'active' : ''}" data-font="${f}" style="font-family:'${f}'">${f}</button>`).join('')}</div>
    <h3>Section order</h3><p class="muted small">Freshers: move Education above Experience. Developers: move Projects up.</p>
    <ol class="order">${c.meta.sectionOrder.map((k, i) => `<li><span>${sectionTitle(k)}</span>
      <button type="button" class="icon-btn sm" data-order="${i}:-1" ${i === 0 ? 'disabled' : ''}>↑</button>
      <button type="button" class="icon-btn sm" data-order="${i}:1" ${i === c.meta.sectionOrder.length - 1 ? 'disabled' : ''}>↓</button></li>`).join('')}</ol>`;
  },
  check() {
    const r = checkCV(cv(), PK.actionVerbs || []);
    const color = r.score >= 85 ? 'var(--ok)' : r.score >= 60 ? 'var(--warn)' : 'var(--bad)';
    const verdict = r.score >= 85 ? 'Excellent — ready to apply.' : r.score >= 60 ? 'Good — a few fixes will make it stand out.' : 'Needs work — follow the tips below.';
    return `<h2>CV score</h2><p class="lead">An offline check modelled on what Pakistani recruiters and ATS systems look for.</p>
    <div class="score"><div class="ring" style="--p:${r.score};--c:${color}"><b>${r.score}</b><small>/100</small></div><div><b>${verdict}</b><p class="muted small">${r.checks.filter((c) => c.ok).length} of ${r.checks.length} checks passed</p></div></div>
    <ul class="checks">${r.checks.sort((a, b) => a.ok - b.ok).map((c) => `<li class="${c.ok ? 'ok' : 'no'}"><span class="mark">${c.ok ? '✓' : '!'}</span><div><b>${esc(c.label)}</b>${c.ok ? '' : `<p>${esc(c.tip)}</p>`}</div></li>`).join('')}</ul>
    <h3>Match a job ad</h3><p class="muted small">Paste a job description from Rozee.pk, LinkedIn or a newspaper ad to see which keywords your CV is missing.</p>
    <textarea id="jobText" rows="6" placeholder="Paste the job description here…"></textarea>
    <div id="jobResult"></div>`;
  },
  letter() {
    const letters = PK.coverLetters || [];
    return `<h2>Cover letter</h2><p class="lead">Generate a tailored cover letter from your CV in seconds, then edit it.</p>
    <div class="grid">
      <label class="field"><span>Style</span><select id="clType">${letters.map((l) => `<option value="${l.id}">${esc(l.name)}</option>`).join('')}</select></label>
      <label class="field"><span>Position</span><input id="clRole" value="${esc(cv().personal.title)}" placeholder="Assistant Manager Finance"></label>
      <label class="field"><span>Company</span><input id="clCompany" placeholder="e.g. Engro Corporation"></label>
      <label class="field"><span>Company city</span><input id="clCity" list="dl-cities" value="${esc(cv().personal.city)}"></label>
    </div>
    <button type="button" class="btn primary" id="clMake">✨ Generate letter</button>
    <textarea id="clText" rows="16" class="letter" placeholder="Your letter will appear here — edit freely."></textarea>
    <div class="row wrap"><button type="button" class="btn" data-cl="pdf">PDF</button><button type="button" class="btn" data-cl="docx">Word</button><button type="button" class="btn" data-cl="txt">Text</button><button type="button" class="btn ghost" data-cl="copy">Copy</button></div>`;
  },
  apply() {
    const portals = PK.jobPortals || [];
    const tips = PK.tips || [];
    const cats = [...new Set(tips.map((t) => t.category))];
    return `<h2>Apply with confidence</h2><p class="lead">Where Pakistani jobs are posted, and how to tailor your CV for each.</p>
    <div class="portal-grid">${portals.map((p) => `<a class="portal" href="${esc(p.url)}" target="_blank" rel="noopener"><b>${esc(p.name)}</b><small>${esc(p.description || '')}</small><span>${esc(String(p.url).replace(/^https?:\/\//, '').replace(/\/$/, ''))} ↗</span></a>`).join('')}</div>
    <h3>CV tips for Pakistan</h3>
    <div class="chips" id="tipCats"><button type="button" class="chip active" data-tipcat="">All</button>${cats.map((c) => `<button type="button" class="chip" data-tipcat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="tips">${tips.map((t) => `<div class="tip" data-cat="${esc(t.category)}"><b>${esc(t.title)}</b><p>${esc(t.body)}</p></div>`).join('')}</div>`;
  },
};

function roleHelper(kind) {
  const roles = PK.roles || [];
  if (!roles.length) return '';
  const cur = findRole(cv().personal.title);
  const label = { summary: 'Need inspiration? Pick a role for a ready summary', skills: 'Suggested skills for a role', bullets: 'Achievement ideas for a role' }[kind];
  return `<div class="helper" data-helper="${kind}"><div class="helper-head">✨ <b>${label}</b>
    <select class="role-pick">${roles.map((r) => `<option ${cur && cur.title === r.title ? 'selected' : ''}>${esc(r.title)}</option>`).join('')}</select></div>
    <div class="helper-body"></div></div>`;
}
function findRole(title) {
  const t = String(title || '').toLowerCase();
  const roles = PK.roles || [];
  return roles.find((r) => r.title.toLowerCase() === t) || roles.find((r) => t && (t.includes(r.title.toLowerCase()) || r.title.toLowerCase().includes(t))) || null;
}
function fillHelper(box) {
  const kind = box.dataset.helper;
  const role = (PK.roles || []).find((r) => r.title === box.querySelector('.role-pick').value);
  const body = box.querySelector('.helper-body');
  if (!role) return;
  if (kind === 'summary') body.innerHTML = `<p class="sugg">${esc(role.summary)}</p><button type="button" class="btn sm" data-use-summary>Use this summary</button>`;
  if (kind === 'skills') {
    const have = new Set(cv().skills.map((s) => s.name.toLowerCase()));
    body.innerHTML = `<div class="chips">${[...role.skills, ...(role.keywords || [])].filter((v, i, a) => a.indexOf(v) === i).map((s) => `<button type="button" class="chip ${have.has(s.toLowerCase()) ? 'on' : ''}" data-add-skill="${esc(s)}">${have.has(s.toLowerCase()) ? '✓' : '＋'} ${esc(s)}</button>`).join('')}</div>`;
  }
  if (kind === 'bullets') body.innerHTML = `<p class="muted small">Click to add to your ${cv().experience.length ? 'first' : 'new'} job. Replace numbers with your real results.</p>
    <div class="sugg-list">${role.bullets.map((b) => `<button type="button" class="sugg-item" data-add-bullet="${esc(b)}">＋ ${esc(b)}</button>`).join('')}</div>`;
}

// ---------------------------------------------------------------- render
function renderSteps() {
  $('#steps').innerHTML = STEPS.map(([id, label, ico]) => `<button role="tab" class="${id === step ? 'active' : ''}" data-step="${id}"><span>${ico}</span>${label}</button>`).join('');
}
function renderPanel() {
  const scroll = $('#panel').scrollTop;
  $('#panel').innerHTML = PANELS[step]() + datalists() + navButtons();
  $('#panel').scrollTop = scroll;
  $$('.helper').forEach(fillHelper);
  if (step === 'design') renderThumbs();
  if (step === 'summary') updateCounter();
}
function navButtons() {
  const i = STEPS.findIndex((s) => s[0] === step);
  const prev = STEPS[i - 1], next = STEPS[i + 1];
  return `<div class="nav-btns">${prev ? `<button type="button" class="btn ghost" data-step="${prev[0]}">← ${prev[1]}</button>` : '<span></span>'}
    ${next ? `<button type="button" class="btn primary" data-step="${next[0]}">${next[1]} →</button>` : '<button type="button" class="btn primary" data-open-export>⬇ Export CV</button>'}</div>`;
}
function renderCvSelect() {
  $('#cvSelect').innerHTML = Object.values(db.cvs).sort((a, b) => b.updated - a.updated).map((c) => `<option value="${c.id}" ${c.id === db.activeId ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
}
function renderQuick() {
  $('#tplQuick').innerHTML = templates.map((t) => `<button type="button" class="${t.id === cv().meta.template ? 'active' : ''}" data-template="${t.id}" title="${esc(t.description || '')}">${esc(t.name)}</button>`).join('');
}

// Preview: a persistent iframe whose <body> we patch — no flicker while typing.
const frame = $('#preview');
const PAGE_H = 1122.52; // 297mm @96dpi
const PAGE_W = 793.7;
let frameReady = false;
function initFrame() {
  frame.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fontsHref()}">
  <style>@page{size:A4;margin:0}html,body{margin:0;background:#fff}*{box-sizing:border-box}body{-webkit-print-color-adjust:exact;print-color-adjust:exact;position:relative}
  .pk-guide{position:absolute;left:0;right:0;border-top:1.5px dashed rgba(220,38,38,.55);pointer-events:none;z-index:9}
  .pk-guide span{position:absolute;right:6px;top:2px;font:600 10px Inter,system-ui;color:#dc2626;background:#fff;padding:1px 6px;border-radius:8px}
  @media print{.pk-guide{display:none}}</style></head><body></body></html>`;
  frame.onload = () => { frameReady = true; updatePreview(); };
}
let pvTimer;
function schedulePreview() { clearTimeout(pvTimer); pvTimer = setTimeout(updatePreview, 120); }
function updatePreview() {
  if (!frameReady) return;
  const doc = frame.contentDocument;
  try { doc.body.innerHTML = renderCV(cv()); } catch (e) { doc.body.innerHTML = `<pre style="padding:20px;color:#b91c1c">${esc(e.stack)}</pre>`; }
  requestAnimationFrame(() => {
    const h = Math.max(doc.body.scrollHeight, PAGE_H);
    const pages = Math.max(1, Math.ceil((h - 4) / PAGE_H));
    for (let p = 1; p < pages; p++) {
      const g = doc.createElement('div'); g.className = 'pk-guide'; g.style.top = `${p * PAGE_H}px`; g.innerHTML = `<span>Page ${p + 1}</span>`; doc.body.appendChild(g);
    }
    frame.style.height = `${pages * PAGE_H}px`;
    $('#pageInfo').textContent = `${pages} page${pages > 1 ? 's' : ''} · A4`;
    applyZoom();
  });
  doc.fonts?.ready.then(() => { const h = doc.body.scrollHeight; if (Math.abs(h - parseFloat(frame.style.height)) > PAGE_H / 2) schedulePreview(); });
}
function applyZoom() {
  const wrap = $('#previewScroll');
  const fit = Math.min(1.4, (wrap.clientWidth - 40) / PAGE_W);
  const z = zoom || fit;
  const stage = $('#previewStage');
  frame.style.transform = `scale(${z})`;
  stage.style.width = `${PAGE_W * z}px`;
  stage.style.height = `${parseFloat(frame.style.height || PAGE_H) * z}px`;
}
function renderThumbs() {
  const sample = cv();
  $$('iframe[data-thumb]').forEach((f) => {
    const t = getTemplate(f.dataset.thumb);
    const w = f.parentElement.clientWidth;
    if (w) f.style.setProperty('--s', (w / PAGE_W).toFixed(4));
    const view = { ...sample, meta: { ...sample.meta, template: t.id, accent: '' } };
    f.srcdoc = `<!doctype html><html><head><link rel="stylesheet" href="${fontsHref()}"><style>html,body{margin:0;overflow:hidden;background:#fff}*{box-sizing:border-box}</style></head><body>${renderCV(view)}</body></html>`;
  });
}
function updateCounter() {
  const el = $('#sumCount'); if (!el) return;
  const n = (cv().summary || '').split(/\s+/).filter(Boolean).length;
  el.textContent = `${n} words · ideal 40–100`;
  el.className = `counter ${n >= 30 && n <= 120 ? 'ok' : ''}`;
}
function renderAll() { renderSteps(); renderPanel(); renderCvSelect(); renderQuick(); schedulePreview(); }

// ---------------------------------------------------------------- events
document.addEventListener('input', (e) => {
  const el = e.target;
  const path = el.dataset?.path;
  if (!path) return;
  let v = el.type === 'checkbox' ? el.checked : el.value;
  if (el.type === 'range') { v = Number(v); const lbl = el.parentElement.querySelector('.lvl'); if (lbl) lbl.textContent = ['', 'Beginner', 'Elementary', 'Intermediate', 'Advanced', 'Expert'][v]; }
  if (el.dataset.kind === 'lines') v = v.split('\n');
  if (el.dataset.kind === 'csv') v = v.split(',').map((s) => s.trim()).filter(Boolean);
  setPath(cv(), path, v);
  persist();
  schedulePreview();
  if (path === 'summary') updateCounter();
  if (el.hasAttribute('data-rerender') || path.endsWith('gradeType')) renderPanel();
  // live-update list item titles
  const item = el.closest('details.item');
  if (item) { const key = item.closest('[data-list]').dataset.list; const idx = [...item.parentElement.querySelectorAll(':scope > details')].indexOf(item); item.querySelector('.item-title').textContent = LISTS[key].label(cv()[key][idx]); }
  if (path === 'meta.accent') $$('.swatch').forEach((s) => s.classList.remove('active'));
});
document.addEventListener('change', (e) => {
  if (e.target.classList.contains('role-pick')) fillHelper(e.target.closest('.helper'));
  if (e.target.id === 'cvSelect') { db.activeId = e.target.value; persist(); renderAll(); }
});
document.addEventListener('toggle', (e) => {
  if (e.target.matches?.('details.item')) e.target.open ? openItems.add(e.target.dataset.id) : openItems.delete(e.target.dataset.id);
}, true);

document.addEventListener('click', async (e) => {
  const b = e.target.closest('button, [data-tipcat]');
  if (!b) { if (!e.target.closest('#cvMenu, #cvMenuBtn')) $('#cvMenu').hidden = true; return; }
  const d = b.dataset;
  const c = cv();
  if (d.step) { step = d.step; renderSteps(); renderPanel(); $('#panel').scrollTop = 0; setMobileView('edit'); }
  else if (d.add) { const it = LISTS[d.add].blank(); c[d.add].push(it); openItems.add(it.id); persist(); renderPanel(); schedulePreview(); }
  else if (d.remove) { e.preventDefault(); const [k, i] = d.remove.split(':'); c[k].splice(+i, 1); persist(); renderPanel(); schedulePreview(); }
  else if (d.move) { e.preventDefault(); const [k, i, dir] = d.move.split(':'); const a = c[k]; const j = +i + +dir; [a[i], a[j]] = [a[j], a[i]]; persist(); renderPanel(); schedulePreview(); }
  else if (d.order) { const [i, dir] = d.order.split(':').map(Number); const a = c.meta.sectionOrder; [a[i], a[i + dir]] = [a[i + dir], a[i]]; persist(); renderPanel(); schedulePreview(); }
  else if (d.template) { c.meta.template = d.template; persist(); renderQuick(); if (step === 'design') { $$('.tpl-card').forEach((x) => x.classList.toggle('active', x.dataset.template === d.template)); } schedulePreview(); toast(`${getTemplate(d.template).name} template`); }
  else if ('accent' in d) { c.meta.accent = d.accent; persist(); $$('.swatch').forEach((s) => s.classList.toggle('active', s.dataset.accent === d.accent)); schedulePreview(); }
  else if (d.font) { c.meta.font = d.font; persist(); $$('.font-chip').forEach((s) => s.classList.toggle('active', s.dataset.font === d.font)); schedulePreview(); }
  else if ('useSummary' in d) { const role = (PK.roles || []).find((r) => r.title === b.closest('.helper').querySelector('.role-pick').value); c.summary = role.summary; if (!c.personal.title) c.personal.title = role.title; persist(); renderPanel(); schedulePreview(); toast('Summary added — personalise it with your years & strengths'); }
  else if (d.addSkill) { const have = c.skills.findIndex((s) => s.name.toLowerCase() === d.addSkill.toLowerCase()); if (have >= 0) c.skills.splice(have, 1); else c.skills.push({ id: uid(), name: d.addSkill, level: 4 }); persist(); renderPanel(); schedulePreview(); }
  else if (d.addBullet) { if (!c.experience.length) c.experience.push(LISTS.experience.blank()); const job = c.experience[0]; job.bullets = [...job.bullets.filter((x) => x.trim()), d.addBullet]; openItems.add(job.id); persist(); renderPanel(); schedulePreview(); toast('Added to your first job'); }
  else if (d.suggestBullets) { const job = c.experience[+d.suggestBullets]; const role = findRole(job.role) || findRole(c.personal.title); if (!role) return toast('Type a job title first — e.g. “Accountant”'); const missing = role.bullets.filter((x) => !job.bullets.includes(x)).slice(0, 3); job.bullets = [...job.bullets.filter((x) => x.trim()), ...missing]; persist(); renderPanel(); schedulePreview(); toast(`Added ideas from “${role.title}” — edit the numbers to match your results`); }
  else if (d.tipcat !== undefined) { $$('[data-tipcat]').forEach((x) => x.classList.toggle('active', x === b)); $$('.tip').forEach((t) => (t.hidden = d.tipcat && t.dataset.cat !== d.tipcat)); }
  else if ('openExport' in d) openExport();
  else if (d.cl) coverLetterAction(d.cl);
  else if (d.act) menuAction(d.act);
  else if (d.exp) runExport(d.exp, b);
  else if (d.view) setMobileView(d.view);
});

$('#cvMenuBtn').onclick = () => { $('#cvMenu').hidden = !$('#cvMenu').hidden; };
$('#themeBtn').onclick = () => { db.theme = db.theme === 'dark' ? 'light' : 'dark'; applyTheme(); save(db); };
$('#exportBtn').onclick = openExport;
$('#zoomIn').onclick = () => { zoom = Math.min(2, (zoom || currentFit()) + 0.1); applyZoom(); };
$('#zoomOut').onclick = () => { zoom = Math.max(0.3, (zoom || currentFit()) - 0.1); applyZoom(); };
$('#zoomFit').onclick = () => { zoom = 0; applyZoom(); };
const currentFit = () => Math.min(1.4, ($('#previewScroll').clientWidth - 40) / PAGE_W);
addEventListener('resize', () => { applyZoom(); $$('iframe[data-thumb]').forEach((f) => f.parentElement.clientWidth && f.style.setProperty('--s', (f.parentElement.clientWidth / PAGE_W).toFixed(4))); });
const applyTheme = () => document.documentElement.dataset.theme = db.theme || 'light';

document.addEventListener('submit', (e) => {
  if (e.target.id === 'skillAdd') {
    e.preventDefault();
    const inp = $('#skillInput');
    inp.value.split(',').map((s) => s.trim()).filter(Boolean).forEach((name) => cv().skills.push({ id: uid(), name, level: 4 }));
    persist(); renderPanel(); schedulePreview(); $('#skillInput')?.focus();
  }
});
document.addEventListener('keydown', (e) => {
  const mod = e.metaKey || e.ctrlKey;
  if (mod && e.key.toLowerCase() === 'p') { e.preventDefault(); printCV(frame); }
  if (mod && e.key.toLowerCase() === 'e') { e.preventDefault(); openExport(); }
});
document.addEventListener('input', (e) => {
  if (e.target.id !== 'jobText') return;
  const r = matchJob(cv(), e.target.value);
  $('#jobResult').innerHTML = !r.keywords.length ? '' : `<div class="match"><b>Keyword match: ${r.score}%</b>
    <p class="small muted">Add the missing words where they truthfully apply — in skills, summary or bullets.</p>
    <div class="chips">${r.found.map((k) => `<span class="chip on">✓ ${esc(k)}</span>`).join('')}${r.missing.map((k) => `<span class="chip miss">✕ ${esc(k)}</span>`).join('')}</div></div>`;
});

// photo
document.addEventListener('click', (e) => {
  if (e.target.closest('#photoBtn')) $('#photoFile').click();
  if (e.target.closest('#photoRemove')) { cv().personal.photo = ''; persist(); renderPanel(); schedulePreview(); }
});
$('#photoFile').onchange = async (e) => {
  const file = e.target.files[0]; if (!file) return;
  const img = new Image();
  img.src = URL.createObjectURL(file);
  await img.decode();
  const s = Math.min(img.width, img.height);
  const cnv = Object.assign(document.createElement('canvas'), { width: 480, height: 480 });
  cnv.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2.4, s, s, 0, 0, 480, 480);
  cv().personal.photo = cnv.toDataURL('image/jpeg', 0.86);
  cv().meta.photo = true;
  persist(); renderPanel(); schedulePreview(); e.target.value = '';
};

// import
$('#importFile').onchange = async (e) => {
  const file = e.target.files[0]; if (!file) return;
  try {
    const j = JSON.parse(await file.text());
    const imported = j.format === 'cv-pakistan' ? normalize({ ...j.cv, id: uid() }) : j.basics ? fromJsonResume(j) : normalize({ ...j, id: uid() });
    imported.name = imported.name || 'Imported CV';
    db.cvs[imported.id] = imported; db.activeId = imported.id; persist(); renderAll(); toast('CV imported');
  } catch (err) { toast('Could not read that file — use a CV Pakistan or JSON Resume .json file'); }
  e.target.value = '';
};

function menuAction(act) {
  $('#cvMenu').hidden = true;
  const add = (c) => { db.cvs[c.id] = c; db.activeId = c.id; persist(); step = 'personal'; renderAll(); };
  if (act === 'new') add(blankCV(`CV ${Object.keys(db.cvs).length + 1}`));
  if (act === 'duplicate') { const c = structuredClone(cv()); c.id = uid(); c.name = `${c.name} (copy)`; add(c); toast('Duplicated — tailor this copy for a specific job'); }
  if (act === 'rename') { const n = prompt('Name this CV (only you see this)', cv().name); if (n) { cv().name = n; persist(); renderCvSelect(); } }
  if (act === 'import') $('#importFile').click();
  if (act === 'delete') {
    if (Object.keys(db.cvs).length === 1) return toast('You need at least one CV');
    if (!confirm(`Delete “${cv().name}”? This cannot be undone.`)) return;
    delete db.cvs[db.activeId]; db.activeId = Object.keys(db.cvs)[0]; persist(); renderAll();
  }
  if (act.startsWith('sample-')) {
    const key = act.slice(7); const s = PK.sampleCVs?.[key]; if (!s) return;
    const c = normalize(structuredClone(s)); c.id = uid(); c.name = `Sample — ${key[0].toUpperCase() + key.slice(1)}`; add(c);
  }
}

// export dialog
const EXPORTS = [
  ['pdf', 'PDF — designed', isElectron() ? 'Vector, selectable text. Best for emailing & printing.' : 'Exact copy of the preview. Best for WhatsApp & email.', '📄'],
  ['print', 'Print / Save as PDF', 'Opens the print dialog → “Save as PDF” for a vector file.', '🖨'],
  ['ats', 'PDF — ATS-safe', 'Plain single-column text PDF that every applicant tracking system can read.', '🤖'],
  ['docx', 'Word (.docx)', 'Editable in MS Word, Google Docs, WPS & LibreOffice.', '📝'],
  ['png', 'Image (.png)', 'High-resolution image for WhatsApp, LinkedIn posts or printing.', '🖼'],
  ['html', 'Web page (.html)', 'Host it on GitHub Pages or attach as a single file.', '🌐'],
  ['md', 'Markdown (.md)', 'For GitHub profiles, Notion and developer portfolios.', '⌗'],
  ['txt', 'Plain text (.txt)', 'Paste into online application forms.', '🔤'],
  ['jsonresume', 'JSON Resume', 'Open standard (jsonresume.org) — works with 400+ themes.', '{}'],
  ['json', 'Backup (.json)', 'Full backup to restore or move this CV to another device.', '💾'],
];
function openExport() {
  $('#exportGrid').innerHTML = EXPORTS.filter(([id]) => !(id === 'print' && isNative())).map(([id, name, desc, ico]) => `<button type="button" class="exp" data-exp="${id}"><span class="ico">${ico}</span><span><b>${name}</b><small>${desc}</small></span></button>`).join('');
  $('#exportDlg').showModal();
}
async function runExport(kind, btn) {
  const c = cv();
  btn.classList.add('busy');
  try {
    const doc = frame.contentDocument;
    const map = {
      pdf: () => exportDesignedPdf(c), print: () => { printCV(frame); return null; }, ats: () => exportAtsPdf(c), docx: () => exportDocx(c), png: () => exportPng(c),
      html: () => exportHtml(c), md: () => exportMarkdown(c), txt: () => exportTxt(c), json: () => exportJson(c), jsonresume: () => exportJsonResume(c),
    };
    const msg = await map[kind]();
    toast(msg);
  } catch (err) { console.error(err); toast(`Export failed: ${err.message}`); }
  btn.classList.remove('busy');
}

// cover letter
function coverLetterAction(kind) {
  const text = $('#clText').value.trim();
  if (kind !== 'copy' && !text) return toast('Generate or write your letter first');
  if (kind === 'copy') { navigator.clipboard?.writeText(text).then(() => toast('Copied')); return; }
  exportCoverLetter(text, cv(), kind).then(toast).catch((e) => toast(e.message));
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('#clMake')) return;
  const tpl = (PK.coverLetters || []).find((l) => l.id === $('#clType').value);
  if (!tpl) return;
  const p = cv().personal;
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const vals = { fullName: p.fullName || 'Your Name', role: $('#clRole').value || p.title || 'the advertised position', company: $('#clCompany').value || 'your organisation', city: $('#clCity').value || p.city || '', phone: p.phone, email: p.email, date: today };
  $('#clText').value = tpl.body.replace(/\{(\w+)\}/g, (m, k) => (k in vals ? vals[k] : m));
});

// mobile view switching
function setMobileView(v) {
  if (v === 'export') return openExport();
  document.body.dataset.view = v;
  $$('.mobile-tabs button').forEach((b) => b.classList.toggle('active', b.dataset.view === v));
  if (v === 'preview') requestAnimationFrame(applyZoom);
}

// ---------------------------------------------------------------- boot
applyTheme();
document.body.dataset.view = 'edit';
document.documentElement.dataset.platform = isElectron() ? 'desktop' : isNative() ? 'android' : 'web';
initFrame();
renderAll();
if (db.firstRun) { db.firstRun = false; save(db); setTimeout(() => toast('Welcome! A sample CV is loaded — edit it or start fresh from the ⋯ menu.', 5000), 600); }
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
