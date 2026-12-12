/** Sets or clears `data-appearance-fixed` (and pins `data-appearance`) on a page's root element. */
export function withFixed(page: string, fixed: string | undefined): string {
  return page.replace(/<html([^>]*?)>/, (_m, attrs: string) => {
    const rest = attrs.replace(/\s+data-appearance(-fixed)?="[^"]*"/g, '')
    return fixed
      ? `<html${rest} data-appearance="${fixed}" data-appearance-fixed="${fixed}">`
      : `<html${rest} data-appearance="light">`
  })
}
