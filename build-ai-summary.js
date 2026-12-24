/*
  Rebuilds the plain-text summary for crawlers and AI tools that do not run JavaScript.
  Run after editing projects.js or the facts below:   node build-ai-summary.js
  It rewrites the block between the AI-SUMMARY markers in index.html, and llms.txt.
  Everything here must match what the visible page says.
*/
const fs = require('fs'), vm = require('vm');
const SITE = 'https://hvcodes.me/';   
const UPDATED = '24 December 2026';

const person = {
  name: 'Hrithik Vishwakarma',
  headline: 'Backend-focused Computer Engineering student building geospatial and automation systems from the ground up.',
  seeking: 'Open to backend / database engineering internships and entry-level jobs.',
  latest: 'ScrollPing V1, released Dec 2026',
  running: 'Hourly chapter checks across 9 sites',
  solving: 'NeetCode 150',
  about: 'Builds end-to-end systems by working backward from real constraints: database design, server-side logic, and the automation that ties it together. Currently active in competitive hackathons and working through NeetCode 150 to sharpen fundamentals.',
  education: { school: 'Thakur College of Engineering and Technology, Mumbai', degree: 'BE Computer Engineering', cgpa: 'CGPA 8.71 (Semesters 1 to 5)', now: 'Currently in Semester 6' },
  email: 'hrithik.hv10@gmail.com', phone: '8104288653',
  github: 'https://github.com/Hrithik-Vish', linkedin: 'https://linkedin.com/in/hrithik-vish', resume: SITE + 'resume.pdf'
};
const achievements = [
  ['Smart India Hackathon 2026, Internal Round', 'Lead, backend owner, and architect for a 6-person group building GeoCoderZ.'],
  ['Mumbai Hacks 2025', 'Led a 3-person team to Round 2 of 20,000+ registrations; owned product direction and DB design for Hisab-Kitab.'],
  ['Jaipur Cybrathon', 'Led a 3-person team into the Round 2 in-person round, among the few shortlisted nationally.'],
  ['Hackarena 2.0', 'Advanced to Round 2 Zonals; refined product scope from judge and mentor feedback.']
];
const skills = { Languages: ['C++', 'Java', 'Python', 'JavaScript'], Backend: ['FastAPI', 'REST APIs', 'Testing'],
  Databases: ['PostgreSQL', 'PostGIS', 'Supabase'], Tools: ['Git', 'GitHub Actions', 'Docker', 'pytest'] };
const links = { 'geocoderz-demo': 'https://place-name-queries.vercel.app/', 'geocoderz-github': 'https://github.com/Hrithik-Vish/GeoCoderZ',
  'scrollping-site': 'https://scrollping.app', 'scrollping-bot': 'https://t.me/scrollpingbot',
  'scrollping-github': 'https://github.com/ScrollPing/ScrollPing',
  'crashlab-demo': 'https://crashlab-codeolympics.onrender.com/', 'crashlab-github': 'https://github.com/Hrithik-Vish/CrashLab-CodeOlympics' };

const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync('projects.js', 'utf8'), ctx);
const projects = ctx.window.PROJECTS;
const strip = s => String(s).replace(/<[^>]+>/g, '');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ---- one neutral model, rendered twice (HTML and Markdown) ---- */
function steps(d) {
  const out = [];
  d.nodes.forEach(n => {
    if (n.divider) { out.push({ divider: n.divider }); return; }
    const st = n.planned ? 'planned, not built yet' : 'built';
    out.push({ text: `${n.title}${n.tag ? ' [' + n.tag + ']' : ''} (${st}): ${n.sub}${n.arrow ? ' Continues on: ' + n.arrow + '.' : ''}` });
    if (n.exit) out.push({ text: `Branch, ${n.exit.label}: ${n.exit.text}`, sub: true });
  });
  return out;
}
const projModel = projects.map(p => ({
  title: p.title, status: p.badge || 'complete', oneLiner: p.oneLiner,
  stack: p.tags.join(', '), stats: p.stats.map(s => `${s.value} ${s.label}`),
  simple: p.simple, technical: p.technical.map(strip), cs: p.caseStudy,
  shots: (p.gallery || []).map(g => g.alt || g.label),
  diagrams: (p.diagrams || []).map(d => ({ label: d.label + (d.tag ? ' (' + d.tag + ')' : ''), caption: d.caption, note: d.note, steps: steps(d) })),
  links: p.links.map(l => [l.label.replace(/\s*\u2197/, ''), links[l.contact]])
}));

function html() {
  const L = [];
  L.push('<noscript>', '<section id="plain-text-summary" aria-label="Plain-text summary">',
    '<h2>Plain-text summary of this portfolio</h2>',
    '<p>This section is a plain-text copy of the page for crawlers and tools that do not run JavaScript. It is shown only when JavaScript is off, and it matches the visible page. Summary last updated: ' + UPDATED + '.</p>',
    '<h3>Person</h3><ul>',
    `<li>Name: ${esc(person.name)}</li><li>Headline: ${esc(person.headline)}</li><li>Availability: ${esc(person.seeking)}</li>`,
    `<li>Latest: ${esc(person.latest)}</li><li>Running: ${esc(person.running)}</li><li>Currently solving: ${esc(person.solving)}</li>`,
    `<li>About: ${esc(person.about)}</li>`,
    `<li>Education: ${esc(person.education.degree)}, ${esc(person.education.school)}. ${esc(person.education.cgpa)}. ${esc(person.education.now)}.</li>`,
    `<li>Email: <a href="mailto:${person.email}">${person.email}</a></li><li>Phone: ${person.phone}</li>`,
    `<li>GitHub: <a href="${person.github}">${person.github}</a></li><li>LinkedIn: <a href="${person.linkedin}">${person.linkedin}</a></li>`,
    `<li>Resume (PDF): <a href="${person.resume}">${person.resume}</a></li></ul>`,
    '<h3>Skills</h3><ul>' + Object.entries(skills).map(([k, v]) => `<li>${k}: ${v.join(', ')}</li>`).join('') + '</ul>',
    '<h3>Achievements</h3><ul>' + achievements.map(a => `<li>${esc(a[0])}: ${esc(a[1])}</li>`).join('') + '</ul>',
    '<h3>Projects</h3>');
  projModel.forEach(p => {
    L.push(`<article><h4>${esc(p.title)}</h4><ul>`,
      `<li>Status: ${esc(p.status)}</li><li>Summary: ${esc(p.oneLiner)}</li><li>Stack: ${esc(p.stack)}</li>`,
      `<li>Key numbers: ${esc(p.stats.join('; '))}</li>`,
      `<li>Plain-language description: ${esc(p.simple)}</li>`,
      ...p.technical.map(t => `<li>Technical description: ${esc(t)}</li>`),
      `<li>Problem: ${esc(p.cs.problem)}</li><li>Constraint: ${esc(p.cs.constraint)}</li><li>Decision: ${esc(p.cs.decision)}</li><li>${p.cs.resultLabel === 'status' ? 'Status detail' : 'Result'}: ${esc(p.cs.result)}</li>`,
      ...p.links.map(l => `<li>${esc(l[0])}: <a href="${l[1]}">${l[1]}</a></li>`),
      ...p.shots.map(s => `<li>Image: ${esc(s)}</li>`), '</ul>');
    p.diagrams.forEach(d => {
      L.push(`<h5>Flowchart: ${esc(d.label)}</h5><p>${esc(d.caption)}${d.note ? ' ' + esc(d.note) : ''}</p><ol>`);
      d.steps.forEach(s => L.push(s.divider ? `<li>[${esc(s.divider)}]</li>` : `<li>${s.sub ? 'Branch: ' : ''}${esc(s.text.replace(/^Branch, /, ''))}</li>`));
      L.push('</ol>');
    });
    L.push('</article>');
  });
  L.push('</section>', '</noscript>');
  return L.join('\n');
}

function jsonld() {
  const person_ = { '@type': 'Person', '@id': SITE + '#person', name: person.name, url: SITE, email: 'mailto:' + person.email,
    jobTitle: 'Computer Engineering student', description: person.headline,
    affiliation: { '@type': 'CollegeOrUniversity', name: person.education.school }, sameAs: [person.github, person.linkedin],
    knowsAbout: [].concat(...Object.values(skills)) };
  const works = projects.map(p => ({ '@type': 'SoftwareSourceCode', name: p.title, description: p.oneLiner, author: { '@id': SITE + '#person' },
    codeRepository: links[p.links.find(l => /github/.test(l.contact)).contact], keywords: p.tags.join(', '),
    creativeWorkStatus: p.badge || 'complete' }));
  return '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': [person_, ...works] }, null, 2) + '\n</script>';
}

function md() {
  const M = [`# ${person.name}`, '', `> ${person.headline} ${person.seeking}`, '', `Portfolio: ${SITE}  `, `Summary last updated: ${UPDATED}`, '',
    '## Person', `- Latest: ${person.latest}`, `- Running: ${person.running}`, `- Currently solving: ${person.solving}`, `- About: ${person.about}`,
    `- Education: ${person.education.degree}, ${person.education.school}. ${person.education.cgpa}. ${person.education.now}.`,
    `- Email: ${person.email}`, `- Phone: ${person.phone}`, `- GitHub: ${person.github}`, `- LinkedIn: ${person.linkedin}`, `- Resume (PDF): ${person.resume}`, '',
    '## Skills', ...Object.entries(skills).map(([k, v]) => `- ${k}: ${v.join(', ')}`), '',
    '## Achievements', ...achievements.map(a => `- ${a[0]}: ${a[1]}`), '', '## Projects', ''];
  projModel.forEach(p => {
    M.push(`### ${p.title}`, `- Status: ${p.status}`, `- Summary: ${p.oneLiner}`, `- Stack: ${p.stack}`, `- Key numbers: ${p.stats.join('; ')}`,
      `- Plain-language description: ${p.simple}`, ...p.technical.map(t => `- Technical description: ${t}`),
      `- Problem: ${p.cs.problem}`, `- Constraint: ${p.cs.constraint}`, `- Decision: ${p.cs.decision}`, `- ${p.cs.resultLabel === 'status' ? 'Status detail' : 'Result'}: ${p.cs.result}`,
      ...p.links.map(l => `- ${l[0]}: ${l[1]}`), ...p.shots.map(s => `- Image: ${s}`), '');
    p.diagrams.forEach(d => {
      M.push(`#### Flowchart: ${d.label}`, `${d.caption}${d.note ? ' ' + d.note : ''}`, '');
      d.steps.forEach(s => M.push(s.divider ? `- [${s.divider}]` : (s.sub ? '  - ' : '- ') + s.text));
      M.push('');
    });
  });
  return M.join('\n');
}

let page = fs.readFileSync('index.html', 'utf8');
const block = (tag, body) => `<!-- ${tag}:START -->\n${body}\n<!-- ${tag}:END -->`;
const swap = (tag, body, anchor) => {
  const re = new RegExp(`<!-- ${tag}:START -->[\\s\\S]*?<!-- ${tag}:END -->`);
  page = re.test(page) ? page.replace(re, () => block(tag, body)) : page.replace(anchor, a => block(tag, body) + '\n' + a);
};
swap('AI-JSONLD', jsonld(), '</head>');
swap('AI-SUMMARY', html(), '</body>');
fs.writeFileSync('index.html', page);
fs.writeFileSync('llms.txt', md() + '\n');
console.log('index.html and llms.txt updated');
