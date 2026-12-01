import React from 'react'
import {set} from 'sanity'

// Swatch picker for colour-token fields: reads the field's own options.list
// and renders each token as a colour chip instead of a text dropdown. The
// swatch colours are DISPLAY-ONLY mirrors of the frontend values (the real
// styling still resolves through the @theme palette / backgrounds.js) — if
// the brand palette changes, update TOKEN_SWATCHES in ../tokens.js to match.
//
// Special chips: `none` renders as an empty slashed circle, `auto` as a
// split light/dark circle (meaning "contrast with the background").

const chipStyle = (selected) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 5,
  padding: '8px 6px 6px',
  minWidth: 64,
  borderRadius: 8,
  cursor: 'pointer',
  border: selected ? '2px solid #2276fc' : '1px solid rgba(128,128,128,0.35)',
  background: selected ? 'rgba(34,118,252,0.08)' : 'transparent',
  margin: selected ? 0 : 1,
})

const circleBase = {
  width: 26,
  height: 26,
  borderRadius: '50%',
  border: '1px solid rgba(128,128,128,0.45)',
  boxSizing: 'border-box',
}

const labelStyle = {
  fontSize: 10.5,
  lineHeight: '13px',
  textAlign: 'center',
  opacity: 0.8,
  maxWidth: 76,
}

const Circle = ({token, swatch}) => {
  if (token === 'none') {
    // empty: slashed circle
    return (
      <span
        style={{
          ...circleBase,
          background:
            'linear-gradient(135deg, transparent 44%, rgba(213,42,29,0.9) 46%, rgba(213,42,29,0.9) 54%, transparent 56%)',
        }}
      />
    )
  }
  if (token === 'auto') {
    // split circle: adapts to the surface (Dark Blue / white)
    return (
      <span
        style={{...circleBase, background: 'linear-gradient(90deg, #004561 50%, #ffffff 50%)'}}
      />
    )
  }
  return <span style={{...circleBase, background: swatch || 'transparent'}} />
}

// Factory so each field can pair the generic input with a swatch map.
export const createColorTokenInput = (swatches) => {
  const ColorTokenInput = (props) => {
    const {value, onChange, schemaType} = props
    const list = schemaType?.options?.list || []
    const current = value ?? schemaType?.initialValue

    return (
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 6}}>
        {list.map((opt) => (
          <button
            key={opt.value}
            type='button'
            title={opt.title}
            onClick={() => onChange(set(opt.value))}
            style={chipStyle(current === opt.value)}>
            <Circle token={opt.value} swatch={swatches[opt.value]} />
            <span style={labelStyle}>{opt.title.split('(')[0].trim()}</span>
          </button>
        ))}
      </div>
    )
  }
  return ColorTokenInput
}
