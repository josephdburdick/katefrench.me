import { describe, expect, it } from "vitest"

import { showsAppToolbar } from "../src/lib/app-toolbar"

describe("showsAppToolbar", () => {
  it.each(["/", "/cv", "/contact", "/privacy", "/nowhere", "/editorial"])(
    "shows on %s",
    (path) => expect(showsAppToolbar(path)).toBe(true),
  )

  it.each([
    "/edit/abc",
    "/edit/abc/leads/1",
    "/booking/abc",
    "/booking/time/abc",
  ])("hides on %s", (path) => expect(showsAppToolbar(path)).toBe(false))
})
