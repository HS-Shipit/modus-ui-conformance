"use client"

// A registry of facts as a two-column table: heading on the left, value on the right, one
// pair per row.
//
// This replaces the tiled key/value grid the CAM blocks were using. The grid packed two or
// three pairs across, which meant the last row was almost always short — a "PAT, FY24" tile
// beside two empty cells — and it gave a label and a value the same visual footprint whatever
// their lengths were, so a one-word label sat in as much space as a full sentence. A table
// does not have either problem: rows are as tall as their content and there is no ragged end.
//
// The left column is tinted and fixed-width, so the eye reads the labels as a spine and the
// values line up down a single edge — the same treatment the financial ratio tables use.
//
// Not CustomTableView: that is a data grid, with search, CSV export, pagination and column
// sorting. A fact registry has no rows to sort and no dataset to export, and the chrome would
// be larger than the content.

import * as React from 'react';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EditableText } from './EditableText';

export interface FactTableRow {
  label: string;
  value: React.ReactNode;
  /**
   * Set when the value disagrees with another source. The row turns amber and the note is
   * stated beside the label, because a conflict is a property of the fact, not a footnote.
   */
  conflictNote?: string;
}

export interface FactTableProps {
  rows: FactTableRow[];
  /** Width of the label column. Widen it for registries with long labels. */
  labelWidth?: string;
  className?: string;
}

export function FactTable({ rows, labelWidth = '38%', className }: FactTableProps) {
  if (rows.length === 0) return null;

  return (
    <div className={cn('overflow-hidden rounded-md border border-gray-200', className)}>
      <table className="w-full table-fixed border-collapse">
        <colgroup>
          <col style={{ width: labelWidth }} />
          <col />
        </colgroup>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.label}
              className={cn(
                i > 0 && 'border-t border-gray-200',
                row.conflictNote && 'bg-orange-50/60',
              )}
            >
              <th
                scope="row"
                className={cn(
                  'px-4 py-2.5 text-left align-top text-sm font-semibold',
                  row.conflictNote ? 'text-orange-800' : 'bg-gray-50 text-gray-700',
                )}
              >
                {/* Editable in place, and identical out of edit mode — see EditableText. */}
                <EditableText value={row.label} />
                {row.conflictNote && (
                  <span className="mt-1 flex items-start gap-1 text-[11px] font-normal leading-relaxed text-orange-700">
                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                    {row.conflictNote}
                  </span>
                )}
              </th>
              <td
                className={cn(
                  'break-words px-4 py-2.5 align-top text-sm font-normal',
                  row.conflictNote ? 'text-orange-800' : 'text-gray-900',
                )}
              >
                {typeof row.value === 'string' ? <EditableText value={row.value} /> : row.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default FactTable;
