"use client"

// CustomTableView, with its cells editable where they sit when the tab is in edit mode.
//
// No dialog and no pencil column. A value is edited in the cell that shows it — click the
// number, type the number. Anything else is a worse version of the same thing: a form is just
// the table again, in a smaller box, with the row you were comparing against hidden behind it.
//
// A wrapper rather than a change inside CustomTableView, deliberately. That component is used
// across the whole app — Watchlist, Data Room, the investigation pages — and edit mode belongs
// to the CAM flow. Behind a wrapper, a table elsewhere cannot become editable because a CAM
// flag was flipped. Out of edit mode this renders the table and nothing else.
//
// How a column is edited follows from what the column is, so 70-odd existing tables get this
// without being touched:
//
//   · the column has a value    → EditableText in place, whether or not it has a renderer. A
//                                 formatted number is still a number; editing shows the raw
//                                 one, which is what you are actually setting.
//   · the column has no value   → left alone. This is the test that catches derived and
//                                 composed columns for free: a share-of-total bar computed
//                                 from another column has nothing at its own key, and a chip
//                                 driven by a boolean elsewhere has nothing either. Neither
//                                 can be typed into, and neither should be — a ratio typed
//                                 over by hand lets the document disagree with its own
//                                 inputs, which is the failure derived-not-restated prevents.
//   · opted in with `editable`  → the rendering becomes its own dropdown, chip and all.

import * as React from 'react';
import { CustomTableView, Column } from './CustomTableView';
import { EditableText } from './EditableText';
import { InlineSelectCell } from './EditableCell';
import { useEditModeStore } from '@/app/store/camOnboarding/editModeStore';

export interface EditableColumn extends Column {
  /**
   * Force a column's editability. Defaults to "the column has a value of its own" — see the
   * note above. Set true to make a composed column (a chip driven by another field) editable.
   */
  editable?: boolean;
  /** 'select' for value-from-a-set columns; 'text'/'number' to type. Inferred when omitted. */
  editor?: 'text' | 'number' | 'select';
  /** Options for a select. Inferred from the column's own distinct values when omitted. */
  editorOptions?: { value: string; label: string }[];
  /**
   * The field the editor writes, when the column's key is not it — a "Within terms" column
   * whose chip is driven by `adverse` sets editorKey to 'adverse'.
   */
  editorKey?: string;
  /** Computed from other columns — shown, never typed over. */
  derived?: boolean;
}

export interface EditableTableViewProps
  extends Omit<React.ComponentProps<typeof CustomTableView>, 'columns'> {
  columns: EditableColumn[];
  /** Where the edit goes. Without one the change is held locally so it stands on screen. */
  onCellSave?: (row: Record<string, any>, key: string, next: string | number | boolean) => void;
}

/** The distinct values a column actually takes, for a select with no options given. */
const distinctOptions = (data: Record<string, any>[], key: string) =>
  Array.from(new Set(data.map(r => String(r[key] ?? '')).filter(Boolean)))
    .map(v => ({ value: v, label: v }));

/**
 * The first defined value under a key. Used to decide both whether a column can be edited at
 * all and, if so, with what — sampled rather than assumed, because a column's type is a
 * property of the data, not of the column definition.
 */
const sampleValue = (data: Record<string, any>[], key: string) =>
  data.find(r => r[key] !== undefined && r[key] !== null)?.[key];

export function EditableTableView({
  columns, data, onCellSave, ...rest
}: EditableTableViewProps) {
  const isEditing = useEditModeStore(s => s.isEditing);
  const setFieldDirty = useEditModeStore(s => s.setFieldDirty);
  const resetToken = useEditModeStore(s => s.resetToken);
  // No store to write to yet, so an edit is kept here and rendered over the fixture — the RM's
  // change stands rather than snapping back the moment focus leaves the cell.
  const [overrides, setOverrides] = React.useState<Record<number, Record<string, any>>>({});
  // Namespaces this table's dirty keys — two tables on one tab both have a row 0.
  const tableId = React.useId();

  // A discard throws the overrides away, putting the fixture values back on screen.
  React.useEffect(() => {
    setOverrides({});
  }, [resetToken]);

  const rows = React.useMemo(
    () => data.map((row, i) => (overrides[i] ? { ...row, ...overrides[i] } : row)),
    [data, overrides],
  );

  const commit = React.useCallback(
    (row: Record<string, any>, key: string, next: string | number | boolean) => {
      // A select hands back strings. Where the field it writes was a boolean, "false" has to
      // become false — as a string it is truthy, and the chip would read the wrong way round.
      const value = typeof row[key] === 'boolean' && typeof next === 'string'
        ? next === 'true'
        : next;
      if (row[key] === value) return;
      const index = rows.indexOf(row);
      if (index !== -1) {
        setOverrides(o => ({ ...o, [index]: { ...o[index], [key]: value } }));
      }
      onCellSave?.(row, key, value);
    },
    [rows, onCellSave],
  );

  const editableColumns = React.useMemo<Column[]>(() => {
    if (!isEditing) return columns;

    return columns.map(col => {
      if (col.derived) return col;

      const writeKey = col.editorKey ?? col.key;
      const sample = sampleValue(data, writeKey);
      // A column with nothing under its own key is composed from other columns — see above.
      const canEdit = col.editable ?? (typeof sample === 'string' || typeof sample === 'number');
      if (!canEdit) return col;

      const original = col.render;
      const editor = col.editor ?? (typeof sample === 'number' ? 'number' : 'text');

      if (editor === 'select') {
        const options = col.editorOptions ?? distinctOptions(data, writeKey);
        return {
          ...col,
          render: (value: any, row: Record<string, any>) => (
            <InlineSelectCell
              value={String(row[writeKey] ?? '')}
              options={options}
              onChange={next => {
                // A select changes in one action, so it reports itself here. Text cells do
                // not — EditableText reports those as they are typed.
                const index = rows.indexOf(row);
                const original = index === -1 ? undefined : data[index]?.[writeKey];
                const coerced = typeof original === 'boolean' ? next === 'true' : next;
                setFieldDirty(`${tableId}:${index}:${writeKey}`, original !== coerced);
                commit(row, writeKey, next);
              }}
            >
              {/* The cell's own rendering is the trigger, so nothing about it changes. */}
              {original ? original(value, row) : <span>{value}</span>}
            </InlineSelectCell>
          ),
        };
      }

      return {
        ...col,
        render: (_value: any, row: Record<string, any>) => (
          <EditableText
            value={row[writeKey] === null || row[writeKey] === undefined ? '' : String(row[writeKey])}
            onCommit={next =>
              commit(row, writeKey, editor === 'number' && next !== '' ? Number(next) : next)
            }
          />
        ),
      };
    });
    // EditableText reports its own changes, so only the select path marks dirty here —
    // otherwise one typed value would be counted twice.
  }, [columns, data, isEditing, commit, rows, setFieldDirty, tableId]);

  return <CustomTableView {...rest} columns={editableColumns} data={rows} />;
}

export default EditableTableView;
