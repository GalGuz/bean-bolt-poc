import { useState, type FormEvent, type RefObject } from "react"
import { Info, Send } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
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

type OrderFormProps = {
  customer: string
  message: string
  onCustomerChange: (value: string) => void
  onMessageChange: (value: string) => void
  messageRef: RefObject<HTMLTextAreaElement | null>
}

export function OrderForm({
  customer,
  message,
  onCustomerChange,
  onMessageChange,
  messageRef,
}: OrderFormProps) {
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // Order processing (n8n + Claude) is connected in Session 2.
    setSubmitted(true)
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
              placeholder="e.g. Café Lior"
              autoComplete="off"
              value={customer}
              onChange={(event) => {
                onCustomerChange(event.target.value)
                setSubmitted(false)
              }}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="message">Order message</Label>
            <Textarea
              id="message"
              name="message"
              ref={messageRef}
              placeholder="Paste the message here"
              className="min-h-36"
              value={message}
              onChange={(event) => {
                onMessageChange(event.target.value)
                setSubmitted(false)
              }}
            />
          </div>
          <Button type="submit" size="lg" className="w-full sm:w-fit">
            <Send />
            Submit
          </Button>
          {submitted && (
            <Alert>
              <Info />
              <AlertDescription>Order processing is connected in Session 2.</AlertDescription>
            </Alert>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
