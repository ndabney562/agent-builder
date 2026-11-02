export interface NavLike {
  userAgent?: string
  platform?: string
  maxTouchPoints?: number
}

/** iPhone, iPod or iPad, including iPadOS, which reports itself as a Mac with touch. */
export function isIOS(nav: NavLike): boolean {
  if (/iPhone|iPad|iPod/.test(nav.userAgent ?? '')) return true
  return nav.platform === 'MacIntel' && (nav.maxTouchPoints ?? 0) > 1
}
