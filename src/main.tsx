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

const app = (
  <StrictMode>
    <ContentProvider initial={initial}>
      <RouterProvider router={createBrowserRouter(routes)} />
    </ContentProvider>
  </StrictMode>
)

if (initial) hydrateRoot(root, app)
else createRoot(root).render(app)
