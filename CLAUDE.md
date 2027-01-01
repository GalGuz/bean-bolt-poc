# Bean & Bolt order intake POC

## Customer
Bean & Bolt Roasters is a specialty coffee roaster that sells roasted beans wholesale to about 40 cafés, bakeries and offices, delivering Sunday to Thursday.
Dana, who runs operations, uses this tool to turn free-text WhatsApp and email orders into structured orders she checks and approves.

## What this app does
In: the customer name and the order message as the customer wrote it. Out: one order in the order format below, or clear questions for Dana to send back.
Out of scope: payments, invoices, stock levels, and sending anything to customers. Dana decides what goes to the roasting team.

## Data
- Catalog: catalog.json (sku = product code; name = coffee; roast = roast level; bag = bag size, 1 kg or 250 g; price = ILS per bag)
- Sample messages: sample-orders.json (id, customer, channel, received_at in local time, message). They arrive on Sunday 2026-12-06.
- Order format:
  { "customer": "", "delivery_date": "YYYY-MM-DD",
    "items": [ { "sku": "", "quantity": 0 } ],
    "needs_clarification": false, "questions": [], "notes": "" }

## Rules (always apply, no judgment needed)
- Items come only from catalog.json, by SKU.
- Quantities are whole bags. "N kg" of a coffee sold in 1 kg bags means N × the 1K SKU.
- Minimum order is 3 bags.
- Deliveries are Sunday to Thursday. Never Friday or Saturday.
- Received before 14:00: earliest delivery is the next delivery day. Received at 14:00 or later: the delivery day after that, at the earliest.
- Standing orders ("the usual"): Office Hub = 4 × ETH-YIR-1K, 2 × HOUSE-ESP-1K. Green Desk = 3 × COL-HUI-1K.

## Judgment calls (when to decide, when to ask)
- May interpret: "the usual" (standing order above), "as early as you can" (earliest allowed date), a coffee named by origin when only one SKU matches it.
- Must ask, with needs_clarification = true:
  - Bag size not stated and the coffee comes in both sizes: "Do you want the 1 kg or the 250 g bags of <coffee>?"
  - Item not in the catalog: "We don't carry <item>. Would you like something else from our list instead?"
  - Requested day is Friday, Saturday or too early: "We can't deliver on <day>. Would <next allowed days> work for you?"
  - No delivery day and no standing day: "Which day would you like the delivery?"
  - Fewer than 3 bags: "Our minimum order is 3 bags. Would you like to add to it?"

## Never
- Never substitute an item or guess a bag size.
- Never invent a SKU, a customer's standing order or a delivery date the rules don't allow.
- Never send anything to a customer; questions go to Dana.
- Never put API keys or secrets in the browser or the repository.

## Example
Message (Green Desk, Sunday 2026-12-06 16:30): "the usual, as early as you can"
Order: { "customer": "Green Desk", "delivery_date": "2026-12-08",
  "items": [ { "sku": "COL-HUI-1K", "quantity": 3 } ],
  "needs_clarification": false, "questions": [],
  "notes": "Received after 14:00, so Tuesday is the earliest delivery day." }

## Code
- React + TypeScript + Vite, styled with Tailwind and shadcn/ui (components in src/components/ui).
- App code: src/App.tsx, src/components/ (order-form, sample-messages, catalog-table). Data types: src/lib/types.ts.
- catalog.json and sample-orders.json stay at the repo root; the build copies them into dist and the app fetches them at runtime.
- Run locally: npm install, then npm run dev. Build: npm run build (output in dist).
- Mobile first: the catalog shows as cards on a phone and as a table from tablet width up.
- Orders go to the n8n webhook in WEBHOOK_URL (src/components/order-form.tsx). A sample message is sent with its own received_at; a typed message uses the current local time.
- n8n/ holds the improved workflow (review copy, inactive) and tests for its Code nodes: node n8n/test.cjs sample-orders.json
