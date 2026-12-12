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
