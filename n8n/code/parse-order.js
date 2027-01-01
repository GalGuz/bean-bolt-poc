// Mode: Run Once for Each Item. Node name: Parse order.
const reply = $json.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
const body = $('Webhook').item.json.body; // .item = the webhook item this order came from
const start = reply.indexOf('{');
const end = reply.lastIndexOf('}');
let order;
try {
  order = JSON.parse(reply.slice(start, end + 1));
} catch (e) {
  // Gemini did not return JSON: hand the case to Dana instead of failing the run.
  order = { customer: body.customer, delivery_date: null, items: [], needs_clarification: true, model_unreadable: true,
            questions: [], notes: 'The model reply could not be read. Dana should process this message by hand.' };
}
return { json: { ...order, customer: order.customer || body.customer, message: body.message, received_at: body.received_at } };
