# n8n workflow (review copy of live v5)

Improved version of the Session 2 workflow, made during the 1 January 2027 review. The live n8n workflow "Bean & Bolt order intake v5" runs this same code and prompt, with path `order`, Gal's credentials and Gal's Sheet; the older live workflows (the template, v2, v3, v4) are unpublished and kept as backups. `bean-bolt-workflow-v2.json` here is the same build without credentials or the Sheet, on path `order-gal-v2`, for anyone who wants to import it.

What changed compared with the starter:
- **Add dates** (new Code node before the model): works out the weekday of `received_at`, the earliest allowed delivery date (14:00 cut-off, no Friday or Saturday) and a 28-day delivery calendar. The prompt gets this calendar, so Gemini no longer works out weekdays itself. In the runs saved on 25 December, Gemini set Friday 25.12, Saturday 26.12, and Tuesday for "Monday".
- **Message a model**: the rules and judgment calls from CLAUDE.md, with the exact question wording. An amount in kg always means 1 kg bags; the size is asked only for a number without kg or g.
- **Parse order**: a reply that is not JSON becomes a question for Dana instead of a failed run.
- **Check rules**: catalog SKUs (unknown lines are removed, never substituted), whole bags, 3-bag minimum (skipped while an item is still open), no Friday or Saturday, and no date earlier than the cut-off allows. A date the rules don't allow becomes `null` with a question that offers the nearest allowed days. When the customer names Friday or Saturday, this node writes the question itself, in CLAUDE.md's words, with the two nearest allowed dates. Dates in questions are written as words (Monday 4 January).
- **Webhook**: path `order-gal-v2` and Allowed Origins set to `https://bean-bolt-app.onrender.com`.

Import: n8n → new workflow → Import from File → `bean-bolt-workflow-v2.json`. Then pick your Gemini credential (the live workflow uses "Google Gemini(PaLM) Api account") or **Use Gateway credits** in Message a model, choose your Sheet in Save to Sheet, and run with the pinned S5 data. To make a copy the live one, set its path to `order`, unpublish the current live workflow, then publish the copy; the page's `WEBHOOK_URL` stays the same.

Tests for the Code nodes, no n8n needed: `node n8n/test.cjs sample-orders.json`
