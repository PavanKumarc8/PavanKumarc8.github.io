/* ------------------------------------------------------------------
   Everything you read on the site lives in this file.
   Change the text between the quotes, commit, and the site updates.
   README.md explains every field.

   note.kind is one of:
     "run"   a visitor can check it on this page
     "open"  a public record exists, add note.href
     "ask"   the proof is private, so offer to talk about it
------------------------------------------------------------------- */
window.PORTFOLIO = {
  name: "Pavan Kumar Pattipu",
  shortName: "Pavan Kumar",
  role: "Software engineer, backend and AI",
  headline: "I build backends and check AI’s work.",
  intro:
    "I’m Pavan, a software engineer from Vijayawada. I’ve shipped production services in NestJS and PostgreSQL, and I now train and evaluate AI models on contract, in English and in Telugu, my first language. Don’t take my word for it: you can run the projects right here.",
  availability: "Open to full-time roles across India and remote",
  cities:
    "Hyderabad, Bengaluru, Chennai, Pune, Mumbai, Delhi NCR, Vijayawada and Vizag, on-site, hybrid or fully remote.",
  email: "pavankumar48903@gmail.com",
  site: "https://pavankumarc8.github.io/",
  github: "PavanKumarc8",
  linkedin: "https://www.linkedin.com/in/pavan-kumar-pattipu",
  resume: "assets/Pavan_Kumar_Pattipu_Resume.pdf",

  /* Optional. Paste the URL of the Cloudflare Worker in /worker to give
     the assistant a real AI model. Empty means the built-in answers. */
  aiEndpoint: "",

  /* ---------- the projects with something to try ---------- */
  work: [
    {
      id: "review-agent",
      demo: "review",
      look: "coral",
      shape: "code",
      title: "MCP code review agent",
      year: "2026",
      summary:
        "Reviews a GitHub pull request and posts the result as a comment. The model never sees the whole repo. It asks for what it needs through tools I wrote, and the tools decide what it may touch.",
      how: [
        "An MCP server exposes read_file, get_diff and run_tests, each with a typed input schema.",
        "A client passes those tools to Claude and loops until the review is finished, with a cap on rounds.",
        "File reads are locked to the repo root, and commands run without a shell.",
      ],
      next: "Resolve symlinks before the path check. Today a link inside the repo could still point outside it.",
      stack: ["TypeScript", "Node.js", "Model Context Protocol", "Claude API", "Octokit", "Zod", "Vitest"],
      repo: "https://github.com/PavanKumarc8/mcp-code-review-agent",
      note: {
        kind: "run",
        text: "The path check is the project’s own file, compiled for your browser. All 6 unit tests passed on 18 Dec 2026.",
      },
    },
    {
      id: "helpdesk",
      demo: "triage",
      look: "marigold",
      shape: "tickets",
      title: "AI helpdesk service",
      year: "2026",
      summary:
        "A support desk backend that several companies can share. When a ticket arrives, Claude sorts it, sets a priority and drafts a reply. The service never trusts that answer: it checks every field, and falls back to safe values when the model gets it wrong.",
      how: [
        "New tickets go on a BullMQ queue, so the customer isn’t kept waiting while the model thinks.",
        "Agents see new and sorted tickets live, in Socket.IO rooms chosen from their login token.",
        "Admins, agents and customers each get their own permissions, and every ticket query is limited to one company.",
      ],
      next: "Narrow the live updates. Today every customer in a company hears about every ticket change there; they should only hear about their own.",
      stack: ["NestJS", "TypeScript", "PostgreSQL", "Redis", "BullMQ", "Socket.IO", "Claude API", "React", "Docker"],
      repo: "",
      note: {
        kind: "run",
        text: "The checker is the service’s own code, compiled for your browser. All 40 unit tests passed on 18 Dec 2026.",
      },
    },
    {
      id: "smartconfig",
      demo: "config",
      look: "rose",
      shape: "braces",
      title: "smartconfig",
      year: "2026",
      summary:
        "A Python library that loads JSON, YAML or TOML settings, fills in environment variables, and refuses to start your app with a wrong type in them.",
      how: [
        "${PORT:8080} reads PORT, or falls back to 8080. With no fallback, a missing variable is an error that names it.",
        "A schema turns \"8080\" into 8080 and \"true\" into True, and reports the exact key when it can’t.",
        "No dependencies for JSON and TOML.",
      ],
      next: "Fix defaults that contain a colon. ${IMAGE:redis:7} should give redis:7 and currently gives 7.",
      stack: ["Python", "pytest"],
      repo: "https://github.com/PavanKumarc8/smartconfig",
      note: {
        kind: "run",
        text: "This loads real Python and the library’s own source into your browser. All 50 tests passed on 18 Dec 2026.",
      },
    },
    {
      id: "messaging",
      demo: "rooms",
      look: "wine",
      shape: "rooms",
      title: "Messaging service for many tenants",
      year: "2026",
      summary:
        "At BONbLOC I owned a multi-tenant communication service from start to finish: 59 REST endpoints and more than 20 WebSocket events, all documented. Its first duty is isolation: one customer must never see another’s messages.",
      how: [
        "A NestJS service on PostgreSQL through TypeORM, with Redis.",
        "JWT login, with each tenant’s data kept apart.",
        "Socket.IO events for everything that updates live.",
      ],
      next: "",
      stack: ["NestJS", "TypeScript", "Socket.IO", "Redis", "PostgreSQL", "JWT"],
      repo: "",
      note: {
        kind: "ask",
        text: "The code belongs to BONbLOC, so the demo above is a small model of the idea. Ask me how the real one works.",
      },
    },
  ],

  /* ---------- smaller projects, one line each ---------- */
  more: [
    {
      title: "Repair models on a CPU budget",
      text: "For ML competitions: a bidirectional-GRU sequence-to-sequence model that repairs Lean/Mathlib proofs, a pointer-generator LSTM that fixes broken SQL, and a sandboxed pipeline with a logistic-regression and MLP ensemble at about 0.82 accuracy. All CPU-only, under strict time limits.",
      tags: "Python, GRU and LSTM models, logistic regression, MLP",
      href: "#story",
      linkText: "Where this fits",
    },
    {
      title: "Image captioning with attention",
text: "Describes a photo, translates the caption into four other languages, reads it aloud, and draws a heat map of where a network looks. The first version scored 0.48 BLEU-1 on 810 photos it hadn’t seen. I’m a co-inventor on the patent application.",
      tags: "Python, TensorFlow, Flask",
      href: "#credentials",
      linkText: "Patent details",
    },
    {
      title: "Sign language recognition",
      text: "A small convolutional network that reads 24 hand signs, at 82% accuracy on the Sign Language MNIST test set.",
      tags: "Python, TensorFlow",
      href: "https://github.com/PavanKumarc8/sign-language-recognition-tensorflow",
      linkText: "Source code",
    },
    {
      title: "Online voting system",
      text: "Questions, choices, votes and results pages.",
      tags: "Python, Django",
      href: "https://github.com/PavanKumarc8/Online-Voting-System-Using-Django",
      linkText: "Source code",
    },
    {
      title: "Power BI dashboards",
      text: "HR, diabetes and pharma data, plus an IPL match analysis.",
      tags: "Power BI",
      href: "https://github.com/PavanKumarc8/PowerBI-Projects",
      linkText: "Dashboards",
    },
  ],

  /* ---------- GitHub list ----------
     Loads live. Repos named in "hide" never show. Add the topic
     "portfolio" to a repo on GitHub to pin it to the top. */
  repos: {
    hide: [
      "PavanKumarc8", "PavanKumarc8.github.io", "pavankumarc8.github.io",
      "bonbloc-page-task-1", "Portfolio-sample", "Pavan-s-Portfolio-Website",
      "Portfolio-Website", "Pavan-s-fast-finder-Search-Bar", "Expense_Tracker",
      "INNOMATICS", "Netflix-Homepage",
    ],
    max: 8,
    describe: {
      "smartconfig": "Configuration loader with environment variables and type checks",
      "mcp-code-review-agent": "Reviews pull requests with Claude and an MCP server",
      "expense-tracker-app": "Expense tracker in Streamlit",
      "innomatics-assignments": "Internship work in web development and data analysis",
      "Image_Caption_Generator_Using_Deep-Learning": "Notes on the image captioning project",
      "JavaScript-Projects": "Chat, expense tracker, weather and movie search in JavaScript",
      "Fast_Finder_Search_Bar": "Country search with autocomplete in React",
      "IPL-Analysis-using-PowerBI": "IPL match data in Power BI",
      "PowerBI-Projects": "HR, diabetes and pharma dashboards",
      "sign-language-recognition-tensorflow": "Convolutional network for 24 hand signs",
      "-face-hand-landmarks-detection": "Face and hand landmarks from a webcam",
      "Online-Voting-System-Using-Django": "Polls, votes and results in Django",
    },
    saved: [
      { name: "smartconfig", language: "Python", pushed_at: "2026-08-15T00:00:00Z" },
      { name: "mcp-code-review-agent", language: "TypeScript", pushed_at: "2026-07-07T00:00:00Z" },
      { name: "expense-tracker-app", language: "Python", pushed_at: "2025-06-02T00:00:00Z" },
      { name: "innomatics-assignments", language: "HTML", pushed_at: "2024-11-26T00:00:00Z" },
      { name: "JavaScript-Projects", language: "JavaScript", pushed_at: "2024-10-18T00:00:00Z" },
      { name: "Fast_Finder_Search_Bar", language: "JavaScript", pushed_at: "2024-09-15T00:00:00Z" },
      { name: "IPL-Analysis-using-PowerBI", language: null, pushed_at: "2024-08-25T00:00:00Z" },
      { name: "sign-language-recognition-tensorflow", language: "Python", pushed_at: "2024-05-12T00:00:00Z" },
    ],
  },

  /* ---------- experience ---------- */
  experience: [
    {
      title: "Telugu audio recreation specialist",
      org: "iMerit Scholars",
      type: "contract, remote",
      dates: "Dec 2026 to now",
      points: [
        "Re-create Telugu conversations from reference recordings with a partner, matching speaker turns, timing and natural delivery.",
        "Check each take for fillers, read-sounding delivery and background noise against the QA guide, and redo what falls short.",
      ],
    },
    {
      title: "AI response evaluator",
      org: "Handshake AI",
      type: "contract, remote",
      dates: "Jul 2026 to now",
      points: [
        "Write prompts designed to make frontier models answer wrongly, to expose gaps in their reasoning.",
        "Grade model answers against a rubric, and review other contributors’ tasks.",
      ],
      note: { kind: "ask", text: "Client work, so I can talk about the method but not the tasks." },
    },
    {
      title: "Reviewer and Telugu annotator",
      org: "Mercor",
      type: "contract, remote",
      dates: "Oct to Dec 2026",
      points: [
        "Audited recorded task submissions from start to finish against the guidelines.",
        "Wrote timestamped feedback saying what failed and what a passing submission needs, at up to 80 hours a week.",
        "Annotated Telugu textbook pages on SuperAnnotate in the right reading order, checking script, spelling and wording.",
      ],
    },
    {
      title: "Associate software engineer",
      org: "BONbLOC Technologies",
      type: "full-time, Gannavaram",
      dates: "Feb to Jun 2026",
      points: [
        "Owned a multi-tenant communication service: 59 REST endpoints and more than 20 WebSocket events.",
        "Built backend APIs for a learning platform and fixed more than 15 tracked production issues in course progress, certificates and notifications.",
        "Built the Timesheets module of the in-house project tool, used across the company.",
      ],
      note: { kind: "ask", text: "I hold an experience letter with these dates and can share it." },
    },
    {
      title: "Graduate intern",
      org: "BONbLOC Technologies",
      type: "Gannavaram",
      dates: "Aug 2025 to Feb 2026",
      points: [
        "Built APIs for AngaSetu, a government-funded platform for Anganwadi centres, and its ticketing tool.",
        "Promoted after six months on a 96% evaluation. Won the company’s Star of the Month.",
      ],
    },
    {
      title: "Backend development intern",
      org: "Innomatics Research Labs",
      type: "remote",
      dates: "Oct to Nov 2024",
      points: ["Built REST APIs with Node.js, Express and MongoDB."],
      note: { kind: "open", text: "The certificate is on my LinkedIn.", href: "https://www.linkedin.com/in/pavan-kumar-pattipu/details/experience/" },
    },
  ],

  education: {
    title: "B.Tech in Computer Science (AI and ML)",
    org: "NRI Institute of Technology, Vijayawada",
    dates: "2021 to 2025",
    text: "CGPA 8.83 out of 10.",
  },

  patent: {
    title: "Enhanced image caption generation using CNN-LSTM with attention-guided visual context refinement",
    number: "202541038065",
    text: "Indian patent application filed on 21 April 2025. I’m a co-inventor. It has not been granted yet.",
    note: { kind: "open", text: "Search the application number on the Indian Patent Office site.", href: "https://iprsearch.ipindia.gov.in/PublicSearch/" },
  },

  research: {
    title: "Image Caption Generator Using Deep Learning",
    venue: "IEEE EAIC 2025, Dr. B.R. Ambedkar NIT Jalandhar",
    text: "Paper 263 in the Machine Learning and Data Science track, accepted for oral presentation at the International Conference on Electronics, AI and Computing, 5 to 7 June 2025.",
  },

  /* ---------- coding profiles ---------- */
  profiles: [
    { name: "LeetCode", href: "https://leetcode.com/u/PavanKumarPattipu/" },
    { name: "CodeChef", href: "https://www.codechef.com/users/pavankumar1268" },
    { name: "Codeforces", href: "https://codeforces.com/profile/PavanKumarPattipu" },
  ],

  /* ---------- the story so far, oldest first ---------- */
  story: [
    { when: "School and Intermediate", title: "Where it started", text: "I grew up speaking Telugu in Vijayawada and picked up English and Hindi along the way." },
    { when: "2021", title: "Computer science, with AI", text: "Started a B.Tech in Computer Science (AI and ML) at NRI Institute of Technology, Vijayawada." },
    { when: "2023 to 2024", title: "First things that worked", text: "A sign-language reader at 82% accuracy, face and hand landmarks from a webcam, Power BI dashboards, a Django voting app. Internships in AI/ML at Slash Mark, generative AI at Codegnan with APSCHE, and backend development at Innomatics." },
    { when: "April to June 2025", title: "A patent application and a paper", text: "Filed an Indian patent application for an attention-guided CNN-LSTM image captioner as a co-inventor, and our paper on it was accepted for oral presentation at IEEE EAIC 2025. Graduated with a CGPA above 8.8." },
    { when: "August 2025", title: "Production code at BONbLOC", text: "Joined as a graduate intern on AngaSetu, a government-funded platform for Anganwadi centres. Six months later: promoted to associate software engineer on a 96% evaluation, and Star of the Month." },
    { when: "2026", title: "Owning a service end to end", text: "Ran a multi-tenant messaging service with 59 REST endpoints and 20+ WebSocket events, and built the Timesheets module the whole company used." },
    { when: "July 2026 onward", title: "Teaching and testing AI", text: "Writing prompts that make frontier models fail at Handshake AI, auditing training recordings for Mercor, red-teaming in Gray Swan’s Hazard Hunt, and Telugu annotation and audio work for Mercor and iMerit. Built the MCP review agent and smartconfig on the side, and earned four Anthropic certificates." },
    { when: "Now", title: "Going lower in the stack", text: "An eight-week deep dive into GPU inference: CUDA kernels, how vLLM and SGLang serve models, and INT8 and GPTQ quantisation." },
  ],

  certificates: [
    { name: "Claude with the Anthropic API", by: "Anthropic", year: "2026", href: "https://verify.skilljar.com/c/vaykk9e2to5o", proof: "See certificate" },
    { name: "Introduction to Model Context Protocol", by: "Anthropic", year: "2026", href: "https://verify.skilljar.com/c/ccbj8m2gzxfi", proof: "See certificate" },
    { name: "Introduction to Agent Skills", by: "Anthropic", year: "2026", href: "https://verify.skilljar.com/c/xyt5u39mcuaf", proof: "See certificate" },
    { name: "Claude Code in Action", by: "Anthropic", year: "2026", href: "https://verify.skilljar.com/c/yocnpc9wfo5b", proof: "See certificate" },
    { name: "Certified AI Associate", by: "Salesforce", year: "2024", href: "https://sforce.co/verifycerts", proof: "Verify, ID 5157891" },
    { name: "Java Full Stack", by: "Wipro TalentNext", year: "2024", href: "https://www.linkedin.com/in/pavan-kumar-pattipu/details/certifications/", proof: "On LinkedIn" },
    { name: "SQL (Basic)", by: "HackerRank", year: "2024", href: "https://www.hackerrank.com/certificates/7e86e7c578bf", proof: "See certificate" },
    { name: "Python (Basic)", by: "HackerRank", year: "2024", href: "https://www.hackerrank.com/certificates/5de72b7982c4", proof: "See certificate" },
    { name: "Data Structures & Backend with Java", by: "Coursera", year: "2024", href: "https://www.coursera.org/account/accomplishments/records/QPL6AC9UHUWS", proof: "See certificate" },
    { name: "Cyber Security and Privacy", by: "NPTEL", year: "2023", href: "https://nptel.ac.in/noc/E_Certificate/NPTEL23CS127S54980431020291848", proof: "See certificate" },
  ],

  tools: [
    { label: "What I reach for", items: "TypeScript, Node.js, NestJS, PostgreSQL, Redis, Socket.IO, React" },
    { label: "Also used", items: "Python, Java, JavaScript, SQL, Express, Django, Flask, MongoDB, MySQL, TypeORM, BullMQ, TensorFlow" },
    { label: "Working with AI", items: "Claude API, Model Context Protocol, prompt design, adversarial testing and red-teaming, rubric grading, Telugu transcription and annotation" },
    { label: "Testing and shipping", items: "Vitest, Jest, pytest, Postman, Swagger, Git, GitHub, Docker, Linux" },
    { label: "Learning now", items: "CUDA kernels, how vLLM and SGLang serve models, INT8 and GPTQ quantisation" },
  ],

  languages: "Telugu (native: speak, read, write), English (fluent), Hindi (fluent)",

  /* ---------- extra answers for the assistant ----------
     Add a pair and the assistant knows it. "ask" holds words a
     visitor might use. */
  faq: [
    { ask: "telugu language transcription annotation audio voice native", answer: "Telugu is Pavan’s first language. He re-creates Telugu audio for iMerit, annotated Telugu textbook pages for Mercor, and passed GoTranscript’s Telugu transcription qualification." },
    { ask: "paper research publication ieee conference", answer: "His paper ‘Image Caption Generator Using Deep Learning’ was accepted for oral presentation at IEEE EAIC 2025 at NIT Jalandhar. The same work is the subject of his patent application 202541038065." },
    { ask: "leetcode codechef codeforces competitive programming dsa", answer: "He is PavanKumarPattipu on LeetCode and Codeforces, and pavankumar1268 on CodeChef. Links are in the contact section." },
    { ask: "story background journey grew childhood school", answer: "He grew up in Vijayawada speaking Telugu, did a B.Tech in CS (AI and ML) at NRI Institute of Technology, then joined BONbLOC in 2025. The ‘Story’ section walks through it year by year." },
    { ask: "notice period join start available when immediately", answer: "Pavan is available now. Email him to agree a start date." },
    { ask: "salary ctc expected pay compensation package lpa", answer: "That isn’t listed here. Please email Pavan about pay." },
    { ask: "phone number call mobile whatsapp", answer: "The phone number isn’t published here. Email Pavan and he’ll share it." },
    { ask: "why left bonbloc leave reason layoff laid", answer: "His time at BONbLOC ran from August 2025 to June 2026. For more on that, please ask him directly." },
    { ask: "years experience fresher how much total", answer: "About 11 months at BONbLOC, from August 2025 to June 2026, as an intern and then an associate software engineer. Since July 2026 he has worked on contract evaluating AI models and doing Telugu language data work." },
    { ask: "relocate relocation move willing city location where based live", answer: "Pavan is based in Vijayawada and open to work in Hyderabad, Bengaluru, Chennai, Pune, Mumbai, Delhi NCR and Vizag, or fully remote." },
    { ask: "remote hybrid onsite work from home", answer: "Yes. He is open to remote, hybrid and on-site roles." },
    { ask: "team teamwork agile collaborate leadership lead managed", answer: "At BONbLOC he worked in Agile sprints with peer code review. The site doesn’t list any people management." },
    { ask: "10th tenth inter intermediate 12th school marks ssc", answer: "The site lists his degree only. Email Pavan for school marks." },
  ],
};
