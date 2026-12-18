import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { CatalogItem } from "@/lib/types"
import { useJson } from "@/lib/use-json"

const priceFormat = new Intl.NumberFormat("en-IL", {
  style: "currency",
  currency: "ILS",
  maximumFractionDigits: 0,
})

export function CatalogTable() {
  const catalog = useJson<CatalogItem[]>("catalog.json")

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Catalog</CardTitle>
        <CardDescription>Prices are per bag, in ILS.</CardDescription>
      </CardHeader>
      <CardContent>
        {catalog.status === "loading" && (
          <p className="text-muted-foreground text-sm">Loading catalog…</p>
        )}
        {catalog.status === "error" && (
          <p className="text-destructive text-sm">
            Could not load catalog.json ({catalog.message})
          </p>
        )}
        {catalog.status === "ready" && (
          <>
            {/* Phone: one card per product */}
            <ul className="grid gap-3 md:hidden">
              {catalog.data.map((item) => (
                <li key={item.sku} className="rounded-lg border p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-muted-foreground font-mono text-xs">{item.sku}</p>
                    </div>
                    <p className="font-semibold tabular-nums">{priceFormat.format(item.price)}</p>
                  </div>
                  <div className="mt-2 flex gap-2">
                    <Badge variant="outline" className="capitalize">
                      {item.roast}
                    </Badge>
                    <Badge variant="secondary">{item.bag}</Badge>
                  </div>
                </li>
              ))}
            </ul>

            {/* Tablet and desktop: table */}
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Roast</TableHead>
                    <TableHead>Bag size</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {catalog.data.map((item) => (
                    <TableRow key={item.sku}>
                      <TableCell className="font-mono text-xs">{item.sku}</TableCell>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell className="capitalize">{item.roast}</TableCell>
                      <TableCell>{item.bag}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {priceFormat.format(item.price)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
