// Local-first storage: every CV lives only on the user's device (localStorage).
const KEY = 'cvpk:v1';
export const uid = () => Math.random().toString(36).slice(2, 9);

export const DEFAULT_ORDER = ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'languages', 'awards', 'hobbies', 'references'];

export function blankCV(name = 'My CV') {
  return {
    id: uid(),
    name,
    updated: Date.now(),
    meta: { template: 'executive', accent: '', font: 'Inter', photo: true, sectionOrder: [...DEFAULT_ORDER] },
    personal: {
      fullName: '', title: '', email: '', phone: '', whatsapp: '', city: '', province: '', address: '',
      linkedin: '', github: '', website: '', photo: '',
      fatherName: '', dob: '', cnic: '', gender: '', maritalStatus: '', nationality: '', domicile: '', drivingLicense: '', passport: '',
    },
    summary: '',
    experience: [], education: [], skills: [], languages: [], certifications: [], projects: [], awards: [],
    hobbies: [], references: [], referencesOnRequest: true,
  };
}

/** Fill any missing keys so older / imported CVs never break templates. */
export function normalize(cv) {
  const base = blankCV(cv?.name || 'My CV');
  const out = { ...base, ...cv, meta: { ...base.meta, ...(cv?.meta || {}) }, personal: { ...base.personal, ...(cv?.personal || {}) } };
  for (const k of ['experience', 'education', 'skills', 'languages', 'certifications', 'projects', 'awards', 'references']) {
    out[k] = Array.isArray(out[k]) ? out[k].map((x) => ({ id: uid(), ...x })) : [];
  }
  out.experience = out.experience.map((e) => ({ bullets: [], ...e, bullets: Array.isArray(e.bullets) ? e.bullets : String(e.bullets || '').split('\n') }));
  out.hobbies = Array.isArray(out.hobbies) ? out.hobbies : String(out.hobbies || '').split(',').map((s) => s.trim()).filter(Boolean);
  const order = out.meta.sectionOrder.filter((k) => DEFAULT_ORDER.includes(k));
  out.meta.sectionOrder = [...order, ...DEFAULT_ORDER.filter((k) => !order.includes(k))];
  if (!out.id) out.id = uid();
  return out;
}

export function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && raw.cvs && Object.keys(raw.cvs).length) {
      for (const id in raw.cvs) raw.cvs[id] = normalize(raw.cvs[id]);
      if (!raw.cvs[raw.activeId]) raw.activeId = Object.keys(raw.cvs)[0];
      return raw;
    }
  } catch { /* corrupted storage — start fresh */ }
  return null;
}

let saveTimer;
export function save(db) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn('Save failed', e); }
  }, 250);
}

export function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
}
export function setPath(obj, path, value) {
  const keys = path.split('.');
  let o = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    if (o[k] == null) o[k] = /^\d+$/.test(keys[i + 1]) ? [] : {};
    o = o[k];
  }
  o[keys[keys.length - 1]] = value;
}

// ---- JSON Resume (jsonresume.org) interop ----
export function toJsonResume(cv) {
  const p = cv.personal;
  const profiles = [];
  if (p.linkedin) profiles.push({ network: 'LinkedIn', url: p.linkedin });
  if (p.github) profiles.push({ network: 'GitHub', url: p.github });
  return {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: p.fullName, label: p.title, email: p.email, phone: p.phone, url: p.website, summary: cv.summary,
      location: { address: p.address, city: p.city, region: p.province, countryCode: 'PK' }, profiles,
    },
    work: cv.experience.map((e) => ({ name: e.company, position: e.role, location: e.city, startDate: e.start, endDate: e.current ? '' : e.end, highlights: e.bullets.filter(Boolean) })),
    education: cv.education.map((e) => ({ institution: e.institution, area: e.field, studyType: e.degree, startDate: e.start, endDate: e.end, score: e.grade ? `${e.grade} (${e.gradeType})` : '' })),
    skills: cv.skills.map((s) => ({ name: s.name, level: ['', 'Beginner', 'Elementary', 'Intermediate', 'Advanced', 'Expert'][s.level || 3] })),
    languages: cv.languages.map((l) => ({ language: l.name, fluency: l.level })),
    certificates: cv.certifications.map((c) => ({ name: c.name, issuer: c.issuer, date: c.year })),
    projects: cv.projects.map((x) => ({ name: x.name, url: x.link, description: x.description })),
    awards: cv.awards.map((a) => ({ title: a.title, date: a.year, summary: a.description })),
    interests: cv.hobbies.filter(Boolean).map((h) => ({ name: h })),
    references: cv.references.map((r) => ({ name: r.name, reference: [r.designation, r.organization, r.phone, r.email].filter(Boolean).join(', ') })),
  };
}

export function fromJsonResume(j) {
  const cv = blankCV(j.basics?.name ? `${j.basics.name} (imported)` : 'Imported CV');
  const b = j.basics || {};
  Object.assign(cv.personal, {
    fullName: b.name || '', title: b.label || '', email: b.email || '', phone: b.phone || '', website: b.url || '',
    city: b.location?.city || '', province: b.location?.region || '', address: b.location?.address || '',
  });
  for (const pr of b.profiles || []) {
    if (/linkedin/i.test(pr.network)) cv.personal.linkedin = pr.url || pr.username || '';
    if (/github/i.test(pr.network)) cv.personal.github = pr.url || pr.username || '';
  }
  cv.summary = b.summary || '';
  cv.experience = (j.work || []).map((w) => ({ id: uid(), role: w.position || '', company: w.name || '', city: w.location || '', start: (w.startDate || '').slice(0, 7), end: (w.endDate || '').slice(0, 7), current: !w.endDate, bullets: w.highlights?.length ? w.highlights : (w.summary ? [w.summary] : []) }));
  cv.education = (j.education || []).map((e) => ({ id: uid(), degree: e.studyType || '', field: e.area || '', institution: e.institution || '', city: '', start: (e.startDate || '').slice(0, 4), end: (e.endDate || '').slice(0, 4), gradeType: 'CGPA', grade: e.score || '' }));
  const lv = { beginner: 1, elementary: 2, intermediate: 3, advanced: 4, expert: 5, master: 5 };
  cv.skills = (j.skills || []).map((s) => ({ id: uid(), name: s.name || '', level: lv[String(s.level || '').toLowerCase()] || 4 }));
  cv.languages = (j.languages || []).map((l) => ({ id: uid(), name: l.language || '', level: l.fluency || 'Fluent' }));
  cv.certifications = (j.certificates || []).map((c) => ({ id: uid(), name: c.name || '', issuer: c.issuer || '', year: (c.date || '').slice(0, 4) }));
  cv.projects = (j.projects || []).map((x) => ({ id: uid(), name: x.name || '', link: x.url || '', description: x.description || '' }));
  cv.awards = (j.awards || []).map((a) => ({ id: uid(), title: a.title || '', year: (a.date || '').slice(0, 4), description: a.summary || '' }));
  cv.hobbies = (j.interests || []).map((i) => i.name).filter(Boolean);
  cv.references = (j.references || []).map((r) => ({ id: uid(), name: r.name || '', designation: r.reference || '', organization: '', phone: '', email: '' }));
  return normalize(cv);
}
