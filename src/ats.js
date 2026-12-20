// CV health / ATS readiness checker. Runs fully offline.
const PRONOUNS = /\b(I|me|my|mine|myself)\b/;
const METRIC = /(\d+%|\d[\d,.]*\s?(k|m|million|lac|lakh|crore|cr)?\b|rs\.?\s?\d|pkr|\$\s?\d)/i;
const WEAK = /^(responsible for|worked on|helped|duties included|involved in|in charge of)/i;

export function wordCount(cv) {
  const parts = [cv.summary, ...cv.experience.flatMap((e) => [e.role, e.company, ...e.bullets]), ...cv.education.map((e) => `${e.degree} ${e.field} ${e.institution}`),
    ...cv.skills.map((s) => s.name), ...cv.projects.map((p) => `${p.name} ${p.description}`), ...cv.certifications.map((c) => c.name), ...cv.awards.map((a) => `${a.title} ${a.description}`)];
  return parts.join(' ').split(/\s+/).filter(Boolean).length;
}

/**
 * @returns {{score:number, checks:{id,ok,label,tip,weight}[]}}
 */
export function checkCV(cv, actionVerbs = []) {
  const p = cv.personal;
  const verbs = new Set(actionVerbs.map((v) => v.toLowerCase()));
  const allBullets = cv.experience.flatMap((e) => e.bullets.filter((b) => b && b.trim()));
  const summaryWords = (cv.summary || '').split(/\s+/).filter(Boolean).length;
  const words = wordCount(cv);
  const phone = (p.phone || '').replace(/[\s-]/g, '');
  const startsWithVerb = (b) => {
    const first = b.trim().split(/\s+/)[0].replace(/[^a-z]/gi, '').toLowerCase();
    return verbs.size ? verbs.has(first) : /ed$|ing$/.test(first);
  };
  const verbShare = allBullets.length ? allBullets.filter(startsWithVerb).length / allBullets.length : 0;
  const metricShare = allBullets.length ? allBullets.filter((b) => METRIC.test(b)).length / allBullets.length : 0;
  const isGulfOrGovt = ['classic', 'gulf'].includes(cv.meta.template);

  const checks = [
    { id: 'name', weight: 8, ok: !!p.fullName.trim(), label: 'Full name present', tip: 'Add your full name exactly as on your CNIC/degree.' },
    { id: 'title', weight: 5, ok: !!p.title.trim(), label: 'Target job title', tip: 'Add a headline such as “Software Engineer” — recruiters and ATS search by title.' },
    { id: 'email', weight: 8, ok: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email), label: 'Professional email', tip: 'Use a professional email like firstname.lastname@gmail.com.' },
    { id: 'phone', weight: 8, ok: /^(\+92|0092|0)3\d{9}$/.test(phone) || /^\+?\d{10,15}$/.test(phone), label: 'Reachable phone (+92 format)', tip: 'Write your mobile as +92 3XX XXXXXXX and keep it WhatsApp-reachable.' },
    { id: 'city', weight: 4, ok: !!p.city, label: 'City mentioned', tip: 'Add your city — many Pakistani employers filter by location.' },
    { id: 'linkedin', weight: 4, ok: !!p.linkedin, label: 'LinkedIn profile', tip: 'Add your LinkedIn URL; most private employers check it.' },
    { id: 'summary', weight: 8, ok: summaryWords >= 30 && summaryWords <= 120, label: `Summary 30–120 words (now ${summaryWords})`, tip: 'Write 2–4 lines: who you are, years of experience, top skills and the value you bring.' },
    { id: 'pronouns', weight: 4, ok: !PRONOUNS.test([cv.summary, ...allBullets].join(' ')), label: 'No “I / my” pronouns', tip: 'CVs use implied first person: “Led a team…” not “I led a team…”.' },
    { id: 'skills', weight: 8, ok: cv.skills.length >= 5, label: `5+ skills (now ${cv.skills.length})`, tip: 'List 6–12 role-relevant skills — these are the keywords ATS matches on.' },
    { id: 'education', weight: 8, ok: cv.education.length >= 1, label: 'Education added', tip: 'Add your highest qualification with institution, year and CGPA/percentage.' },
    { id: 'experience', weight: 6, ok: cv.experience.length >= 1 || cv.projects.length >= 1, label: 'Experience or projects', tip: 'Fresh graduate? Add internships, final-year project and volunteer work.' },
    { id: 'bullets', weight: 7, ok: cv.experience.every((e) => e.bullets.filter((b) => b.trim()).length >= 2), label: 'Each job has 2+ bullet points', tip: 'Give every role 3–5 bullets describing achievements, not just duties.' },
    { id: 'verbs', weight: 6, ok: !allBullets.length || verbShare >= 0.6, label: 'Bullets start with action verbs', tip: 'Start bullets with verbs like Led, Built, Increased, Reduced, Managed.' },
    { id: 'weak', weight: 3, ok: !allBullets.some((b) => WEAK.test(b.trim())), label: 'No weak phrases', tip: 'Replace “Responsible for…” with what you achieved.' },
    { id: 'metrics', weight: 7, ok: !allBullets.length || metricShare >= 0.3, label: 'Numbers & results in bullets', tip: 'Quantify: “Cut processing time by 30%”, “Managed Rs. 5M budget”, “Served 80+ customers daily”.' },
    { id: 'length', weight: 6, ok: words >= 200 && words <= 900, label: `Length 200–900 words (now ${words})`, tip: words < 200 ? 'Your CV is thin — add detail to experience, projects and skills.' : 'Keep it to 1–2 pages; trim older or less relevant points.' },
    { id: 'privacy', weight: 0, ok: isGulfOrGovt || !(p.cnic || p.maritalStatus), label: 'Private-sector privacy', tip: 'CNIC and marital status are not needed for private-sector jobs — remove them unless applying to government posts.' },
  ];
  const total = checks.reduce((s, c) => s + c.weight, 0);
  const got = checks.reduce((s, c) => s + (c.ok ? c.weight : 0), 0);
  return { score: Math.round((got / total) * 100), checks };
}

/** Match a job ad against the CV: which keywords are covered / missing. */
export function matchJob(cv, jobText) {
  const stop = new Set('the a an and or of to in for with on at by from as is are be will you your our we this that have has experience years year work working team ability strong good excellent skills skill knowledge required preferred candidate candidates job role position must should can etc using use'.split(' '));
  const text = (jobText || '').toLowerCase();
  const tokens = text.match(/[a-z][a-z+#.\-]{1,}/g) || [];
  const freq = {};
  for (const t of tokens) {
    const w = t.replace(/[.\-]+$/, '');
    if (w.length < 3 || stop.has(w)) continue;
    freq[w] = (freq[w] || 0) + 1;
  }
  const keywords = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([w]) => w);
  const cvText = JSON.stringify(cv).toLowerCase();
  const found = keywords.filter((k) => cvText.includes(k));
  const missing = keywords.filter((k) => !cvText.includes(k));
  return { keywords, found, missing, score: keywords.length ? Math.round((found.length / keywords.length) * 100) : 0 };
}
