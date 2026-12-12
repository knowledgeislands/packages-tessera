import type { Appearance } from 'tessera-tokens'

/**
 * Sets `data-appearance` on a root as the Appearance toolbar chose it (empty follows the system). A fixed palette
 * wins over the toolbar and also sets `data-appearance-fixed`; otherwise that attribute is removed.
 */
export function applyAppearance(
  dataset: Record<string, string | undefined>,
  chosen: string,
  fixed: Appearance | undefined
): void {
  const appearance = fixed ?? chosen
  if (appearance) dataset['appearance'] = appearance
  else delete dataset['appearance']
  if (fixed) dataset['appearanceFixed'] = fixed
  else delete dataset['appearanceFixed']
}

export interface AppearanceItem {
  readonly value: string
  readonly title: string
}

/**
 * The Appearance toolbar's items: System, Light and Dark while the palette is free; only the fixed appearance when a
 * palette fixes it, so the toolbar offers nothing else and shows that value.
 */
export function appearanceItems(fixed: Appearance | undefined): AppearanceItem[] {
  if (fixed) return [{ value: fixed, title: fixed === 'dark' ? 'Dark' : 'Light' }]
  return [
    { value: '', title: 'System' },
    { value: 'light', title: 'Light' },
    { value: 'dark', title: 'Dark' }
  ]
}

/**
 * The value the Appearance global should take when the current one is not offered (a stale URL or saved global,
 * such as `light` on a dark-only palette), or `undefined` when it is already offered.
 */
export function correctedAppearance(chosen: string, fixed: Appearance | undefined): string | undefined {
  const items = appearanceItems(fixed)
  if (items.some((i) => i.value === chosen)) return undefined
  return items[0]?.value ?? ''
}
