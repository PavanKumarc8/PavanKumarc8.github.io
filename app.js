import { createToolHandlers } from "./assets/tool-handlers.js";
import { parseResponse } from "./assets/triage.js";
import { makeAssistant } from "./assistant.js";
import { makeScene } from "./scene.js?v=3";

const D = window.PORTFOLIO;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = (u) => (/^(https?:\/\/|mailto:|#|assets\/)/.test(u || "") ? esc(u) : "#");
const ext = (u) => (/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : "");
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

let toastTimer;
function toast(text) {
  const t = $("#toast");
  t.textContent = text;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("on"), 2600);
}
async function copy(text, done) {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch { toast(text); }
}

const NOTE_LABEL = { run: "Run it.", open: "Open it.", ask: "Ask me." };
function note(n) {
  if (!n) return "";
  const link = n.href ? ` <a href="${safeUrl(n.href)}"${ext(n.href)}>Open the record</a>` : "";
  return `<p class="note"><b>${NOTE_LABEL[n.kind] || ""}</b> ${esc(n.text)}${link}</p>`;
}

/* ---------- static parts ---------- */
$("#headline").textContent = D.headline;
$("#intro").textContent = D.intro;
$("#avail").textContent = D.availability;
$("#contact-text").textContent = `I’m open to backend, full-stack and AI engineering roles in ${D.cities}`;
$("#mail").href = `mailto:${D.email}`;
$("#mail").textContent = `Email ${D.shortName.split(" ")[0]}`;
$("#copy-mail").onclick = () => copy(D.email, "Email address copied");
$("#c-linkedin").href = D.linkedin;
$("#c-github").href = $("#all-repos").href = `https://github.com/${D.github}`;
$("#all-repos").href += "?tab=repositories";

/* ---------- work ---------- */
const LOOKS = ["coral", "marigold", "rose", "wine"], FORMS = ["code", "tickets", "braces", "rooms"];
$("#work-list").innerHTML = D.work.map((p, i) => `
  <section class="project ${i % 2 ? "flip" : ""}" id="${esc(p.id)}" data-chapter data-look="${esc(p.look || LOOKS[i % 4])}" aria-labelledby="${esc(p.id)}-h">
    <div class="wrap">
      <div class="open">
        <div class="open-text">
          <h3 class="big" id="${esc(p.id)}-h">${esc(p.title)}</h3>
          <p class="lede">${esc(p.summary)}</p>
        </div>
        <div class="stage" data-shape="${esc(p.shape || FORMS[i % 4])}" aria-hidden="true"></div>
      </div>
      <div class="demo" data-demo="${esc(p.demo || "")}"></div>
      ${note(p.note)}
      <div class="facts">
        <div><h4>How it works</h4><ul>${p.how.map((h) => `<li>${esc(h)}</li>`).join("")}</ul></div>
        <div><h4>Built with</h4><p>${esc(p.stack.join(", "))}</p>
          ${p.repo ? `<p><a class="btn line" href="${safeUrl(p.repo)}" target="_blank" rel="noopener">Read the source code</a></p>` : ""}</div>
        ${p.next ? `<div><h4>What I’d change next</h4><p>${esc(p.next)}</p></div>` : ""}
      </div>
    </div>
  </section>`).join("");

$("#more-list").innerHTML = D.more.map((m) => `
  <li><div><b>${esc(m.title)}</b><p>${esc(m.text)}</p></div>
  <div class="side">${esc(m.tags)}<br><a class="text-link" href="${safeUrl(m.href)}"${ext(m.href)} aria-label="${esc(m.linkText)}: ${esc(m.title)}">${esc(m.linkText)}</a></div></li>`).join("");

/* ---------- experience, credentials ---------- */
$("#exp-list").innerHTML = D.experience.map((j) => `
  <article class="job">
    <p class="dates">${esc(j.dates)}</p>
    <h3 class="mid">${esc(j.title)}</h3>
    <p class="org">${esc(j.org)}, ${esc(j.type)}</p>
    <ul>${j.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    ${note(j.note)}
  </article>`).join("");

if (D.story && $("#story-list")) $("#story-list").innerHTML = D.story.map((x) => `
  <article class="job">
    <p class="dates">${esc(x.when)}</p>
    <h3 class="mid">${esc(x.title)}</h3>
    <p class="story-text">${esc(x.text)}</p>
  </article>`).join("");
const roleWords = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
$("#exp-h").textContent = `${roleWords[D.experience.length] || D.experience.length} roles since 2024`;
if (D.profiles && $("#c-profiles")) $("#c-profiles").outerHTML = D.profiles.map((p) => `<a href="${safeUrl(p.href)}" target="_blank" rel="noopener">${esc(p.name)}</a>`).join("");

const E = D.education, P = D.patent, R = D.research;
$("#cred-lead").insertAdjacentHTML("beforeend", `
  <article class="lead"><p class="dates">Patent application No. ${esc(P.number)}</p>
    <h3 class="mid">${esc(P.title).replace(/CNN-LSTM/g, '<span style="white-space:nowrap">CNN-LSTM</span>')}</h3><p>${esc(P.text)}</p>${note(P.note)}</article>
  ${R ? `<article class="lead"><p class="dates">Conference paper, ${esc(R.venue)}</p>
    <h3 class="mid">${esc(R.title)}</h3><p>${esc(R.text)}</p></article>` : ""}
  <article class="lead"><p class="dates">${esc(E.dates)}</p>
    <h3 class="mid">${esc(E.title)}</h3><p>${esc(E.org)}. ${esc(E.text)}</p></article>`);
$("#cred-list").innerHTML = `
  <div class="cred-grid">
    <div><h3 class="mid" id="certs-h">Certificates</h3>
    <ul class="rows certs" aria-labelledby="certs-h">${D.certificates.map((c) => `
      <li><a href="${safeUrl(c.href)}" target="_blank" rel="noopener" aria-label="${esc(c.name)}, ${esc(c.by)}, ${esc(c.year)}. ${esc(c.proof)}"><b>${esc(c.name)}</b><span>${esc(c.by)}, ${esc(c.year)}</span><i>${esc(c.proof)}</i></a></li>`).join("")}</ul></div>
    <div><h3 class="mid">Tools</h3>
    <dl class="tools">${D.tools.map((t) => `<div><dt>${esc(t.label)}</dt><dd>${esc(t.items)}</dd></div>`).join("")}
      <div><dt>Languages I speak</dt><dd>${esc(D.languages)}</dd></div></dl></div>
  </div>`;

/* ---------- GitHub, live with a saved copy as backup ---------- */
const when = (iso) => new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
function drawRepos(list, live) {
  const hide = new Set(D.repos.hide.map((x) => x.toLowerCase()));
  const pinned = (r) => ((r.topics || []).includes("portfolio") ? 1 : 0);
  const shown = list
    .filter((r) => !r.fork && !hide.has(r.name.toLowerCase()))
    .sort((a, b) => pinned(b) - pinned(a) || new Date(b.pushed_at) - new Date(a.pushed_at))
    .slice(0, D.repos.max);
  $("#repo-list").innerHTML = shown.map((r) => {
    const label = r.name.replace(/[-_]+/g, " ").trim();
    const about = D.repos.describe[r.name] || r.description || "";
    return `<li><div><a class="name" href="https://github.com/${esc(D.github)}/${encodeURIComponent(r.name)}" target="_blank" rel="noopener">${esc(label)}</a>${about ? `<p>${esc(about)}</p>` : ""}</div><div class="side">${r.language ? esc(r.language) + "<br>" : ""}Updated ${when(r.pushed_at)}</div></li>`;
  }).join("");
  $("#repo-note").textContent = live ? "This list just came from GitHub, so new repositories appear on their own." : "GitHub isn’t answering right now, so this is a saved copy.";
}
drawRepos(D.repos.saved, false);
(async () => {
  const key = "repos-v1";
  try {
    const hit = JSON.parse(sessionStorage.getItem(key) || "null");
    if (hit && Date.now() - hit.at < 6e5) return drawRepos(hit.list, true);
  } catch { /* no storage */ }
  try {
    const r = await fetch(`https://api.github.com/users/${D.github}/repos?per_page=100&sort=pushed`);
    if (!r.ok) return;
    const list = (await r.json()).map(({ name, description, language, pushed_at, fork, topics }) => ({ name, description, language, pushed_at, fork, topics }));
    drawRepos(list, true);
    try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), list })); } catch { /* no storage */ }
  } catch { /* keep the saved copy */ }
})();

/* ---------- demo 1: the review agent ----------
   Tool output was recorded from the real MCP server on a small sample
   repo. The path check runs the project's own tool-handlers.ts. */
const SAMPLE = {
  "/repo/package.json": `{ "name": "orders-service", "version": "1.0.0", "type": "module", "scripts": { "test": "node --test" } }\n`,
  "/repo/src/retry.js": `export const TIMEOUT_MS = 10;

export async function withRetry(task, attempts = 3) {
  let lastError;
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
      await new Promise((r) => setTimeout(r, TIMEOUT_MS));
    }
  }
  throw lastError;
}
`,
};
const diffHtml = (t) => esc(t).split("\n").map((l) => (l[0] === "+" ? `<span class="add">${l}</span>` : l[0] === "-" ? `<span class="del">${l}</span>` : l)).join("\n");
const STEPS = [
  { name: "get_diff", does: "See what changed", say: "Claude asks for the change first. The server runs git and returns only the diff.",
    html: `<pre tabindex="0">${diffHtml(`--- a/src/retry.js
+++ b/src/retry.js
@@ -1,4 +1,4 @@
-export const TIMEOUT_MS = 1000;
+export const TIMEOUT_MS = 10;
 
 export async function withRetry(task, attempts = 3) {
   let lastError;`)}</pre>` },
  { name: "read_file", does: "Read around it", say: "One number changed. To judge it, Claude needs to know what the number does, so it reads that file and nothing else.",
    html: `<pre tabindex="0">${esc(SAMPLE["/repo/src/retry.js"])}</pre>` },
  { name: "run_tests", does: "Check the behaviour", say: "Then it runs the test suite and gets the output and the exit code.",
    html: `<pre tabindex="0"><span class="add">ok 1 - returns the first success</span>
<span class="del">not ok 2 - waits at least a second between attempts
  error: 'timeout is 10ms'</span>

# tests 2
# pass 1
# fail 1
exit code 1</pre>` },
  { name: "Review", does: "Posted on the pull request", say: "With that evidence, it writes the review in three fixed sections. This one is a sample written for the demo.",
    html: `<div class="review">
      <div><h5>Bugs</h5><ul><li><code>src/retry.js</code>: the wait between retries drops from 1000 ms to 10 ms. If the service behind it is down, every caller hits it three times in 30 ms. Test 2 fails because of this.</li></ul></div>
      <div><h5>Style issues</h5><ul><li>None.</li></ul></div>
      <div><h5>Suggestions</h5><ul><li>Keep 1000 ms, or grow the wait after each attempt and add a little randomness.</li></ul></div></div>` },
];
function reviewDemo(el) {
  el.innerHTML = `
    <div class="steps">
      <ol aria-label="Steps of a review">${STEPS.map((s, i) => `<li><button type="button" data-i="${i}"><b>${i + 1}. ${esc(s.name)}</b><span>${esc(s.does)}</span></button></li>`).join("")}</ol>
      <div class="pane" id="rv-pane" aria-live="polite"></div>
    </div>
    <div class="lock">
      <h4>Now try to get out of the repo</h4>
      <p class="small">Type any path. The project’s own read_file handler decides, running in your browser on a pretend repo with two files.</p>
      <form class="inline-form"><label class="sr" for="rv-path">Path to read</label><input class="path-input" id="rv-path" value="../../etc/passwd" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="200"><button class="btn solid" type="submit">Read file</button></form>
      <div class="chips" role="group" aria-label="Paths to try">${["../../etc/passwd", "src/retry.js", "src/../package.json", "/etc/hosts"].map((p) => `<button class="chip" type="button"><code>${esc(p)}</code></button>`).join("")}</div>
      <div class="result" role="status">Nothing read yet.</div>
    </div>`;
  const pane = $("#rv-pane", el), btns = $$(".steps ol button", el);
  const show = (i, focus) => {
    const s = STEPS[i];
    btns.forEach((b, k) => (k === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
    pane.innerHTML = `<p class="say">${esc(s.say)}</p>${s.html}<button class="btn ${i < STEPS.length - 1 ? "solid" : "line"}" type="button">${i < STEPS.length - 1 ? `Next: ${esc(STEPS[i + 1].name === "Review" ? "the review" : STEPS[i + 1].name)}` : "Start again"}</button>`;
    const n = $(".btn", pane);
    n.onclick = () => show((i + 1) % STEPS.length, true);
    if (focus) n.focus({ preventScroll: true });
  };
  btns.forEach((b, i) => (b.onclick = () => show(i)));
  show(0);

  const handlers = createToolHandlers({
    repoRoot: "/repo",
    readFile: async (p) => {
      if (p in SAMPLE) return SAMPLE[p];
      throw new Error(`ENOENT: no such file or directory, open '${p}'`);
    },
    execFileAsync: async () => ({ stdout: "", stderr: "" }),
  });
  const input = $("#rv-path", el), out = $(".result", el);
  const read = async () => {
    const res = JSON.parse((await handlers.readFileHandler({ filePath: input.value })).content[0].text);
    const blocked = !res.ok && /outside/.test(res.error);
    out.className = "result " + (res.ok ? "good" : blocked ? "bad" : "");
    out.innerHTML = res.ok
      ? `<strong>Allowed.</strong> Read ${esc(res.resolvedPath)}<pre tabindex="0">${esc(res.contents)}</pre>`
      : `<strong>${blocked ? "Blocked." : "No such file."}</strong> ${esc(res.error)}`;
  };
  $("form", el).onsubmit = (e) => { e.preventDefault(); read(); };
  $$(".chip", el).forEach((c) => (c.onclick = () => { input.value = c.textContent; read(); }));
}

/* ---------- demo: the helpdesk's answer checker ----------
   parseResponse is the project's own ai-triage.service.ts. */
const REPLIES = [
  { label: "A good answer", raw: `{
  "category": "billing",
  "priority": "HIGH",
  "reasoning": "The customer was charged twice.",
  "suggestedResponse": "Sorry about the double charge. We are refunding the second payment now."
}` },
  { label: "Wrapped in a code block", raw: "```json\n{\n  \"category\": \"Account Access\",\n  \"priority\": \"urgent\",\n  \"reasoning\": \"The user is locked out.\",\n  \"suggestedResponse\": \"We are unlocking your account.\"\n}\n```" },
  { label: "An invented priority", raw: `{
  "category": "bug",
  "priority": "SUPER CRITICAL",
  "reasoning": "The export button fails."
}` },
  { label: "Not JSON at all", raw: "Sure! I would call this a billing issue, and it looks quite serious." },
];
function triageDemo(el) {
  el.innerHTML = `<div class="config">
    <div><label for="tr-raw">What the model sent back</label><textarea id="tr-raw" rows="10" spellcheck="false" autocapitalize="off"></textarea>
      <div class="chips" role="group" aria-label="Model answers to try">${REPLIES.map((r, i) => `<button class="chip" type="button" data-i="${i}">${esc(r.label)}</button>`).join("")}</div></div>
    <div><p><b>What the service saves</b></p><dl class="ticket" id="tr-out"></dl><div class="result" id="tr-say" role="status"></div></div></div>`;
  const raw = $("#tr-raw", el), out = $("#tr-out", el), say = $("#tr-say", el);
  const draw = () => {
    const r = parseResponse(raw.value);
    let sent = {};
    try { sent = JSON.parse(raw.value.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "")) || {}; } catch { sent = null; }
    const same = (k) => sent && typeof sent[k] === "string" && sent[k].trim().toLowerCase() === String(r[k]).toLowerCase();
    const rows = [["category", "Category"], ["priority", "Priority"], ["reasoning", "Reason"], ["suggestedResponse", "Draft reply"]];
    const fixed = rows.filter(([k]) => !same(k));
    out.innerHTML = rows.map(([k, n]) => `<div${same(k) ? "" : ' class="swapped"'}><dt>${n}</dt><dd>${esc(r[k])}${same(k) ? "" : " <i>(safe default)</i>"}</dd></div>`).join("");
    say.className = "result " + (fixed.length ? "bad" : "good");
    say.innerHTML = !fixed.length
      ? `<strong>Accepted.</strong> ${/^\s*```/.test(raw.value) ? "It removed the code block and tidied the fields first." : "Every field passed."}`
      : sent ? `<strong>Partly rejected.</strong> ${fixed.length} of 4 fields replaced. The ticket still gets saved.`
      : `<strong>Rejected.</strong> This isn’t valid JSON, so all four fields are safe defaults. The ticket still gets saved.`;
  };
  raw.oninput = draw;
  $$(".chip", el).forEach((c) => (c.onclick = () => { raw.value = REPLIES[c.dataset.i].raw; draw(); }));
  raw.value = REPLIES[2].raw;
  draw();
}

/* ---------- demo 2: smartconfig in real Python ---------- */
const PY = "https://cdn.jsdelivr.net/npm/pyodide@314.0.8/";
const CONFIG = {
  ok: { label: "Working file", env: "PORT=9090\nDB_HOST=db.internal", text: `app = "orders"\n\n[server]\nhost = "\${HOST:127.0.0.1}"\nport = "\${PORT:8080}"\ndebug = "\${DEBUG:false}"\n\n[database]\nhost = "\${DB:HOST:localhost}"\npassword = "\${DB_PASSWORD:change-me}"\n` },
  missing: { label: "Forget a variable", env: "PORT=9090", text: `app = "orders"\n\n[server]\nport = "\${PORT:8080}"\n\n[database]\npassword = "\${DB_PASSWORD}"\n` },
  type: { label: "Break a type", env: "PORT=eighty", text: `app = "orders"\n\n[server]\nport = "\${PORT:8080}"\ndebug = "yes"\n` },
};
let pyReady;
async function loadPy(say) {
  const { loadPyodide } = await import(window.PYODIDE_URL ? window.PYODIDE_URL + "pyodide.mjs" : PY + "pyodide.mjs");
  const py = await loadPyodide({ indexURL: window.PYODIDE_URL || PY });
  say("Loading smartconfig…");
  py.FS.mkdirTree("/lib/smartconfig");
  await Promise.all(["init", "exceptions", "interpolator", "loader", "validator"].map(async (f) => {
    const r = await fetch(`assets/smartconfig/${f}.py`);
    if (!r.ok) throw new Error("library file missing");
    py.FS.writeFile(`/lib/smartconfig/${f === "init" ? "__init__" : f}.py`, await r.text());
  }));
  py.runPython(`
import sys, json, os
sys.path.insert(0, "/lib")
from smartconfig import ConfigLoader
SCHEMA = {"app": (str, False),
  "server": ({"host": (str, False), "port": (int, False), "debug": (bool, False)}, False),
  "database": ({"host": (str, False), "password": (str, False)}, False)}
def run(text, env):
    keep = dict(os.environ)
    try:
        for line in env.splitlines():
            if "=" in line:
                k, v = line.split("=", 1)
                os.environ[k.strip()] = v.strip()
        cfg = ConfigLoader(validate=True, schema=SCHEMA).load_from_string(text, format="toml")
        lines = []
        def walk(d, path):
            for k, v in d.items():
                if isinstance(v, dict): walk(v, path + "." + k)
                else: lines.append(f"{path}.{k} = {v!r}  # {type(v).__name__}")
        walk(cfg, "config")
        return json.dumps({"ok": True, "out": "\\n".join(lines)})
    except Exception as e:
        return json.dumps({"ok": False, "kind": type(e).__name__, "out": str(e)})
    finally:
        os.environ.clear(); os.environ.update(keep)
`);
  return py.globals.get("run");
}
function configDemo(el) {
  el.innerHTML = `<div class="config">
    <div><label for="cf-env">Environment variables</label><textarea id="cf-env" rows="3" spellcheck="false" autocapitalize="off"></textarea>
      <label for="cf-text">settings.toml</label><textarea id="cf-text" rows="12" spellcheck="false" autocapitalize="off"></textarea>
      <div class="chips" role="group" aria-label="Examples">${Object.entries(CONFIG).map(([k, c]) => `<button class="chip" type="button" data-k="${k}">${esc(c.label)}</button>`).join("")}</div></div>
    <div><button class="btn solid" type="button" id="cf-run">Run it in Python</button>
      <p class="small" id="cf-say" role="status">The first run downloads Python, about 6 MB. After that it’s instant.</p>
      <div class="result" id="cf-out">Edit the settings, then run them.</div></div></div>`;
  const env = $("#cf-env", el), text = $("#cf-text", el), say = $("#cf-say", el), out = $("#cf-out", el), btn = $("#cf-run", el);
  const fill = (k) => { env.value = CONFIG[k].env; text.value = CONFIG[k].text; };
  fill("ok");
  const run = async () => {
    btn.disabled = true;
    if (!pyReady) say.textContent = "Downloading Python…";
    try {
      pyReady ||= loadPy((t) => (say.textContent = t));
      const r = JSON.parse((await pyReady)(text.value, env.value));
      say.textContent = "Ran on your device. Change anything and run it again.";
      out.className = "result " + (r.ok ? "good" : "bad");
      out.innerHTML = r.ok ? `<strong>Loaded.</strong><pre tabindex="0">${esc(r.out)}</pre>` : `<strong>Refused to start.</strong><pre tabindex="0">${esc(r.kind)}: ${esc(r.out)}</pre>`;
    } catch {
      pyReady = null;
      say.textContent = "Python didn’t download. Check your connection and run it again, or read the source code below.";
    }
    btn.disabled = false;
  };
  btn.onclick = run;
  $$(".chip", el).forEach((c) => (c.onclick = () => { fill(c.dataset.k); if (pyReady) run(); else out.textContent = "Ready. Run it to see the result."; }));
}

/* ---------- demo 3: tenant rooms, a small model ---------- */
function roomsDemo(el) {
  const T = { a: { name: "Northside School", people: ["Asha", "Ravi"] }, b: { name: "Lakeview School", people: ["Meera", "John"] } };
  el.innerHTML = `<div class="rooms">
    <p>Two customers share one server. Send a message from either side and watch who gets it.</p>
    <div class="tenants">${Object.entries(T).map(([k, t]) => `<div class="tenant" data-t="${k}"><h4>${t.name}</h4>
      ${t.people.map((p) => `<div class="client"><span>${p}</span><output>No messages</output></div>`).join("")}
      <button class="btn line" type="button" data-from="${k}">Send from ${t.name.split(" ")[0]}</button></div>`).join("")}</div>
    <div><button class="btn line" type="button" data-cheat>Cheat: Northside sends to Lakeview’s room</button></div>
    <p class="log" role="status">Waiting for a message.</p></div>`;
  const texts = ["The bus is ten minutes late", "Results are out", "Holiday on Monday", "Fee portal is back"];
  let n = 0;
  // Same rule as a tenant-scoped gateway: the room comes from the login, never from the message.
  const gateway = (token, msg) => ({ room: `tenant:${token.tenant}`, ignored: msg.tenant && msg.tenant !== token.tenant });
  const send = (from, claimed) => {
    const msg = texts[n++ % texts.length];
    const { room, ignored } = gateway({ tenant: from }, { tenant: claimed, text: msg });
    $$(".tenant", el).forEach((t) => $$("output", t).forEach((o) => {
      const got = room === `tenant:${t.dataset.t}`;
      o.classList.remove("got");
      if (got) { o.textContent = msg; void o.offsetWidth; o.classList.add("got"); }
    }));
    const me = T[from].name, other = T[from === "a" ? "b" : "a"].name;
    $(".log", el).textContent = ignored
      ? `The message asked for ${T[claimed].name}’s room. The server ignored that and used the school in the login, so it stayed in ${me}. ${other} got nothing.`
      : `“${msg}” went to everyone at ${me}. ${other} got nothing.`;
  };
  $$("[data-from]", el).forEach((b) => (b.onclick = () => send(b.dataset.from)));
  $("[data-cheat]", el).onclick = () => send("a", "b");
}
const DEMOS = { review: reviewDemo, triage: triageDemo, config: configDemo, rooms: roomsDemo };
$$("[data-demo]").forEach((el) => (DEMOS[el.dataset.demo] ? DEMOS[el.dataset.demo](el) : el.remove()));

/* ---------- header, menu, theme, back to top ---------- */
const menu = $("#menu"), panel = $("#menu-panel");
const setMenu = (open) => { panel.hidden = !open; menu.setAttribute("aria-expanded", open); };
menu.onclick = () => setMenu(panel.hidden);
panel.onclick = (e) => { if (e.target.closest("a,button")) setMenu(false); };
const root = document.documentElement, themeBtn = $("#theme");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const scene = makeScene($("#dots"), $$("[data-shape]").map((el) => ({ el, shape: el.dataset.shape })), { still: calm });
if (!scene) root.classList.add("nodots");
themeBtn.setAttribute("aria-pressed", root.dataset.theme === "dark");
themeBtn.onclick = () => {
  const dark = root.dataset.theme !== "dark";
  root.dataset.theme = dark ? "dark" : "light";
  themeBtn.setAttribute("aria-pressed", dark);
  store.set("theme", root.dataset.theme);
  scene?.recolour();
};
/* the job you are reading lights its own step */
const jobs = $$(".job"), seen = new Map();
const reading = new IntersectionObserver((es) => {
  es.forEach((e) => seen.set(e.target, e.isIntersecting));
  const k = jobs.findIndex((j) => seen.get(j));
  if (k >= 0) scene?.light("steps", -0.96 + (jobs.length - 1 - k) * 0.48);
  jobs.forEach((j, i) => j.classList.toggle("now", i === k));
}, { root: document, rootMargin: "-38% 0px -50% 0px" });
jobs.forEach((j) => reading.observe(j));
const toTop = $("#to-top");
toTop.onclick = () => { scrollTo({ top: 0 }); $(".brand").focus({ preventScroll: true }); };
let ticking = false, lastY = 0;
addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { const up = scrollY < lastY - 2, down = scrollY > lastY + 2; if (up || down) toTop.hidden = down || scrollY < innerHeight * 1.5; lastY = scrollY; ticking = false; });
}, { passive: true });
const spy = new IntersectionObserver((es) => es.forEach((e) => {
  const a = $(`.links a[href="#${e.target.id}"]`);
  if (a) e.isIntersecting ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
}), { root: document, rootMargin: "-45% 0px -50% 0px" });
$$("main > [id]").forEach((s) => spy.observe(s));

/* ---------- dialogs ---------- */
$$("dialog").forEach((d) => {
  $$("[data-close]", d).forEach((b) => (b.onclick = () => d.close()));
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
});

/* ---------- assistant ---------- */
const askBox = $("#ask"), log = $("#ask-log"), askInput = $("#ask-input");
const answer = makeAssistant(D);
const history = [];
const START = ["What is he best at?", "Is he open to remote work?", "How does the review agent work?", "Which databases has he used?"];
function bubble(cls, html) {
  const d = document.createElement("div");
  d.className = cls;
  d.innerHTML = html;
  log.append(d);
  log.scrollTop = log.scrollHeight;
  return d;
}
function suggest(list) {
  $$(".chips", log).forEach((c) => c.remove());
  const d = bubble("chips", list.map((s) => `<button class="chip" type="button">${esc(s)}</button>`).join(""));
  $$(".chip", d).forEach((c) => (c.onclick = () => ask(c.textContent)));
}
async function ask(q) {
  q = q.trim();
  if (!q) return;
  bubble("q", esc(q));
  const local = answer(q);
  let text = local.text, href = local.href, label = local.label;
  const b = bubble("a", "<p>Looking…</p>");
  if (D.aiEndpoint && !local.final) {
    try {
      const r = await fetch(D.aiEndpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question: q, history: history.slice(-4) }), signal: AbortSignal.timeout(15000) });
      const j = await r.json();
      if (r.ok && j.answer) text = j.answer;
    } catch { /* built-in answer stays */ }
  }
  history.push({ q, a: text });
  const link = label === "resume" ? `<p class="src"><a href="#resume" data-resume>Open the resume</a></p>` : href ? `<p class="src"><a href="${safeUrl(href)}"${ext(href)} data-jump>${esc(label)}</a></p>` : "";
  b.innerHTML = `<p>${esc(text)}</p>${link}`;
  suggest(local.next || START.slice(0, 3));
}
function openAsk() {
  if (askBox.open) return;
  askBox.showModal();
  if (!log.children.length) {
    bubble("a", `<p>Ask about Pavan’s work, skills or availability. ${D.aiEndpoint ? "Answers come only from this site." : "I answer only from what’s on this site, and I’ll say so when something isn’t here."}</p>`);
    suggest(START);
  }
  askInput.focus();
}
$("#ask-open").onclick = openAsk;
$("#ask-form").onsubmit = (e) => { e.preventDefault(); ask(askInput.value); askInput.value = ""; };
log.addEventListener("click", (e) => { if (e.target.closest("[data-jump]")) askBox.close(); });
addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openAsk(); }
});

/* ---------- resume viewer ---------- */
const rz = $("#resume"), stage = $("#resume-stage"), zoomBtn = $("#resume-zoom");
const resumeLink = D.site + "#resume";
$("#resume-dl").href = $("#resume-open").href = D.resume;
let pdfDoc, zoomed = false;
async function drawPdf() {
  const pdfjs = await import("./assets/pdfjs/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("./assets/pdfjs/pdf.worker.min.mjs", import.meta.url).href;
  pdfDoc ||= await pdfjs.getDocument({ url: new URL(D.resume, document.baseURI).href }).promise;
  const fit = Math.min(stage.clientWidth - 32, 900);
  const width = zoomed ? Math.max(fit * 1.7, 900) : fit;
  const ratio = Math.min(devicePixelRatio || 1, 2.5);
  const out = [];
  for (let i = 1; i <= pdfDoc.numPages; i++) {
    const page = await pdfDoc.getPage(i);
    const vp = page.getViewport({ scale: (width / page.getViewport({ scale: 1 }).width) * ratio });
    const c = document.createElement("canvas");
    c.width = vp.width; c.height = vp.height; c.style.width = width + "px";
    c.setAttribute("role", "img");
    c.setAttribute("aria-label", "Resume page. Use Open PDF for a version a screen reader can read.");
    await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
    out.push(c);
  }
  stage.replaceChildren(...out);
}
function resumeFail() {
  stage.innerHTML = `<p class="resume-wait">The preview didn’t load. <a href="${safeUrl(D.resume)}" target="_blank" rel="noopener">Open the PDF</a> instead.</p>`;
}
async function openResume() {
  if (askBox.open) askBox.close();
  if (!rz.open) rz.showModal();
  history_set("#resume");
  if (!$("canvas", stage)) await drawPdf().catch(resumeFail);
}
function history_set(hash) { window.history.replaceState(null, "", hash || location.pathname + location.search); }
async function setZoom(on, fx = 0.5, fy = 0) {
  zoomed = on;
  rz.classList.toggle("zoomed", on);
  zoomBtn.setAttribute("aria-pressed", on);
  zoomBtn.textContent = on ? "Zoom out" : "Zoom in";
  await drawPdf().catch(resumeFail);
  stage.scrollTo({ left: (stage.scrollWidth - stage.clientWidth) * fx, top: (stage.scrollHeight - stage.clientHeight) * fy });
}
zoomBtn.onclick = () => setZoom(!zoomed);
stage.onclick = (e) => {
  if (e.target.tagName === "CANVAS") {
    const r = e.target.getBoundingClientRect();
    setZoom(!zoomed, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  } else if (e.target === stage) rz.close();
};
rz.addEventListener("close", () => { if (location.hash === "#resume") history_set(""); if (zoomed) { zoomed = false; rz.classList.remove("zoomed"); zoomBtn.textContent = "Zoom in"; zoomBtn.setAttribute("aria-pressed", false); stage.innerHTML = '<p class="resume-wait">Opening the resume…</p>'; } });
const touch = matchMedia("(pointer: coarse)").matches && navigator.share;
if (touch) $("#resume-share").textContent = "Share";
$("#resume-share").onclick = () => touch
  ? navigator.share({ title: `${D.name}, resume`, url: resumeLink }).catch(() => {})
  : copy(resumeLink, "Link copied");
document.addEventListener("click", (e) => { const b = e.target.closest("[data-resume]"); if (b) { e.preventDefault(); openResume(); } });
let rt;
addEventListener("resize", () => { if (rz.open) { clearTimeout(rt); rt = setTimeout(() => drawPdf().catch(resumeFail), 200); } });
if (location.hash === "#resume") openResume();
