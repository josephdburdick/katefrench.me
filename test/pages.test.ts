import { env, exports } from "cloudflare:workers"
import { describe, expect, it } from "vitest"

import { RENDERED_PATHS } from "../worker/pages"
import { seed } from "./content"

const page = (path: string) =>
  exports.default.fetch(new Request(`https://example.com${path}`))

const contentJson = (html: string) =>
  html.match(
    /<script id="content" type="application\/json">(.*?)<\/script>/,
  )?.[1]

describe("rendered pages", () => {
  it("renders each public page with the stored content", async () => {
    await seed()
    for (const path of RENDERED_PATHS) {
      const res = await page(path)
      expect(res.status, path).toBe(200)
      expect(res.headers.get("cache-control"), path).toBe("no-cache")
      const html = await res.text()
      expect(html, path).toMatch(
        /<div id="root"><.+<\/div><script id="content"/s,
      )
      expect(html, path).toContain("<main")
      expect(contentJson(html), path).toBeDefined()
    }
  })

  it("shows the home page's text without running any script", async () => {
    await seed()
    const html = await (await page("/")).text()
    expect(html).toContain("Kate French")
    expect(html).toContain("<h2")
  })

  it("shows Kate's edits on the next page load", async () => {
    await seed()
    await env.DB.prepare("UPDATE content SET body = ? WHERE key = 'privacy'")
      .bind("A freshly edited privacy note.")
      .run()
    const html = await (await page("/privacy")).text()
    expect(html).toContain("A freshly edited privacy note.")
  })

  it("keeps stored content from closing the content script early", async () => {
    await seed()
    await env.DB.prepare("UPDATE content SET body = ? WHERE key = 'privacy'")
      .bind("</script><script>alert(1)</script>")
      .run()
    const html = await (await page("/privacy")).text()
    const json = contentJson(html)!
    expect(json).not.toContain("</script>")
    expect(JSON.parse(json).privacy.content).toBe(
      "</script><script>alert(1)</script>",
    )
  })

  it("starts the contact form on the step after a known intent", async () => {
    await seed()
    const html = await (
      await page("/contact?intent=hiring&from=numbers")
    ).text()
    expect(html).toContain("Step 2 of 5")
  })

  it("falls back to the plain app shell when the database fails", async () => {
    await env.DB.prepare("ALTER TABLE content RENAME TO content_moved").run()
    try {
      const res = await page("/")
      expect(res.status).toBe(200)
      const html = await res.text()
      expect(html).toContain('<div id="root"></div>')
      expect(contentJson(html)).toBeUndefined()
    } finally {
      await env.DB.prepare("ALTER TABLE content_moved RENAME TO content").run()
    }
  })

  it("answers 404 for well-known paths instead of the app shell", async () => {
    for (const path of [
      "/.well-known/ai-catalog.json",
      "/.well-known/ard.json",
    ]) {
      const res = await page(path)
      expect(res.status, path).toBe(404)
      expect(await res.text(), path).not.toContain("<!doctype")
    }
  })

  it("inlines the stylesheet in each rendered page", async () => {
    await seed()
    for (const path of RENDERED_PATHS) {
      const html = await (await page(path)).text()
      expect(html, path).toContain("<style>main{color:red}</style>")
      expect(html, path).not.toContain('rel="stylesheet"')
    }
  })
})
