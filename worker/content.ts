import { Hono } from "hono"
import { marked } from "marked"

import type { Content } from "../src/lib/content"
import { sanitizeHtml } from "../src/lib/sanitize-html"
import type { Env } from "./env"

type ContentRow = {
  key: string
  attributes: string
  body: string
  draft: number
}

export async function loadContent(db: D1Database): Promise<Content> {
  const { results } = await db
    .prepare("SELECT key, attributes, body, draft FROM content")
    .all<ContentRow>()
  const data: Content = {}
  for (const row of results) {
    data[row.key] = {
      attributes: JSON.parse(row.attributes),
      content: row.body,
      html: sanitizeHtml(await marked.parse(row.body)),
      draft: row.draft === 1,
    }
  }
  return data
}

export const content = new Hono<{ Bindings: Env }>()

content.get("/", async (c) => {
  try {
    return c.json(await loadContent(c.env.DB))
  } catch (err) {
    console.error("GET /api/content failed", err)
    return c.json({ error: "could not load content" }, 500)
  }
})
