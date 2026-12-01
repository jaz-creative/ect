import React, {useCallback, useState, useMemo} from 'react'
import {
  Stack,
  Button,
  Grid,
  Card,
  Text,
  TextInput,
  Checkbox,
  Select,
  Box,
  Flex,
  Label,
  TextArea,
  Dialog,
} from '@sanity/ui'
import {set} from 'sanity'
import {TrashIcon, AddIcon} from '@sanity/icons'

export function CustomTableInput(props) {
  const {value, onChange} = props
  const rows = value?.rows || []
  const [selectedCell, setSelectedCell] = useState(null)
  const [showPasteDialog, setShowPasteDialog] = useState(false)
  const [pasteData, setPasteData] = useState('')

  // Calculate which cells should be skipped due to colspan/rowspan
  const cellSpanMap = useMemo(() => {
    const spanMap = new Map()

    rows.forEach((row, rowIdx) => {
      let cellOffset = 0
      row.cells?.forEach((cell, cellIdx) => {
        const actualColIdx = cellIdx + cellOffset
        const colspan = cell.colspan || 1
        const rowspan = cell.rowspan || 1

        // Mark cells that should be skipped due to this cell's span
        for (let r = 0; r < rowspan; r++) {
          for (let c = 0; c < colspan; c++) {
            if (r === 0 && c === 0) continue // Don't mark the cell itself
            const skipKey = `${rowIdx + r}-${actualColIdx + c}`
            spanMap.set(skipKey, {sourceRow: rowIdx, sourceCol: actualColIdx})
          }
        }

        // Adjust offset for next cells in this row
        if (colspan > 1) {
          cellOffset += colspan - 1
        }
      })
    })

    return spanMap
  }, [rows])

  // Initialize with a basic 3x3 table if empty
  const handleInitialize = useCallback(() => {
    const initialRows = Array.from({length: 3}, () => ({
      cells: Array.from({length: 3}, () => ({
        value: '',
        colspan: 1,
        rowspan: 1,
        isHeader: false,
        align: 'left',
        bold: false,
        bgColor: '',
      })),
    }))

    onChange(set({rows: initialRows}))
  }, [onChange])

  // Parse CSV/TSV data from clipboard
  const handlePasteData = useCallback(() => {
    if (!pasteData.trim()) return

    // Split by newlines to get rows
    const lines = pasteData.trim().split('\n')
    const parsedRows = lines.map((line) => {
      // Split by tabs first (common from Excel), then try commas if no tabs
      const values = line.includes('\t') ? line.split('\t') : line.split(',')
      return {
        cells: values.map((val) => ({
          value: val.trim(),
          colspan: 1,
          rowspan: 1,
          isHeader: false,
          align: 'left',
          bold: false,
          bgColor: '',
        })),
      }
    })

    onChange(set({rows: parsedRows}))
    setShowPasteDialog(false)
    setPasteData('')
  }, [pasteData, onChange])

  // Add a new row at the end
  const handleAddRow = useCallback(() => {
    const columnCount = rows[0]?.cells?.length || 3
    const newRow = {
      cells: Array.from({length: columnCount}, () => ({
        value: '',
        colspan: 1,
        rowspan: 1,
        isHeader: false,
        align: 'left',
        bold: false,
        bgColor: '',
      })),
    }

    onChange(set({rows: [...rows, newRow]}))
  }, [rows, onChange])

  // Insert a row at a specific index
  const handleInsertRowAt = useCallback(
    (index) => {
      const columnCount = rows[0]?.cells?.length || 3
      const newRow = {
        cells: Array.from({length: columnCount}, () => ({
          value: '',
          colspan: 1,
          rowspan: 1,
          isHeader: false,
          align: 'left',
          bold: false,
          bgColor: '',
        })),
      }

      const newRows = [...rows]
      newRows.splice(index, 0, newRow)
      onChange(set({rows: newRows}))
    },
    [rows, onChange],
  )

  // Remove a specific row
  const handleRemoveRowAt = useCallback(
    (index) => {
      if (rows.length > 1) {
        const newRows = rows.filter((_, idx) => idx !== index)
        onChange(set({rows: newRows}))
        // Clear selected cell if it was in the removed row
        if (selectedCell?.rowIdx === index) {
          setSelectedCell(null)
        }
      }
    },
    [rows, onChange, selectedCell],
  )

  // Add a new column at the end
  const handleAddColumn = useCallback(() => {
    const newRows = rows.map((row) => ({
      ...row,
      cells: [
        ...(row.cells || []),
        {
          value: '',
          colspan: 1,
          rowspan: 1,
          isHeader: false,
          align: 'left',
          bold: false,
          bgColor: '',
        },
      ],
    }))

    onChange(set({rows: newRows}))
  }, [rows, onChange])

  // Insert a column at a specific index
  const handleInsertColumnAt = useCallback(
    (index) => {
      const newRows = rows.map((row) => {
        const newCells = [...(row.cells || [])]
        newCells.splice(index, 0, {
          value: '',
          colspan: 1,
          rowspan: 1,
          isHeader: false,
          align: 'left',
          bold: false,
          bgColor: '',
        })
        return {...row, cells: newCells}
      })

      onChange(set({rows: newRows}))
    },
    [rows, onChange],
  )

  // Remove a specific column
  const handleRemoveColumnAt = useCallback(
    (index) => {
      if (rows[0]?.cells?.length > 1) {
        const newRows = rows.map((row) => ({
          ...row,
          cells: row.cells.filter((_, idx) => idx !== index),
        }))
        onChange(set({rows: newRows}))
        // Clear selected cell if it was in the removed column
        if (selectedCell?.cellIdx === index) {
          setSelectedCell(null)
        }
      }
    },
    [rows, onChange, selectedCell],
  )

  // Remove the last row
  const handleRemoveRow = useCallback(() => {
    if (rows.length > 1) {
      onChange(set({rows: rows.slice(0, -1)}))
    }
  }, [rows, onChange])

  // Remove the last column
  const handleRemoveColumn = useCallback(() => {
    if (rows[0]?.cells?.length > 1) {
      const newRows = rows.map((row) => ({
        ...row,
        cells: row.cells.slice(0, -1),
      }))
      onChange(set({rows: newRows}))
    }
  }, [rows, onChange])

  // Update a specific cell
  const handleCellChange = useCallback(
    (rowIdx, cellIdx, field, fieldValue) => {
      const newRows = [...rows]
      if (!newRows[rowIdx]) return
      if (!newRows[rowIdx].cells) newRows[rowIdx].cells = []
      if (!newRows[rowIdx].cells[cellIdx]) return

      newRows[rowIdx].cells[cellIdx] = {
        ...newRows[rowIdx].cells[cellIdx],
        [field]: fieldValue,
      }

      onChange(set({rows: newRows}))
    },
    [rows, onChange],
  )

  // Update multiple fields at once for a cell
  const handleCellUpdate = useCallback(
    (rowIdx, cellIdx, updates) => {
      const newRows = [...rows]
      if (!newRows[rowIdx]) return
      if (!newRows[rowIdx].cells) newRows[rowIdx].cells = []
      if (!newRows[rowIdx].cells[cellIdx]) return

      const oldCell = newRows[rowIdx].cells[cellIdx]
      const oldColspan = oldCell.colspan || 1
      const oldRowspan = oldCell.rowspan || 1
      const newColspan = updates.colspan !== undefined ? updates.colspan : oldColspan
      const newRowspan = updates.rowspan !== undefined ? updates.rowspan : oldRowspan

      // Update the cell with new values
      newRows[rowIdx].cells[cellIdx] = {
        ...oldCell,
        ...updates,
      }

      // If colspan changed and increased, remove cells to the right that are now covered
      if (newColspan > oldColspan) {
        const cellsToRemove = newColspan - oldColspan
        newRows[rowIdx].cells.splice(cellIdx + 1, cellsToRemove)
      }
      // If colspan decreased, add back cells that were removed
      else if (newColspan < oldColspan) {
        const cellsToAdd = oldColspan - newColspan
        const newCells = Array.from({length: cellsToAdd}, () => ({
          value: '',
          colspan: 1,
          rowspan: 1,
          isHeader: false,
          align: 'left',
          bold: false,
          bgColor: '',
        }))
        newRows[rowIdx].cells.splice(cellIdx + 1, 0, ...newCells)
      }

      // If rowspan changed and increased, remove cells below that are now covered
      if (newRowspan > oldRowspan) {
        for (let r = 1; r < newRowspan; r++) {
          const targetRowIdx = rowIdx + r
          if (newRows[targetRowIdx]?.cells) {
            // Remove the cell at the same column position
            newRows[targetRowIdx].cells.splice(cellIdx, 1)
          }
        }
      }
      // If rowspan decreased, add back cells that were removed
      else if (newRowspan < oldRowspan) {
        for (let r = newRowspan; r < oldRowspan; r++) {
          const targetRowIdx = rowIdx + r
          if (newRows[targetRowIdx]?.cells) {
            // Add back a cell at the same column position
            newRows[targetRowIdx].cells.splice(cellIdx, 0, {
              value: '',
              colspan: 1,
              rowspan: 1,
              isHeader: false,
              align: 'left',
              bold: false,
              bgColor: '',
            })
          }
        }
      }

      onChange(set({rows: newRows}))
    },
    [rows, onChange],
  )

  if (!rows || rows.length === 0) {
    return (
      <Card padding={4} border>
        <Stack space={3}>
          <Text>No table data yet. Create a new table or paste data from a spreadsheet.</Text>
          <Flex gap={2}>
            <Button text="Create Empty Table" onClick={handleInitialize} tone="primary" />
            <Button text="Paste from Spreadsheet" onClick={() => setShowPasteDialog(true)} />
          </Flex>
        </Stack>
      </Card>
    )
  }

  const columnCount = rows[0]?.cells?.length || 0

  return (
    <Stack space={4}>
      {/* Toolbar */}
      <Card padding={3} border>
        <Stack space={3}>
          <Grid columns={[2, 2, 4]} gap={2}>
            <Button text="Add Row" onClick={handleAddRow} fontSize={1} />
            <Button text="Add Column" onClick={handleAddColumn} fontSize={1} />
            <Button text="Remove Last Row" onClick={handleRemoveRow} tone="critical" fontSize={1} />
            <Button
              text="Remove Last Column"
              onClick={handleRemoveColumn}
              tone="critical"
              fontSize={1}
            />
          </Grid>
          <Button
            text="Paste from Spreadsheet"
            onClick={() => setShowPasteDialog(true)}
            mode="ghost"
            fontSize={1}
          />
        </Stack>
      </Card>

      {/* Table Editor - Full Width */}
      <Card padding={3} border style={{overflowX: 'auto', maxHeight: '70vh'}}>
        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          {/* Column headers with insert/delete buttons */}
          <thead>
            <tr>
              <th style={{width: '40px', border: 'none'}}></th>
              {Array.from({length: columnCount}).map((_, colIdx) => (
                <th
                  key={colIdx}
                  style={{
                    border: '1px solid #ccc',
                    padding: '4px',
                    backgroundColor: '#f9f9f9',
                    minWidth: '120px',
                  }}
                >
                  <Flex gap={1} justify="center">
                    <Button
                      icon={AddIcon}
                      mode="ghost"
                      fontSize={1}
                      padding={1}
                      title="Insert column before"
                      onClick={() => handleInsertColumnAt(colIdx)}
                    />
                    <Button
                      icon={TrashIcon}
                      mode="ghost"
                      tone="critical"
                      fontSize={1}
                      padding={1}
                      title="Delete this column"
                      onClick={() => handleRemoveColumnAt(colIdx)}
                      disabled={columnCount <= 1}
                    />
                  </Flex>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIdx) => (
              <tr key={rowIdx}>
                {/* Row controls */}
                <td
                  style={{
                    border: '1px solid #ccc',
                    padding: '4px',
                    backgroundColor: '#f9f9f9',
                    width: '40px',
                  }}
                >
                  <Stack space={1}>
                    <Button
                      icon={AddIcon}
                      mode="ghost"
                      fontSize={1}
                      padding={1}
                      title="Insert row before"
                      onClick={() => handleInsertRowAt(rowIdx)}
                    />
                    <Button
                      icon={TrashIcon}
                      mode="ghost"
                      tone="critical"
                      fontSize={1}
                      padding={1}
                      title="Delete this row"
                      onClick={() => handleRemoveRowAt(rowIdx)}
                      disabled={rows.length <= 1}
                    />
                  </Stack>
                </td>

                {/* Table cells */}
                {row.cells?.map((cell, cellIdx) => {
                  const Tag = cell.isHeader ? 'th' : 'td'
                  const isSelected =
                    selectedCell?.rowIdx === rowIdx && selectedCell?.cellIdx === cellIdx

                  return (
                    <Tag
                      key={cellIdx}
                      colSpan={cell.colspan || 1}
                      rowSpan={cell.rowspan || 1}
                      style={{
                        border: isSelected ? '2px solid #2276fc' : '1px solid #ccc',
                        padding: '8px',
                        fontWeight: cell.bold ? 'bold' : 'normal',
                        textAlign: cell.align || 'left',
                        backgroundColor: cell.bgColor || 'transparent',
                        verticalAlign: 'top',
                        minWidth: '120px',
                        position: 'relative',
                      }}
                      onClick={() => setSelectedCell({rowIdx, cellIdx})}
                    >
                      <Stack space={2}>
                        {/* Colspan/Rowspan indicator */}
                        {(cell.colspan > 1 || cell.rowspan > 1) && (
                          <Text
                            size={0}
                            style={{
                              position: 'absolute',
                              top: '2px',
                              right: '4px',
                              backgroundColor: '#0067AC',
                              color: 'white',
                              padding: '2px 4px',
                              borderRadius: '3px',
                              fontSize: '10px',
                            }}
                          >
                            {cell.colspan > 1 && `C:${cell.colspan}`}
                            {cell.colspan > 1 && cell.rowspan > 1 && ' '}
                            {cell.rowspan > 1 && `R:${cell.rowspan}`}
                          </Text>
                        )}

                        {/* Cell value input */}
                        <TextInput
                          value={cell.value || ''}
                          onChange={(e) =>
                            handleCellChange(rowIdx, cellIdx, 'value', e.currentTarget.value)
                          }
                          fontSize={1}
                          placeholder="Enter value"
                        />

                        {/* Cell controls - show when selected */}
                        {isSelected && (
                          <CellControls
                            cell={cell}
                            onUpdate={(updates) => handleCellUpdate(rowIdx, cellIdx, updates)}
                            maxColspan={columnCount - cellIdx}
                            maxRowspan={rows.length - rowIdx}
                          />
                        )}
                      </Stack>
                    </Tag>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Instructions */}
      <Card padding={3} tone="primary">
        <Stack space={2}>
          <Text size={1}>
            <strong>Tip:</strong> Click a cell to select it and reveal formatting options. Use the{' '}
            <strong>+</strong> and <strong>trash</strong> icons to insert/delete specific rows and
            columns.
          </Text>
          <Text size={1}>
            <strong>Colspan/Rowspan:</strong> When you set colspan or rowspan, cells that are covered
            by the span will be automatically removed. You'll see a blue badge showing the span
            (e.g., "C:3" means colspan 3). If you reduce the span, empty cells will be automatically
            added back.
          </Text>
        </Stack>
      </Card>

      {/* Paste Dialog */}
      {showPasteDialog && (
        <Dialog
          header="Paste Table Data"
          id="paste-dialog"
          onClose={() => setShowPasteDialog(false)}
          width={2}
        >
          <Stack space={4} padding={4}>
            <Text size={1}>
              Paste data from Excel, Google Sheets, or CSV. Tab-separated and comma-separated
              values are supported. This will replace the current table.
            </Text>
            <TextArea
              rows={15}
              value={pasteData}
              onChange={(e) => setPasteData(e.currentTarget.value)}
              placeholder="Paste your table data here..."
              fontSize={1}
            />
            <Flex gap={2} justify="flex-end">
              <Button text="Cancel" mode="ghost" onClick={() => setShowPasteDialog(false)} />
              <Button text="Import" tone="primary" onClick={handlePasteData} />
            </Flex>
          </Stack>
        </Dialog>
      )}
    </Stack>
  )
}

// Cell controls component
function CellControls({cell, onUpdate, maxColspan, maxRowspan}) {
  return (
    <Stack space={2} style={{backgroundColor: '#f3f3f3', padding: '8px', borderRadius: '4px'}}>
      {/* Row 1: Header, Bold, Alignment */}
      <Flex gap={2} wrap="wrap" align="center">
        <Box style={{minWidth: '80px'}}>
          <Label size={1}>
            <Flex align="center" gap={2}>
              <Checkbox
                checked={cell.isHeader || false}
                onChange={(e) => onUpdate({isHeader: e.currentTarget.checked})}
              />
              <Text size={1}>Header</Text>
            </Flex>
          </Label>
        </Box>
        <Box style={{minWidth: '80px'}}>
          <Label size={1}>
            <Flex align="center" gap={2}>
              <Checkbox
                checked={cell.bold || false}
                onChange={(e) => onUpdate({bold: e.currentTarget.checked})}
              />
              <Text size={1}>Bold</Text>
            </Flex>
          </Label>
        </Box>
        <Box flex={1} style={{minWidth: '100px'}}>
          <Select
            value={cell.align || 'left'}
            onChange={(e) => onUpdate({align: e.currentTarget.value})}
            fontSize={1}
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </Select>
        </Box>
      </Flex>

      {/* Row 2: Colspan, Rowspan */}
      <Grid columns={2} gap={2}>
        <Stack space={1}>
          <Label size={1}>
            <Text size={1} weight="semibold">
              Colspan (max: {maxColspan})
            </Text>
          </Label>
          <TextInput
            type="number"
            value={String(cell.colspan || 1)}
            onChange={(e) => {
              const val = parseInt(e.currentTarget.value) || 1
              onUpdate({colspan: Math.min(Math.max(1, val), maxColspan)})
            }}
            fontSize={1}
            min={1}
            max={maxColspan}
          />
        </Stack>
        <Stack space={1}>
          <Label size={1}>
            <Text size={1} weight="semibold">
              Rowspan (max: {maxRowspan})
            </Text>
          </Label>
          <TextInput
            type="number"
            value={String(cell.rowspan || 1)}
            onChange={(e) => {
              const val = parseInt(e.currentTarget.value) || 1
              onUpdate({rowspan: Math.min(Math.max(1, val), maxRowspan)})
            }}
            fontSize={1}
            min={1}
            max={maxRowspan}
          />
        </Stack>
      </Grid>

      {/* Row 3: Background Color */}
      <Stack space={1}>
        <Label size={1}>
          <Text size={1} weight="semibold">
            Background Color (hex)
          </Text>
        </Label>
        <TextInput
          value={cell.bgColor || ''}
          onChange={(e) => onUpdate({bgColor: e.currentTarget.value})}
          placeholder="#f0f0f0"
          fontSize={1}
        />
      </Stack>
    </Stack>
  )
}
