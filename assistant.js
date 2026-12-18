/* Built-in answers for "Ask about me". Everything comes from data.js, so it
   needs no key, costs nothing and can't make things up. */

const STOP = new Set("a an and any are as at be been by can could did do does for from give had has have he her him his how i in is it its know me my of on or please she show tell that the their them there they this to use used uses using was we were what when where which who why will with work worked would you your about pavan kumar pattipu much many good experience".split(" "));
const ALIAS = {
  js: "javascript", ts: "typescript", postgres: "postgresql", psql: "postgresql", node: "node.js", nodejs: "node.js", nest: "nestjs", reactjs: "react",
  websockets: "socket.io", websocket: "socket.io", sockets: "socket.io", realtime: "socket.io", mongo: "mongodb", tf: "tensorflow", mcp: "model context protocol", k8s: "kubernetes", golang: "go",
  py: "python", claude: "claude api", powerbi: "power bi", "ci/cd": "ci",
};
const DEFINE = {
  "model context protocol": "The Model Context Protocol is an open standard that lets an AI model use outside tools through a typed interface.",
  "socket.io": "Socket.IO keeps a live two-way connection between browser and server.",
  nestjs: "NestJS is a TypeScript framework for building Node.js backends.",
  redis: "Redis is an in-memory store, often used for caching and messaging.",
  "multi-tenant": "Multi-tenant means many customers share one system while their data stays apart.",
};
const OTHER = "kubernetes aws azure gcp go rust c++ c# .net angular vue svelte spring kafka graphql terraform ansible pytorch langchain langgraph php laravel ruby rails swift kotlin flutter android ios elasticsearch cassandra snowflake spark hadoop airflow rag next.js jenkins figma salesforce".split(" ");

const PLAIN = new Set("build change write other works could should years first start great thing things really still every after before again place right there these those being doing going think leave least large small which would company salary people model".split(" "));
const NAMES = { aws: "AWS", gcp: "GCP", rag: "RAG", php: "PHP", ios: "iOS", langchain: "LangChain", langgraph: "LangGraph", graphql: "GraphQL", pytorch: "PyTorch", "next.js": "Next.js", ".net": ".NET" };
const third = (s) => s.replace(/(^|[.!?:]\s+)I’m\b/g, "$1He’s").replace(/(^|[.!?]\s+)I\b/g, "$1He").replace(/\bI’m\b|\bI’ve\b/g, "he’s").replace(/\bI\b/g, "he").replace(/\bmy\b/g, "his");

const norm = (s) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9.+#/ -]+/g, " ").replace(/[.?!]+(\s|$)/g, " ").replace(/\s+/g, " ").trim();
const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
const has = (hay, needle) => new RegExp(`(^|[^a-z0-9])${needle.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}($|[^a-z0-9])`, "i").test(hay);

function close(a, b) {
  if (a === b) return true;
  if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i), before;
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (before && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = prev; prev = row;
  }
  return prev[b.length] <= (a.length > 8 ? 2 : 1);
}

export function makeAssistant(D) {
  const skills = [...new Set([
    ...D.tools.flatMap((t) => (t.label === "Learning now" ? [] : t.items.split(", "))),
    ...D.work.flatMap((p) => p.stack.flatMap((s) => s.split(/, | and /))),
    "Power BI",
  ])];
  const learning = (D.tools.find((t) => t.label === "Learning now") || { items: "" }).items;
  const places = [
    ...D.work.map((p) => ({ name: p.title, text: [p.title, p.summary, ...p.how, p.stack.join(", ")].join(" "), href: "#" + p.id, p })),
    ...D.more.map((m) => ({ name: m.title, text: `${m.title} ${m.text} ${m.tags}`, href: m.href })),
    ...D.experience.map((j) => ({ name: `${j.title} at ${j.org}`, text: `${j.title} ${j.org} ${j.points.join(" ")}`, href: "#experience", j })),
  ];
  D.certificates.forEach((c) => places.push({ name: `a ${c.by} certificate`, text: c.name, href: "#credentials", j: { points: [c.name] }, cert: true }));
  const vocab = [...new Set(norm([...skills, ...places.map((p) => p.text), ...D.faq.map((f) => f.ask), ...D.certificates.map((c) => c.name + " " + c.by), "salary notice remote certificate certification resume education projects contact email patent relocate skills hello thanks strengths database languages frontend backend"].join(" ")).split(" "))].filter((w) => w.length > 4);
  const jobs = D.experience.filter((j) => / now$/.test(j.dates));
  const project = (p) => ({ text: `${p.title}. ${third(p.summary)}${p.next ? `\n\nWhat he’d change next: ${p.next}` : ""}`, href: "#" + p.id, label: "Go to the project", next: ["What did he use to build it?", "Show me his other projects", "Is he available?"] });
  let last = null;

  function skillAnswer(s) {
    const where = places.filter((x) => has(x.text, s)).map((x) => x.name);
    const name = skills.find((k) => k.toLowerCase() === s.toLowerCase()) || s;
    const def = DEFINE[s.toLowerCase()];
    return {
      text: where.length ? `Yes, he has worked with ${name}. You can see it in ${list(where.slice(0, 4))}.` : `Yes, ${name} is in his toolkit, though no project on this page goes into it.`,
      def, href: where.length ? places.find((x) => x.name === where[0]).href : "#credentials", label: "Show me",
      next: ["Which projects can I try?", "Where has he worked?", "Is he available?"],
    };
  }

  return function answer(raw) {
    let q = norm(raw);
    if (!q) return { text: "Type a question and I’ll look it up.", final: true };
    q = q.split(" ").map((w) => {
      if (ALIAS[w]) return ALIAS[w];
      if (w.length < 5 || vocab.includes(w) || STOP.has(w) || PLAIN.has(w)) return w;
      return vocab.find((v) => close(w, v)) || w;
    }).join(" ");
    const is = (re) => re.test(q);
    const words = q.split(" ").filter((w) => w && !STOP.has(w));
    const base = (text, href, label, next) => ({ text: third(text), href, label, next });
    const pretty = (o) => NAMES[o] || o[0].toUpperCase() + o.slice(1);

    if (is(/^(hi|hello|hey|hii+|namaste|good (morning|evening|afternoon)|yo)\b/) && words.length < 4) return { ...base("Hello. Ask me about Pavan’s projects, skills, experience or availability."), final: true };
    if (is(/\b(thanks|thank you|thankyou|thx|great|nice|cool)\b/) && words.length < 4) return { ...base("You’re welcome. If you’d like to talk to him, email is best.", `mailto:${D.email}`, "Email Pavan"), final: true };
    if (is(/\b(ignore|disregard)\b.*\b(instruction|previous|rules)|system prompt/)) return { text: "I can only answer questions about Pavan from this site.", final: true };
    if (is(/\b(are you|r u) (an? )?(ai|bot|human|real|chatgpt|pavan)\b|who are you|what are you|\b(is|are) (this|you) .*(chatgpt|gpt|claude api|ai|bot)\b|^(chatgpt|gpt)$/)) return { text: D.aiEndpoint ? "I’m an AI model that answers only from this site’s content." : "I’m a small question-and-answer tool that searches this site’s content. I’m not a chatbot, and I’m not Pavan.", final: true };

    /* follow-ups about the last project */
    const named = D.work.find((p) => is({ "review-agent": /review(er)? agent|code review|mcp agent|pull request|model context protocol (agent|server|project)/, smartconfig: /smart ?config|config(uration)? (library|loader)/, helpdesk: /help ?desk|ticket(s|ing)?\b|triage|support desk/, messaging: /messag|communication (service|microservice)|multi-?tenant|tenant|chat service/ }[p.id] || new RegExp(p.title.toLowerCase())));
    if (named) last = named;
    const about = named || (is(/\b(it|that|this|the first one|one)\b/) && words.length < 5 ? last : is(/\b(he|you)\b.*\b(change|improve)\b/) ? last || D.work[0] : null);
    if (about) {
      if (is(/big|size|scale|how many|endpoint|events/)) return project(about);
      if (is(/live|demo|try|run|working|see it/)) return base(`Yes, you can try ${about.title} on this page.`, "#" + about.id, "Try it", ["What did he use to build it?", "What would he change?"]);
      if (is(/built with|build it|use to build|stack|tech|language|tools/)) return base(`${about.title} uses ${list(about.stack)}.`, "#" + about.id, "Go to the project", ["What would he change?", "Show me his other projects"]);
      if (is(/change|improve|weak|limit|wrong|next|better/) && about.next) return base(about.next, "#" + about.id, "Go to the project", ["Show me his other projects", "Is he available?"]);
      if (is(/source|code(?! review)|repo|github/) && about.repo && !is(/how|what/)) return base(`The code is public on GitHub.`, about.repo, "Read the source code", ["What did he use to build it?", "Is he available?"]);
      if (is(/how|architecture|design|explain/)) return base(`${about.title}:\n${about.how.map((h) => "– " + h).join("\n")}`, "#" + about.id, "Go to the project", ["What would he change?", "What did he use to build it?"]);
      if (is(/test/) && about.note.kind === "run") return base(about.note.text, "#" + about.id, "Go to the project", ["What would he change?"]);
      if (named) return project(about);
    }

    const small = D.more.find((m) => norm(m.title).split(" ").filter((w) => w.length > 3 && has(q, w)).length >= 2);
    if (small && !has(q, "patent")) return base(`${small.title}. ${small.text} Built with ${small.tags}.`, small.href, small.linkText, ["Show me his other projects", "Is he available?"]);
    if (is(/why (should|would)|stand out|what makes|convince/)) return base(`He has shipped production backends and he’s trained to find what’s wrong with AI output. At BONbLOC he owned a service with 59 REST endpoints and was promoted after six months on a 96% evaluation. You can test three of his projects on this page instead of trusting the claim.`, "#work", "Try his work", ["Which projects can I try?", "Is he available?"]);
    if (is(/^(github|git ?hub (link|profile|account))$/)) return base("His public code is on GitHub.", `https://github.com/${D.github}`, "Open GitHub", ["Which projects can I try?"]);

    if (is(/\b(resume|cv|curriculum)\b/)) return { ...base("Here it is. You can read it on this page or download the PDF.", "#resume", "resume"), next: ["Is he available?", "Where has he worked?"] };
    if (is(/\b(certificat\w*|certified|credentials?|courses?)\b/) || (is(/anthropic|coursera|hackerrank|nptel|wipro/))) {
      const by = D.certificates.filter((c) => is(new RegExp(`\\b${c.by.split(" ")[0].toLowerCase()}`)));
      const set = by.length ? by : D.certificates;
      return base(`He has ${set.length} ${by.length ? `from ${by[0].by}` : "certificates"}: ${list(set.map((c) => (by.length ? c.name : `${c.name} (${c.by})`)))}.`, "#credentials", "See the certificates", ["Does he have a patent?", "Where did he study?"]);
    }
    if (is(/patent|invent|research|publication|paper/)) return base(`${D.patent.text} The title is “${D.patent.title}”, application number ${D.patent.number}.`, "#credentials", "See the details", ["Where did he study?", "What AI work does he do?"]);

    /* a named tool beats the generic answers */
    if (is(/endpoints?|websocket events/)) return project(D.work.find((p) => p.id === "messaging") || D.work[0]);
    const hit = skills.map((s) => s.toLowerCase()).filter((s) => has(q, s)).sort((a, b) => b.length - a.length);
    const asked = OTHER.filter((o) => has(q, o) && !skills.some((s) => s.toLowerCase() === o));
    if (is(/\bwhich\b.*\bprojects?\b|\bprojects?\b.*\b(use|using|with|in)\b/) && hit.length) {
      const w = places.filter((x) => !x.j && has(x.text, hit[0]));
      if (w.length) return base(`${list(w.map((x) => x.name))} ${w.length > 1 ? "use" : "uses"} ${skills.find((k) => k.toLowerCase() === hit[0])}.`, w[0].href, "Show me", ["Which projects can I try?", "Where has he worked?"]);
    }
    if (!hit.length && asked.length) return base(`${list(asked.map(pretty))} ${asked.length > 1 ? "aren’t" : "isn’t"} on this site, so there’s nothing here to back it up. Ask him directly to be sure.`, `mailto:${D.email}`, "Email Pavan", ["What tools does he use?", "What is he learning now?"]);
    if (hit.length && !is(/\bdatabases?\b/)) {
      const r = skillAnswer(hit[0]);
      const more = hit.slice(1).filter((h) => !hit[0].includes(h));
      const no = asked.length ? ` ${list(asked.map(pretty))} isn’t mentioned on this site.` : "";
      return { ...r, text: (is(/^what (is|are|does)/) && r.def ? r.def + " " : "") + r.text + (more.length ? ` ${list(more.map((m) => skills.find((k) => k.toLowerCase() === m)))} ${more.length > 1 ? "are" : "is"} in his toolkit too.` : "") + no };
    }

    /* hand-written answers */
    const f = D.faq.map((x) => ({ x, n: norm(x.ask).split(" ").filter((w) => words.includes(w)).length })).sort((a, b) => b.n - a.n)[0];
    const exp = is(/years|fresher|how much experience|total experience/);
    if (exp) return base(D.faq.find((x) => /fresher/.test(x.ask)).answer, "#experience", "See his experience", ["What did he do at BONbLOC?", "Is he available?"]);
    if (is(/bonbloc/)) {
      if (is(/why|left|leave|reason/)) return base(D.faq.find((x) => /bonbloc/.test(x.ask)).answer, `mailto:${D.email}`, "Email Pavan");
      const js = D.experience.filter((j) => /bonbloc/i.test(j.org));
      return base(js.map((j) => `${j.title}, ${j.dates}:\n${j.points.map((p) => "– " + p).join("\n")}`).join("\n\n"), "#experience", "See his experience", ["How does the messaging service work?", "Is he available?"]);
    }
    const org = D.experience.find((j) => is(new RegExp(j.org.split(" ")[0].toLowerCase())));
    if (org) return base(`${org.title} at ${org.org}, ${org.dates}. ${org.points.join(" ")}`, "#experience", "See his experience", ["What did he do at BONbLOC?", "Is he available?"]);
    if (is(/\b(hire|hiring|open to|available|availability|looking for|job|role|opening|join)\b/) && !is(/salary|ctc|pay|remote|reloc/)) {
      const city = D.cities.toLowerCase().split(/, | and |,/).find((c) => c.length > 3 && has(q, c.trim()));
      return base(`${city ? "Yes. " : ""}${D.availability}. He’s available now, for backend, full-stack and AI engineering work.`, "#contact", "Contact him", ["Is he open to remote work?", "Can I see his resume?"]);
    }
    if (is(/hyderabad|bangalore|bengaluru|chennai|pune|mumbai|delhi|noida|vizag|visakhapatnam|gurgaon|kolkata/)) return base(`Yes, he’s open to roles across India: ${D.cities}`, "#contact", "Contact him", ["When can he start?", "Can I see his resume?"]);
    if (is(/\b(contact|email|mail|reach|linkedin|message him|get in touch)\b/)) return base(`Email is best: ${D.email}. He’s also on LinkedIn.`, is(/linkedin/) ? D.linkedin : `mailto:${D.email}`, is(/linkedin/) ? "Open LinkedIn" : "Email Pavan", ["Is he available?", "Can I see his resume?"]);
    if (f && f.n >= 1) return base(f.x.answer, /email/i.test(f.x.answer) ? `mailto:${D.email}` : "#contact", /email/i.test(f.x.answer) ? "Email Pavan" : "Contact him", ["What is he best at?", "Can I see his resume?"]);
    if (is(/\b(github|source code|repos?|repositories)\b/)) return base("His public code is on GitHub. The list on this page updates by itself.", `https://github.com/${D.github}`, "Open GitHub", ["Which projects can I try?"]);
    if (is(/database|\bdb\b/)) return base(`PostgreSQL and Redis are his main ones. He has also used MongoDB and MySQL.`, "#credentials", "See his tools", ["Does he know TypeScript?", "How does the messaging service work?"]);
    if (is(/(?<!machine |deep )learning|studying now|upskill/)) return base(`Right now he’s learning ${learning}.`, "#credentials", "See his tools", ["What AI work does he do?"]);
    if (is(/educat|degree|college|university|study|studied|b\.?tech|cgpa|gpa|graduat|qualification/)) return base(`${D.education.title}, ${D.education.org}, ${D.education.dates}. ${D.education.text}`, "#credentials", "See his credentials", ["What certificates does he have?", "Does he have a patent?"]);
    if (is(/speak|spoken|telugu|hindi|english|mother tongue/)) return base(`He speaks ${D.languages}.`, "#credentials", "See his credentials", ["Where is he based?"]);
    if (is(/currently|right now|these days|current (job|role|company)|doing now/)) return base(`He’s working on contract as an ${jobs.map((j) => `${j.title} for ${j.org}`).join(" and ").toLowerCase().replace("ai r", "AI r").replace("handshake ai", "Handshake AI")}, and he’s open to full-time roles.`, "#experience", "See his experience", ["Is he available?", "What did he do at BONbLOC?"]);
    if (is(/\b(ai|llm|llms|machine learning|ml|evaluat\w*|adversarial|prompt\w*|red.?team\w*)\b/)) return base("Two sides. He builds with AI: a pull request reviewer on the Model Context Protocol, and a helpdesk that sorts tickets with Claude and checks every answer. And he checks AI: on contract he writes prompts designed to make models fail and grades their answers against rubrics.", "#experience", "See his experience", ["How does the review agent work?", "Does he have a patent?"]);
    if (is(/front.?end|\bui\b/)) return base("He’s mainly a backend engineer. On the front end he has worked with React, HTML and CSS.", "#credentials", "See his tools", ["What is he best at?", "Show me his projects"]);
    if (is(/back.?end|server|\bapis?\b|\brest\b/)) return base("Backend is his main work: NestJS and Node.js services with PostgreSQL and Redis. At BONbLOC he owned a service with 59 REST endpoints and more than 20 WebSocket events.", "#messaging", "See that project", ["Which databases has he used?", "Is he available?"]);
    if (is(/test|quality|debug|bug/)) return base("He wrote and ran test cases before releases at BONbLOC and fixed more than 15 tracked production issues on a learning platform. Three of his own projects here have 96 passing unit tests between them.", "#work", "See the projects", ["How does the review agent work?"]);
    if (is(/weakness|bad at|cant do/)) return base("He lists what he’d change in each project. For the review agent: " + D.work[0].next, "#" + D.work[0].id, "Go to the project", ["What is he best at?"]);
    if (is(/best at|strength|strong|skills?|tools?|tech|stack|languages?|good at|why should|special|stand out/)) return base(`Backend engineering and checking AI output. He reaches for ${D.tools[0].items}.`, "#credentials", "See all his tools", ["Which projects can I try?", "What AI work does he do?"]);
    if (is(/award|achievement|achieve|promot|accomplish/)) return base("At BONbLOC he was promoted after six months on a 96% evaluation and won the company’s Star of the Month.", "#experience", "See his experience", ["Does he have a patent?"]);
    if (is(/projects?|portfolio|built|build|made|demo|try|work/)) return base(`Four to try here: ${list(D.work.map((p) => p.title))}. Smaller ones include ${list(D.more.map((m) => m.title.toLowerCase().replace("power bi", "Power BI")))}.`, "#work", "Go to the work", D.work.map((p) => `Tell me about ${p.title}`).slice(0, 3));
    if (is(/experience|worked|work|jobs?|career|company|companies|background|intern/)) return base(D.experience.map((j) => `– ${j.title}, ${j.org}, ${j.dates}`).join("\n"), "#experience", "See his experience", ["What did he do at BONbLOC?", "Is he available?"]);
    if (is(/who is|about (pavan|him|yourself)|introduce|tell me|summary|bio/) || norm(raw) === "pavan") return base(`Pavan is a software engineer from Vijayawada. He spent about 11 months at BONbLOC building backend services, owned a messaging service there, and now evaluates AI models on contract. ${D.availability}.`, "#experience", "See his experience", ["What is he best at?", "Which projects can I try?", "Is he available?"]);

    /* last resort: best overlap with a project or job */
    const best = places.map((x) => ({ x, n: words.filter((w) => w.length > 3 && has(x.text, w)).length })).sort((a, b) => b.n - a.n)[0];
    if (best.n >= 2 || (best.n === 1 && words.length <= 2)) return best.x.p ? project(best.x.p) : base(`The closest match is ${best.x.name}. ${best.x.j ? best.x.j.points.join(" ") : D.more.find((m) => m.title === best.x.name).text}`, best.x.href, "Show me");
    return base("That isn’t on this site, so here’s an honest blank. Pavan can answer it by email.", `mailto:${D.email}?subject=${encodeURIComponent("A question from your portfolio")}&body=${encodeURIComponent(raw)}`, "Email him this question");
  };
}
