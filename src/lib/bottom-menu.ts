/** Kate's edit screens and the booking links are private; the bottom menu shows on every other page. */
export function showsBottomMenu(pathname: string) {
  return !/^\/(edit|booking)(\/|$)/.test(pathname)
}
