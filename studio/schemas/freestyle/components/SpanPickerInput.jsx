import React, {useCallback} from 'react'
import {set, useFormValue} from 'sanity'
import {presetByValue} from '../tokens'

// Visual span picker: cells representing THIS ROW's columns — click the last
// column the block should reach. Context-aware: it reads the section (or
// subgrid) layout the block lives in, shows exactly that many cells, and
// says so when the row is single-column (where span cannot apply).
//
// The field path looks like [...owner, 'blocks', {_key}, 'span'], so the
// owning grid's layout lives at [...owner, 'layout'] = path.slice(0, -3).

const cellStyle = (filled) => ({
  width: 30,
  height: 30,
  borderRadius: 5,
  border: filled ? '1px solid #2276fc' : '1px solid rgba(128,128,128,0.4)',
  background: filled ? 'rgba(34,118,252,0.75)' : 'rgba(128,128,128,0.15)',
  cursor: 'pointer',
  padding: 0,
})

const SpanPickerInput = (props) => {
  const {value, onChange, path} = props
  const layout = useFormValue(path.slice(0, -3).concat('layout'))

  const preset = layout?.preset || '2'
  const columns =
    preset === 'custom'
      ? Math.max(layout?.customTracks?.length || 2, 2)
      : (presetByValue(preset).tracks || [1, 1]).length

  const span = Math.min(typeof value === 'number' ? value : 1, columns)
  const select = useCallback((n) => onChange(set(n)), [onChange])

  if (columns <= 1) {
    return (
      <span style={{fontSize: 12, opacity: 0.7}}>
        This row is single-column, so the block always fills it, so width doesn’t apply. Change the
        columns in the section’s Layout tab to use spanning.
      </span>
    )
  }

  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
      <div style={{display: 'flex', gap: 4}}>
        {Array.from({length: columns}, (_, i) => (
          <button
            key={i}
            type='button'
            title={`Span ${i + 1} of ${columns} columns`}
            onClick={() => select(i + 1)}
            style={cellStyle(i < span)}
          />
        ))}
      </div>
      <span style={{fontSize: 12, opacity: 0.7}}>
        {span} of {columns} columns
      </span>
    </div>
  )
}

export default SpanPickerInput
