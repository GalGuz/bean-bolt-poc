// Mode: Run Once for Each Item. Node name: Format row. Turns the order into one row of the orders tab.
const o = $json;
return { json: {
  received_at: o.received_at,
  customer: o.customer,
  message: o.message,
  delivery_date: o.delivery_date ?? '',
  items: (o.items || []).map((i) => i.sku + ' x' + i.quantity).join(', '),
  needs_clarification: o.needs_clarification ? 'TRUE' : 'FALSE',
  questions: (o.questions || []).join('\n'),
  status: o.status,
} };
