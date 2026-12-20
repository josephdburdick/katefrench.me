import { renderPage } from "@/render"
import { Hono } from "hono"

import { loadContent } from "./content"
import type { Env } from "./env"

/** Public pages the Worker renders with the stored content. Every other path gets the plain app shell from the assets. */
export const RENDERED_PATHS = ["/", "/cv", "/contact", "/privacy"]

const ROOT = '<div id="root"></div>'

// A "</script>" inside stored content must not end the JSON block early.
const asScriptJson = (value: unknown) =>
  JSON.stringify(value).replace(/</g, "\\u003c")

export const pages = new Hono<{ Bindings: Env }>()

for (const path of RENDERED_PATHS) {
  pages.get(path, async (c) => {
    const shell = await c.env.ASSETS.fetch(new URL("/", c.req.url))
    const html = await shell.text()
    try {
      const content = await loadContent(c.env.DB)
      const body = await renderPage(c.req.raw, content)
      if (body === null) return c.html(html)
      return c.html(
        html.replace(
          ROOT,
          `<div id="root">${body}</div><script id="content" type="application/json">${asScriptJson(content)}</script>`,
        ),
        200,
        { "Cache-Control": "no-cache" },
      )
    } catch (err) {
      console.error(`render ${path} failed`, err)
      return c.html(html)
    }
  })
}
