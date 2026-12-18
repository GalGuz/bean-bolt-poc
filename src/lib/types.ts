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
