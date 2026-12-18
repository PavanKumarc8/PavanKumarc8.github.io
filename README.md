# Pavan Kumar Pattipu, portfolio

Live at https://pavankumarc8.github.io. Plain HTML, CSS and JavaScript. No build step, no server, no keys.

## Change something

Open `data.js` on GitHub, press the pencil, edit the text between the quotes, commit. The site updates in a minute or two.

| To change | Edit in `data.js` |
|---|---|
| Headline, intro, cities | `headline`, `intro`, `cities` |
| A project with a demo | `work` |
| A one-line project | `more`: copy a block, change the text |
| Jobs, education, patent | `experience`, `education`, `patent` |
| Certificates, tools | `certificates`, `tools` |
| What the assistant knows | `faq`: add an `ask` and an `answer` |

A project in `work` without a demo: leave out the `demo` line. `look` picks its colours (`coral`, `marigold`, `rose`, `wine`, `mint`, `cobalt`, `white`, `teal`) and `shape` picks what the dots build (`code`, `tickets`, `braces`, `rooms`, `steps`, `tick`, `globe`). Leave both out and the site chooses.

**Notes under a project.** `kind` is `run` (a visitor can check it on the page), `open` (a public record, add `href`) or `ask` (the proof is private).

**GitHub list.** New public repositories appear on their own. Add the topic `portfolio` to a repository to pin it. Add a name to `repos.hide` to hide it.

**Resume.** Upload a new PDF over `assets/Pavan_Kumar_Pattipu_Resume.pdf` with the same name. The viewer picks it up.

After changing `styles.css`, `app.js` or `scene.js`, raise the `?v=2` numbers in `index.html` so browsers fetch the new file.

## The dots

`scene.js` draws the portrait and every object in plain WebGL2, no libraries. `assets/face.png` holds the portrait: red is brightness, green is depth, blue is the outline. Chapter colours live at the top of `styles.css`: `--g` ground, `--k` text, `--p0` to `--p3` dots. Visitors who ask their device for less motion get a still version, and browsers without WebGL2 get the photo.

## How the demos work

- **Review agent**: `assets/tool-handlers.js` is `src/tool-handlers.ts` from [mcp-code-review-agent](https://github.com/PavanKumarc8/mcp-code-review-agent), bundled for the browser. The tool output in the steps was recorded from the real MCP server on a sample repository. The review text is a sample.
- **Helpdesk**: `assets/triage.js` is the service's own `ai-triage.service.ts`, bundled with the Claude client left out. It only checks text you type; no model is called.
- **smartconfig**: the library's own Python files run in the browser through [Pyodide](https://pyodide.org).
- **Messaging**: a small model written for this page. It contains no company code.

## Optional: a real AI model behind "Ask about me"

The built-in answers need nothing. To use an AI model instead, create a free Cloudflare account, make a Worker from `worker/worker.js`, add a Workers AI binding named `AI`, and paste the Worker's URL into `aiEndpoint` in `data.js`. No key goes in this repository. If the model is busy, the built-in answers take over.
