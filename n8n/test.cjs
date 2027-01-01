const assert = require('assert');
const { runNode } = require('./harness.cjs');
const path = require('path');
const samples = require(path.resolve(process.argv[2] || path.join(__dirname, '..', 'sample-orders.json')));
let pass = 0, fail = 0;
function check(name, fn) { try { fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); } }
const dates = (received_at) => runNode('add-dates.js', { body: { received_at } }, {});
const rules = (order, received_at) => {
  const ad = dates(received_at);
  return runNode('check-rules.js', order, { 'Add dates': ad });
};

// --- Add dates: cut-off and weekend logic
check('Sun 09:12 -> earliest Mon 2026-12-07', () => assert.equal(dates('2026-12-06T09:12').calendar.earliest_delivery, '2026-12-07'));
check('Sun 16:30 -> earliest Tue 2026-12-08', () => assert.equal(dates('2026-12-06T16:30').calendar.earliest_delivery, '2026-12-08'));
check('Sun 14:00 exactly -> Tue', () => assert.equal(dates('2026-12-06T14:00').calendar.earliest_delivery, '2026-12-08'));
check('Thu 10:00 -> Sun (skips Fri/Sat)', () => assert.equal(dates('2026-12-10T10:00').calendar.earliest_delivery, '2026-12-13'));
check('Thu 15:00 -> Mon', () => assert.equal(dates('2026-12-10T15:00').calendar.earliest_delivery, '2026-12-14'));
check('Fri 12:43 -> Sun 2026-12-27', () => assert.equal(dates('2026-12-25T12:43').calendar.earliest_delivery, '2026-12-27'));
check('Sat 20:00 -> Mon', () => assert.equal(dates('2026-12-26T20:00').calendar.earliest_delivery, '2026-12-28'));
check('Space separator accepted', () => assert.equal(dates('2026-12-06 08:30').calendar.earliest_delivery, '2026-12-07'));
check('Missing received_at -> calendar null, no crash', () => assert.equal(dates(undefined).calendar, null));

// --- Check rules on the expected outputs (model output = expected JSON) must not add anything
const S = Object.fromEntries(samples.map((s) => [s.id, s]));
check('S1 expected order stays ready', () => {
  const o = rules({ customer: 'Café Lior', delivery_date: '2026-12-08', items: [{ sku: 'HOUSE-ESP-1K', quantity: 6 }, { sku: 'COL-HUI-1K', quantity: 2 }], needs_clarification: false, questions: [], notes: '' }, S.S1.received_at);
  assert.equal(o.status, 'ready'); assert.equal(o.delivery_date, '2026-12-08'); assert.deepEqual(o.questions, []);
});
check('S5 Friday -> question with Thu 10 / Sun 13, date null', () => {
  const o = rules({ customer: 'Studio Brew', delivery_date: '2026-12-11', items: [{ sku: 'ETH-YIR-250', quantity: 10 }, { sku: 'BRA-CER-1K', quantity: 5 }], needs_clarification: false, questions: [], notes: '' }, S.S5.received_at);
  assert.equal(o.needs_clarification, true); assert.equal(o.delivery_date, null);
  assert.equal(o.questions[0], "We can't deliver on Friday. Would Thursday 10 December or Sunday 13 December work for you?");
});
check('S3 unknown SKU (model invented KEN-1K) -> dropped + question from rule node', () => {
  const o = rules({ customer: 'Nook Bakery', delivery_date: null, items: [{ sku: 'KEN-1K', quantity: 4 }], needs_clarification: false, questions: [], notes: '' }, S.S3.received_at);
  assert.equal(o.needs_clarification, true); assert.deepEqual(o.items, []);
  assert.ok(o.questions.some((q) => q.includes('KEN-1K'))); assert.ok(o.questions.some((q) => q.startsWith('Which day')));
});
check('ISO date in a model question -> written as words (live S3, 1.1.2027)', () => {
  const o = rules({ customer: 'Nook Bakery', delivery_date: null, items: [], needs_clarification: true, questions: ['Which day would you like the delivery? The earliest is 2027-01-04.'], notes: '' }, '2027-01-01T16:03');
  assert.equal(o.questions[0], 'Which day would you like the delivery? The earliest is Monday 4 January.');
});
check('S6 expected (Green Desk, Tue 8.12) stays ready', () => {
  const o = rules({ customer: 'Green Desk', delivery_date: '2026-12-08', items: [{ sku: 'COL-HUI-1K', quantity: 3 }], needs_clarification: false, questions: [], notes: '' }, S.S6.received_at);
  assert.equal(o.status, 'ready');
});
check('S6 too early (Mon 7.12 after 14:00) -> earliest-date question', () => {
  const o = rules({ customer: 'Green Desk', delivery_date: '2026-12-07', items: [{ sku: 'COL-HUI-1K', quantity: 3 }], needs_clarification: false, questions: [], notes: '' }, S.S6.received_at);
  assert.equal(o.delivery_date, null); assert.ok(o.questions[0].includes('Tuesday 8 December'));
});
check('Minimum 3 bags', () => {
  const o = rules({ customer: 'X', delivery_date: '2026-12-08', items: [{ sku: 'DECAF-COL-1K', quantity: 1 }], needs_clarification: false, questions: [], notes: '' }, S.S4.received_at);
  assert.ok(o.questions.includes('Our minimum order is 3 bags. Would you like to add to it?'));
});
check('Half bag -> whole-bag question', () => {
  const o = rules({ customer: 'X', delivery_date: '2026-12-08', items: [{ sku: 'GUA-ANT-1K', quantity: 2.5 }, { sku: 'BRA-CER-1K', quantity: 3 }], needs_clarification: false, questions: [], notes: '' }, S.S1.received_at);
  assert.ok(o.questions.some((q) => q.includes('whole bags')));
});

// --- Replay of the real runs saved in the orders Sheet on 25.12 (Gemini output as saved there)
check('Sheet row Office Hub 25.12 12:43 (model set Fri 25.12) -> date null, question', () => {
  const o = rules({ customer: 'Office Hub', delivery_date: '2026-12-25', items: [{ sku: 'ETH-YIR-1K', quantity: 8 }, { sku: 'HOUSE-ESP-1K', quantity: 2 }], needs_clarification: false, questions: [], notes: '' }, '2026-12-25T12:43');
  assert.equal(o.delivery_date, null); assert.ok(o.questions[0].includes('Sunday 27 December'));
});
check('Sheet row Green Desk 25.12 12:50 (model set Sat 26.12) -> asks, offers Sun 27.12', () => {
  const o = rules({ customer: 'Green Desk', delivery_date: '2026-12-26', items: [{ sku: 'COL-HUI-1K', quantity: 3 }], needs_clarification: false, questions: [], notes: '' }, '2026-12-25T12:50');
  assert.ok(o.questions[0].includes('Sunday 27 December'));
});
check('Sheet row Corner Café 6.12 08:30 "for Monday" (model set Tue 8.12) -> not caught by rules (needs prompt calendar)', () => {
  const o = rules({ customer: 'Corner Café', delivery_date: '2026-12-08', items: [{ sku: 'GUA-ANT-1K', quantity: 3 }], needs_clarification: false, questions: [], notes: '' }, '2026-12-06T08:30');
  assert.equal(o.status, 'ready'); // a later-than-asked date is a judgment error; the calendar in the prompt is the fix
});

// --- Parse order
check('Parse order: non-JSON reply -> question for Dana, no crash', () => {
  const o = runNode('parse-order.js', { content: { parts: [{ text: 'Sorry, I cannot help' }] } }, { Webhook: { body: { customer: 'A', message: 'm', received_at: '2026-12-06T09:00' } } });
  assert.equal(o.needs_clarification, true); assert.equal(o.customer, 'A');
});
check('Parse order: fenced JSON reply parsed', () => {
  const o = runNode('parse-order.js', { content: { parts: [{ text: '```json\n{"customer":"B","delivery_date":"2026-12-08","items":[],"needs_clarification":false,"questions":[],"notes":""}\n```' }] } }, { Webhook: { body: { customer: 'B', message: 'm', received_at: 'x' } } });
  assert.equal(o.delivery_date, '2026-12-08');
});
// --- Added by the independent review (2027-01-01)
check('Friday with no calendar (received_at missing) -> no empty option list', () => {
  const o = runNode('check-rules.js', { customer: 'X', delivery_date: '2026-12-11', items: [{ sku: 'BRA-CER-1K', quantity: 5 }], questions: [] }, { 'Add dates': { calendar: null } });
  assert.equal(o.delivery_date, null); assert.ok(!o.questions[0].includes('Would  work')); assert.ok(o.questions[0].includes('Friday'));
});
check('Unreadable model reply -> no invented day question to the customer', () => {
  const p = runNode('parse-order.js', { content: { parts: [{ text: 'oops' }] } }, { Webhook: { body: { customer: 'A', message: 'm', received_at: '2026-12-06T09:00' } } });
  const o = rules(p, '2026-12-06T09:00');
  assert.equal(o.status, 'question'); assert.ok(!o.questions.some((q) => q.startsWith('Which day')));
});
// --- Added 2027-01-01 (second pass)
check('S5 message says Friday, model already set null + own question -> rule node writes the Friday question', () => {
  const o = rules({ customer: 'Studio Brew', message: S.S5.message, delivery_date: null, items: [{ sku: 'ETH-YIR-250', quantity: 10 }, { sku: 'BRA-CER-1K', quantity: 5 }], needs_clarification: true, questions: ["Sorry, no Friday deliveries. Thursday?"], notes: '' }, S.S5.received_at);
  assert.deepEqual(o.questions, ["We can't deliver on Friday. Would Thursday 10 December or Sunday 13 December work for you?"]);
  assert.equal(o.delivery_date, null);
});
check('Friday far ahead (received 6.12, 28-day calendar) -> offers the days around that Friday', () => {
  const o = rules({ customer: 'X', delivery_date: '2026-12-25', items: [{ sku: 'BRA-CER-1K', quantity: 5 }], questions: [] }, '2026-12-06T09:00');
  assert.ok(o.questions[0].includes('Thursday 24 December') && o.questions[0].includes('Sunday 27 December'), o.questions[0]);
});
check('A question that only mentions "Sunday" does not hide the missing-day question', () => {
  const o = rules({ customer: 'X', delivery_date: null, items: [{ sku: 'HOUSE-ESP-1K', quantity: 3 }], questions: ['Is this the same as your Sunday order?'] }, '2026-12-06T09:00');
  assert.ok(o.questions.some((q) => q.startsWith('Which day')));
});
check('Live S1 1.1.2027: model asked size for 2 of 3 items -> no premature minimum question', () => {
  const o = rules({ customer: 'Café Lior', message: 'x', delivery_date: '2027-01-05', items: [{ sku: 'COL-HUI-1K', quantity: 2 }], questions: ['Do you want the 1 kg or the 250 g bags of House Espresso?'] }, '2027-01-01T14:35');
  assert.deepEqual(o.questions, ['Do you want the 1 kg or the 250 g bags of House Espresso?']);
});
check('Message says "Thursday, not Friday", model set Thu -> stays ready', () => {
  const o = rules({ customer: 'X', message: 'Please deliver Thursday, not Friday', delivery_date: '2027-01-07', items: [{ sku: 'BRA-CER-1K', quantity: 5 }], questions: [] }, '2027-01-01T09:00');
  assert.equal(o.delivery_date, '2027-01-07'); assert.equal(o.status, 'ready');
});
check('Message mentions Saturday as closing day, model set Tue -> stays ready', () => {
  const o = rules({ customer: 'X', message: 'For Tuesday please, we are closed Saturday', delivery_date: '2027-01-05', items: [{ sku: 'BRA-CER-1K', quantity: 5 }], questions: [] }, '2027-01-01T09:00');
  assert.equal(o.delivery_date, '2027-01-05'); assert.equal(o.status, 'ready');
});
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
