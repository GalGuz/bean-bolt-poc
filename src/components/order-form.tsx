import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react"
import { CircleAlert, LoaderCircle, RotateCw, Send } from "lucide-react"

import { OrderResult } from "@/components/order-result"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { Order } from "@/lib/types"

const WEBHOOK_URL = "https://galguz.app.n8n.cloud/webhook/order"

type RequestState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; order: Order }
  | { status: "error"; code: number | null; detail: string }

// Current local time as YYYY-MM-DDTHH:MM.
function localTimestamp() {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, "0")
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  return `${date}T${pad(now.getHours())}:${pad(now.getMinutes())}`
}

function isOrder(value: unknown): value is Order {
  if (typeof value !== "object" || value === null) return false
  const order = value as Partial<Order>
  return Array.isArray(order.items) && Array.isArray(order.questions)
}

type OrderFormProps = {
  customer: string
  message: string
  onCustomerChange: (value: string) => void
  onMessageChange: (value: string) => void
  messageRef: RefObject<HTMLTextAreaElement | null>
  sampleReceivedAt: string | null
}

export function OrderForm({
  customer,
  message,
  onCustomerChange,
  onMessageChange,
  messageRef,
  sampleReceivedAt,
}: OrderFormProps) {
  const [request, setRequest] = useState<RequestState>({ status: "idle" })
  const controllerRef = useRef<AbortController | null>(null)

  // A result belongs to the text it was made from, so drop it when the text changes.
  useEffect(() => {
    setRequest({ status: "idle" })
    return () => controllerRef.current?.abort()
  }, [customer, message, sampleReceivedAt])

  async function sendOrder() {
    const controller = new AbortController()
    controllerRef.current = controller
    setRequest({ status: "loading" })

    let code: number | null = null
    let next: RequestState
    try {
      const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          message,
          received_at: sampleReceivedAt ?? localTimestamp(),
        }),
        signal: controller.signal,
      })
      code = response.status
      if (!response.ok) {
        next = { status: "error", code, detail: "The order could not be processed." }
      } else {
        const body: unknown = await response.json()
        // n8n can wrap a single result in an array.
        const order: unknown = Array.isArray(body) ? body[0] : body
        next = isOrder(order)
          ? { status: "done", order }
          : { status: "error", code, detail: "The response was not an order." }
      }
    } catch {
      next = {
        status: "error",
        code,
        detail:
          code === null
            ? "Could not reach the order service."
            : "The response was not an order.",
      }
    }
    if (!controller.signal.aborted) setRequest(next)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void sendOrder()
  }

  return (
    <Card id="order-form" className="scroll-mt-20">
      <CardHeader>
        <CardTitle className="text-lg">New order</CardTitle>
        <CardDescription>
          Paste the customer's WhatsApp or email message exactly as they wrote it.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="customer">Customer name</Label>
            <Input
              id="customer"
              name="customer"
              required
              placeholder="e.g. Café Lior"
              autoComplete="off"
              value={customer}
              onChange={(event) => onCustomerChange(event.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="message">Order message</Label>
            <Textarea
              id="message"
              name="message"
              required
              ref={messageRef}
              placeholder="Paste the message here"
              className="min-h-36"
              value={message}
              onChange={(event) => onMessageChange(event.target.value)}
            />
          </div>
          {sampleReceivedAt && (
            <p className="text-muted-foreground -mt-2 text-xs">
              Sent as received on {sampleReceivedAt.replace("T", " at ")}, the time of the sample
              message.
            </p>
          )}
          <Button
            type="submit"
            size="lg"
            className="w-full sm:w-fit"
            disabled={request.status === "loading"}
          >
            <Send />
            Submit
          </Button>
        </form>

        <div aria-live="polite" className="mt-5 empty:hidden">
          {request.status === "loading" && (
            <p className="text-muted-foreground flex items-center gap-2 text-sm">
              <LoaderCircle className="size-4 animate-spin" />
              Processing order...
            </p>
          )}
          {request.status === "error" && (
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>
                {request.code === null
                  ? "Request failed: no response"
                  : `Request failed: status code ${request.code}`}
              </AlertTitle>
              <AlertDescription>
                <p>{request.detail}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-foreground mt-2"
                  onClick={() => void sendOrder()}
                >
                  <RotateCw />
                  Try again
                </Button>
              </AlertDescription>
            </Alert>
          )}
          {request.status === "done" && <OrderResult order={request.order} />}
        </div>
      </CardContent>
    </Card>
  )
}
