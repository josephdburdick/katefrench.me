/** Kate's edit screens and the booking links are private; the app toolbar shows on every other page. */
export function showsAppToolbar(pathname: string) {
  return !/^\/(edit|booking)(\/|$)/.test(pathname)
}
