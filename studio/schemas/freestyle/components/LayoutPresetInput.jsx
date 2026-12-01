import React, {useCallback} from 'react'
import {set} from 'sanity'
import {COLUMN_PRESETS} from '../tokens'

// Visual replacement for the column-preset dropdown: a row of clickable
// thumbnails, each drawing its actual track proportions, so the designer
// picks a layout by shape instead of decoding strings like "2-1".
// Colours lean on currentColor/transparency so the input reads correctly
// in both Studio themes.

const swatchStyle = (selected) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 6,
  padding: '10px 8px 8px',
  borderRadius: 8,
  cursor: 'pointer',
  border: selected ? '2px solid #2276fc' : '1px solid rgba(128,128,128,0.35)',
  background: selected ? 'rgba(34,118,252,0.08)' : 'transparent',
  // keep the box the same size whether the border is 1px or 2px
  margin: selected ? 0 : 1,
  outline: 'none',
})

const trackRowStyle = {
  display: 'flex',
  gap: 3,
  width: 64,
  height: 34,
}

const trackCellStyle = (selected) => ({
  borderRadius: 3,
  background: selected ? '#2276fc' : 'rgba(128,128,128,0.45)',
  height: '100%',
})

// The "custom" thumbnail: a dashed empty frame.
const customCellStyle = (selected) => ({
  width: '100%',
  height: '100%',
  borderRadius: 3,
  border: `2px dashed ${selected ? '#2276fc' : 'rgba(128,128,128,0.55)'}`,
})

const labelStyle = {
  fontSize: 11,
  lineHeight: '14px',
  color: 'inherit',
  opacity: 0.8,
  textAlign: 'center',
}

const LayoutPresetInput = (props) => {
  const {value, onChange} = props

  const select = useCallback((presetValue) => onChange(set(presetValue)), [onChange])

  return (
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 8}}>
      {COLUMN_PRESETS.map((preset) => {
        const selected = value === preset.value
        return (
          <button
            key={preset.value}
            type='button'
            title={preset.title}
            onClick={() => select(preset.value)}
            style={swatchStyle(selected)}>
            <span style={trackRowStyle}>
              {preset.tracks ? (
                preset.tracks.map((span, i) => (
                  <span key={i} style={{...trackCellStyle(selected), flex: span}} />
                ))
              ) : (
                <span style={customCellStyle(selected)} />
              )}
            </span>
            <span style={labelStyle}>{preset.title}</span>
          </button>
        )
      })}
    </div>
  )
}

export default LayoutPresetInput
