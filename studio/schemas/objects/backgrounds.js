import {createColorTokenInput} from '../freestyle/components/ColorTokenInput'
import {TOKEN_SWATCHES} from '../freestyle/tokens'

// Shared background presets for every page section. Edit this list once and
// the picker updates on all sections. The matching frontend resolver lives at
// web/src/components/organisims/Sections/backgrounds.js — keep them in sync.
//
// Peninsula's design language is flat brand bands (no gradients): white and
// Light Sand for light sections, Light Blue for tinted panels, PEL Blue and
// Dark Blue for the reversed bands that carry white copy.
export const BACKGROUND_OPTIONS = [
  {title: 'White', value: 'white'},
  {title: 'Paper (light grey)', value: 'sand'},
  {title: 'Sky (light blue)', value: 'primaryLight'},
  {title: 'Light teal (PFAS)', value: 'accentAltLight'},
  {title: 'Navy', value: 'primary'},
  {title: 'Navy deep', value: 'primaryDark'},
]

const SwatchInput = createColorTokenInput(TOKEN_SWATCHES)

// Factory so each section gets its own field instance (and can set its own
// default), e.g. backgroundField() or backgroundField('primary').
export const backgroundField = (initialValue = 'white') => ({
  name: 'background',
  title: 'Background',
  type: 'string',
  options: {list: BACKGROUND_OPTIONS},
  components: {input: SwatchInput},
  initialValue,
})
