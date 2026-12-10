import { showsBottomMenu } from "@/lib/bottom-menu"
import { useStandalone } from "@/lib/standalone"
import { cn } from "@/lib/utils"
import {
  ArrowLeft,
  Check,
  FileText,
  House,
  MessageCircle,
  Share,
  SquarePlus,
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

function scrollToTop() {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" })
}

function HomeItem({ pathname }: { pathname: string }) {
  const label = <Label icon={<House className="size-5" />} text="Home" />
  if (pathname === "/") {
    return (
      <button
        type="button"
        className={item}
        aria-current="page"
        onClick={scrollToTop}
      >
        {label}
      </button>
    )
  }
  return (
    <SiteLink href="/" className={item}>
      {label}
    </SiteLink>
  )
}

function BackItem({ pathname }: { pathname: string }) {
  const navigate = useNavigate()
  if (pathname === "/") return <HomeItem pathname={pathname} />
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

function ShareItem() {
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

type InstallButton = HTMLElement & { open?: () => void; ready?: boolean }

const installButton = () =>
  document.querySelector<InstallButton>("add-to-home-button")

/**
 * True once addtohome.com's button can open its install sheet. It is ready
 * only on a phone browser it has an install flow for, and it fires no event,
 * so this checks after the element is defined and once more shortly after.
 */
function useInstallReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let live = true
    const check = () => live && setReady(installButton()?.ready === true)
    customElements.whenDefined("add-to-home-button").then(() => {
      check()
      timer = setTimeout(check, 1000)
    })
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [])
  return ready
}

function InstallItem() {
  const ready = useInstallReady()
  if (!ready) return null
  return (
    <button
      type="button"
      className={item}
      onClick={() => installButton()?.open?.()}
    >
      <Label icon={<SquarePlus className="size-5" />} text="Install" />
    </button>
  )
}

/**
 * The menu fixed to the bottom of the screen. In a phone browser it offers
 * Home, Contact, Resume and Install; in the installed app, which has no
 * browser controls, Back, Contact, Resume and Share at every width.
 */
export default function BottomMenu() {
  const { pathname } = useLocation()
  const standalone = useStandalone()
  const mode = !showsBottomMenu(pathname)
    ? null
    : standalone
      ? "app"
      : "browser"

  useEffect(() => {
    if (!mode) return
    document.documentElement.dataset.bottomMenu = mode
    return () => {
      delete document.documentElement.dataset.bottomMenu
    }
  }, [mode])

  if (!mode) return null
  const current = (path: string) => (pathname === path ? "page" : undefined)
  return (
    <nav
      aria-label="Site"
      className={cn(
        "vt-bottom-menu bg-background/90 fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-md",
        mode === "browser" && "md:hidden",
      )}
    >
      <div className="mx-auto flex max-w-xl gap-1 px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
        {mode === "app" ? (
          <BackItem pathname={pathname} />
        ) : (
          <HomeItem pathname={pathname} />
        )}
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
        {mode === "app" ? <ShareItem /> : <InstallItem />}
      </div>
    </nav>
  )
}
