import {
  type Content,
  ContentProvider,
} from "@/components/providers/ContentProvider"
import { StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import { RouterProvider, createBrowserRouter } from "react-router"

import "./index.css"
import { routes } from "./router"

const root = document.getElementById("root")!
const rendered = document.getElementById("content")
const initial = rendered
  ? (JSON.parse(rendered.textContent!) as Content)
  : undefined

const router = createBrowserRouter(routes)

const app = (
  <StrictMode>
    <ContentProvider initial={initial}>
      <RouterProvider router={router} />
    </ContentProvider>
  </StrictMode>
)

// A lazy page must finish loading before hydration, or the first client render is empty and React discards the server HTML.
const whenInitialized = () =>
  new Promise<void>((resolve) => {
    if (router.state.initialized) return resolve()
    const stop = router.subscribe((state) => {
      if (!state.initialized) return
      stop()
      resolve()
    })
  })

if (initial) whenInitialized().then(() => hydrateRoot(root, app))
else createRoot(root).render(app)
