// The preview: Tessera's token CSS, rendered from the tokens source so that no build is needed first, both elements
// defined, the manifest that gives each element its controls and docs, and an Appearance toolbar that sets the light or
// the dark appearance. The sidebar follows the atomic levels of docs/specs/components.md.

import '../src/stage.css'
import 'tessera-elements'
import type { Decorator, Preview } from '@storybook/web-components-vite'
import { setCustomElementsManifest } from '@storybook/web-components-vite'
import { useEffect, useGlobals } from 'storybook/preview-api'
import manifest from 'tessera-elements/custom-elements.json'
import { fixedAppearance } from 'tessera-tokens'
import { appearanceItems, applyAppearance, correctedAppearance } from '../src/appearance.ts'
import { installTokenStyles } from '../src/tokens-style.ts'

installTokenStyles(document.createElement('style'), document.head)

setCustomElementsManifest(manifest)

/**
 * Sets `data-appearance` on the preview's page, as a site's appearance switch would; empty follows the system. A
 * palette that supports one appearance fixes it (`fixedAppearance`), whatever the toolbar says, and the page then
 * also carries `data-appearance-fixed` with that appearance.
 */
const withAppearance: Decorator = (story, context) => {
  const chosen = String(context.globals['appearance'] ?? '')
  const fixed = fixedAppearance()
  const [, updateGlobals] = useGlobals()
  const corrected = correctedAppearance(chosen, fixed)
  useEffect(() => {
    if (corrected !== undefined) updateGlobals({ appearance: corrected })
  }, [corrected, updateGlobals])
  applyAppearance(document.documentElement.dataset, chosen, fixed)
  return story()
}

const preview: Preview = {
  tags: ['autodocs'],
  decorators: [withAppearance],
  parameters: {
    layout: 'padded',
    controls: { expanded: true, sort: 'requiredFirst' },
    options: {
      storySort: { order: ['Introduction', 'Tokens', 'Atoms', 'Molecules', 'Organisms', 'Templates', 'Pages'] }
    }
  },
  globalTypes: {
    appearance: {
      description: 'The light or the dark appearance',
      toolbar: {
        title: 'Appearance',
        icon: 'mirror',
        items: appearanceItems(fixedAppearance()),
        dynamicTitle: true
      }
    }
  },
  initialGlobals: { appearance: fixedAppearance() ?? '' }
}

export default preview
