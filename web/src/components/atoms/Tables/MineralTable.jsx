import React from "react";
import { PortableText } from "@portabletext/react";
import { cn } from "@/lib/utils";

// Table notes are a small rich-text field: the decorators it allows, sized to
// sit inside a line of footnote text.
const NOTE_COMPONENTS = {
  marks: {
    sub: ({ children }) => (
      <sub className="text-[0.7em] leading-none">{children}</sub>
    ),
    sup: ({ children }) => (
      <sup className="text-[0.7em] leading-none">{children}</sup>
    ),
  },
};
import { H3, H4 } from "../Typography";

/**
 * MineralTable Component
 *
 * Renders complex mineral resource/reserve tables with support for:
 * - Row/column spanning
 * - Cell-level formatting (bold, alignment, background colors)
 * - Header cells
 * - Responsive overflow handling
 *
 * @param {Object} tableData - Table data with rows and cells
 * @param {string} tableTitle - Optional table title
 * @param {Array|string} notes - Optional footnotes (portable text; plain text from before is still accepted)
 * @param {Object} styling - Styling options (stripedRows, compactView, stickyHeader)
 */
export function MineralTable({ tableData, tableTitle, notes, styling = {} }) {
  const {
    stripedRows = false,
    compactView = false,
    stickyHeader = false,
  } = styling;

  if (!tableData?.rows || tableData.rows.length === 0) {
    return null;
  }

  // Process each row to handle colspan/rowspan properly
  // We need to track which grid positions are occupied by cells from previous rows (rowspan)
  const processedRows = [];
  const occupiedCells = new Map(); // Map of "rowIdx-colIdx" to indicate occupied positions

  tableData.rows.forEach((row, rowIdx) => {
    const processedCells = [];
    let currentGridCol = 0; // Current column position in the visual grid

    row.cells?.forEach((cell) => {
      // Skip grid columns that are occupied by cells from previous rows (due to rowspan)
      while (occupiedCells.has(`${rowIdx}-${currentGridCol}`)) {
        currentGridCol++;
      }

      const colspan = cell.colspan || 1;
      const rowspan = cell.rowspan || 1;

      // Add this cell to the processed cells
      processedCells.push({
        ...cell,
        gridCol: currentGridCol,
      });

      // Mark all grid positions this cell occupies
      for (let r = 0; r < rowspan; r++) {
        for (let c = 0; c < colspan; c++) {
          if (r > 0 || c > 0) {
            // Don't mark the cell itself
            occupiedCells.set(`${rowIdx + r}-${currentGridCol + c}`, true);
          }
        }
      }

      // Move to the next available column
      currentGridCol += colspan;
    });

    processedRows.push(processedCells);
  });

  return (
    <div className="mineral-table-wrapper w-full">
      {tableTitle && <H4 className="mb-6">{tableTitle}</H4>}

      <style jsx>{`
        .table-cell-content ul,
        .table-cell-content ol {
          margin: 0.5rem 0;
          padding-left: 1.5rem;
        }
        .table-cell-content li {
          margin: 0.25rem 0;
        }
        .table-cell-content p {
          margin: 0.5rem 0;
        }
        .table-cell-content p:first-child {
          margin-top: 0;
        }
        .table-cell-content p:last-child {
          margin-bottom: 0;
        }
        .table-cell-content strong,
        .table-cell-content b {
          font-weight: 600;
        }
      `}</style>

      <div className="overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0 mb-8">
        <table
          className={cn(
            "w-full border-collapse border border-gray-300 bg-white",
            "min-w-[600px]", // Ensure table doesn't get too squished on mobile
          )}
        >
          <tbody>
            {processedRows.map((cells, rowIdx) => (
              <tr
                key={rowIdx}
                className={cn(
                  stripedRows && rowIdx % 2 === 1 && "bg-gray-50",
                  "border-b border-gray-300",
                )}
              >
                {cells.map((cell, cellIdx) => {
                  const Tag = cell.isHeader ? "th" : "td";
                  const colspan = cell.colspan || 1;
                  const rowspan = cell.rowspan || 1;

                  return (
                    <Tag
                      key={`${rowIdx}-${cellIdx}`}
                      colSpan={colspan}
                      rowSpan={rowspan}
                      className={cn(
                        "border border-gray-300",
                        compactView ? "px-2 py-1.5" : "px-3 py-2",
                        cell.bold && "font-bold",
                        cell.isHeader &&
                          "bg-gray-100 font-semibold text-gray-900",
                        stickyHeader &&
                          rowIdx === 0 &&
                          "sticky top-0 z-10 bg-gray-100",
                        // Text size - slightly smaller for dense data tables
                        "text-xs",
                      )}
                      style={{
                        textAlign: cell.align || "left",
                        backgroundColor: cell.bgColor || undefined,
                        verticalAlign: "top",
                      }}
                    >
                      {/* Render cell value, handling empty cells, HTML content, and dashes */}
                      {cell.value ? (
                        <div
                          dangerouslySetInnerHTML={{ __html: cell.value }}
                          className="table-cell-content"
                        />
                      ) : (
                        "\u00A0"
                      )}
                    </Tag>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {notes?.length > 0 && (
        <div className="text-xs lg:text-sm text-gray-600 mt-3 italic leading-relaxed [&_p+p]:mt-2">
          {/* Notes were plain text before they became rich text; a string
              still renders as-is. */}
          {typeof notes === "string" ? (
            <p>{notes}</p>
          ) : (
            <PortableText value={notes} components={NOTE_COMPONENTS} />
          )}
        </div>
      )}
    </div>
  );
}
