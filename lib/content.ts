// All portfolio text lives here. Edit this file to change what the game shows.

export const PROFILE = {
  fullName: "Yoannes De Deo Haryo Wibisono",
  nick: "Dedeo",
  worldName: "Dedeo's World",
  role: "Mobile & Backend Developer",
  tagline: "Fresh graduate in Informatics who loves solving problems, in code and in everyday life.",
  bio: [
    "Passionate Mobile Developer with 1+ years of experience building high-performance Android apps (Kotlin / Jetpack Compose) and cross-platform solutions (Flutter / React Native). Proven in full-stack development, including RESTful API design (Node.js) and AI integration. Delivered projects 30% faster via Agile methodologies.",
    "I'm driven by a deep curiosity for technology and a strong desire to keep growing. In a world where tech evolves rapidly, I'm excited to continuously adapt, learn, and make the most of every innovation that comes my way.",
  ], 
}

export const CVS = [
  { label: "Mobile Developer", file: "/Yoannes De Deo Haryo Wibisono - Mobile developer - CV.pdf" },
  { label: "Backend Developer", file: "/Yoannes De Deo Haryo Wibisono - Back-end Developer - CV.pdf" },
  { label: "Mobile & Backend", file: "/Yoannes De Deo Haryo Wibisono - Mobile & Backend Developer - CV.pdf" },
  { label: "Full-stack Developer", file: "/Yoannes De Deo Haryo Wibisono - Full-stack Developer - CV.pdf" },
]

export const JOURNEY = [
  { title: "Informatics degree", text: "Graduated with a Bachelor's degree in Informatics and started building real products on the side." },
  { title: "Android first", text: "Learned native Android with Kotlin: GUSER (GitHub explorer) and Dicostory (social stories with maps)." },
  { title: "Team projects", text: "Shipped team products such as Bee Scrape (Kotlin + Node + Python) and the Web3 apps Clarylisk and Napnad." },
  { title: "AI and cross-platform", text: "Built Morket-ai with Flutter, Node and Together AI, and the PresentDW multifactor attendance app." },
  { title: "Today", text: "1+ years of experience, open to Mobile and Backend roles, always learning the next thing." },
]

export const WHAT_I_DO = [
  { icon: "📱", title: "Mobile apps", text: "Native Android with Kotlin + Jetpack Compose, and cross-platform with Flutter and React Native." },
  { icon: "⚙️", title: "Backend APIs", text: "RESTful APIs with Node.js, Express, PHP and Python on PostgreSQL / MySQL, containerized with Docker." },
  { icon: "🤖", title: "AI integration", text: "Putting LLMs and ML Kit to work: assistants, face checks, smart suggestions." },
  { icon: "🌐", title: "Web and Web3", text: "React, Next.js and Vue front ends, plus Ethers.js and IPFS for Web3 products." },
]

export type SkillGroup = { id: string; title: string; items: string[] }
export const SKILLS: SkillGroup[] = [
  {
    id: "frontend",
    title: "Mobile & Frontend",
    items: ["Kotlin & Jetpack Compose", "Java (Android)", "Flutter (Dart)", "React Native", "HTML, CSS, JavaScript", "Vue JS", "React JS", "Next JS"],
  },
  {
    id: "backend",
    title: "Backend & Data",
    items: ["Node.js", "Express.js", "PHP", "Python", "MySQL", "PostgreSQL"],
  },
  {
    id: "tools",
    title: "Tools & Cloud",
    items: ["Git & GitHub", "Docker", "Postman", "Figma", "VS Code", "Android Studio", "MS Office", "Problem Solving", "Continuous Learning"],
  },
]

export type Project = {
  title: string
  description: string
  tech: string[]
  live?: string
  repo?: string
  color: string
}

export const PROJECTS: Project[] = [
  {
    title: "Morket-ai",
    description:
      "An AI assistant for supermarket shoppers, built with Flutter. It features user authentication and an AI integration that acts as a personal market assistant.",
    tech: ["Flutter (Dart)", "Node Express", "PostgreSQL", "Neon", "Together AI"],
    live: "https://www.linkedin.com/posts/yoannes-de-deo-haryo-wibisono-ba237a263_hello-everyone-i-want-to-share-details-about-activity-7349138008274587648-hR2F?utm_source=share&utm_medium=member_desktop&rcm=ACoAAECpFSoB4oxus802W1wCiG_fQWP2CstfVtw",
    repo: "https://github.com/Dedeo3/morket-ai.git",
    color: "#34d399",
  },
  {
    title: "PresentDW",
    description:
      "A secure multifactor attendance app. It combines geolocation, QR code scanning and facial recognition to make attendance accurate and tamper-resistant, ideal for universities and organizations.",
    tech: ["Kotlin", "Node.js", "Socket.io", "ML Kit", "Antispoof", "Geolocation", "QR code"],
    repo: "https://github.com/Dedeo3/MultiFactorAuthentication.git",
    color: "#60a5fa",
  },
  {
    title: "Clarylisk",
    description:
      "A Web3 platform that protects creators from harmful donation content and gambling promos. Powered by AI and blockchain for ethical, transparent and secure monetization.",
    tech: ["Next.js", "Tailwind CSS", "Node.js", "Express.js", "PostgreSQL", "OpenAI API", "JWT", "IPFS", "Ethers.js", "Docker"],
    live: "https://clarylisk.netlify.app/",
    repo: "https://github.com/Bimajadivaaa/clarylisk",
    color: "#a78bfa",
  },
  {
    title: "Educational Puzzle Game",
    description:
      "An interactive educational puzzle game with learning materials, quizzes, crosswords and drag-and-drop puzzles, complete with scoring. Made for classrooms to learn through play.",
    tech: ["Phaser JS", "Vercel"],
    live: "https://puzzle-game2-new.vercel.app/",
    repo: "https://github.com/Dedeo3/puzzle-game2-new.git",
    color: "#fbbf24",
  },
  {
    title: "Napnad",
    description:
      "A Web3 Sleep2Earn app that tackles sleep deprivation. Users earn tokens for meeting sleep goals while their health data stays private and secure.",
    tech: ["Next.js", "Tailwind CSS", "Node.js", "Express.js", "PostgreSQL", "Ethers.js", "IPFS", "Docker"],
    live: "https://snoorefi.syaad.dev/",
    repo: "https://github.com/NapNad",
    color: "#818cf8",
  },
  {
    title: "BentoApps",
    description:
      "A robust backend API for managing application workflows, from CRUD to payment integration. Built for scalability and security with token auth, automated deploys and containers.",
    tech: ["Node.js", "Express.js", "PostgreSQL", "JWT", "Docker", "GitHub Actions"],
    repo: "https://github.com/Dedeo3/bentoApps",
    color: "#f472b6",
  },
  {
    title: "Bee Scrape",
    description:
      "A user-friendly platform for scraping and analyzing economic data from marketplaces and search engines, giving SMEs and businesses insights for growth and decision-making.",
    tech: ["Kotlin", "Jetpack Compose", "Node.js", "Express.js", "Python", "Docker", "Cloud", "GitHub Actions"],
    repo: "https://github.com/Dedeo3/Project-Bee-Scrape-CH2_PS401",
    color: "#facc15",
  },
  {
    title: "Noted App",
    description:
      "A minimalist note-taking app inspired by Google Keep. Capture ideas and to-do lists in a clean Web3-ready interface with OpenAI-powered suggestions and summaries.",
    tech: ["Next.js", "Tailwind CSS", "Vite", "GitHub Actions"],
    repo: "https://github.com/Dedeo3/NotedApp",
    color: "#2dd4bf",
  },
  {
    title: "Dicostory",
    description:
      "A social storytelling app: share moments, discover stories from others and explore them on an interactive map. Includes auth, story creation, real-time search and likes.",
    tech: ["Kotlin", "XML", "GitHub Actions", "API integration"],
    repo: "https://github.com/Dedeo3/4_AndroidIntermediate_YoannesDeDeo.git",
    color: "#fb923c",
  },
  {
    title: "GUSER",
    description:
      "A sleek Android app to explore GitHub profiles: live search, detailed user lists, and bookmarks for favorite developers.",
    tech: ["Kotlin", "XML", "GitHub Actions", "API integration"],
    repo: "https://github.com/Dedeo3/3_androidfundamental_YoannesDeDeo.git",
    color: "#94a3b8",
  },
  {
    title: "GPACAL",
    description:
      "A simple GPA calculator for students to compute semester (IPS) and cumulative (IPK) performance with an intuitive interface.",
    tech: ["HTML", "CSS", "JavaScript", "Netlify"],
    live: "https://659e5235318079b148ca4382--friendly-wisp-19070c.netlify.app/ipk",
    repo: "https://github.com/Dedeo3/completed_count_IPK_IPS_apps",
    color: "#f87171",
  },
]

export const CONTACT = {
  email: "aryowibi33@gmail.com",
  phone: "+62 895-3051-3637",
  whatsapp: "https://wa.me/+6289530513637",
  instagram: "https://www.instagram.com/aryo_dedeo/",
  instagramHandle: "@aryo_dedeo",
  linkedin: "https://www.linkedin.com/in/yoannes-de-deo-haryo-wibisono-ba237a263",
  github: "https://github.com/Dedeo3",
  location: "Yogyakarta, Indonesia",
}

export type SectionId = "about" | "projects" | "skills" | "contact"

export const SECTIONS: { id: SectionId; building: string; section: string; blurb: string }[] = [
  { id: "about", building: "My House", section: "About", blurb: "Who I am" },
  { id: "projects", building: "Project Gallery", section: "Projects", blurb: "What I built" },
  { id: "skills", building: "Workshop", section: "Skills", blurb: "How I build" },
  { id: "contact", building: "Post Office", section: "Contact", blurb: "Say hello" },
]

// Quick profile card: the 30-second version for visitors who do not want to play.
export const QUICK = {
  photo: "/my-pictures.png",
  avatar: "/profile.png",
  status: "Open to Mobile & Backend roles",
  highlights: [
    { value: "1+", label: "years building apps" },
    { value: String(PROJECTS.length), label: "projects shipped" },
    { value: "30%", label: "faster delivery with Agile" },
  ],
  stack: ["Kotlin", "Jetpack Compose", "Flutter", "React Native", "Node.js", "PostgreSQL", "Docker"],
  featured: [0, 1, 2], // indexes into PROJECTS
}

// Fact crystals hidden around the island. Each one teaches the visitor something about Dedeo.
export type Fact = { x: number; z: number; where: string; text: string; cta?: { label: string; panel?: string; walk?: SectionId } }
export const FACTS: Fact[] = [
  { x: -45, z: -29, where: "Windmill hill", text: "Dedeo's go-to stack for Android is Kotlin with Jetpack Compose.", cta: { label: "See all skills", walk: "skills" } },
  { x: 58, z: -44, where: "Lighthouse", text: "He is based in Yogyakarta, Indonesia, and happy to work remotely or on site." },
  { x: 0, z: 80, where: "The dock", text: "He graduated with a Bachelor's degree in Informatics and kept building products on the side.", cta: { label: "Read his journey", panel: "about:journey" } },
  { x: 4.5, z: -25, where: "Bowling lane", text: "He has delivered projects 30% faster by working with Agile methodologies." },
  { x: -27, z: -27, where: "Behind My House", text: "He has 1+ years of experience building high-performance Android apps.", cta: { label: "Read the intro", panel: "about:intro" } },
  { x: 30, z: -25, where: "Gallery garden", text: "He has shipped 11 projects, from AI assistants to Web3 platforms.", cta: { label: "Go to the Gallery", walk: "projects" } },
  { x: -30, z: 22, where: "Workshop yard", text: "PresentDW, one of his apps, combines geolocation, QR codes and face recognition for tamper-resistant attendance.", cta: { label: "Open PresentDW", panel: "project:1" } },
  { x: -12, z: 60, where: "South meadow", text: "Morket-ai is his Flutter + Node.js shopping assistant powered by Together AI.", cta: { label: "Open Morket-ai", panel: "project:0" } },
  { x: -46, z: -58, where: "Island peak", text: "He builds for Web3 too: Clarylisk and Napnad use Ethers.js and IPFS.", cta: { label: "Open Clarylisk", panel: "project:2" } },
  { x: 40, z: 60, where: "East beach", text: "He is open to Mobile and Backend roles. The Post Office has every way to reach him.", cta: { label: "Contact Dedeo", panel: "section:contact" } },
]

export type CharacterInfo = { name: string; blurb: string }
export const CHARACTER_INFO: CharacterInfo[] = [
  { name: "Kai", blurb: "Maroon hoodie, round glasses" },
  { name: "Mira", blurb: "Teal jacket, pink bow" },
]

// Guide dialogue (scripted). Each node: what the guide says and the answers the visitor can pick.
export type GuideAction = { label: string; next?: string; walk?: SectionId | "dock"; profile?: boolean }
export type GuideNode = { text: string; actions: GuideAction[] }

export const GUIDE_AVATAR = "Claude"
export const GUIDE: Record<string, GuideNode> = {
  root: {
    text: "Hi, I'm Claude, your guide to Dedeo's World. This island is the portfolio of Yoannes De Deo Haryo Wibisono, a Mobile and Backend Developer. Where would you like to start?",
    actions: [
      { label: "Give me the 30-second version", next: "quick" },
      { label: "Who is Dedeo?", next: "about" },
      { label: "Show me his projects", next: "projects" },
      { label: "What can he build?", next: "skills" },
      { label: "How do I contact him?", next: "contact" },
      { label: "Let's go fishing", next: "fish" },
      { label: "I'll explore on my own", next: "free" },
    ],
  },
  about: {
    text: "Dedeo is a fresh Informatics graduate with 1+ years building Android apps with Kotlin and Jetpack Compose, plus Flutter and Node.js backends. His story is inside My House, the one with the red roof.",
    actions: [
      { label: "Take me to My House", walk: "about" },
      { label: "Ask something else", next: "root" },
    ],
  },
  projects: {
    text: "There are 11 projects: an AI shopping assistant, a face and QR attendance app, Web3 platforms and more. Each one has its own spot inside the Project Gallery, the white building with columns.",
    actions: [
      { label: "Take me to the Gallery", walk: "projects" },
      { label: "Ask something else", next: "root" },
    ],
  },
  skills: {
    text: "Mobile, frontend, backend, databases and tools, all laid out in the Workshop: terminal for mobile and frontend, server racks for backend, toolbox for tools and cloud.",
    actions: [
      { label: "Take me to the Workshop", walk: "skills" },
      { label: "Ask something else", next: "root" },
    ],
  },
  contact: {
    text: "The Post Office has everything: email, phone, WhatsApp, a message form, and links to Instagram, LinkedIn and GitHub. The clerk is friendly too.",
    actions: [
      { label: "Take me to the Post Office", walk: "contact" },
      { label: "Ask something else", next: "root" },
    ],
  },
  quick: {
    text: "Short on time? Dedeo is a Mobile and Backend Developer from Yogyakarta: Kotlin, Flutter and Node.js, 11 projects shipped, and open to new roles. His profile card has his CV and contacts in one place.",
    actions: [
      { label: "Open his profile card", profile: true },
      { label: "Ask something else", next: "root" },
    ],
  },
  fish: {
    text: "Follow the south path to the dock. Stand near the end, face the water and press E to cast. When the bobber dips and the prompt says Bite, press E again to reel in. Don't be too early!",
    actions: [
      { label: "Take me to the dock", walk: "dock" },
      { label: "Ask something else", next: "root" },
    ],
  },
  free: {
    text: "Sure! Move with WASD or the joystick, Shift to run, Space to jump, and click the ground to walk. Visit all four houses and find the 10 glowing crystals to learn everything about Dedeo. The tracker on the left shows your progress.",
    actions: [{ label: "Got it", walk: undefined }],
  },
}

// ============================================================================
// EDITORIAL V3 PORTFOLIO DATA (100% grounded in existing content + CV PDFs)
// ============================================================================

export const PRIMARY_CV = CVS[2] // Mobile & Backend Developer CV (primary role match)

export const HERO_SUMMARY_COPY =
  "For me, building apps is about clarity, speed, and reliability. I focus on mobile-first design, scalable backends, and practical AI & Web3 integrations. My goal is to deliver products that are not only functional but also intuitive and efficient for users. For me, now is easy to build some apps, but not of all apps are easy to use. I want to make apps that are easy to use, and I want to make apps that have a value."

export const ABOUT_STATEMENT =
  "Full-stack mobile engineer with 2+ years of production experience shipping Android (Kotlin, XML, Jetpack Compose) and Flutter apps, Node.js/PostgreSQL APIs, LLM features, and EVM/Web3 smart-contract integrations (Solidity, Foundry, Ethers.js, IPFS, x402). Focused on Clean Architecture, MVVM, MVI, legacy refactoring, and containerized Agile delivery."

export const ABOUT_HEADLINE =
  "Full-stack mobile & backend engineer focused on clear, shippable apps."

export const ABOUT_DESCRIPTION = [
  "2+ years of production experience shipping native Android (Kotlin, XML, Jetpack Compose) and Flutter apps alongside Node.js/PostgreSQL APIs, practical LLM features, and EVM/Web3 integrations (Solidity, Foundry, Ethers.js, IPFS, x402).",
  "Grounded in Clean Architecture, MVVM, MVI, legacy refactoring, and containerized Agile delivery — turning complex requirements into fast, intuitive products.",
]

export const ABOUT_SUMMARY_POINTS: { label: string; detail: string }[] = [
  {
    label: "Mobile & APIs",
    detail: "2+ years shipping Android (Kotlin, XML, Jetpack Compose), Flutter apps, and Node.js / PostgreSQL APIs.",
  },
  {
    label: "AI & Web3",
    detail: "Practical LLM features and EVM smart-contract integrations (Solidity, Foundry, Ethers.js, IPFS, x402).",
  },
  {
    label: "Engineering",
    detail: "Clean Architecture, MVVM, MVI, legacy refactoring, and containerized Agile delivery.",
  },
]

export type HeroPillar = {
  num: string
  heading: string
  sub: string
}

export const HERO_PILLARS: HeroPillar[] = [
  {
    num: "01",
    heading: "Mobile-first craft.",
    sub: "Native Android with Kotlin & Jetpack Compose, plus cross-platform Flutter and React Native built for speed and clarity.",
  },
  {
    num: "02",
    heading: "Scalable backends.",
    sub: "RESTful APIs in Node.js, Express, PostgreSQL, and Docker engineered for reliability, clean data flow, and fast Agile delivery.",
  },
  {
    num: "03",
    heading: "AI & Web3 ready.",
    sub: "Integrating LLMs, ML Kit face verification, Ethers.js, and IPFS into practical apps people can use immediately.",
  },
]

export type ExperienceItem = {
  id: string
  num: string
  period: string
  mode: string
  role: string
  company: string
  subtitle: string
  bullets: string[]
  tags: string[]
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "mayora",
    num: "01",
    period: "07/2025 — 08/2025",
    mode: "Freelance",
    role: "Mobile Full-stack Application Developer",
    company: "Mayora Indah TBK",
    subtitle: "Mayora Indah TBK · Reward exchange Android application",
    bullets: [
      "Designed and implemented a reward exchange app UI using Jetpack Compose guided by simplicity, feedback, and affordance principles.",
      "Built transaction receipts, CSV export for all transactions, transaction search, and user account management flows.",
    ],
    tags: ["Kotlin", "Jetpack Compose", "CSV Export", "Transaction Search"],
  },
  {
    id: "morket",
    num: "02",
    period: "06/2025",
    mode: "Product MVP",
    role: "Mobile Full-stack Application Developer",
    company: "Morket-AI",
    subtitle: "Morket-AI · AI-powered supermarket shopping assistant",
    bullets: [
      "Built the cross-platform Flutter mobile MVP and RESTful backend API (Node.js & Express.js) deployed on Vercel with Neon PostgreSQL.",
      "Integrated the Together AI API for real-time interactive shopping conversations and ingredient availability guidance.",
    ],
    tags: ["Flutter", "Node.js", "Express.js", "Neon PostgreSQL", "Together AI"],
  },
  {
    id: "game-freelance",
    num: "03",
    period: "03/2025 — 04/2025",
    mode: "Freelance",
    role: "Game Developer",
    company: "Educational Game Client",
    subtitle: "Freelance · Interactive classroom puzzle & gamified media",
    bullets: [
      "Delivered an interactive educational game with videos, quizzes, crosswords, and drag-and-drop scoring two weeks ahead of schedule.",
      "Applied simplicity, clear affordance, and gamification principles to boost classroom engagement and client satisfaction.",
    ],
    tags: ["Phaser JS", "Gamification", "Interactive UI", "Vercel"],
  },
  {
    id: "ukdw-intern",
    num: "04",
    period: "01/2024 — 06/2024",
    mode: "Internship",
    role: "Software Developer Intern",
    company: "Universitas Kristen Duta Wacana",
    subtitle: "Universitas Kristen Duta Wacana · Multi-factor attendance & web systems",
    bullets: [
      "Developed PresentDW combining geolocation, QR code scanning, and facial verification (95% accuracy) with a Kotlin Android app and Node.js REST API (100+ daily requests, 99% uptime).",
      "Led the team as Scrum Master to ship the MVP 30% faster than projected while supporting frontend development in Vue.js.",
    ],
    tags: ["Kotlin", "Node.js", "ML Kit", "Vue.js", "Scrum Master"],
  },
  {
    id: "bangkit",
    num: "05",
    period: "07/2023 — 01/2024",
    mode: "Cohort",
    role: "Mobile Developer",
    company: "Bangkit Academy",
    subtitle: "Bangkit Academy led by Google, Tokopedia, Gojek, & Traveloka",
    bullets: [
      "Engineered native Android apps in Kotlin with MVVM architecture, Jetpack Compose, Room, Retrofit, geolocation, Firebase, and unit testing.",
      "Co-built Bee Scrape, a Jetpack Compose + Node.js + Python platform for scraping and analyzing marketplace economic data for SMEs.",
    ],
    tags: ["Kotlin", "MVVM", "Jetpack Compose", "Room & Retrofit", "Firebase"],
  },
]

export type ProjectCategory = "Featured" | "Mobile & AI" | "Web3 & Web" | "Backend & Tools"

export type ArchitectureStep = {
  stage: string
  title: string
  detail: string
}

export type ProjectMedia =
  | {
      kind: "desktop-screenshot"
      src: string
      alt: string
      caption: string
    }
  | {
      kind: "mobile-screenshots"
      primarySrc: string
      primaryAlt: string
      secondarySrc: string
      secondaryAlt: string
      caption: string
    }
  | {
      kind: "architecture"
      label: string
      headline: string
      steps: ArchitectureStep[]
      caption: string
    }

export type EnrichedProject = Project & {
  id: string
  featured: boolean
  badge: string
  category: Exclude<ProjectCategory, "Featured">
  subtitle: string
  liveLabel?: string
  outcomeHighlight: string
  roleHighlight: string
  media: ProjectMedia
  problem: string
  decision: string
  result: string
  myPart: string
}

export const ENRICHED_PROJECTS: EnrichedProject[] = [
  {
    ...PROJECTS[2],
    id: "clarylisk",
    featured: true,
    badge: "Next.js · Web3 · AI",
    category: "Web3 & Web",
    subtitle: "AI & blockchain creator monetization guard",
    liveLabel: "Open live app",
    outcomeHighlight:
      "Live creator-protection platform screening gambling spam automatically via OpenAI with transparent blockchain records.",
    roleHighlight: "Full-stack & Web3 — Next.js UI, Node/Express API, JWT auth, OpenAI moderation, Ethers.js & IPFS.",
    media: {
      kind: "desktop-screenshot",
      src: "/projects/clarylisk-desktop.webp",
      alt: "Clarylisk live Web3 donation protection platform interface on Lisk Sepolia",
      caption: "Live product screenshot · clarylisk.netlify.app",
    },
    problem: "Online creators faced harmful donation messages and gambling promo spam during live monetization.",
    decision: "Built a Next.js + Express + PostgreSQL platform combining OpenAI content moderation with Ethers.js and IPFS transparency.",
    result: "Delivered a live ethical creator-monetization web app with automated content screening and containerized Docker deployment.",
    myPart: "Full-stack & Web3 contributor — Next.js UI, Node/Express API, JWT auth, OpenAI filtering, and IPFS/Ethers.js flow.",
  },
  {
    ...PROJECTS[6],
    id: "bee-scrape",
    featured: true,
    badge: "Kotlin · Compose · Python",
    category: "Mobile & AI",
    subtitle: "Bangkit Capstone · Marketplace economic analytics",
    outcomeHighlight:
      "Shipped Bangkit Academy Android capstone visualizing scraped Tokopedia sales data and brand trends for SMEs.",
    roleHighlight: "Mobile Developer — Jetpack Compose Android UI, Node.js API integration, and capstone delivery.",
    media: {
      kind: "mobile-screenshots",
      primarySrc: "/projects/beescrape-analytics.webp",
      primaryAlt: "Bee Scrape Android app displaying Tokopedia tablet sales analytics charts",
      secondarySrc: "/projects/beescrape-auth.webp",
      secondaryAlt: "Bee Scrape Android account creation screen",
      caption: "Real Android app screenshots · Bangkit Academy Capstone",
    },
    problem: "SMEs lacked an accessible way to collect and interpret pricing and market signals from marketplaces and search engines.",
    decision: "Connected a Kotlin Jetpack Compose Android client with a Node.js + Express gateway and Python scraping/analysis workers in Docker.",
    result: "Delivered the Bangkit Academy capstone app turning raw marketplace data into clear SME growth insights.",
    myPart: "Mobile Developer — Jetpack Compose Android UI, API integration, and cross-functional team collaboration.",
  },
  {
    ...PROJECTS[1],
    id: "presentdw",
    featured: true,
    badge: "Kotlin · ML Kit · Node.js",
    category: "Mobile & AI",
    subtitle: "Multi-factor attendance · Face + QR + Geolocation",
    outcomeHighlight:
      "95% facial verification accuracy on an API handling 100+ daily requests at 99% uptime; MVP shipped 30% faster.",
    roleHighlight: "Software Developer Intern & Scrum Master — Kotlin app, ML Kit pipeline, REST API & Agile coordination.",
    media: {
      kind: "architecture",
      label: "System Architecture · Android + Realtime API",
      headline: "3-Factor Attendance Verification Pipeline",
      steps: [
        {
          stage: "01 · Client",
          title: "Kotlin Android App",
          detail: "GPS geofence validation, QR code scan & ML Kit face antispoofing",
        },
        {
          stage: "02 · Realtime",
          title: "Node.js + Socket.io API",
          detail: "Live check-in verification serving 100+ daily requests",
        },
        {
          stage: "03 · Outcome",
          title: "Verified Campus Reliability",
          detail: "95% facial verification accuracy · 99% API uptime · 30% faster MVP",
        },
      ],
      caption: "Architecture overview · Source code available on GitHub",
    },
    problem: "University and organization attendance check-ins were vulnerable to proxy sign-ins and inaccurate manual tracking.",
    decision: "Combined GPS geolocation fencing, QR scanning, ML Kit facial recognition with antispoofing, and real-time Socket.io backend checks.",
    result: "Achieved tamper-resistant attendance verification at 95% accuracy on an API serving 100+ daily requests at 99% uptime.",
    myPart: "Software Developer Intern & Scrum Master — Kotlin Android app, REST API, ML Kit pipeline, and 30% faster MVP delivery.",
  },
  {
    ...PROJECTS[0],
    id: "morket-ai",
    featured: true,
    badge: "Flutter · Node.js · AI",
    category: "Mobile & AI",
    subtitle: "AI shopping assistant MVP · Flutter + Together AI",
    liveLabel: "Watch demo post",
    outcomeHighlight:
      "Shipped cross-platform Flutter MVP giving supermarket shoppers real-time AI ingredient and product guidance.",
    roleHighlight: "Mobile Full-stack Developer — Flutter client, auth flow, Express API on Vercel, Neon DB & Together AI.",
    media: {
      kind: "architecture",
      label: "System Architecture · Flutter + LLM",
      headline: "Real-Time Supermarket AI Assistant",
      steps: [
        {
          stage: "01 · Mobile",
          title: "Flutter (Dart) Client",
          detail: "Cross-platform auth and interactive shopping assistant chat",
        },
        {
          stage: "02 · API & DB",
          title: "Express REST + Neon PostgreSQL",
          detail: "Stateless backend API deployed on Vercel with managed Postgres",
        },
        {
          stage: "03 · Intelligence",
          title: "Together AI Integration",
          detail: "Instant ingredient availability guidance and product recommendations",
        },
      ],
      caption: "Architecture overview · Video walkthrough posted on LinkedIn",
    },
    problem: "Supermarket shoppers needed faster ingredient and product guidance without waiting on manual customer service.",
    decision: "Paired a cross-platform Flutter client with a Node.js + Express REST API on Vercel, Neon PostgreSQL, and Together AI chat.",
    result: "Shipped a working real-time AI market assistant MVP improving customer-service workflow efficiency across devices.",
    myPart: "Mobile Full-stack Developer — Flutter UI, user auth, REST API, Neon DB, and Together AI integration.",
  },
  {
    ...PROJECTS[3],
    id: "educational-puzzle-game",
    featured: true,
    badge: "Phaser JS · Freelance",
    category: "Web3 & Web",
    subtitle: "Gamified classroom puzzles · Quizzes & crosswords",
    liveLabel: "Open live app",
    outcomeHighlight:
      "Delivered live on Vercel 2 weeks ahead of schedule uniting video lessons, quizzes, crosswords, and drag-and-drop scoring.",
    roleHighlight: "Freelance Game Developer — Phaser JS game architecture, interactive affordances & Vercel deploy.",
    media: {
      kind: "desktop-screenshot",
      src: "/projects/puzzle-quest-desktop.webp",
      alt: "Puzzle Quest Game live Phaser JS educational browser game interface",
      caption: "Live product screenshot · puzzle-game2-new.vercel.app",
    },
    problem: "Classroom learners needed engaging interactive media instead of static worksheets for drills and review.",
    decision: "Built a browser-playable Phaser JS game uniting video lessons, quizzes, crosswords, and drag-and-drop puzzles with live scoring.",
    result: "Shipped live on Vercel two weeks ahead of schedule with strong classroom engagement and positive client feedback.",
    myPart: "Freelance Game Developer — game architecture, UI affordance design, scoring logic, and Vercel deployment.",
  },
  {
    ...PROJECTS[5],
    id: "bentoapps",
    featured: false,
    badge: "Node.js · PostgreSQL · Docker",
    category: "Backend & Tools",
    subtitle: "Scalable workflow & payment REST API",
    outcomeHighlight:
      "Containerized Node.js + PostgreSQL backend covering CRUD workflows, JWT security, payment hooks, and automated CI/CD.",
    roleHighlight: "Backend Engineer — database schema, REST endpoints, JWT auth, payment flow & GitHub Actions.",
    media: {
      kind: "architecture",
      label: "Backend Architecture · REST + CI/CD",
      headline: "Modular Workflow & Payment Service",
      steps: [
        {
          stage: "01 · Gateway",
          title: "Express REST + JWT Auth",
          detail: "Token-secured CRUD endpoints and payment integration hooks",
        },
        {
          stage: "02 · Storage",
          title: "PostgreSQL Relational Schema",
          detail: "Structured transaction and workflow persistence",
        },
        {
          stage: "03 · Delivery",
          title: "Docker + GitHub Actions",
          detail: "Containerized builds with automated deployment checks",
        },
      ],
      caption: "Backend service architecture · Source code on GitHub",
    },
    problem: "Growing apps needed a secure, repeatable backend foundation covering CRUD workflows, auth, and payment hooks.",
    decision: "Designed a modular Node.js + Express + PostgreSQL API secured with JWT auth, Docker containers, and GitHub Actions CI/CD.",
    result: "Produced a clean, production-ready backend architecture built for automated deploys and straightforward scaling.",
    myPart: "Backend Engineer — database schema, REST endpoints, JWT security, payment integration, and CI/CD container pipeline.",
  },
  {
    ...PROJECTS[4],
    live: undefined, // snoorefi.syaad.dev currently unreachable; keep verified GitHub org link only
    id: "napnad",
    featured: false,
    badge: "Next.js · Web3 · IPFS",
    category: "Web3 & Web",
    subtitle: "Privacy-first sleep habit rewards · Sleep2Earn",
    outcomeHighlight:
      "Built Web3 Sleep2Earn prototype rewarding sleep milestones while keeping health data private via IPFS.",
    roleHighlight: "Full-stack & Web3 Engineer — Next.js UI, Express API, Docker packaging, Ethers.js & IPFS.",
    media: {
      kind: "architecture",
      label: "System Architecture · Web3 Full-stack",
      headline: "Privacy-First Sleep2Earn Flow",
      steps: [
        {
          stage: "01 · Frontend",
          title: "Next.js + Tailwind Client",
          detail: "Sleep goal tracking interface and wallet reward views",
        },
        {
          stage: "02 · Backend",
          title: "Node.js + PostgreSQL + Docker",
          detail: "Milestone verification service in containerized deployment",
        },
        {
          stage: "03 · Web3",
          title: "Ethers.js + IPFS Storage",
          detail: "Private health records with transparent on-chain reward logic",
        },
      ],
      caption: "Architecture overview · Repositories on GitHub",
    },
    problem: "People struggling with sleep deprivation lacked motivating feedback loops that still respected health-data privacy.",
    decision: "Architected a Next.js + Node/Express + PostgreSQL Web3 app rewarding sleep milestones using Ethers.js and decentralized IPFS storage.",
    result: "Built a Web3 Sleep2Earn prototype keeping user health records private while rewarding consistent sleep goals.",
    myPart: "Full-stack & Web3 engineer — frontend integration, REST backend, Docker packaging, and Ethers.js/IPFS wiring.",
  },
  {
    ...PROJECTS[7],
    id: "noted-app",
    featured: false,
    badge: "Next.js · OpenAI",
    category: "Web3 & Web",
    subtitle: "Minimalist AI-assisted notes & tasks",
    outcomeHighlight:
      "Fast Google Keep-inspired Next.js workspace with OpenAI suggestions, summaries, and automated CI checks.",
    roleHighlight: "Frontend & Full-stack Developer — UI system, state management, AI summaries & GitHub Actions.",
    media: {
      kind: "architecture",
      label: "Application Flow · Next.js + AI",
      headline: "Fast Capture & AI Note Summarizer",
      steps: [
        {
          stage: "01 · Capture",
          title: "Minimalist Notes & To-Do UI",
          detail: "Quick note cards and checklists built in Next.js + Tailwind",
        },
        {
          stage: "02 · Assist",
          title: "OpenAI Suggestions & Summaries",
          detail: "Distills long notes into clear action items automatically",
        },
        {
          stage: "03 · Quality",
          title: "Vite + GitHub Actions",
          detail: "Automated build verification on every commit",
        },
      ],
      caption: "Architecture overview · Source code on GitHub",
    },
    problem: "Everyday note-taking quickly turns cluttered without fast capture and intelligent summarization.",
    decision: "Created a clean Google Keep-inspired Next.js + Tailwind interface enhanced with OpenAI suggestions and summaries.",
    result: "Shipped a fast, clutter-free notes and to-do workspace backed by automated GitHub Actions checks.",
    myPart: "Frontend & Full-stack Developer — UI system, state flow, AI suggestion UX, and CI pipeline.",
  },
  {
    ...PROJECTS[8],
    id: "dicostory",
    featured: false,
    badge: "Kotlin · Android · Maps",
    category: "Mobile & AI",
    subtitle: "Location-aware Android storytelling app",
    outcomeHighlight:
      "Native Kotlin Android capstone with auth, photo story uploads, live search, and interactive map pin discovery.",
    roleHighlight: "Android Developer — Kotlin architecture, REST API networking, Maps UX & GitHub Actions CI.",
    media: {
      kind: "architecture",
      label: "Android Architecture · Kotlin + Maps",
      headline: "Location-Aware Story Feed",
      steps: [
        {
          stage: "01 · Auth & Capture",
          title: "Kotlin Custom Views + Camera",
          detail: "Real-time input validation, login session & photo story creation",
        },
        {
          stage: "02 · Discovery",
          title: "Interactive Story Map",
          detail: "Browse community stories geographically with real-time search",
        },
        {
          stage: "03 · Pipeline",
          title: "REST API + GitHub Actions",
          detail: "Authenticated feed networking with automated Android CI builds",
        },
      ],
      caption: "Android Intermediate capstone · Source code on GitHub",
    },
    problem: "Users wanted a native Android way to publish visual stories and discover nearby moments on an interactive map.",
    decision: "Implemented authentication, camera/story uploads, real-time search, likes, and interactive map pins in native Kotlin.",
    result: "Completed Android Intermediate capstone featuring smooth map discovery and automated GitHub Actions builds.",
    myPart: "Android Developer — Kotlin architecture, REST API integration, map experience, and CI workflow.",
  },
  {
    ...PROJECTS[9],
    id: "guser",
    featured: false,
    badge: "Kotlin · GitHub API",
    category: "Backend & Tools",
    subtitle: "Native Android GitHub profile explorer",
    outcomeHighlight:
      "Fast native Android GitHub explorer with live profile search, detail views, and local favorite bookmarks.",
    roleHighlight: "Android Developer — Kotlin UI, GitHub REST networking, local persistence & CI workflow.",
    media: {
      kind: "architecture",
      label: "Android Client · Kotlin + REST",
      headline: "Native GitHub Developer Explorer",
      steps: [
        {
          stage: "01 · Search",
          title: "Live GitHub API Lookup",
          detail: "Instant profile search with crisp loading and empty states",
        },
        {
          stage: "02 · Inspect",
          title: "Developer Profile Views",
          detail: "Followers, following, and repository metadata on native screens",
        },
        {
          stage: "03 · Persist",
          title: "Local Favorite Bookmarks",
          detail: "Offline-friendly bookmarking verified with GitHub Actions",
        },
      ],
      caption: "Android Fundamental capstone · Source code on GitHub",
    },
    problem: "Browsing developer profiles and saving favorite GitHub accounts on mobile needed a crisp, responsive native client.",
    decision: "Built a Kotlin Android explorer with instant GitHub API search, detailed profile views, and local favorite bookmarks.",
    result: "Delivered a fast Android Fundamental capstone with reliable API caching and clean UI states.",
    myPart: "Android Developer — Kotlin UI, GitHub API networking, local persistence, and GitHub Actions.",
  },
  {
    ...PROJECTS[10],
    id: "gpacal",
    featured: false,
    badge: "HTML · CSS · JS",
    category: "Backend & Tools",
    subtitle: "Student IPS & IPK academic GPA calculator",
    liveLabel: "Open live app",
    outcomeHighlight:
      "Lightweight zero-dependency web calculator deployed on Netlify for instant semester (IPS) and cumulative (IPK) GPA checks.",
    roleHighlight: "Sole Developer — UI design, IPS/IPK calculation logic, and Netlify static deployment.",
    media: {
      kind: "desktop-screenshot",
      src: "/projects/gpacal-desktop.webp",
      alt: "GPACAL student IPS and IPK GPA calculator web interface on Netlify",
      caption: "Live product screenshot · Netlify deployment",
    },
    problem: "University students needed a quick, zero-friction tool to simulate semester (IPS) and cumulative (IPK) GPA.",
    decision: "Built a lightweight vanilla HTML, CSS, and JavaScript calculator deployed statically on Netlify for instant loads.",
    result: "Live student utility accessible on any phone or laptop with immediate semester and cumulative calculations.",
    myPart: "Sole Developer — UI design, GPA calculation logic, and Netlify deployment.",
  },
]

export const CORE_STACK_GROUPS: SkillGroup[] = [
  SKILLS[0],
  SKILLS[1],
  {
    id: "tools",
    title: "Tools & Cloud",
    items: ["Git & GitHub", "Docker", "Postman", "Figma", "Android Studio", "VS Code"],
  },
]

export const EDUCATION = {
  degree: "Bachelor of Informatics (S.Kom)",
  school: "Universitas Kristen Duta Wacana",
  period: "2021 — 06/2025",
  gpa: "GPA 3.54",
}

export const CERTIFICATES = [
  { name: "Mobile Development", issuer: "Bangkit Academy (Google, GoTo, Traveloka & Kemendikbudristek)" },
  { name: "IT Specialist — Database", issuer: "Certiport" },
  { name: "Android with Jetpack Compose", issuer: "Dicoding" },
  { name: "Android Intermediate", issuer: "Dicoding" },
  { name: "SOLID Programming Principles", issuer: "Dicoding" },
]

