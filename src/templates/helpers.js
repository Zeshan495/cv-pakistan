// Shared helpers for CV templates. Pure functions, no DOM access.

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function fmtMonth(ym) {
  if (!ym) return '';
  const [y, m] = String(ym).split('-');
  if (!m) return y;
  return `${MONTHS[parseInt(m, 10) - 1] || ''} ${y}`.trim();
}

export function dateRange(start, end, current) {
  const s = fmtMonth(start);
  const e = current ? 'Present' : fmtMonth(end);
  if (s && e) return `${s} – ${e}`;
  return s || e || '';
}

export function yearRange(start, end) {
  if (start && end) return `${start} – ${end}`;
  return String(start || end || '');
}

export function gradeText(ed) {
  if (!ed?.grade) return '';
  switch (ed.gradeType) {
    case 'CGPA': return `CGPA ${ed.grade}${String(ed.grade).includes('/') ? '' : '/4.0'}`;
    case 'Percentage': return `${ed.grade}${String(ed.grade).includes('%') ? '' : '%'}`;
    case 'Division': return `${ed.grade} Division`;
    default: return `Grade ${ed.grade}`;
  }
}

export const initials = (name) =>
  String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

const stripUrl = (u) => String(u || '').replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');

/** Contact line items: [{ key, label, value, href }] — only non-empty ones. */
export function contactItems(p = {}) {
  const items = [];
  if (p.phone) items.push({ key: 'phone', label: 'Phone', value: p.phone, href: `tel:${p.phone.replace(/\s/g, '')}` });
  if (p.email) items.push({ key: 'email', label: 'Email', value: p.email, href: `mailto:${p.email}` });
  const loc = [p.city, p.province].filter(Boolean).join(', ');
  if (loc) items.push({ key: 'location', label: 'Location', value: loc });
  if (p.linkedin) items.push({ key: 'linkedin', label: 'LinkedIn', value: stripUrl(p.linkedin), href: p.linkedin.startsWith('http') ? p.linkedin : `https://${p.linkedin}` });
  if (p.github) items.push({ key: 'github', label: 'GitHub', value: stripUrl(p.github), href: p.github.startsWith('http') ? p.github : `https://${p.github}` });
  if (p.website) items.push({ key: 'website', label: 'Website', value: stripUrl(p.website), href: p.website.startsWith('http') ? p.website : `https://${p.website}` });
  return items;
}

/** Optional Pakistan-style personal details: [{ label, value }]. */
export function personalDetails(p = {}) {
  const map = [
    ['fatherName', "Father's Name"], ['dob', 'Date of Birth'], ['cnic', 'CNIC'], ['gender', 'Gender'],
    ['maritalStatus', 'Marital Status'], ['nationality', 'Nationality'], ['domicile', 'Domicile'],
    ['drivingLicense', 'Driving Licence'], ['passport', 'Passport'], ['address', 'Address'],
  ];
  return map
    .filter(([k]) => p[k])
    .map(([k, label]) => ({ label, value: k === 'dob' ? fmtDob(p[k]) : p[k] }));
}

function fmtDob(d) {
  const [y, m, day] = String(d).split('-');
  if (!m) return d;
  return `${parseInt(day || '1', 10)} ${MONTHS[parseInt(m, 10) - 1]} ${y}`;
}

export const SECTION_TITLES = {
  summary: 'Professional Summary', experience: 'Work Experience', education: 'Education',
  skills: 'Skills', projects: 'Projects', certifications: 'Certifications', languages: 'Languages',
  awards: 'Awards & Achievements', hobbies: 'Interests', references: 'References', personal: 'Personal Details',
};
export const sectionTitle = (key) => SECTION_TITLES[key] || key;

export function hasSection(cv, key) {
  switch (key) {
    case 'summary': return !!cv.summary?.trim();
    case 'hobbies': return (cv.hobbies || []).some((h) => h?.trim());
    case 'references': return (cv.references || []).length > 0 || !!cv.referencesOnRequest;
    case 'personal': return personalDetails(cv.personal).length > 0;
    default: return Array.isArray(cv[key]) && cv[key].length > 0;
  }
}

const DEFAULT_ORDER = ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'languages', 'awards', 'hobbies', 'references'];

/** Section keys in user order, non-empty only. */
export function ordered(cv) {
  const order = cv.meta?.sectionOrder?.length ? cv.meta.sectionOrder : DEFAULT_ORDER;
  return order.filter((k) => hasSection(cv, k));
}

export const bullets = (arr) => (arr || []).filter((b) => b && b.trim());

export const LEVEL_WORDS = ['', 'Beginner', 'Elementary', 'Intermediate', 'Advanced', 'Expert'];
