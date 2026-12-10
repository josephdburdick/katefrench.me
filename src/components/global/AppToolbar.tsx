import { showsAppToolbar } from "@/lib/app-toolbar"
import { useStandalone } from "@/lib/standalone"
import {
  ArrowLeft,
  Check,
  FileText,
  House,
  MessageCircle,
  Share,
} from "lucide-react"
import { type ReactNode, useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router"

import SiteLink from "./SiteLink"

const item =
  "group flex min-w-0 flex-1 flex-col items-center gap-1 rounded-md py-1.5 text-xs font-medium text-foreground/70 focus-visible:outline-2 focus-visible:outline-foreground aria-[current=page]:font-semibold aria-[current=page]:text-foreground"

function Label({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <>
      <span className="group-hover:bg-primary/10 group-active:bg-primary/20 group-aria-[current=page]:bg-primary/25 flex h-8 w-14 items-center justify-center rounded-full transition-colors">
        {icon}
      </span>
      <span className="truncate">{text}</span>
    </>
  )
}

function BackButton({ pathname }: { pathname: string }) {
  const navigate = useNavigate()
  if (pathname === "/") {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    return (
      <button
        type="button"
        className={item}
        aria-current="page"
        onClick={() =>
          window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" })
        }
      >
        <Label icon={<House className="size-5" />} text="Home" />
      </button>
    )
  }
  // react-router keeps its own history index; at 0 there is nothing in the app to go back to.
  const canGoBack = (window.history.state?.idx ?? 0) > 0
  return (
    <button
      type="button"
      className={item}
      onClick={() =>
        canGoBack ? navigate(-1) : navigate("/", { viewTransition: true })
      }
    >
      <Label icon={<ArrowLeft className="size-5" />} text="Back" />
    </button>
  )
}

function ShareButton() {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function share() {
    const url = window.location.origin + window.location.pathname
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url })
      } catch {
        // Closing the share sheet rejects; there is nothing to do.
      }
      return
    }
    await navigator.clipboard.writeText(url)
    setCopied(true)
  }

  return (
    <button type="button" className={item} onClick={share}>
      <Label
        icon={
          copied ? <Check className="size-5" /> : <Share className="size-5" />
        }
        text={copied ? "Copied" : "Share"}
      />
    </button>
  )
}

/** A bottom bar of shortcuts, shown only when the site runs as an installed app, which has no browser controls. */
export default function AppToolbar() {
  const { pathname } = useLocation()
  const standalone = useStandalone()
  const shown = standalone && showsAppToolbar(pathname)

  useEffect(() => {
    if (!shown) return
    document.documentElement.dataset.appToolbar = ""
    return () => {
      delete document.documentElement.dataset.appToolbar
    }
  }, [shown])

  if (!shown) return null
  const current = (path: string) => (pathname === path ? "page" : undefined)
  return (
    <nav
      aria-label="App"
      className="vt-toolbar bg-background/90 fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-xl gap-1 px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
        <BackButton pathname={pathname} />
        <SiteLink
          href="/contact"
          className={item}
          aria-current={current("/contact")}
        >
          <Label icon={<MessageCircle className="size-5" />} text="Contact" />
        </SiteLink>
        <SiteLink href="/cv" className={item} aria-current={current("/cv")}>
          <Label icon={<FileText className="size-5" />} text="Resume" />
        </SiteLink>
        <ShareButton />
      </div>
    </nav>
  )
}
