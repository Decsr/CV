// Public portfolio content, committed on purpose: everything here is public.
// Do not put passwords, API keys, phone numbers or private documents in this file.
//
// Shape: every section of the site renders from this object.
//   packet      { topic, meta, fields: [[key, value], ...] }  hero message card
//   focus       [{ title, text }]                               dark band under "about"
//   experience  [{ period, role, company, problem, built, outcome, more?, tech }]
//   education   [{ school, degree, period, detail }]
//   stack       [{ group, edge?, items }]                       edge: true highlights a layer
//   projects    [{ name, short, role, stack, features, contribution?, image, github, demo, featured? }]
//               Add one object to projects and a card renders. Empty github/demo hides that button.
//               experience[].cvBullets: the bullets the PDF CV prints for that role.
//   cv          { skills: [[label, items]], languages: [[name, level]] }  PDF CV only
window.SITE_DATA = {
  name: "Truong Nguyen Hoang Long",
  title: "Software Engineer",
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
  packetTabs: [
    {
      label: "profile",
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
    {
      label: "telemetry",
      topic: "long/telemetry",
      meta: "qos 1 · live",
      fields: [
        ["scope", "Full multi-machine line"],
        ["broker", "Mosquitto · QoS 1"],
        ["ui", "Qt 6 / QML · C++17"],
        ["specs", "SW ↔ FW ↔ Web"]
      ]
    },
    {
      label: "tools",
      topic: "long/tools",
      meta: "qos 0 · open-source",
      fields: [
        ["review", "decsr-tui (Go / Bubble Tea)"],
        ["pipeline", "Decsr-Code (multi-agent)"],
        ["license", "MIT · Linux / macOS / Win"]
      ]
    }
  ],
  aboutLine: "Most of my work happens between teams.",
  about: [
    "I work at the boundary between software, hardware and the web. Today that means building the Qt/C++ control software across a full multi-machine industrial line, designing the MQTT messaging between machines and web systems, writing the specifications that software, firmware and web teams build from, and working with clients in the US and China and with machine vendors to bring each machine through integration and commissioning. Before that, I built backend features and REST APIs for enterprise clients in Japan.",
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
      duration: "10+ mos",
      scopeCode: "COMM-01",
      role: "Software Engineer",
      company: "Greystone Data Systems Vietnam · R&D, 100+ engineers",
      problem: "An automated multi-machine production line needed unified control software, real-time messaging between machines, firmware, and upstream web services, plus reliable diagnostics and updates across every station.",
      built: "Shared Qt 6 (QML) and C++17 control interfaces and a central line dashboard in a single CMake codebase, reliable MQTT (Mosquitto) messaging, hardware/device communication and diagnostic tools, remote update workflows, headless simulators, and the cross-team interface specifications.",
      outcome: "Took full software ownership across all machines on the production line—delivering live monitoring, centralized logging, remote control and updates, backed by automated C++/QML tests and static analysis.",
      more: [
        "Integrated machine applications with embedded controllers and industrial hardware interfaces (USB/serial), including field diagnostic tools and firmware update workflows.",
        "Built headless machine simulators, structured rotating logs, and automated unit/UI/integration tests (CTest, Qt Quick Test, clang-tidy) to verify behavior before line deployment.",
        "Worked with clients in the US and China and with machine vendors to adapt each machine to project requirements and verify end-to-end behavior during integration and commissioning alongside hardware and assembly teams."
      ],
      tech: ["C++17", "Qt 6 / QML", "MQTT", "Mosquitto", "CMake", "Linux", "USB / Serial", "CTest", "GitLab"],
      matchTags: ["mqtt", "mqtt · mosquitto", "mosquitto", "qt", "qt 6 / qml", "qml", "qt creator", "c/c++", "c++17", "cmake", "linux", "usb / serial", "ctest", "gitlab", "git"],
      cvBullets: [
        "Own end-to-end machine software across all stations of an automated multi-machine production line, building a shared Qt 6 (QML) / C++17 HMI framework and central line dashboard in a unified CMake codebase.",
        "Design and implement reliable MQTT (Mosquitto) messaging—including acknowledgements, retries, reconnect buffering, and versioned configuration sync—connecting production machines to live monitoring, centralized logs, and remote control.",
        "Write the software specifications defining how machine software, firmware, and web services interact, serving as the shared contract across engineering teams.",
        "Develop low-level device integration (USB/serial), field diagnostic tools, remote software/firmware update workflows, structured logging, and headless machine simulators.",
        "Maintain code quality with automated C++/QML unit, UI, and integration test suites (CTest, Qt Quick Test) and static analysis (clang-tidy, qmllint).",
        "Collaborate with clients in the US and China, external machine vendors, and hardware/assembly teams to verify end-to-end behavior through machine integration and commissioning."
      ]
    },
    {
      period: "APR 2024 — APR 2025",
      duration: "1 yr",
      scopeCode: "ENT-02",
      role: "Backend Developer",
      company: "FPT Software · offshore team for Japanese clients",
      problem: "Enterprise systems for Japanese clients needed new backend features, and legacy Visual Basic modules had to move to C#.",
      built: "Backend features and RESTful APIs in C#/.NET, module designs and specifications, and the C# migration of the Visual Basic modules.",
      outcome: "Features and migrated modules delivered to Japanese clients; customer-reported issues traced to the root cause and fixed with QA.",
      more: ["Deployment and environment configuration for delivered projects."],
      tech: ["C#", ".NET", "RESTful APIs", "Git"],
      matchTags: ["c#", ".net", "asp.net core", "entity framework core", "restful apis", "sql server", "git", "visual studio"],
      cvBullets: [
        "Built backend features and RESTful APIs in C#/.NET for enterprise systems serving Japanese clients.",
        "Migrated legacy Visual Basic modules to C#/.NET.",
        "Designed project modules and wrote their specifications and documentation, turning client requirements into technical solutions.",
        "Traced and fixed production issues from customer feedback with QA, and handled deployment and environment configuration for delivered systems."
      ]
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
    { group: "Growing edge", code: "L4", subtitle: "Agentic TUI Frontier", edge: true, items: ["Go", "Bubble Tea", "Coding agents (Claude, Codex)"] },
    { group: "Systems", code: "L3", subtitle: "Industrial Edge & IPC", items: ["MQTT · Mosquitto", "Qt 6 / QML", "Linux", "CMake", "CTest", "Docker"] },
    { group: "Backend and data", code: "L2", subtitle: "Services & Persistence", items: ["ASP.NET Core", "Entity Framework Core", "Spring Boot", "RESTful APIs", "gRPC", "RabbitMQ", "Microservices", "SQL Server", "PostgreSQL", "Redis", "SQLite"] },
    { group: "Bedrock", code: "L1", subtitle: "Core Languages", items: ["C#", "C/C++", "Java", "Python"] },
    { group: "Tools", code: "L0", subtitle: "CI/CD & Tooling", items: ["Qt Creator", "Visual Studio", "VS Code", "Git", "GitLab", "GitHub Actions", "GoReleaser", "Postman", "JasperReports"] }
  ],
  projects: [
    {
      name: "decsr-tui — Terminal Review for Coding Agents",
      short: "A terminal workspace to follow coding agents live, review their changes and commit them.",
      role: "Author · Open-source solo project",
      stack: ["Go", "Bubble Tea", "Lip Gloss", "SQLite", "Git"],
      matchTags: ["go", "bubble tea", "sqlite", "git", "coding agents (claude, codex)", "github actions", "goreleaser", "vs code"],
      showcase: {
        kind: "tui",
        windowTitle: "decsr-tui — ~/workspace · read-only · 4 agents",
        statusBadge: "OPEN SOURCE · GO TUI",
        metrics: ["Read-only observer", "Hunk & line staging", "Linux · macOS · Win"]
      },
      features: ["Follows claude, codex, opencode and agy sessions and their subagents live, read-only", "Links each changed file and commit to the agent step that made it", "Stage files, hunks or single lines and commit, in one terminal screen", "Fully tested Go codebase with CI and releases for Linux, macOS and Windows"],
      image: "assets/projects/decsr-tui.gif",
      poster: "assets/projects/decsr-tui-poster.webp",
      featured: true,
      github: "https://github.com/Decsr/decsr-tui",
      demo: ""
    },
    {
      name: "Decsr-Code — Multi-Agent Coding Pipeline",
      short: "A Go terminal app that runs a team of coding agents on your repo, with approval before any code.",
      role: "Author · Open-source solo project",
      stack: ["Go", "Bubble Tea", "SQLite FTS5", "GitHub Actions", "GoReleaser"],
      matchTags: ["go", "bubble tea", "sqlite", "github actions", "goreleaser", "git", "coding agents (claude, codex)"],
      showcase: {
        kind: "pipeline",
        statusBadge: "MULTI-AGENT · WORKTREES",
        stages: ["PM", "Coder", "QA", "UX", "Sec"],
        stageNote: "Parallel git worktrees · approval gate before code"
      },
      features: ["PM, Coder, QA, UX and Security agents go from spec to plan, test-first build and review", "Sub-tasks run in parallel, each in its own git worktree, then merge or open a pull request", "Any runner per role: Claude, Codex, OpenCode, Copilot CLI, or local models (Ollama, LM Studio, MLX)", "Fully tested Go codebase, released with GoReleaser and GitHub Actions"],
      image: "assets/projects/decsr-code.gif",
      poster: "assets/projects/decsr-code-poster.webp",
      github: "https://github.com/Decsr/Decsr-Code",
      demo: ""
    },
    {
      name: "Novelle — AI-Powered Multilingual Novel Platform",
      short: "A microservice platform for publishing, translating and selling digital novels.",
      role: "Backend Developer · Final capstone, FPT University",
      stack: [".NET 10", "ASP.NET Core", "PostgreSQL", "Redis", "RabbitMQ", "gRPC", "Docker"],
      matchTags: ["c#", "asp.net core", "entity framework core", "postgresql", "redis", "rabbitmq", "grpc", "docker", "microservices", "restful apis"],
      showcase: {
        kind: "microservices",
        statusBadge: "CAPSTONE · .NET 10",
        bus: ["API Gateway", "gRPC", "RabbitMQ", "PostgreSQL", "Redis"]
      },
      features: ["AI and human translation of whole novels, chapter by chapter, with a glossary", "Translation marketplace with bidding, proposals, escrow, revisions and approvals", "Chapter purchases, wallets, double-entry ledgers, revenue sharing and payouts"],
      contribution: "Built layered API/BLL/DAL services with gRPC contracts, RabbitMQ domain events, background workers, JWT auth, idempotency checks and xUnit tests.",
      image: "assets/projects/novelle.gif",
      poster: "assets/projects/novelle-poster.webp",
      github: "",
      demo: ""
    }
  ],
  process: ["Understand", "Design", "Implement", "Test", "Document", "Improve"],
  processNote: "I work from the requirement to the root cause: understand the behavior, design the smallest clear solution, test it carefully, and document what changed.",
  cv: {
    skills: [
      ["Languages", "Go, C#, C/C++, Java, Python, SQL"],
      ["Systems", "MQTT (Mosquitto), Qt 6 / QML, C++17, Linux, CMake, CTest, software–firmware–web integration"],
      ["Backend", "ASP.NET Core, Entity Framework Core, Spring Boot, RESTful APIs, gRPC, RabbitMQ"],
      ["Data", "PostgreSQL, SQL Server, Redis, SQLite"],
      ["DevOps and tools", "Git, GitLab, GitHub Actions, GoReleaser, Docker, Postman, JasperReports"],
      ["Coding agents", "Claude Code, Codex, OpenCode (built tooling around them)"]
    ],
    languages: [
      ["English", "Good conversational proficiency (working communication)"],
      ["Vietnamese", "Native"]
    ]
  },
  contactLine: "I am open to new opportunities in software engineering and system integration, and to conversations about software projects.",
  topology: {
    nodes: [
      {
        id: "machines",
        code: "EDGE · 01",
        title: "Multi-Machine Line",
        subtitle: "Qt 6 / QML · C++17 · Linux",
        owners: ["SW", "FW"],
        stack: ["Qt 6 / QML", "C++17", "CMake", "Linux"],
        details: "Shared edge control software, hardware diagnostics, and commissioning fixtures running across every station on an automated production line. Publishes cycle telemetry and structured diagnostics over QoS 1.",
        contract: [
          ["role", "edge-publisher / cmd-subscriber"],
          ["scope", "All stations (M-01 … M-N)"],
          ["interface", "Qt 6 / QML UI ↔ Machine Firmware"],
          ["validation", "Simulators + hardware commissioning"]
        ]
      },
      {
        id: "broker",
        code: "BUS · 02",
        title: "Mosquitto MQTT Broker",
        subtitle: "Contracted Topics · QoS 1",
        owners: ["SW", "FW", "Web"],
        stack: ["MQTT", "Mosquitto", "JSON Schema"],
        details: "Single source of truth decoupling edge equipment from web dashboards. Backed by cross-team interface specifications written for SW, FW, and Web engineers.",
        contract: [
          ["topics", "Contracted MQTT channels"],
          ["delivery", "QoS 1 at-least-once + retained status"],
          ["contract", "Software ↔ Firmware ↔ Web spec"],
          ["broker", "Mosquitto persistent session"]
        ]
      },
      {
        id: "web",
        code: "CLOUD · 03",
        title: "Web Control & Logs",
        subtitle: "Live Fleet · Central Diagnostics",
        owners: ["Web", "API"],
        stack: ["REST API", "Dashboards", "Central Logs"],
        details: "Real-time fleet visibility, searchable batch diagnostics, and operator command dispatch from remote workstations and customer sites.",
        contract: [
          ["role", "telemetry-consumer / cmd-issuer"],
          ["views", "Full-line state + fault timeline"],
          ["logs", "Centralized searchable diagnostics"],
          ["clients", "US & China site operations"]
        ]
      }
    ],
    flows: [
      {
        id: "status",
        topic: "machine/+/status",
        dir: "up",
        qos: 1,
        retained: true,
        owners: ["FW", "SW", "Web"],
        summary: "Retained unit state, cycle duration, and live health heartbeats pushed up to web fleet views.",
        payload: [
          ["unit", "M-02"],
          ["state", "RUNNING"],
          ["cycle_ms", 1420],
          ["temp_c", 41.8],
          ["batch", "B-209"]
        ]
      },
      {
        id: "log",
        topic: "machine/+/log",
        dir: "up",
        qos: 1,
        retained: false,
        owners: ["SW", "Web"],
        summary: "Structured C++ / Qt diagnostics and commissioning traces streamed centrally into web logs.",
        payload: [
          ["unit", "M-02"],
          ["level", "INFO"],
          ["module", "motion-ctrl"],
          ["event", "CALIBRATION_OK"],
          ["elapsed_ms", 312]
        ]
      },
      {
        id: "cmd",
        topic: "machine/+/cmd",
        dir: "down",
        qos: 1,
        retained: false,
        owners: ["Web", "SW", "FW"],
        summary: "Authenticated operator commands dispatched from the web console down through Mosquitto to firmware.",
        payload: [
          ["cmd", "START_CYCLE"],
          ["target", "M-02"],
          ["batch", "B-209"],
          ["issuer", "web-ops"],
          ["ack_required", true]
        ]
      },
      {
        id: "alarm",
        topic: "machine/+/alarm",
        dir: "up",
        qos: 1,
        retained: true,
        owners: ["FW", "SW", "Web"],
        summary: "Interlock warnings and deterministic fault states surfaced immediately to operators and central logs.",
        payload: [
          ["unit", "M-04"],
          ["code", "E-104"],
          ["severity", "WARN"],
          ["interlock", "clear"],
          ["action", "inspect_sensor"]
        ]
      }
    ]
  },
  processDetails: [
    {
      step: "Understand",
      artifact: "Problem boundary & root-cause map",
      detail: "Trace hardware constraints, client workflows, and failure logs before proposing any abstraction."
    },
    {
      step: "Design",
      artifact: "SW ↔ FW ↔ Web interface spec & MQTT contract",
      detail: "Lock down exact topic names, payloads, error states, and ownership so teams build in parallel without drift."
    },
    {
      step: "Implement",
      artifact: "Smallest clear C++ / C# / Go implementation",
      detail: "Write straightforward, deterministic code matching the contract with minimal moving parts."
    },
    {
      step: "Test",
      artifact: "End-to-end integration & commissioning checklist",
      detail: "Verify every hop alongside hardware, assembly, and QA teams—from unit behavior to live machine cycles."
    },
    {
      step: "Document",
      artifact: "Living protocol docs & handoff notes",
      detail: "Leave clear schemas, setup guides, and runbooks so the next engineer or vendor never has to guess."
    },
    {
      step: "Improve",
      artifact: "Telemetry review & iterative tightening",
      detail: "Feed production logs and operator feedback back into cleaner diagnostics, latency, and reliability."
    }
  ]
};
