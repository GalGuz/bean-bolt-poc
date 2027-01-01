# n8n workflow, review copy (v2)

Improved version of the Session 2 workflow, made during the 1 January 2027 review. It is a separate copy to import next to the live workflow; it is not active and does not replace it.

What changed compared with the starter:
- **Add dates** (new Code node before the model): works out the weekday of `received_at`, the earliest allowed delivery date (14:00 cut-off, no Friday or Saturday) and a 14-day delivery calendar. The prompt gets this calendar, so Gemini no longer works out weekdays itself. In the runs saved on 25 December, Gemini set Friday 25.12, Saturday 26.12, and Tuesday for "Monday".
- **Message a model**: the rules and judgment calls from CLAUDE.md, with the exact question wording.
- **Parse order**: a reply that is not JSON becomes a question for Dana instead of a failed run.
- **Check rules**: catalog SKUs (unknown lines are removed, never substituted), whole bags, 3-bag minimum, no Friday or Saturday, and no date earlier than the cut-off allows. A date the rules don't allow becomes `null` with a question that offers the nearest allowed days.
- **Webhook**: path `order-gal-v2` and Allowed Origins set to `https://bean-bolt-app.onrender.com`.

Import: n8n → new workflow → Import from File → `bean-bolt-workflow-v2.json`. Then pick your Gemini credential (the live workflow uses "Google Gemini(PaLM) Api account") or **Use Gateway credits** in Message a model, choose your Sheet in Save to Sheet, and run with the pinned S5 data. Publish it only if you want it to replace the live one, and then change `WEBHOOK_URL` in `src/components/order-form.tsx`.

Tests for the Code nodes, no n8n needed: `node n8n/test.cjs sample-orders.json`
