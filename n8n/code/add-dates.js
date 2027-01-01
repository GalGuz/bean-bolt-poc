// Mode: Run Once for Each Item. Node name: Add dates.
// Works out the delivery calendar from received_at, so Gemini never has to
// do date arithmetic. Deliveries are Sunday to Thursday. Before 14:00 the
// earliest delivery is the next delivery day; at 14:00 or later, the one after.
const body = $json.body || {};
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const m = String(body.received_at || '').match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{1,2}):(\d{2})/);
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const isDeliveryDay = (d) => d.getUTCDay() <= 4; // Sun=0 .. Thu=4

let calendar = null;
if (m) {
  const received = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  const hour = +m[4];
  const skip = hour >= 14 ? 2 : 1; // how many delivery days to move forward
  const d = new Date(received);
  let found = 0;
  while (found < skip) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (isDeliveryDay(d)) found++;
  }
  const earliest = iso(d);
  // The next 14 days after the message, marked as delivery day or not.
  const days = [];
  const c = new Date(received);
  for (let i = 0; i < 14; i++) {
    c.setUTCDate(c.getUTCDate() + 1);
    days.push({ date: iso(c), day: DAYS[c.getUTCDay()], delivers: isDeliveryDay(c), allowed: isDeliveryDay(c) && iso(c) >= earliest });
  }
  calendar = {
    received_date: iso(received),
    received_day: DAYS[received.getUTCDay()],
    received_time: `${pad(hour)}:${m[5]}`,
    after_cutoff: hour >= 14,
    earliest_delivery: earliest,
    earliest_day: DAYS[d.getUTCDay()],
    days,
    calendar_text: days.map((x) => `${x.date} ${x.day}: ${x.allowed ? 'allowed' : (x.delivers ? 'too early' : 'no deliveries')}`).join('\n'),
  };
}
return { json: { ...$json, calendar } };
