/**
 * Centralized portfolio content for Ashfak Inan.
 */

export interface Capability {
  index: string;
  title: string;
  summary: string;
  deliverables: string;
}

export interface ProjectScreen {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  variant:
    | 'baayan-pipeline'
    | 'baayan-card'
    | 'titan-workout'
    | 'titan-calories'
    | 'porikha-mcq'
    | 'porikha-weakness'
    | 'store-shop'
    | 'store-admin'
    | 'edtech-portal'
    | 'edtech-routine'
    | 'gym-plans'
    | 'gym-booking';
  highlights: string[];
}

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface ProjectCaseStudy {
  id: string;
  index: string;
  title: string;
  doorLabel: string;
  discipline: string;
  year: string;
  role: string;
  client: string;
  tagline: string;
  doorSummary: string;
  accent: 'amber' | 'blue';
  problem: string;
  built: string;
  result: string;
  deliverables: string[];
  stack: string[];
  metrics: ProjectMetric[];
  liveUrl?: string;
  liveLabel?: string;
  screens: ProjectScreen[];
}

export interface ExperienceEntry {
  id: string;
  year: string;
  period: string;
  role: string;
  organization: string;
  location: string;
  summary: string;
  focus: string[];
}

export interface SocialLink {
  label: string;
  href: string;
}

export const PORTFOLIO_PROFILE = {
  wordmark: 'Inan',
  fullName: 'Ashfak Inan',
  greeting: "Hi, I'm Inan.",
  kicker: 'Independent Product Designer & Engineer · Nivanto',
  roles: [
    'Automation for faster repetitive processes',
    'Websites that drive sales',
    'Brand identity for recognition',
  ],
  heroLead:
    'I partner with founders and ambitious businesses to design interfaces that feel effortless, automate repetitive workflows, and ship digital products built to last.',
  portraitSrc: '/assets/aistudio/blue_blazer_pic_for_portfolio_d523c6e5.jpeg',
  portraitAlt: 'Portrait of Ashfak Inan wearing a navy blue blazer and white shirt',
  portraitCaption: 'Ashfak Inan',
  portraitSubcaption: 'Design · Automation · Web',
  availability: 'Available for select projects',
  location: 'Chattogram, Bangladesh · Working worldwide',
  email: 'ashfakinan26@gmail.com',
  whatsappNumber: '8801898930499',
  whatsappDisplay: '+880 1898-930499',
  whatsappUrl: 'https://wa.me/8801898930499',
  whatsappPrefill: "Hi Inan, I'd love to discuss a new project with you.",
  nivantoUrl: 'https://nivanto.vercel.app',
  copyrightYear: '2026',
  aboutHeadline: 'Craft that bridges clear strategy and crisp execution.',
  aboutParagraphs: [
    'Most digital products lose momentum between a promising idea and the shipped build. I work across design, automation, and engineering — shaping the visual architecture, automating busywork, and launching fast, responsive websites and web apps.',
    'From self-running AI publishing pipelines to student exam platforms and conversion-focused business websites, my focus stays the same: remove friction, sharpen clarity, and make every experience feel unmistakable.',
  ],
  aboutStats: [
    { value: '6', label: 'Featured builds across AI, EdTech & Web' },
    { value: '100%', label: 'Direct collaboration from brief to live' },
    { value: '0', label: 'Manual steps inside BAAYAN pipeline' },
  ],
};

export const CAPABILITIES: Capability[] = [
  {
    index: '01',
    title: 'AI Automation & Pipelines',
    summary:
      'Self-running systems that research, draft, format, and publish content or streamline repetitive team workflows on schedule.',
    deliverables: 'Workflow automation · Fact-checked pipelines · Scheduled publishing',
  },
  {
    index: '02',
    title: 'Web Apps & Product UI',
    summary:
      'Responsive, fast-loading applications crafted with clean architecture, expressive motion, and intuitive user journeys.',
    deliverables: 'React & TypeScript · AI features · Interactive dashboards',
  },
  {
    index: '03',
    title: 'EdTech & Business Platforms',
    summary:
      'Structured platforms for coaching centers, gyms, and local stores—built so owners manage content easily while users act fast.',
    deliverables: 'Student portals · E-commerce · Pricing & booking flows',
  },
  {
    index: '04',
    title: 'Visual Direction & Branding',
    summary:
      'Cohesive typographic identities, editorial art direction, and launch-ready digital presence through Nivanto.',
    deliverables: 'Visual identity · Launch sites · Conversion polish',
  },
];

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'baayan-automation',
    index: '01',
    title: 'BAAYAN',
    doorLabel: 'BAAYAN',
    discipline: 'Automation',
    year: '2026',
    role: 'System Architect & Builder',
    client: 'Self-Running Media Pipeline',
    tagline:
      'A fully automated news pipeline that collects, verifies, designs, and publishes—zero manual work.',
    doorSummary:
      'Proves AI automation can replace multiple roles in a publishing workflow: collecting news, writing fact-checked cards, designing visuals, and posting to Facebook & Instagram on schedule.',
    accent: 'amber',
    problem:
      "Prove AI automation can replace multiple people's jobs — collecting, writing, designing, posting — without manual work.",
    built:
      'Fully automated pipeline — collects news → writes fact-checked cards → designs them → posts to Facebook + Instagram, on schedule, zero manual work.',
    result: 'Live at baayan-omega.vercel.app',
    deliverables: [
      'Automated news collection & filtering',
      'Fact-checked card writing & visual generation',
      'Scheduled Facebook + Instagram publishing',
    ],
    stack: ['AI Agents', 'Automation', 'Node.js', 'Social APIs', 'Card Templates'],
    metrics: [
      { value: '0', label: 'Manual steps required' },
      { value: '2', label: 'Platforms: Facebook & Instagram' },
      { value: 'Live', label: 'Deployed at baayan-omega.vercel.app' },
    ],
    liveUrl: 'https://baayan-omega.vercel.app/',
    liveLabel: 'Visit live app',
    screens: [
      {
        id: 'baayan-1',
        eyebrow: 'Pipeline Architecture',
        title: 'Four roles compressed into one scheduled run',
        description:
          'Every cycle pulls fresh stories, verifies key facts, composes branded visual cards, and schedules direct social distribution with zero manual touch.',
        variant: 'baayan-pipeline',
        highlights: [
          'Collects and deduplicates breaking news automatically',
          'Generates concise, fact-checked card copy',
          'Publishes directly to Facebook & Instagram on schedule',
        ],
      },
      {
        id: 'baayan-2',
        eyebrow: 'Automated Output',
        title: 'Consistent visual cards ready for both feeds',
        description:
          'Brand typography, safe margins, and hierarchy stay locked across every generated edition without a designer opening an editor.',
        variant: 'baayan-card',
        highlights: [
          'Template-driven card composition on every trigger',
          'Readable mobile hierarchy for rapid scrolling',
          'Live web experience at baayan-omega.vercel.app',
        ],
      },
    ],
  },
  {
    id: 'titan-os',
    index: '02',
    title: 'Titan OS',
    doorLabel: 'Titan OS',
    discipline: 'Fitness Web App',
    year: '2026',
    role: 'Product Designer & Developer',
    client: 'Titan OS',
    tagline:
      'An AI-powered home training coach, daily progress tracker, and calorie companion.',
    doorSummary:
      'Generates custom workout plans in one click, tracks daily progress, adapts exercises when issues arise, and logs calories with AI.',
    accent: 'blue',
    problem:
      'People want to train at home without a trainer but struggle to stay consistent or build proper plans.',
    built:
      'AI generates custom workout plans in one click, tracks daily progress, AI trainer adjusts exercises if issues arise, plus AI-powered calorie tracker.',
    result: 'Live at titanos-ivory.vercel.app',
    deliverables: [
      'One-click AI workout plan generator',
      'Adaptive AI trainer & daily progress log',
      'AI-powered calorie tracking flow',
    ],
    stack: ['React', 'TypeScript', 'AI Integration', 'Tailwind CSS', 'Vercel'],
    metrics: [
      { value: '1', label: 'Click to generate a custom plan' },
      { value: 'AI', label: 'Trainer adjusts exercises dynamically' },
      { value: 'Live', label: 'Deployed at titanos-ivory.vercel.app' },
    ],
    liveUrl: 'https://titanos-ivory.vercel.app/',
    liveLabel: 'Visit live app',
    screens: [
      {
        id: 'titan-1',
        eyebrow: 'One-Click Coaching',
        title: 'Custom home workouts built around your body',
        description:
          'Set your goal and equipment once—Titan OS creates a structured session immediately and adapts movements whenever soreness or constraints come up.',
        variant: 'titan-workout',
        highlights: [
          'Instant tailored workout generation',
          'Real-time exercise swap suggestions via AI trainer',
          'Clean daily check-offs that reinforce consistency',
        ],
      },
      {
        id: 'titan-2',
        eyebrow: 'Nutrition & Progress',
        title: 'AI calorie logging paired with training rhythm',
        description:
          'Track meals alongside daily workout completion so energy intake and training stay aligned without tedious manual spreadsheets.',
        variant: 'titan-calories',
        highlights: [
          'Fast AI-assisted meal and calorie estimation',
          'Daily target breakdown in one calm card',
          'Designed for quick mobile check-ins at home',
        ],
      },
    ],
  },
  {
    id: 'porikha',
    index: '03',
    title: 'Porikha',
    doorLabel: 'Porikha',
    discipline: 'EdTech / Exam Prep',
    year: '2026',
    role: 'Product Designer & Developer',
    client: 'Porikha',
    tagline:
      'Focused HSC board and admission MCQ practice with AI weakness tracking and Battle Mode.',
    doorSummary:
      'Covers Physics, Chemistry, Higher Math and more with real board/admission questions, streaks, AI weakness insights, and head-to-head battles against friends.',
    accent: 'amber',
    problem:
      'Students need focused MCQ practice for HSC board and admission-level questions, with better feedback than static question banks.',
    built:
      'MCQ practice covering Physics, Chemistry, Higher Math and more — real board/admission questions, AI weakness tracker, streak system, Battle Mode vs friends.',
    result: 'Live at porikkha-beta.vercel.app',
    deliverables: [
      'Board & admission MCQ practice engine',
      'AI weakness tracker & daily streak system',
      'Real-time Battle Mode vs friends',
    ],
    stack: ['React', 'TypeScript', 'AI Analytics', 'Tailwind CSS', 'Vercel'],
    metrics: [
      { value: '3+', label: 'Core HSC subjects & more' },
      { value: '1v1', label: 'Battle Mode against friends' },
      { value: 'Live', label: 'Beta at porikkha-beta.vercel.app' },
    ],
    liveUrl: 'https://porikkha-beta.vercel.app/',
    liveLabel: 'Visit live beta',
    screens: [
      {
        id: 'porikha-1',
        eyebrow: 'MCQ Practice & Battle Mode',
        title: 'Active exam drills that feel engaging',
        description:
          'Practice real Physics, Chemistry, and Higher Math board and admission questions solo or challenge friends head-to-head in Battle Mode.',
        variant: 'porikha-mcq',
        highlights: [
          'Instant feedback on every MCQ attempt',
          'Subject tabs spanning HSC core topics',
          'Streak tracking that keeps revision consistent',
        ],
      },
      {
        id: 'porikha-2',
        eyebrow: 'AI Weakness Tracker',
        title: 'Spot weak chapters before exam day',
        description:
          'Instead of static answer keys, Porikha highlights which topics need review most so students focus study time where it counts.',
        variant: 'porikha-weakness',
        highlights: [
          'Topic-level accuracy snapshots across sessions',
          'Pinpoints recurring board question mistakes',
          'Guides focused revision right before exams',
        ],
      },
    ],
  },
  {
    id: 'clothing-store',
    index: '04',
    title: 'Clothing Store',
    doorLabel: 'Storefront',
    discipline: 'E-Commerce',
    year: '2025',
    role: 'Web Designer & Developer',
    client: 'Inafy Concept Demo',
    tagline:
      'A clean online storefront where local clothing owners manage inventory effortlessly.',
    doorSummary:
      'Lets store owners add and remove products themselves with zero backend complexity, while customers browse collections and order directly.',
    accent: 'blue',
    problem:
      'Local clothing businesses need an easy way to sell online without complex backend management.',
    built:
      'Store owner can add/remove products themselves; customers browse and order directly.',
    result: 'Live demo at inafy-cloathing-mockupweb.vercel.app',
    deliverables: [
      'Clean browsing & direct order storefront',
      'Simple owner add/remove product controls',
      'Mobile-first shopping flow',
    ],
    stack: ['React', 'Tailwind CSS', 'Client Catalog State', 'Vercel'],
    metrics: [
      { value: '2', label: 'Simple flows: owner & shopper' },
      { value: 'Direct', label: 'Straightforward browse-to-order path' },
      { value: 'Demo', label: 'Live at inafy-cloathing-mockupweb' },
    ],
    liveUrl: 'https://inafy-cloathing-mockupweb.vercel.app/',
    liveLabel: 'View live demo',
    screens: [
      {
        id: 'store-1',
        eyebrow: 'Customer Storefront',
        title: 'Simple browsing built for direct orders',
        description:
          'Customers scan arrivals, inspect sizing and prices cleanly, and place orders without cluttered multi-step checkout traps.',
        variant: 'store-shop',
        highlights: [
          'Crisp product grid tuned for mobile shoppers',
          'Clear pricing and quick order call-to-action',
          'Zero visual distraction from the garments',
        ],
      },
      {
        id: 'store-2',
        eyebrow: 'Owner Controls',
        title: 'Add or remove products without a complex backend',
        description:
          'Built specifically for local business owners who want to keep collections current in seconds from any device.',
        variant: 'store-admin',
        highlights: [
          'One-panel catalog management for owners',
          'Instant add and remove actions',
          'No technical training required',
        ],
      },
    ],
  },
  {
    id: 'edtech-coaching',
    index: '05',
    title: 'Ed-Tech Website',
    doorLabel: 'Coaching',
    discipline: 'Coaching Platform',
    year: '2025',
    role: 'Web Designer & Developer',
    client: 'Coaching Center Demo',
    tagline:
      'A central digital hub uniting student login, course access, class routines, and exams.',
    doorSummary:
      'Organizes classes, online course access, routines, and exam management in one clear platform built for coaching centers.',
    accent: 'blue',
    problem:
      'Coaching centers need a central platform to manage classes, exams, and student access online.',
    built:
      'Student login, online course access, class routines, exam management.',
    result: 'Live demo at couchingcentermockup.vercel.app',
    deliverables: [
      'Student login & course access portal',
      'Weekly class routine organizer',
      'Central exam management workflow',
    ],
    stack: ['React', 'Tailwind CSS', 'Portal UI', 'Vercel'],
    metrics: [
      { value: '4', label: 'Core modules unified in one portal' },
      { value: '1', label: 'Central hub for students & staff' },
      { value: 'Demo', label: 'Live at couchingcentermockup' },
    ],
    liveUrl: 'https://couchingcentermockup.vercel.app/',
    liveLabel: 'View live demo',
    screens: [
      {
        id: 'edtech-1',
        eyebrow: 'Student Portal',
        title: 'Courses and login without scattered links',
        description:
          'Students sign in to reach enrolled courses, lecture notices, and upcoming assessments from a single organized dashboard.',
        variant: 'edtech-portal',
        highlights: [
          'Dedicated student login access point',
          'Direct entry into enrolled subject courses',
          'Clean layout built for phones and desktops',
        ],
      },
      {
        id: 'edtech-2',
        eyebrow: 'Routines & Exams',
        title: 'Keep batches aligned on every class and test',
        description:
          'Structured weekly routines and clear exam schedules keep students, parents, and instructors on the same page.',
        variant: 'edtech-routine',
        highlights: [
          'Batch-wise class timetable layout',
          'Exam dates surfaced clearly before test week',
          'Reduces repetitive schedule inquiries',
        ],
      },
    ],
  },
  {
    id: 'gym-website',
    index: '06',
    title: 'Gym Website',
    doorLabel: 'Gym Web',
    discipline: 'Fitness Business',
    year: '2025',
    role: 'Web Designer & Developer',
    client: 'Fitness Studio Demo',
    tagline:
      'A conversion-focused gym presence featuring membership tiers and trainer booking.',
    doorSummary:
      'Presents membership pricing clearly and lets prospective members book personal trainers online in moments.',
    accent: 'amber',
    problem:
      'Gyms need an online presence showing membership options and letting people book trainers easily.',
    built: 'Membership pricing display and trainer booking functionality.',
    result: 'Live demo at gymmockups.vercel.app',
    deliverables: [
      'Clear membership pricing comparison',
      'Online trainer booking flow',
      'Bold athletic visual presence',
    ],
    stack: ['React', 'Tailwind CSS', 'Responsive UI', 'Vercel'],
    metrics: [
      { value: '3', label: 'Membership tiers displayed clearly' },
      { value: 'Easy', label: 'Direct trainer booking flow' },
      { value: 'Demo', label: 'Live at gymmockups.vercel.app' },
    ],
    liveUrl: 'https://gymmockups.vercel.app/',
    liveLabel: 'View live demo',
    screens: [
      {
        id: 'gym-1',
        eyebrow: 'Membership Pricing',
        title: 'Transparent plans that remove hesitation',
        description:
          'Side-by-side plan options highlight included access and coaching perks so new members choose confidently.',
        variant: 'gym-plans',
        highlights: [
          'Clear monthly tier comparison',
          'Straightforward benefits without hidden clutter',
          'High-contrast action buttons tuned for mobile',
        ],
      },
      {
        id: 'gym-2',
        eyebrow: 'Trainer Booking',
        title: 'Reserve a coaching session in two taps',
        description:
          'Prospective members pick a focus area, choose a trainer slot, and confirm their booking effortlessly online.',
        variant: 'gym-booking',
        highlights: [
          'Quick trainer selection & time slot picker',
          'Clear confirmation state on booking',
          'Built to turn website visitors into walk-ins',
        ],
      },
    ],
  },
];

export const EXPERIENCE: ExperienceEntry[] = [
  {
    id: 'exp-2026',
    year: '2026',
    period: '2025 — Present',
    role: 'Independent Product Designer & Automation Builder',
    organization: 'Nivanto',
    location: 'Chattogram · Remote',
    summary:
      'Building self-running AI automation systems like BAAYAN alongside live web products including Titan OS and Porikha through Nivanto.',
    focus: ['AI Automation', 'Web Apps', 'Product Design'],
  },
  {
    id: 'exp-2025',
    year: '2025',
    period: '2024 — 2025',
    role: 'Web Designer & Frontend Developer',
    organization: 'Client & Studio Projects',
    location: 'Chattogram, Bangladesh',
    summary:
      'Designed and built responsive business websites and interactive demo platforms for local stores, coaching centers, and fitness studios.',
    focus: ['E-Commerce', 'EdTech Portals', 'Responsive UI'],
  },
  {
    id: 'exp-2024',
    year: '2024',
    period: '2023 — 2024',
    role: 'UI/UX & Visual Designer',
    organization: 'Independent Practice',
    location: 'Chattogram, Bangladesh',
    summary:
      'Focused on crisp typographic hierarchy, high-contrast dark interfaces, and fast frontend builds that translate concepts cleanly into production.',
    focus: ['UI/UX Design', 'Typography', 'Frontend Code'],
  },
  {
    id: 'exp-2023',
    year: '2023',
    period: '2022 — 2023',
    role: 'Creative & Web Foundations',
    organization: 'Early Experiments & Launches',
    location: 'Chattogram, Bangladesh',
    summary:
      'Sharpened visual craft across digital layouts, interactive web experiments, and practical tools that solve everyday local problems.',
    focus: ['Visual Craft', 'HTML & CSS', 'Problem Solving'],
  },
];

export const SOCIAL_LINKS: SocialLink[] = [
  { label: 'Personal Instagram', href: 'https://www.instagram.com/ashfak_inan' },
  { label: 'Nivanto Instagram', href: 'https://www.instagram.com/nivanto.bd' },
  { label: 'Nivanto Website', href: 'https://nivanto.vercel.app' },
  { label: 'WhatsApp (Nivanto)', href: 'https://wa.me/8801898930499' },
];
