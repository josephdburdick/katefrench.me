import { type ComponentType, useLayoutEffect, useRef } from "react"
import {
  Outlet,
  type RouteObject,
  ScrollRestoration,
  useLocation,
} from "react-router"

import BottomMenu from "./components/global/BottomMenu"
import Home from "./pages/Home"
import NotFound from "./pages/NotFound"

// Everything but the home page loads on demand, so a first visit downloads only what the home page needs.
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
})

const depth = (path: string) => path.split("/").filter(Boolean).length

function Root() {
  const { pathname } = useLocation()
  const previous = useRef(pathname)
  // Runs inside the view transition's update, so the transition CSS sees the direction before it animates.
  useLayoutEffect(() => {
    const change = depth(pathname) - depth(previous.current)
    previous.current = pathname
    document.documentElement.dataset.nav =
      change > 0 ? "forward" : change < 0 ? "back" : "across"
  }, [pathname])
  return (
    <>
      <Outlet />
      <BottomMenu />
      <ScrollRestoration />
    </>
  )
}

export const routes: RouteObject[] = [
  {
    element: <Root />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/cv", lazy: page(() => import("./pages/CVPage")) },
      { path: "/contact", lazy: page(() => import("./pages/ContactPage")) },
      { path: "/privacy", lazy: page(() => import("./pages/PrivacyPage")) },
      {
        path: "/booking/time/:token",
        lazy: page(() => import("./pages/SuggestionPage")),
      },
      {
        path: "/booking/:token",
        lazy: page(() => import("./pages/BookingPage")),
      },
      {
        path: "/edit/:token",
        lazy: page(() => import("./pages/edit/EditHome")),
      },
      {
        path: "/edit/:token/numbers",
        lazy: page(() => import("./pages/edit/EditNumbers")),
      },
      {
        path: "/edit/:token/resume",
        lazy: page(() => import("./pages/edit/EditResume")),
      },
      {
        path: "/edit/:token/sections/:key",
        lazy: page(() => import("./pages/edit/EditSection")),
      },
      {
        path: "/edit/:token/leads",
        lazy: page(() => import("./pages/edit/EditLeads")),
      },
      {
        path: "/edit/:token/leads/:id",
        lazy: page(() => import("./pages/edit/EditLead")),
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]
