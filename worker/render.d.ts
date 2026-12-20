import type { Content } from "../src/lib/content"

// The renderer is checked by tsconfig.app.json, which has the DOM types; the Worker sees only its signature.
export function renderPage(
  request: Request,
  content: Content,
): Promise<string | null>
