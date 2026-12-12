// The preview: Tessera's token CSS, both elements defined, the manifest that gives each element its controls and
// docs, and an Appearance toolbar that sets the light or the dark appearance. The sidebar follows the atomic levels of
// docs/spec/components.md.

import 'tessera-tokens/tokens.css'
import '../src/stage.css'
import 'tessera'
import type { Decorator, Preview } from '@storybook/web-components-vite'
import { setCustomElementsManifest } from '@storybook/web-components-vite'
import manifest from 'tessera/custom-elements.json'
import { fixedAppearance } from 'tessera-tokens'

setCustomElementsManifest(manifest)

/**
 * Sets `data-appearance` on the preview's page, as a site's appearance switch would; empty follows the system. A
 * palette that supports one appearance fixes it (`fixedAppearance`), whatever the toolbar says.
 */
const withAppearance: Decorator = (story, context) => {
  const appearance = fixedAppearance() ?? String(context.globals['appearance'] ?? '')
  if (appearance) document.documentElement.dataset['appearance'] = appearance
  else delete document.documentElement.dataset['appearance']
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
        items: [
          { value: '', title: 'System' },
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' }
        ],
        dynamicTitle: true
      }
    }
  },
  initialGlobals: { appearance: '' }
}

export default preview
