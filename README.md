# Ayu — Ayurveda Teaching Chatbot

Ayu is a teaching chatbot that helps beginners learn the fundamentals of Ayurveda ("science of life"):

- The five elements (Panchamahabhutas)
- The three doshas: Vata, Pitta, Kapha
- Prakriti (innate constitution)
- Agni and Ama
- Dinacharya (daily routine) and Ritucharya (seasonal living)
- The six tastes (Shad Rasa)
- The three Trigunas: Sattva, Rajas, Tamas

**Features:** 11 guided lessons with analogies and comprehension checks, 5-question quizzes, a "Discover my dosha" quiz, and free-form Q&A (answered by Claude when an API key is configured, otherwise matched to the built-in lessons).

> **Educational use only.** Ayurveda is a complementary wellness tradition. Ayu teaches concepts and does not diagnose, prescribe, or replace modern medical care.

## Quick start

**No setup (offline mode):** open `public/index.html` in your browser.

**With AI answers (needs Node.js 18+ and an Anthropic API key):**

```bash
cp .env.example .env        # then edit .env and paste your ANTHROPIC_API_KEY
npm start                   # no npm install needed; there are no dependencies
```

Open <http://localhost:3000>. Under the chat box it should say "AI mode".

## Project structure

```
public/index.html     The whole chatbot front end (lessons, quizzes, UI)
server.js             Serves the page and securely proxies chat to the Anthropic API
system-prompt.txt     The tutor's curriculum and rules for AI answers
package.json         Node project file (no dependencies)
.env.example          Template for secret settings (copy to .env)
Dockerfile            Optional container deployment
INSTRUCTIONS.md       Full step-by-step setup and deployment guide
```

## Deploy

See **[INSTRUCTIONS.md](INSTRUCTIONS.md)** for detailed, step-by-step instructions:

| Option | Hosting | AI answers |
|---|---|---|
| A | Double-click `index.html` | No |
| B | Run locally with `npm start` | Yes |
| C | Render (or any Node host) from GitHub | Yes |
| D | Netlify / GitHub Pages (static) | No |
| E | Docker | Yes |

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | none | Enables AI mode |
| `ANTHROPIC_MODEL` | `claude-haiku-5-5` | Model used for answers |
| `RATE_LIMIT_PER_MIN` | `15` | Max AI questions per visitor per minute |
| `PORT` | `3000` | Server port |

Never commit your `.env` file or put your API key in `index.html`.

## License

MIT. Have a qualified Ayurvedic practitioner review the lesson content before using it in a clinical or commercial setting.
