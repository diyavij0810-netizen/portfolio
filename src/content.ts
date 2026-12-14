// ---------------------------------------------------------------------------
// Single source of truth for all copy on the site — edit this file to update
// the portfolio; every component just reads from here.
// ---------------------------------------------------------------------------

export const profile = {
  name: 'Diya Vij',
  role: 'Business & Operations',
  // giant split display text around the character in the hero
  heroTop: 'Business',
  heroBottom: 'Operations',
  heroEyebrow: 'Founders’ Office',
  headline: 'I am Diya Vij — I run the operations founders don’t have time to.',
  tagline:
    'Business- and operations-focused, pursuing a PGP in Sports Management at Masters’ Union, with hands-on experience across founder operations, vendor negotiations, client relationships, sponsorships and brand campaigns.',
  location: { city: 'Gurugram', country: 'India', lat: '28.4595° N', lng: '77.0266° E', tz: 'Asia/Kolkata' },
  baseCamp: { city: 'Bengaluru', country: 'India', lat: '12.9716° N', lng: '77.5946° E', tz: 'Asia/Kolkata' },
  email: 'diya.vij2027@mastersunion.org',
  phone: '+91 9422801506',
  socials: [
    { label: 'LinkedIn', href: 'https://linkedin.com/in/diya-vij-670306246' },
  ],
}

export const nav = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#work' },
  { label: 'Contact', href: '#contact' },
]

export const sectionIndex = [
  { id: '01', label: 'Home', href: '#home' },
  { id: '02', label: 'About', href: '#about' },
  { id: '03', label: 'Skills', href: '#stack' },
  { id: '04', label: 'Experience', href: '#experience' },
  { id: '05', label: 'Projects', href: '#work' },
  { id: '06', label: 'Contact', href: '#contact' },
]

export const manifesto = [
  'Operations is a craft.',
  'Make the chaos invisible.',
  'Relationships over transactions —',
  'until transactions need relationships.',
  'Plan. Negotiate. Deliver.',
]

export const about = {
  heading: 'A bit about how I work.',
  manifestoTitle: 'Summary',
  manifestoBody:
    'Business- and operations-focused professional pursuing a PGP in Sports Management at Masters’ Union, with experience working directly with founders on day-to-day operations, vendor negotiations and client relationships. Brings entrepreneurial and leadership experience across sponsorships, partnerships and cross-functional execution.',
  methodsTitle: 'Methods',
  methods: ['Onboard', 'Coordinate', 'Negotiate', 'Execute', 'Retain'],
  bodyTitle: 'Education',
  body:
    'PGP in Sports Management, Masters’ Union (2026–Present) — B.Com (Honours), SVKM’s NMIMS, CGPA 2.32/4 (2022–2025) — CBSE Class XII, Centre Point School, 85.4% (2020–2022) — CBSE Class X, Bhavan’s B P Vidya Mandir, 86.5% (2019–2020).',
  collaborationsTitle: 'Worked With',
  collaborations: ['AURM', 'Batra & Batra, CAs', 'Taaswiq Marketing Club', 'Riwaayat Cultural Committee', 'Meta Fraternity'],
}

export const stack = [
  'Client Management', 'Vendor Negotiation', 'Stakeholder Management', 'Financial Reporting',
  'Digital & Social Media Marketing', 'Brand & Creative Strategy', 'Campaigns', 'Sponsorships',
  'Events', 'Canva', 'MS Excel', 'PowerPoint',
]

export const services = {
  heading: 'What I Do',
  sheetLabel: 'Sheet 01 of 01',
  drawingNo: 'DWG-DIYAVIJ-001',
  layer: 'Layer: Operations',
  items: [
    { n: '01', title: 'Operations & Client Management', body: 'Onboarding clients and running day-to-day operations directly with founders and co-founders, resolving issues in real time.' },
    { n: '02', title: 'Vendor Negotiation & Cost Optimisation', body: 'Coordinating vendor negotiations for production and services — delivered a ₹4 Lakh reduction in per-machine cost.' },
    { n: '03', title: 'Sponsorships & Partnerships', body: 'Driving sponsor acquisition through a repeatable cold-outreach framework, and managing relationships post-signing.' },
    { n: '04', title: 'Brand & Creative Strategy', body: 'Owning brand strategy and creative direction across integrated campaigns and on-ground activations.' },
    { n: '05', title: 'Events & Campaign Execution', body: 'Planning and executing event logistics, launch campaigns and cross-functional promotional work end-to-end.' },
  ],
}

export const capabilities = [
  {
    title: 'Operations & Client Relations',
    tagline: 'Keeping the day-to-day running without the founders noticing.',
    bullets: ['Client onboarding', 'Vendor negotiation', 'Process coordination', 'Real-time issue resolution'],
  },
  {
    title: 'Sponsorships & Partnerships',
    tagline: 'Turning cold outreach into signed, renewed relationships.',
    bullets: ['Sponsor acquisition', 'Cold-outreach frameworks', 'Relationship management', 'Renewals & activations'],
  },
  {
    title: 'Brand & Marketing',
    tagline: 'Content and campaigns that drive real turnout.',
    bullets: ['Social media strategy', 'Content & campaigns', 'Creative direction', 'Digital marketing'],
  },
  {
    title: 'Events & Execution',
    tagline: 'From plan to on-ground delivery, cross-functionally.',
    bullets: ['Event logistics', 'Cross-functional coordination', 'On-ground activation', 'Launch campaigns'],
  },
]

export const recognition = [
  { org: 'Bloomberg Market Concepts & ESG Certification', count: '2023' },
  { org: 'Perfora One-Day Challenge — Top 10 of 80', count: '2026' },
  { org: 'Nivia × Huddle Jersey Campaign — Runner-Up', count: '2026' },
  { org: 'One8 One-Day Challenge — Top 8 of 80', count: '2026' },
]

export const projects = [
  {
    n: '01',
    title: 'Role.via',
    tags: ['Product', 'Interview Prep'],
    blurb: 'Conceptualised and developed an interview-preparation app enabling users to practice through mock interviews and structured practice.',
    href: '#',
  },
  {
    n: '02',
    title: 'Nivia × Huddle Jersey Launch',
    tags: ['Campaign', 'Runner-Up'],
    blurb: 'Co-created the official Indian football jersey launch campaign with Huddle, a turf slot-booking app, built around a free Nivia jersey giveaway.',
    href: '#',
  },
  {
    n: '03',
    title: 'Perfora — One-Day Challenge',
    tags: ['Strategy', 'Top 10/80'],
    blurb: 'Solved a live sales problem presented by Perfora’s co-founder, finishing in the top 10 of 80 teams.',
    href: '#',
  },
  {
    n: '04',
    title: 'Dropshipping Venture',
    tags: ['D2C', '₹3–4L Revenue'],
    blurb: 'Ran a dropshipping store across cutlery, bags and Indian aesthetic products, driven by Meta ads, in a 60-team competition.',
    href: '#',
  },
  {
    n: '05',
    title: 'One8 — One-Day Challenge',
    tags: ['Strategy', 'Top 8/80'],
    blurb: 'Selected among the top 8 of 80 teams in the one-day challenge organised by One8, Virat Kohli’s sportswear brand.',
    href: '#',
  },
]

export const statusTicker = `UNIT ${profile.name.replace(/\s+/g, '_').toUpperCase()}_01 — SIGNAL ACQUIRED — PORTFOLIO ONLINE — STATUS: OPEN TO FOUNDERS' OFFICE & OPERATIONS ROLES —`
