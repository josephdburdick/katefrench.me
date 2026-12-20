import {
  type Content,
  ContentProvider,
} from "@/components/providers/ContentProvider"
import { StrictMode } from "react"
import { renderToString } from "react-dom/server"
import {
  StaticRouterProvider,
  createStaticHandler,
  createStaticRouter,
} from "react-router"

import { routes } from "./router"

const handler = createStaticHandler(routes)

/** Renders the page at `request`'s URL to HTML for `#root`, or null when the router answers with a redirect or a plain response. */
export async function renderPage(
  request: Request,
  content: Content,
): Promise<string | null> {
  const context = await handler.query(request)
  if (context instanceof Response) return null
  return renderToString(
    <StrictMode>
      <ContentProvider initial={content}>
        <StaticRouterProvider
          router={createStaticRouter(handler.dataRoutes, context)}
          context={context}
          hydrate={false}
        />
      </ContentProvider>
    </StrictMode>,
  )
}
