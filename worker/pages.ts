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

const STYLESHEET =
  /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/

// Inlined so the first paint does not wait on a second request, and the fonts it names start loading at once.
async function inlineStylesheet(html: string, env: Env, base: string) {
  const link = html.match(STYLESHEET)
  if (!link) return html
  const res = await env.ASSETS.fetch(new URL(link[1], base))
  if (!res.ok) return html
  const css = (await res.text()).replace(/<\/style/gi, "<\\/style")
  return html.replace(link[0], () => `<style>${css}</style>`)
}

export const pages = new Hono<{ Bindings: Env }>()

for (const path of RENDERED_PATHS) {
  pages.get(path, async (c) => {
    const shell = await c.env.ASSETS.fetch(new URL("/", c.req.url))
    const html = await shell.text()
    try {
      const content = await loadContent(c.env.DB)
      const body = await renderPage(c.req.raw, content)
      if (body === null) return c.html(html)
      const styled = await inlineStylesheet(html, c.env, c.req.url)
      return c.html(
        styled.replace(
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
