import { CircleHelp } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { CatalogItem, Order } from "@/lib/types"
import { useJson } from "@/lib/use-json"

function formatDate(value: string) {
  const date = new Date(`${value}T00:00`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

export function OrderResult({ order }: { order: Order }) {
  const catalog = useJson<CatalogItem[]>("catalog.json")

  function describe(sku: string) {
    if (catalog.status === "loading") return { name: "Loading…", bag: "" }
    if (catalog.status === "error") return { name: "Could not load catalog", bag: "" }
    return catalog.data.find((item) => item.sku === sku) ?? { name: "Not in the catalog", bag: "" }
  }

  return (
    <section aria-label="Processed order" className="grid gap-4 border-t pt-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-sm">Delivery date</p>
          <p className="font-semibold">
            {order.delivery_date ? formatDate(order.delivery_date) : "Not set yet"}
          </p>
        </div>
        <Badge variant={order.needs_clarification ? "outline" : "secondary"}>
          {order.needs_clarification ? "Needs an answer from the customer" : "Ready for Dana to approve"}
        </Badge>
      </div>

      {order.questions.length > 0 && (
        <Alert className="border-amber-300 bg-amber-50 text-amber-950">
          <CircleHelp />
          <AlertTitle>Questions for the customer</AlertTitle>
          <AlertDescription className="text-amber-950">
            <ul className="list-disc space-y-1 pl-4">
              {order.questions.map((question, index) => (
                <li key={index}>{question}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {order.items.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Bag size</TableHead>
              <TableHead className="text-right">Bags</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {order.items.map((item, index) => {
              const product = describe(item.sku)
              return (
                <TableRow key={index}>
                  <TableCell className="whitespace-normal">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-muted-foreground font-mono text-xs">{item.sku}</p>
                  </TableCell>
                  <TableCell>{product.bag}</TableCell>
                  <TableCell className="text-right tabular-nums">{item.quantity}</TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      ) : (
        <p className="text-muted-foreground text-sm">No items in the order yet.</p>
      )}

      {order.notes && (
        <div>
          <p className="text-muted-foreground text-sm">Notes for Dana</p>
          <p className="text-sm">{order.notes}</p>
        </div>
      )}
    </section>
  )
}
