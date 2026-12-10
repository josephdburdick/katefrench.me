import { describe, expect, it } from "vitest"

import { showsBottomMenu } from "../src/lib/bottom-menu"

describe("showsBottomMenu", () => {
  it.each(["/", "/cv", "/contact", "/privacy", "/nowhere", "/editorial"])(
    "shows on %s",
    (path) => expect(showsBottomMenu(path)).toBe(true),
  )

  it.each([
    "/edit/abc",
    "/edit/abc/leads/1",
    "/booking/abc",
    "/booking/time/abc",
  ])("hides on %s", (path) => expect(showsBottomMenu(path)).toBe(false))
})
