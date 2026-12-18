import { Mail, MessageCircle } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { SampleOrder } from "@/lib/types"
import { useJson } from "@/lib/use-json"
import { cn } from "@/lib/utils"

type SampleMessagesProps = {
  selectedId: string | null
  onSelect: (sample: SampleOrder) => void
}

function formatReceived(receivedAt: string) {
  const [date, time] = receivedAt.split("T")
  return `${date} · ${time}`
}

export function SampleMessages({ selectedId, onSelect }: SampleMessagesProps) {
  const samples = useJson<SampleOrder[]>("sample-orders.json")

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Sample messages</CardTitle>
        <CardDescription>Tap a message to copy it into the order form.</CardDescription>
      </CardHeader>
      <CardContent>
        {samples.status === "loading" && (
          <p className="text-muted-foreground text-sm">Loading sample messages…</p>
        )}
        {samples.status === "error" && (
          <p className="text-destructive text-sm">
            Could not load sample-orders.json ({samples.message})
          </p>
        )}
        {samples.status === "ready" && (
          <ul className="grid gap-3">
            {samples.data.map((sample) => {
              const ChannelIcon = sample.channel === "email" ? Mail : MessageCircle
              return (
                <li key={sample.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(sample)}
                    aria-pressed={selectedId === sample.id}
                    className={cn(
                      "hover:bg-accent focus-visible:ring-ring/50 w-full rounded-lg border p-3 text-left transition-colors outline-none focus-visible:ring-[3px]",
                      selectedId === sample.id && "border-primary bg-accent"
                    )}
                  >
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{sample.id}</Badge>
                      <span className="text-sm font-medium">{sample.customer}</span>
                      <span className="text-muted-foreground ml-auto flex items-center gap-1 text-xs">
                        <ChannelIcon className="size-3.5" />
                        {formatReceived(sample.received_at)}
                      </span>
                    </div>
                    <p className="text-muted-foreground text-sm">{sample.message}</p>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
