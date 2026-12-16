// Builds the CV PDF in the site's style, from the same content as the site.
// Run: node _build/cv.mjs [--phone "+359 ..."] [--out path.pdf]
// The phone number is never stored here: pass it only for a private copy.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SITE_DIR = join(HERE, '..');
const arg = (n) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : ''; };
const PHONE = arg('--phone');
const OUT = resolve(arg('--out') || join(SITE_DIR, 'assets', 'cv', 'Ivan-Vasilev-CV.pdf'));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const SITE = 'https://d2fn1sca9d9k1w.cloudfront.net';
const EMAIL = 'ivan.st.vasilev@gmail.com';
const LINKEDIN = 'https://www.linkedin.com/in/ivan-vasilev-6b41721a4';

// Content comes from the site generator so the CV cannot drift from the site.
const src = readFileSync(join(HERE, 'build.mjs'), 'utf8');
const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const { PROJECTS, JOBS, SKILLS } = new Function(
  `${cut('const PROJECTS', 'const bySlug')}${cut('const JOBS', 'const CERTS')}${cut('const SKILLS', '/* ---------- Shell')}return { PROJECTS, JOBS, SKILLS };`
)();
const bySlug = Object.fromEntries(PROJECTS.map((p) => [p.slug, p]));

const PICK = ['mongodb-second-shard', 'mongodb-sharded-cluster-docker', 'ai-ami-rollout', '21tb-migration-to-aws', 'mysql-sla-slo', 'spring-boot-ci-cd', 'proxmox-home-lab'];
const FAMILIAR = 'Kubernetes, Proxmox, Azure, VMware vSphere, Graylog, Bacula';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const cert = (f, label) => `<a href="${SITE}/assets/certs/${f}.pdf">${label}</a>`;
const when = (w) => w.replace(' to now', ' – Present').replace(' to ', ' – ');

const I = {
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  phone: '<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  in: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5M8 8v.010M12 16v-5m0 2.500a2.500 2.500 0 0 1 5 0V16"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.500 2.500 3.500 5.500 3.500 9s-1 6.500-3.500 9c-2.500-2.500-3.500-5.500-3.500-9s1-6.500 3.500-9z"/>',
};
const ico = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

const contact = [
  ['pin', 'Sofia, Bulgaria'],
  ...(PHONE ? [['phone', PHONE]] : []),
  ['mail', `<a href="mailto:${EMAIL}">${EMAIL}</a>`],
  ['in', `<a href="${LINKEDIN}">LinkedIn profile</a>`],
  ['globe', `<a href="${SITE}/">Website</a>`],
];

const jobs = JOBS.map((j) => `
      <article class="job">
        <header><h3>${esc(j.full)}</h3><span class="when${j.now ? ' now' : ''}">${when(j.when)}</span></header>
        <p class="role">${esc(j.role)}<span> · ${j.place}</span></p>
        <ul>${j.duties.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
      </article>`).join('');

const projects = PICK.map((s) => `
      <li><b>${esc(bySlug[s].title)}</b><span>${esc(bySlug[s].short)}</span></li>`).join('');

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Ivan Vasilev CV</title>
<style>
@font-face { font-family: "Schibsted Grotesk"; src: url("${pathToFileURL(join(SITE_DIR, 'site/fonts/schibsted-grotesk-latin.woff2'))}") format("woff2"); font-weight: 400 900; }
@font-face { font-family: "JetBrains Mono"; src: url("${pathToFileURL(join(SITE_DIR, 'site/fonts/jetbrains-mono-latin.woff2'))}") format("woff2"); font-weight: 100 800; }
@page { size: A4; margin: 0; }
:root { --bg:#fff; --side:#f5f7f6; --line:#dde5e1; --line-2:#c6d2cc; --ink:#0d1512; --ink-2:#26332d; --muted:#52605a; --accent:#0b7a4b; --mint:#5fe3a1; --dark:#0a0e0c; --dark-2:#111714; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { width: 210mm; height: 296mm; overflow: hidden; background: var(--bg); color: var(--ink-2); font: 8.05pt/1.4 "Schibsted Grotesk", sans-serif; display: flex; flex-direction: column; }
a { color: inherit; text-decoration: none; }
ul { list-style: none; }
.mono { font-family: "JetBrains Mono", monospace; }

.top { background: var(--dark); color: #e6ece9; padding: 7mm 11mm 6.5mm; display: grid; grid-template-columns: 25mm 1fr auto; gap: 7mm; align-items: center; border-bottom: 1.2mm solid var(--mint); }
.top img { width: 25mm; height: 25mm; border-radius: 50%; object-fit: cover; box-shadow: 0 0 0 .7mm var(--dark), 0 0 0 1.3mm var(--mint); }
.top .role { font: 500 7.6pt "JetBrains Mono", monospace; color: var(--mint); margin-bottom: 1.5mm; }
.top h1 { font-size: 27pt; line-height: 1; font-weight: 600; letter-spacing: -.035em; color: #fff; }
.top h1 em { font-style: normal; color: var(--mint); }
.top p { margin-top: 2mm; max-width: 100mm; color: #c5d0cb; font-size: 8.2pt; line-height: 1.42; }
.contact { display: grid; gap: 2.1mm; font: 400 7.6pt "JetBrains Mono", monospace; color: #c5d0cb; }
.contact li { display: flex; gap: 2.4mm; align-items: center; }
.contact svg { width: 3.4mm; height: 3.4mm; flex: none; fill: none; stroke: var(--mint); stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.contact a { border-bottom: .2mm solid rgba(95,227,161,.5); }

.cols { flex: 1; display: grid; grid-template-columns: 1fr 63mm; min-height: 0; }
.main { padding: 5.5mm 8mm 0 11mm; }
.side { background: var(--side); border-left: .25mm solid var(--line); padding: 5.5mm 10mm 0 7mm; }
h2 { font: 500 6.9pt "JetBrains Mono", monospace; letter-spacing: .16em; text-transform: uppercase; color: var(--accent); display: flex; align-items: center; gap: 2.5mm; margin-bottom: 3mm; }
h2::after { content: ""; flex: 1; height: .25mm; background: var(--line-2); }
section + section { margin-top: 4.4mm; }

.job + .job { margin-top: 2.8mm; padding-top: 2.6mm; border-top: .25mm solid var(--line); }
.job header { display: flex; justify-content: space-between; align-items: baseline; gap: 4mm; }
.job h3 { font-size: 10.8pt; font-weight: 600; letter-spacing: -.02em; color: var(--ink); line-height: 1.15; }
.when { font: 400 6.9pt "JetBrains Mono", monospace; color: var(--muted); white-space: nowrap; }
.when.now { color: var(--accent); }
.when.now::before { content: ""; display: inline-block; width: 1.5mm; height: 1.5mm; border-radius: 50%; background: var(--accent); margin-right: 1.5mm; vertical-align: .05mm; }
.role { color: var(--accent); font-weight: 600; font-size: 8pt; margin: .2mm 0 1.2mm; }
.role span { color: var(--muted); font-weight: 400; }
.job li { position: relative; padding-left: 3.6mm; margin-top: .6mm; }
.job li::before { content: ""; position: absolute; left: 0; top: 1.7mm; width: 1.8mm; height: .3mm; background: var(--line-2); }

.proj li { padding-left: 3.2mm; border-left: .5mm solid var(--mint); margin-top: 1.7mm; }
.proj li:first-child { margin-top: 0; }
.proj b { color: var(--ink); font-weight: 600; letter-spacing: -.01em; }
.proj b::after { content: " – "; color: var(--accent); font-weight: 400; }

.tb li { padding: 1.2mm 0; border-top: .25mm solid var(--line-2); }
.tb li:first-child { border-top: 0; padding-top: 0; }
.tb b { display: block; color: var(--ink); font-size: 7.6pt; font-weight: 600; }
.tb span { color: var(--ink-2); font-size: 7.5pt; line-height: 1.35; }
.tb .fam b, .tb .fam span { color: var(--muted); }
.plain li { margin-top: 1.4mm; }
.plain li:first-child { margin-top: 0; }
.plain b { color: var(--ink); font-weight: 600; }
.plain small { display: block; color: var(--muted); font-size: 7.6pt; }
.links li { position: relative; padding-left: 3.4mm; margin-top: 1.5mm; }
.links li:first-child { margin-top: 0; }
.links li::before { content: ""; position: absolute; left: 0; top: 1.5mm; width: 1.5mm; height: 1.5mm; border-radius: 50%; background: var(--accent); opacity: .85; }
.links a { color: var(--accent); border-bottom: .2mm solid rgba(11,122,75,.4); }
</style></head>
<body>
  <div class="top">
    <img src="${pathToFileURL(join(SITE_DIR, 'assets/img/ivan.png'))}" alt="">
    <div>
      <p class="role">Site Reliability Engineer II</p>
      <h1>Ivan <em>Vasilev</em></h1>
      <p>I make systems reliable and keep them that way. SRE with 5+ years of experience in databases, monitoring and automation across on-prem, hybrid and AWS: MongoDB, MySQL and Linux. If I have to do something twice, I automate it.</p>
    </div>
    <ul class="contact">${contact.map(([i, t]) => `<li>${ico(i)}<span>${t}</span></li>`).join('')}</ul>
  </div>
  <div class="cols">
    <div class="main">
      <section><h2>Experience</h2>${jobs}
      </section>
      <section><h2>Selected projects</h2>
        <ul class="proj">${projects}
        </ul>
      </section>
    </div>
    <aside class="side">
      <section><h2>Toolbox</h2>
        <ul class="tb">${SKILLS.map(([k, v]) => `
          <li><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join('')}
          <li class="fam"><b>Also familiar with</b><span>${FAMILIAR}</span></li>
        </ul>
      </section>
      <section><h2>Education</h2>
        <ul class="plain">
          <li><b>Technical University of Sofia</b><small>Two years of study</small></li>
          <li><b>TUES</b><small>Technology school, electronic systems, with TU Sofia</small></li>
        </ul>
      </section>
      <section><h2>Training</h2>
        <ul class="links">
          <li>${cert('architecting-on-aws', 'Architecting on AWS')}</li>
          <li>${cert('aws-technical-essentials', 'AWS Technical Essentials')}</li>
          <li>${cert('aws-security-fundamentals', 'AWS Security Fundamentals')}</li>
          <li>Fortinet ${cert('fortinet-nse-1', 'NSE 1')} · ${cert('fortinet-nse-2', 'NSE 2')} · ${cert('fortinet-nse-3', 'NSE 3')}</li>
          <li>${cert('cisco-learning-transcript', 'Cisco Learning Transcript')}</li>
        </ul>
      </section>
      <section><h2>Learning</h2>
        <ul class="plain"><li><b>AWS architecture</b><small>From the course to real designs</small></li><li><b>Kubernetes</b><small>From the basics up, in my home lab</small></li></ul>
      </section>
      <section><h2>Languages</h2>
        <ul class="plain"><li><b>Bulgarian</b> · native</li><li><b>English</b> · professional</li></ul>
      </section>
      <section><h2>Portfolio</h2>
        <ul class="links"><li><a href="${SITE}/">Projects, diagrams &amp; certificates</a></li></ul>
      </section>
    </aside>
  </div>
</body></html>`;

const htmlPath = join('/tmp', `ivan-cv-${process.pid}.html`);
writeFileSync(htmlPath, html);
execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--print-to-pdf-no-header', `--print-to-pdf=${OUT}`, pathToFileURL(htmlPath).href], { stdio: 'ignore' });
console.log('wrote', OUT);
