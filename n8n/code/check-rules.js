// Mode: Run Once for Each Item. Node name: Check rules (keep this exact name).
// Checks every rule that needs no judgment, without asking the model.
const order = { ...$json };
const cal = $('Add dates').item.json.calendar; // from the Add dates node, same item
const CATALOG = ['ETH-YIR-1K','ETH-YIR-250','COL-HUI-1K','GUA-ANT-1K',
                 'BRA-CER-1K','HOUSE-ESP-1K','HOUSE-ESP-250','DECAF-COL-1K'];
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const dayName = (s) => DAYS[new Date(s + 'T12:00:00Z').getUTCDay()];
const nice = (s) => { const d = new Date(s + 'T12:00:00Z'); return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${d.toLocaleString('en-GB', { month: 'long', timeZone: 'UTC' })}`; };

const questions = [...(Array.isArray(order.questions) ? order.questions : [])];
const ask = (q) => { if (!questions.includes(q)) questions.push(q); };
const items = Array.isArray(order.items) ? order.items : [];

// 1. Items only from the catalog, by SKU. Never substitute: drop the unknown line and ask.
const kept = [];
for (const i of items) {
  if (!CATALOG.includes(i.sku)) ask(`We could not find ${i.sku} in our catalog. Which product from our list would you like instead?`);
  else kept.push(i);
}
order.items = kept;

// 2. Quantities are whole bags.
for (const i of order.items) {
  const q = Number(i.quantity);
  if (!Number.isInteger(q) || q <= 0) ask(`How many bags of ${i.sku} would you like? We sell whole bags only.`);
}

// 3. Minimum order is 3 bags (only when the order has items and nothing else blocks it).
const bags = order.items.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0);
// Skip it while an item is still open (size or product question), because the count may change.
const itemOpen = questions.some((q) => /bag|carry|catalog|instead|which product|which coffee/i.test(q));
if (bags > 0 && bags < 3 && !itemOpen) ask('Our minimum order is 3 bags. Would you like to add to it?');

// 4 and 5. Delivery Sunday to Thursday, and never earlier than the cut-off rule allows.
const allowed = cal ? cal.days.filter((d) => d.allowed).map((d) => d.date) : [];
// 4a. The customer asked for Friday or Saturday by name: the rule node asks, in CLAUDE.md's words,
// and replaces any question the model wrote about that day.
const asked = String(order.message || '').match(/\b(friday|saturday)\b/i);
// Only when the model set no date or set that weekend day itself: a valid Sunday-Thursday date
// from the model stays ("Thursday, not Friday", "we're closed Saturday").
const modelDay = /^\d{4}-\d{2}-\d{2}$/.test(order.delivery_date || '') ? dayName(order.delivery_date) : null;
if (asked && cal && (!modelDay || modelDay === 'Friday' || modelDay === 'Saturday')) {
  const day = asked[1][0].toUpperCase() + asked[1].slice(1).toLowerCase();
  const want = cal.days.find((d) => d.day === day && d.date >= cal.earliest_delivery);
  if (want) order.delivery_date = want.date; // checked and cleared just below
  for (let k = questions.length - 1; k >= 0; k--) if (new RegExp(day, 'i').test(questions[k])) questions.splice(k, 1);
}
if (order.delivery_date) {
  const bad = !/^\d{4}-\d{2}-\d{2}$/.test(order.delivery_date);
  const day = bad ? null : dayName(order.delivery_date);
  if (bad) ask('Which day would you like the delivery?');
  else if (day === 'Friday' || day === 'Saturday') {
    const next = allowed.filter((d) => d > order.delivery_date).slice(0, 1);
    const prev = allowed.filter((d) => d < order.delivery_date).slice(-1);
    const options = [...prev, ...next].map(nice).join(' or ');
    ask(options ? `We can't deliver on ${day}. Would ${options} work for you?`
                : `We can't deliver on ${day}. We deliver Sunday to Thursday. Which day works for you?`);
  } else if (cal && order.delivery_date < cal.earliest_delivery) {
    ask(`The earliest we can deliver is ${nice(cal.earliest_delivery)}. Would that work for you?`);
  }
  if (questions.length && (bad || day === 'Friday' || day === 'Saturday' || (cal && order.delivery_date < cal.earliest_delivery))) {
    order.delivery_date = null; // never keep a date the rules don't allow
  }
} else if (!order.model_unreadable && !questions.some((q) => /which day|deliver|earliest/i.test(q))) {
  ask('Which day would you like the delivery?');
}

// Dana reads dates as words, e.g. "Monday 4 January", not 2027-01-04.
order.questions = questions.map((q) => q.replace(/\b(\d{4}-\d{2}-\d{2})\b/g, (m) => nice(m)));
order.needs_clarification = questions.length > 0 || Boolean(order.model_unreadable); // unreadable reply: Dana handles it by hand
order.status = order.needs_clarification ? 'question' : 'ready';
return { json: order };
