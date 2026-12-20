type ContentEntry = {
  attributes: any
  content: string
  html: string
  draft: boolean
}

/** What `GET /api/content` returns: every `content` row by key, with `html` already rendered and sanitized. */
export type Content = Record<string, ContentEntry>
