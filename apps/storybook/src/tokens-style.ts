import { renderCss } from 'tessera-tokens'

/** What the token stylesheet needs of a `<style>` element. */
export interface StyleElement {
  dataset: Record<string, string | undefined>
  textContent: string | null
}

/**
 * Fills `style` with Tessera's token CSS, rendered from the tokens package exactly as its build writes
 * `dist/tokens.css`, and puts it first in `head`. The preview so reads the tokens from source and needs no prior build,
 * and the preview's own stylesheets, which come after, still win the cascade.
 */
export function installTokenStyles<Element extends StyleElement>(
  style: Element,
  head: { prepend(node: NoInfer<Element>): void },
  css: string = renderCss()
): Element {
  style.dataset['tesseraTokens'] = ''
  style.textContent = css
  head.prepend(style)
  return style
}
