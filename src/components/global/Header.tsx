import { useApi } from "@/components/providers/ContentProvider"
import { cn } from "@/lib/utils"

import ExternalLink from "./ExternalLink"
import SiteLink from "./SiteLink"

export default function Header() {
  const { data } = useApi()
  const { name } = data.site.attributes
  const { linkedin } = data.contact.attributes.links
  return (
    <header
      className={cn(
        "vt-header text-primary-strong container flex items-center justify-between py-4 md:py-8",
      )}
    >
      <h1 className="inline-flex flex-nowrap items-center gap-2 text-xl font-bold">
        <SiteLink href="/">{name}</SiteLink> ✨
      </h1>
      <div className="font-semi flex items-end justify-between gap-4 md:items-center">
        <ExternalLink href={linkedin.url}>{linkedin.text}</ExternalLink>
      </div>
    </header>
  )
}
