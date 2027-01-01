# Expected outputs

## Example (not a sample message)
Customer: Corner Café
Received: Sunday 2026-12-06 08:30
Message: "3 kg Guatemala for Monday"
Expected order:
{ "customer": "Corner Café", "delivery_date": "2026-12-07",
  "items": [ { "sku": "GUA-ANT-1K", "quantity": 3 } ],
  "needs_clarification": false, "questions": [], "notes": "" }
Why this is correct: 3 kg = three 1 kg bags, which meets the 3-bag minimum.
Received before 14:00, so Monday, the next delivery day, is allowed.

## Case 1: clean
Sample ID: S1 (Café Lior, Sunday 2026-12-06 09:12)
Message: "Hi Dana, for Tuesday please: 6 kg house espresso and 2 kg Colombia. Thanks!"
Expected order:
{ "customer": "Café Lior", "delivery_date": "2026-12-08",
  "items": [ { "sku": "HOUSE-ESP-1K", "quantity": 6 },
             { "sku": "COL-HUI-1K", "quantity": 2 } ],
  "needs_clarification": false, "questions": [], "notes": "" }
Why this is correct: "kg" maps to the 1 kg bags, and "Colombia" without "decaf" is Colombia Huila. 8 bags meets the minimum, and Tuesday is allowed for a message received before 14:00 on Sunday.

## Case 2: ambiguous
Sample ID: S5 (Studio Brew, Sunday 2026-12-06 13:15)
Message: "We need 10 x 250g Yirgacheffe and 5 x 1kg Brazil, delivery Friday."
Expected order:
{ "customer": "Studio Brew", "delivery_date": null,
  "items": [ { "sku": "ETH-YIR-250", "quantity": 10 },
             { "sku": "BRA-CER-1K", "quantity": 5 } ],
  "needs_clarification": true,
  "questions": [ "We can't deliver on Friday. Would Thursday 10 December or Sunday 13 December work for you?" ],
  "notes": "Items are clear; only the delivery day needs an answer." }
Question to the customer: "We can't deliver on Friday. Would Thursday 10 December or Sunday 13 December work for you?" (CLAUDE.md wording)
Why this is correct: the items and sizes are all in the catalog, but there are no Friday deliveries, so the app must ask instead of moving the date by itself.

## Case 3: out of catalog
Sample ID: S3 (Nook Bakery, Sunday 2026-12-06 11:40)
Message: "Can we get 4 bags of the Kenyan you had last month + 3 espresso"
Expected order:
{ "customer": "Nook Bakery", "delivery_date": null,
  "items": [],
  "needs_clarification": true,
  "questions": [
    "We don't carry a Kenyan coffee at the moment. Would you like another coffee from our list instead?",
    "For the 3 espresso, do you want the 1 kg or the 250 g bags of the House Espresso blend?",
    "Which day would you like the delivery? The earliest is Monday 7 December." ],
  "notes": "Kenyan is not in the catalog; espresso bag size not stated; no delivery day given." }
Question to the customer: the three questions above.
Why this is correct: the rules say never to substitute an item that isn't in the catalog and never to guess a bag size, so nothing can go into the order until the customer answers.
