// Public portfolio content, committed on purpose: everything here is public.
// Do not put passwords, API keys, phone numbers or private documents in this file.
//
// Shape: every section of the site renders from this object.
//   packet      { topic, meta, fields: [[key, value], ...] }  hero message card
//   focus       [{ title, text }]                               dark band under "about"
//   experience  [{ period, role, company, problem, built, outcome, more?, tech }]
//   education   [{ school, degree, period, detail }]
//   stack       [{ group, edge?, items }]                       edge: true highlights a layer
//   projects    [{ name, short, role, stack, features, image, github, demo, featured? }]
//               Add one object to projects and a card renders. Empty github/demo hides that button.
//   photography { intro, categories, photos: [{ src, title, desc, category }] }
//               The menu link and the callout appear only when photos is not empty.
window.SITE_DATA = {
  name: "Truong Nguyen Hoang Long",
  title: "Software Engineer · Web System Engineer",
  location: "Ho Chi Minh City, Vietnam / Open to new opportunities",
  thesis: "I make machines, firmware and web systems talk to each other.",
  intro: "Software engineer working where industrial machines meet the web: MQTT messaging, the specifications teams build from, backend APIs, and open-source tools that make coding agents reviewable.",
  email: "truongnguyenhoanglong@gmail.com",
  phone: "",
  profileImage: "",
  cv: "cv.pdf",
  links: [
    { label: "GitHub", url: "https://github.com/Decsr" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/decsr/" }
  ],
  packet: {
    topic: "long/profile",
    meta: "qos 1 · retained",
    fields: [
      ["role", "Software Engineer"],
      ["connects", "machines ↔ web"],
      ["builds", "MQTT, APIs, dev tools"],
      ["based", "Ho Chi Minh City"],
      ["status", "open to new roles"]
    ]
  },
  aboutLine: "Most of my work happens between teams.",
  about: [
    "I work at the boundary between software, hardware and the web. Today that means designing the MQTT messaging between industrial machines and a web system, writing the specifications that software, firmware and web teams build from, and working with clients in the US and China and with machine vendors to bring each machine through integration and commissioning. Before that, I built backend features and REST APIs for enterprise clients in Japan.",
    "In my own time I build open-source developer tools in Go: decsr-tui, a terminal workspace for reviewing what coding agents change, and Decsr-Code, a pipeline that runs a team of coding agents with approval before any code. I speak English at a good conversational level for day-to-day work, and Vietnamese natively."
  ],
  focus: [
    { title: "Machine to web", text: "MQTT topics that carry status, logs and commands between machines and the web." },
    { title: "Specs people build from", text: "Documents that define how software, firmware and web parts talk to each other." },
    { title: "Backend and APIs", text: "C#/.NET and Java services, REST APIs, SQL Server and PostgreSQL." },
    { title: "Tools for coding agents", text: "Go terminal apps that run coding agents and make their changes reviewable." }
  ],
  experience: [
    {
      period: "MAY 2025 — NOW",
      role: "Software Engineer",
      company: "Greystone Data Systems Vietnam · R&D, 100+ engineers",
      problem: "Machine software, firmware and the web system had to share status, logs and commands in real time.",
      built: "MQTT (Mosquitto) messaging over 8 topics, the specs behind each interface, and Qt control screens.",
      outcome: "4 industrial machines live on real-time dashboards, with central logs and remote control.",
      more: [
        "Work with clients in the US and China and with machine vendors to adapt machines to each project.",
        "Bring machines through integration and commissioning with hardware and assembly teams."
      ],
      tech: ["MQTT", "Mosquitto", "Qt", "C/C++", "CMake", "Linux", "GitLab"]
    },
    {
      period: "APR 2024 — APR 2025",
      role: "Backend Developer",
      company: "FPT Software · offshore team for Japanese clients",
      problem: "Enterprise systems for Japanese clients needed new backend features, and legacy Visual Basic modules had to move to C#.",
      built: "Backend features and RESTful APIs in C#/.NET, module designs and specifications, and the C# migration of the Visual Basic modules.",
      outcome: "Delivered systems kept running: issues from customer feedback traced and fixed with QA, and reports prepared on request.",
      more: ["Deployment and environment configuration for delivered projects."],
      tech: ["C#", ".NET", "RESTful APIs", "Git"]
    }
  ],
  education: [
    {
      school: "FPT University — Campus HCM City",
      degree: "Bachelor's Degree in Software Engineering",
      period: "2021 — 2026",
      detail: "Graduated. Capstone: Novelle, a multilingual novel platform. Internship evaluation A (8.5/10)."
    }
  ],
  awards: [
    "Third Prize · Provincial Informatics Competition 2021",
    "Consolation Prize · North Central Delta Olympiad 2020",
    "Top 100 · Central Region Summer Camp 2021",
    "Encouragement Prize · Young Informatics, Central Highlands and Central Region 2021"
  ],
  stack: [
    { group: "Growing edge", edge: true, items: ["Go", "Bubble Tea", "Coding agents (Claude, Codex)"] },
    { group: "Systems", items: ["MQTT · Mosquitto", "Qt", "Linux", "CMake", "Docker"] },
    { group: "Backend and data", items: ["ASP.NET Core", "Entity Framework Core", "Spring Boot", "RESTful APIs", "Microservices", "SQL Server", "PostgreSQL"] },
    { group: "Bedrock", items: ["C#", "C/C++", "Java", "Python"] },
    { group: "Tools", items: ["Qt Creator", "Visual Studio", "VS Code", "Git", "GitLab", "Postman", "JasperReports"] }
  ],
  projects: [
    {
      name: "decsr-tui — Terminal Review for Coding Agents",
      short: "A terminal workspace to follow coding agents live, review their changes and commit them.",
      role: "Author · Open-source solo project",
      stack: ["Go", "Bubble Tea", "Lip Gloss", "SQLite", "Git"],
      features: ["Follows claude, codex, opencode and agy sessions and their subagents live, read-only", "Links each changed file and commit to the agent step that made it", "Stage files, hunks or single lines and commit, in one terminal screen"],
      image: "assets/projects/decsr-tui.gif",
      featured: true,
      github: "https://github.com/Decsr/decsr-tui",
      demo: ""
    },
    {
      name: "Decsr-Code — Multi-Agent Coding Pipeline",
      short: "A Go terminal app that runs a team of coding agents on your repo, with approval before any code.",
      role: "Author · Open-source solo project",
      stack: ["Go", "Bubble Tea", "SQLite FTS5", "GitHub Actions", "GoReleaser"],
      features: ["PM, Coder, QA, UX and Security agents go from spec to plan, test-first build and review", "Sub-tasks run in parallel, each in its own git worktree, then merge or open a pull request", "Any runner per role: Claude, Codex, OpenCode, Copilot CLI, or local models (Ollama, LM Studio, MLX)"],
      image: "assets/projects/decsr-code.gif",
      github: "https://github.com/Decsr/Decsr-Code",
      demo: ""
    },
    {
      name: "Novelle — AI-Powered Multilingual Novel Platform",
      short: "A microservice platform for publishing, translating and selling digital novels.",
      role: "Backend Developer · Final capstone, FPT University",
      stack: [".NET 10", "ASP.NET Core", "PostgreSQL", "Redis", "RabbitMQ", "gRPC", "Docker"],
      features: ["AI and human translation of whole novels, chapter by chapter, with a glossary", "Translation marketplace with bidding, proposals, escrow, revisions and approvals", "Chapter purchases, wallets, double-entry ledgers, revenue sharing and payouts"],
      image: "assets/projects/novelle.gif",
      github: "",
      demo: ""
    },
    {
      name: "Koi Vet — Koi Fish Veterinary Service Center",
      short: "A booking platform for a koi vet center: online, at-home and in-center care with vet scheduling.",
      role: "Team project · Semester 5, FPT University (SWP391)",
      stack: ["React", "ASP.NET Core", "Entity Framework Core", "SQL Server", "JWT", "VNPay", "Docker"],
      features: ["Book online, at-home or in-center services, choosing a vet or a time slot", "Role-based access for guests, customers, staff, veterinarians and managers", "Vet schedules, service pricing, feedback and ratings in one system"],
      image: "assets/projects/koivet.gif",
      github: "https://github.com/Decsr/FPT",
      demo: ""
    }
  ],
  process: ["Understand", "Design", "Implement", "Test", "Document", "Improve"],
  processNote: "I work from the requirement to the root cause: understand the behavior, design the smallest clear solution, test it carefully, and document what changed.",
  photography: {
    intro: "A separate visual journal of people, places, and details. Photography will be added here when the image collection is ready.",
    categories: ["Street", "Portrait", "Events"],
    photos: []
  },
  contactLine: "I am open to new opportunities in software engineering and system integration, and to conversations about software projects."
};
