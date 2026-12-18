import { useEffect, useState } from "react"

type State<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "error"; message: string }

// Loads a JSON file served next to the app (catalog.json, sample-orders.json).
export function useJson<T>(url: string): State<T> {
  const [state, setState] = useState<State<T>>({ status: "loading" })

  useEffect(() => {
    let cancelled = false
    fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json() as Promise<T>
      })
      .then((data) => {
        if (!cancelled) setState({ status: "ready", data })
      })
      .catch((error: unknown) => {
        if (!cancelled)
          setState({
            status: "error",
            message: error instanceof Error ? error.message : String(error),
          })
      })
    return () => {
      cancelled = true
    }
  }, [url])

  return state
}
