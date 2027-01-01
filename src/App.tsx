import { useRef, useState } from "react"
import { Coffee } from "lucide-react"

import { CatalogTable } from "@/components/catalog-table"
import { OrderForm } from "@/components/order-form"
import { SampleMessages } from "@/components/sample-messages"
import type { SampleOrder } from "@/lib/types"

export default function App() {
  const [customer, setCustomer] = useState("")
  const [message, setMessage] = useState("")
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null)
  // A sample keeps its own received_at, so the live page can be tested against
  // expected-outputs.md. A message typed or pasted by Dana uses the current time.
  const [sampleReceivedAt, setSampleReceivedAt] = useState<string | null>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)

  function handleSelectSample(sample: SampleOrder) {
    setCustomer(sample.customer)
    setMessage(sample.message)
    setSelectedSampleId(sample.id)
    setSampleReceivedAt(sample.received_at)
    // On a phone the form is above the list, so bring it back into view.
    document.getElementById("order-form")?.scrollIntoView({ behavior: "smooth", block: "start" })
    messageRef.current?.focus({ preventScroll: true })
  }

  return (
    <div className="min-h-svh">
      <header className="bg-background/90 sticky top-0 z-10 border-b backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg">
            <Coffee className="size-5" />
          </div>
          <div>
            <h1 className="text-base leading-tight font-semibold sm:text-lg">Bean &amp; Bolt Roasters</h1>
            <p className="text-muted-foreground text-xs sm:text-sm">Wholesale order intake</p>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-5 lg:py-8">
        <div className="lg:col-span-3">
          <OrderForm
            customer={customer}
            message={message}
            onCustomerChange={(value) => {
              setCustomer(value)
              setSelectedSampleId(null)
              setSampleReceivedAt(null)
            }}
            onMessageChange={(value) => {
              setMessage(value)
              setSelectedSampleId(null)
              setSampleReceivedAt(null)
            }}
            messageRef={messageRef}
            sampleReceivedAt={sampleReceivedAt}
          />
        </div>
        <div className="lg:col-span-2">
          <SampleMessages selectedId={selectedSampleId} onSelect={handleSelectSample} />
        </div>
        <div className="lg:col-span-5">
          <CatalogTable />
        </div>
      </main>

      <footer className="text-muted-foreground border-t">
        <div className="mx-auto max-w-6xl px-4 py-4 text-xs sm:px-6">
          Bean &amp; Bolt order intake POC · AI Transformation · Session 2
        </div>
      </footer>
    </div>
  )
}
