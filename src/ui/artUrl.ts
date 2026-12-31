// ============================================================================
// Emberguard — painted art URL resolver
//
// Online / normal builds serve the art from ./art/* (relative to the page).
// The single-file offline build (scripts/build-offline.mjs) injects
// `window.__EMBER_INLINE_ART__ = { 'portraits/arthur.webp': 'data:image/webp;base64,...' }`
// before the bundle so the exact same code works with zero external files.
// ============================================================================
declare global {
  interface Window {
    __EMBER_INLINE_ART__?: Record<string, string>;
  }
}

/** resolve a painted asset path relative to public/art, e.g. 'chapters/ch1.webp' */
export function artUrl(rel: string): string {
  const inline = typeof window !== 'undefined' ? window.__EMBER_INLINE_ART__ : undefined;
  const hit = inline ? inline[rel] : undefined;
  return hit ?? `./art/${rel}`;
}

/** expose the key art as a CSS variable so stylesheets work offline too */
export function applyArtVars(): void {
  if (typeof document === 'undefined') return;
  document.documentElement.style.setProperty('--art-keyart', `url("${artUrl('keyart-main.webp')}")`);
}
