// ---------------------------------------------------------------------------
// Every word on the site lives here. Components only read from this file.
// ---------------------------------------------------------------------------

export const profile = {
  name: 'Diya Vij',
  wordmark: 'DIYA VIJ',
  monogram: 'DV',
  unitId: 'DV-2027',
  role: 'Business & Operations',
  email: 'diya.vij2027@mastersunion.org',
  phone: '+91 9422801506',
  linkedin: 'https://linkedin.com/in/diya-vij-670306246',
  summary:
    'Business- and operations-focused professional pursuing a PGP in Sports Management at Masters’ Union, with experience working directly with founders on day-to-day operations, vendor negotiations and client relationships. Brings entrepreneurial and leadership experience across sponsorships, partnerships and cross-functional execution.',
}

export const hero = {
  eyebrow: 'Founders’ Office',
  top: 'Business',
  bottom: 'Operations',
  ticker: '[ Signal acquired ] // Gurugram — Open to Founders’ Office & operations roles',
}

// Two-beat manifesto, mirroring the reference's "don't / make" pair.
export const manifestoA = { lead: 'I don’t', middle: 'chase', punch: 'Chaos.' }
export const manifestoB = { lead: 'I make', punch: 'Chaos', middle: 'run like', end: 'Clockwork.' }

export const collaborations = {
  lead: 'Work worth',
  middle: 'putting my',
  punch: 'Name on.',
  orgs: [
    'AURM', 'Masters’ Union', 'SVKM’s NMIMS', 'Batra & Batra', 'Taaswiq', 'Riwaayat',
    'Meta Fraternity', 'Vicco', 'Nivia', 'Huddle', 'Perfora', 'One8', 'Nakhra',
  ],
}

export const aboutBeat = { lead: 'I', sep: '✦', mid: 'am', punch: 'Diya Vij', cta: 'Tap to open dossier' }

export const dossier = {
  seal: 'DIYA VIJ — BUSINESS & OPERATIONS — FOUNDERS’ OFFICE — PGP SPORTS MANAGEMENT — ',
  manifesto: {
    title: 'Manifesto',
    big: 'I work where operations, partnerships and brand meet — the part of the business that keeps everything else moving.',
    small: 'Founder-side execution: onboarding, vendors, sponsors, campaigns, events.',
  },
  methods: {
    title: 'Methods',
    big: 'Onboard. Coordinate. Negotiate. Execute. Retain.',
    small: profile.summary,
  },
  statement: 'I don’t chase chaos. I make chaos run like clockwork.',
  education: [
    { what: 'PGP in Sports Management', where: 'Masters’ Union, Gurugram', when: '2026 — Present' },
    { what: 'B.Com (Honours)', where: 'SVKM’s NMIMS, Bengaluru · CGPA 2.32/4', when: '2022 — 2025' },
    { what: 'CBSE Class XII — 85.4%', where: 'Centre Point School, Nagpur', when: '2020 — 2022' },
    { what: 'CBSE Class X — 86.5%', where: 'Bhavan’s B P Vidya Mandir, Nagpur', when: '2019 — 2020' },
  ],
  awards: [
    { org: 'Masters’ Union × Nivia', what: 'Jersey launch campaign — Runner-up', count: 'x01' },
    { org: 'Perfora One-Day Challenge', what: 'Top 10 of 80 teams', count: 'x01' },
    { org: 'One8 One-Day Challenge', what: 'Top 8 of 80 teams', count: 'x01' },
    { org: 'Bloomberg', what: 'Market Concepts & ESG certified', count: 'x01' },
    { org: 'Science Olympiad', what: 'Rank 2 of 400+', count: 'x01' },
    { org: 'Rotary — City badminton', what: 'Girls’ singles winner', count: 'x01' },
  ],
  learning: 'Google — Fundamentals of Digital Marketing (in progress)',
}

export const cities = [
  {
    code: 'GGN', name: 'Gurugram', line: 'Headquarters. Classes by day, briefs by night.',
    lat: '28.5°N', lon: '77.0°E', zone: 'UTC+5:30', tz: 'Asia/Kolkata',
  },
  {
    code: 'BLR', name: 'Bengaluru', line: 'Base camp. Where the operations playbook was written.',
    lat: '13.0°N', lon: '77.6°E', zone: 'UTC+5:30', tz: 'Asia/Kolkata',
  },
]

export const dome = { label: 'Where', note: 'Our world: where the work happens' }

export const works = {
  ribbon: 'Selected works',
  meta: ['05 // 2023—2026', 'WORK // DV'],
  items: [
    { title: 'Role.via', type: 'Product // Interview prep app', stat: 'Concept → build', hue: '#b4ff39' },
    { title: 'Nivia × Huddle', type: 'Campaign // Jersey launch', stat: 'Runner-up', hue: '#ff6b3d' },
    { title: 'Perfora', type: 'Live challenge // Sales strategy', stat: 'Top 10 / 80', hue: '#7ad7ff' },
    { title: 'One8', type: 'Live challenge // Brand strategy', stat: 'Top 8 / 80', hue: '#f4f4f5' },
    { title: 'Dropshipping venture', type: 'D2C // Meta ads', stat: '₹3–4L revenue', hue: '#ffd23d' },
    { title: 'Brand & pricing research', type: 'Academic research // NMIMS', stat: '2 studies', hue: '#c39bff' },
    { title: 'Nakhra & startups', type: 'Freelance // Social & creative', stat: '15+ projects', hue: '#ff7ac8' },
  ],
}

export const capabilities = {
  dwg: 'DV-2026-CP',
  groups: [
    {
      layer: 'L1 // Core // the operations',
      title: ['Operations', '& Clients'],
      line: 'Founder-side execution. Onboarding, day-to-day operations and real-time fixes across teams and vendors.',
      items: ['Client onboarding & retention', 'Vendor negotiation — ₹4L/machine saved', 'Stakeholder coordination', 'Financial records & invoicing'],
    },
    {
      layer: 'L2 // Network // the partners',
      title: ['Sponsorships', '& Partners'],
      line: 'Cold outreach turned into signed partners, then looked after long after the contract.',
      items: ['15+ corporate sponsorships, incl. Vicco', 'Cold-outreach frameworks', 'Post-signing relationship management', 'Partnership activations'],
    },
    {
      layer: 'L3 // Signal // the brand',
      title: ['Brand', '& Marketing'],
      line: 'Creative direction and content that moves people from scrolling to showing up.',
      items: ['10+ integrated campaigns', 'Social media management', 'Brand & creative strategy', 'Canva · Excel · PowerPoint'],
    },
    {
      layer: 'L4 // Ground // the events',
      title: ['Events', '& Execution'],
      line: 'Plans that survive contact with the real world: logistics, activations and launch days.',
      items: ['30+ activations', '1,000+ event registrations', 'Cross-functional logistics', 'On-ground campaign activation'],
    },
  ],
  tests: [
    { name: 'Eyes', img: '/media/visor-eyes.webp' },
    { name: 'Smile', img: '/media/visor-smile.webp' },
    { name: 'Hello', img: '/media/visor-hello.webp' },
    { name: 'Heart', img: '/media/visor-heart.webp' },
  ],
}

export const experience = {
  line: [
    { tag: 'AURM', role: 'Customer Success Manager · Operations', note: 'Ran day-to-day operations with the founders; cut per-machine cost by ₹4L through vendor negotiation.', where: 'Bengaluru' },
    { tag: 'TAASWIQ', role: 'Head of Creatives · Marketing Club, NMIMS', note: '15+ sponsorships incl. Vicco; 10+ campaigns, 30+ activations, 1,000+ registrations.', where: 'Bengaluru' },
    { tag: 'META FRAT.', role: 'Social Media Lead · Masters’ Union', note: 'End-to-end social media management for the fraternity.', where: 'Gurugram' },
    { tag: 'RIWAAYAT', role: 'Executive Member · Cultural Committee, NMIMS', note: 'Organised and promoted 5+ cultural events; ran cross-functional logistics.', where: 'Bengaluru' },
    { tag: 'BATRA & BATRA', role: 'Accounting Intern · Chartered Accountants', note: 'Invoice management and ledger reconciliation; fewer discrepancies.', where: 'Nagpur' },
    { tag: 'COMMUNITY', role: 'Volunteer · Community service initiative', note: 'Messaging and on-ground activation for outreach and awareness drives.', where: 'Nagpur' },
  ],
  end: 'End of the line — hire me',
  card: {
    eyebrow: 'Open seat',
    title: 'You',
    hold: 'Hold to connect',
    body: 'Open to Founders’ Office, business operations, partnerships and brand roles. Fast on the ground, calm under pressure.',
    badge: 'Available',
    big: ['Chaos', 'in your calendar?', 'I bring', 'clockwork.'],
    stat: '2026',
  },
}

export const contact = {
  title: 'Initialize a conversation',
  intro: 'Tell me about the role, the team and what needs fixing first. Or skip the form and reach me at',
  scopes: ['Founders’ Office', 'Business Operations', 'Partnerships & Sponsorships', 'Brand & Marketing', 'Events & Campaigns', 'Internship'],
  footer: {
    line: 'Business & operations — PGP Sports Management, Masters’ Union',
    sitemap: ['Home', 'About', 'Work', 'Experience'],
    based: ['Gurugram, India', 'Bengaluru, India'],
  },
}
