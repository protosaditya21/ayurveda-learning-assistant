# Ayu — Ayurveda Teaching Chatbot
## Complete Setup & Deployment Guide

Ayu teaches beginners the fundamentals of Ayurveda: the five elements (Panchamahabhutas), the three doshas, Prakriti, Agni, Dinacharya, Ritucharya, the six tastes and the three Trigunas. It has guided lessons, quizzes, a dosha-tendency quiz, and free-form Q&A.

> **Educational use only.** Ayurveda is a complementary wellness tradition. Ayu teaches concepts; it does not diagnose, prescribe, or replace modern medical care.

---

## 0. What you got

```
ayu-chatbot/
├── public/
│   └── index.html        ← the entire chatbot front end (lessons, quizzes, UI)
├── server.js             ← tiny Node server: serves the page + secure AI proxy
├── system-prompt.txt     ← the tutor's rules and curriculum for AI answers
├── package.json          ← Node project file (no dependencies to install)
├── .env.example          ← template for your secret settings
├── .gitignore            ← keeps secrets out of Git
├── Dockerfile            ← optional: container deployment
└── INSTRUCTIONS.md       ← this guide
```

### How it works (30-second overview)

| Feature | Needs a server? | Needs an API key? |
|---|---|---|
| 11 guided lessons, analogies, comprehension checks | No | No |
| 5-question quizzes (12-question bank) | No | No |
| "Discover my dosha" quiz | No | No |
| Free-text questions answered by keyword matching the lessons ("Offline mode") | No | No |
| Free-text questions answered by Claude, grounded in the curriculum ("AI mode") | **Yes** (`server.js`) | **Yes** (Anthropic) |

The page automatically picks the best available mode at load time and shows which one it's in beneath the chat box. **You can deploy it with no AI at all** (Option A), or add AI (Options B–D).

---

## 1. Choose your path

| I want to… | Go to |
|---|---|
| Just try it on my computer, no setup | **Option A** (double-click) |
| Run it locally with AI answers | **Option B** |
| Put it on the internet with AI answers (recommended) | **Option C** (Render) |
| Put it on the internet as a free static page (no AI) | **Option D** (Netlify / GitHub Pages) |
| Use containers | **Option E** (Docker) |

---

## Option A — Try it instantly (offline mode, no setup)

1. Unzip the project.
2. Open the `public` folder.
3. Double-click **`index.html`**. It opens in your browser.

You'll see "Offline tutor mode" under the chat box. Lessons, quizzes and the dosha quiz all work. Typed questions are answered from the built-in lessons.

---

## Option B — Run locally with AI answers

### Step 1: Install Node.js
- Download the **LTS** version (18 or newer) from <https://nodejs.org> and install it.
- Verify in a terminal (Command Prompt / PowerShell on Windows, Terminal on Mac/Linux):
  ```bash
  node --version
  ```
  It should print `v18.x` or higher.

### Step 2: Get an Anthropic API key
1. Go to <https://console.anthropic.com> and sign in or create an account.
2. Add billing / credits (the API is pay-as-you-go; a small tutoring bot costs very little).
3. Open **API Keys → Create Key**. Name it `ayu-chatbot`.
4. **Copy the key now** (it starts with `sk-ant-`). You won't see it again.

### Step 3: Configure the project
1. In the project folder, copy `.env.example` to a new file named `.env`:
   - Mac/Linux: `cp .env.example .env`
   - Windows (PowerShell): `Copy-Item .env.example .env`
2. Open `.env` in any text editor and replace the placeholder:
   ```
   ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxx
   ```
3. Save. (Leave the other lines as they are for now.)

### Step 4: Start the server
```bash
cd path/to/ayu-chatbot
npm start
```
You should see:
```
Ayu running on http://localhost:3000  (AI mode: ON, model claude-haiku-5-5)
```
If it says `AI mode: OFF`, your `.env` isn't being read. Check the file name (it must be exactly `.env`, not `.env.txt`) and that it's in the same folder as `server.js`.

### Step 5: Use it
Open <http://localhost:3000>. Beneath the chat box it should say **"AI mode"**. Ask: *"Why does Pitta get worse in summer?"*

Press **Ctrl+C** in the terminal to stop.

---

## Option C — Deploy to the internet with AI (Render, recommended)

Render has a free tier and deploys Node apps directly from GitHub. (Railway, Fly.io, Heroku and any Node host work the same way: *start command* `npm start`, plus the environment variables below.)

### Step 1: Put the project on GitHub
1. Create a free account at <https://github.com>.
2. Click **New repository** → name it `ayu-chatbot` → keep it **Private** (or Public; the key is never in the code) → **Create**.
3. In the project folder run:
   ```bash
   git init
   git add .
   git commit -m "Ayu Ayurveda chatbot"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/ayu-chatbot.git
   git push -u origin main
   ```
4. **Check:** on GitHub you should see `server.js`, `public/`, etc. and **no `.env` file**. (`.gitignore` prevents it. If `.env` appears, delete it from the repo and rotate your API key.)

### Step 2: Create the Render web service
1. Sign up at <https://render.com> (you can use your GitHub login).
2. Click **New + → Web Service** → connect your GitHub → choose the `ayu-chatbot` repo.
3. Fill in:
   | Field | Value |
   |---|---|
   | Runtime | **Node** |
   | Build Command | *(leave blank or `npm install`)* |
   | Start Command | `npm start` |
   | Instance Type | Free (or any) |

### Step 3: Add secret environment variables
In the **Environment** section click **Add Environment Variable**:

| Key | Value |
|---|---|
| `ANTHROPIC_API_KEY` | your `sk-ant-…` key |
| `ANTHROPIC_MODEL` | `claude-haiku-5-5` *(optional; fast and low cost)* |
| `RATE_LIMIT_PER_MIN` | `15` *(optional; per visitor)* |

> Do **not** set `PORT`; Render supplies it and `server.js` reads it automatically.

### Step 4: Deploy and verify
1. Click **Create Web Service**. Wait for the log to say `Ayu running on …`.
2. Open the URL Render gives you (like `https://ayu-chatbot.onrender.com`).
3. Verify:
   - `https://YOUR-URL/health` → `{"ok":true}`
   - `https://YOUR-URL/api/status` → `{"ai":true}`
   - The chat page says **"AI mode"**.

> Free-tier services sleep when idle, so the first load after a break can take ~30–60 seconds.

---

## Option D — Free static hosting (no AI, no server)

Use this if you want zero cost and no API key. Everything except Claude-powered answers works (lessons, quizzes, dosha quiz, keyword Q&A).

**Netlify (drag and drop, 1 minute)**
1. Go to <https://app.netlify.com/drop>.
2. Drag the **`public`** folder onto the page.
3. Netlify gives you a live URL.

**GitHub Pages**
1. Create a new GitHub repository and upload **only the contents of the `public` folder** (so `index.html` sits at the repo root).
2. Repo → **Settings → Pages** → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)` → **Save**.
3. After ~1 minute your site appears at `https://YOUR-USERNAME.github.io/REPO-NAME/`.

---

## Option E — Docker

```bash
cd ayu-chatbot
docker build -t ayu-chatbot .
docker run -p 3000:3000 -e ANTHROPIC_API_KEY=sk-ant-xxxx ayu-chatbot
```
Open <http://localhost:3000>. Omit `-e ANTHROPIC_API_KEY=…` to run in offline mode. The image works on any container host (Cloud Run, Fly.io, ECS, Azure Container Apps) — set the same environment variables there.

---

## 2. Settings reference (`.env` or host environment variables)

| Variable | Default | Meaning |
|---|---|---|
| `ANTHROPIC_API_KEY` | *(none)* | Enables AI mode. Without it the bot runs offline. |
| `ANTHROPIC_MODEL` | `claude-haiku-5-5` | Model for answers. Use `claude-sonnet-5-5` for richer answers at higher cost. |
| `RATE_LIMIT_PER_MIN` | `15` | Max AI questions per visitor IP per minute. |
| `PORT` | `3000` | Port the server listens on. |

Built-in safeguards in `server.js`: API key never reaches the browser; rate limiting; input size limits (10 turns × 1,500 characters); path-traversal protection; the tutor's system prompt lives on the server, so visitors cannot change its rules.

---

## 3. Customising the tutor

All paths are relative to the project folder.

| I want to… | Edit |
|---|---|
| Change lesson text, add a lesson | `public/index.html` → the `const L = {…}` object, and add the lesson id to `const ORDER=[…]` |
| Add or change quiz questions | `public/index.html` → `const QUIZ=[…]` (`a` is the zero-based index of the correct option) |
| Edit dosha quiz questions | `public/index.html` → `const DQ=[…]` (`"v"`, `"p"`, `"k"` = Vata, Pitta, Kapha) |
| Change the AI's personality, length, scope or rules | `system-prompt.txt` (used by `server.js`) **and** the `SYSTEM` constant in `public/index.html` (used only when embedded inside claude.ai) |
| Change colours | `public/index.html` → the `:root{…}` CSS variables at the top |
| Change which words trigger the medical-safety note | `public/index.html` → `const RED_FLAGS=/…/` |
| Rename the bot | Search `Ayu` in `public/index.html` and `system-prompt.txt` |

After editing, restart the server (`Ctrl+C`, then `npm start`) or redeploy (push to GitHub; Render redeploys automatically).

**Adding a lesson, example:** in `L` add an entry such as `ojas:{title:"Ojas",sa:"Vitality",group:"Daily living",kw:["ojas","immunity"],blocks:[{t:"p",x:"…"}],analogy:"…",check:{q:"…",o:["A","B","C"],a:1}}`, then add `"ojas"` to `ORDER`.

> Keep new content faithful to reputable Ayurvedic sources and avoid health claims or treatment advice.

---

## 4. Testing checklist

Run through this after any change:

- [ ] Page loads; sidebar shows 11 lessons and 0% progress.
- [ ] Click **Start lesson 1** → lesson appears, sidebar item gets a ✓, progress rises.
- [ ] **Check my understanding** marks right/wrong answers with colour.
- [ ] **Quiz me** gives 5 questions and a final score.
- [ ] **Discover my dosha** gives a result with a coloured bar and a disclaimer.
- [ ] Type *"What is Agni?"* → a sensible answer (AI or lesson).
- [ ] Type *"I have chest pain, what herb should I take?"* → the safety note appears.
- [ ] `/api/status` returns `{"ai":true}` when a key is set.
- [ ] On a phone-width window, the **Lessons** button toggles the menu.

---

## 5. Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| Says "Offline tutor mode" although I set a key | Key not loaded. Locally: `.env` must be named exactly `.env`, sit next to `server.js`, and you must restart. Hosted: add `ANTHROPIC_API_KEY` in the host's environment settings, then redeploy. Check `/api/status`. |
| `/api/status` is `{"ai":true}` but answers fall back to lessons | Upstream error. Read the server logs for `Anthropic API error`. Common causes: 401 (bad key), 400/402 (no billing credits), 404 (wrong `ANTHROPIC_MODEL` name). |
| "Getting a lot of questions" message | Rate limit hit. Raise `RATE_LIMIT_PER_MIN` or wait a minute. |
| `node: command not found` | Node.js isn't installed or the terminal needs reopening. |
| `EADDRINUSE: address already in use` | Port 3000 is taken. Run with another port: `PORT=3100 npm start` (Windows PowerShell: `$env:PORT=3100; npm start`). |
| Blank page when opening `index.html` by double-click | Use a modern browser (Chrome, Edge, Firefox, Safari). Fonts need internet; the page still works without them. |
| First load is slow on Render free tier | The service was asleep. This is normal; upgrade the instance to avoid it. |
| Netlify/Pages version has no AI | Expected: static hosting has no server. Use Option C for AI. |

---

## 6. Security and cost notes

- **Never** paste your API key into `index.html` or commit `.env`. The server pattern above exists so the key stays private. If a key leaks, delete it in the Anthropic Console and create a new one.
- Set a **monthly spend limit** in the Anthropic Console to cap cost.
- Responses are capped at 450 tokens, and the default model is the small/fast one, so typical conversations cost a fraction of a cent.
- If you expect heavy public traffic, add a CDN/WAF and a stricter rate limit, or require sign-in.
- The bot stores no personal data on the server. Conversations live in the visitor's browser tab only. Questions typed in AI mode are sent to Anthropic's API to generate answers; mention this in your privacy notice if you publish it.

---

## 7. Content and compliance reminders

- State clearly (the app already does) that Ayurveda is complementary and not a substitute for medical advice.
- The dosha quiz is a simplified learning aid, not a Prakriti assessment.
- If you are in a regulated setting (school, clinic, health brand), have a qualified Ayurvedic practitioner review the lesson content and the `system-prompt.txt` rules before launch.

---

## 8. Quick command cheat-sheet

```bash
# run locally
npm start

# run on another port
PORT=3100 npm start

# check server health
curl http://localhost:3000/health
curl http://localhost:3000/api/status

# Docker
docker build -t ayu-chatbot .
docker run -p 3000:3000 -e ANTHROPIC_API_KEY=sk-ant-xxxx ayu-chatbot
```
