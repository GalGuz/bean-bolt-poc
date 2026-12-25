export type CatalogItem = {
  sku: string
  name: string
  roast: string
  bag: string
  price: number
}

export type SampleOrder = {
  id: string
  customer: string
  channel: string
  received_at: string
  message: string
}

export type Order = {
  customer: string
  delivery_date: string | null
  items: { sku: string; quantity: number }[]
  needs_clarification: boolean
  questions: string[]
  notes: string
}
