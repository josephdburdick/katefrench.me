import type { Content } from "@/lib/content"
import {
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react"

export type { Content }

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: Content }

const DataContext = createContext<{ data: Content } | undefined>(undefined)

let request: Promise<Content> | undefined

// One request per page load, even when StrictMode runs the effect twice.
function loadContent() {
  request ??= fetch("/api/content").then((res) => {
    if (!res.ok) throw new Error(`GET /api/content: ${res.status}`)
    return res.json() as Promise<Content>
  })
  return request
}

/** `initial` is the content the Worker rendered the page with; when given, no request is made. */
export function ContentProvider({
  children,
  initial,
}: {
  children: ReactNode
  initial?: Content
}) {
  const [state, setState] = useState<State>(
    initial ? { status: "ready", data: initial } : { status: "loading" },
  )

  useEffect(() => {
    if (initial) return
    let active = true
    loadContent().then(
      (data) => active && setState({ status: "ready", data }),
      () => active && setState({ status: "error" }),
    )
    return () => {
      active = false
    }
  }, [initial])

  if (state.status === "loading") {
    return <p className="container py-8">Loading…</p>
  }

  if (state.status === "error") {
    return (
      <p className="container py-8">
        Couldn&apos;t load this page.{" "}
        <a
          className="text-primary-strong underline"
          href={window.location.href}
        >
          Please refresh.
        </a>
      </p>
    )
  }

  return (
    <DataContext.Provider value={{ data: state.data }}>
      {children}
    </DataContext.Provider>
  )
}

export const useApi = () => {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error("useApi must be used within a ContentProvider")
  }
  return context
}
