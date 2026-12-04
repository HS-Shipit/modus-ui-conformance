# Component library — `components/custom/`

Shared components. Anything used by more than one page lives here; page-local components stay
next to their page and say in a header comment why the library had no counterpart.

This file is the catalogue. It exists so that a caller who only has the list — a person or an
agent choosing a component to render some data — can pick the right one without reading every
file. Each entry gives the props that decide *what it renders*, not every styling escape hatch.

**Rule:** do not add a component here without asking first.

---

## Editing

Editing is one mode for the whole tab, held in `app/store/camOnboarding/editModeStore.ts` and
toggled from the Edit button in the CAM feature bar. Components read `isEditing` themselves —
callers do not thread it through.

Everything is edited in place. There is no form and no dialog: the value is edited in the cell,
paragraph or label that shows it.

### `EditableText`

A run of text that becomes editable in place. Renders a bare inline `<span>` inheriting the
caller's classes, so **out of edit mode the layout is identical** to plain text — no wrapper,
no box, no reflow. In edit mode the only addition is a focus ring on the run being edited.

Use for anything that is just text: paragraphs, labels, notes, cell values, headings.

| prop | type | notes |
| --- | --- | --- |
| `value` | `string` | |
| `onCommit` | `(next: string) => void` | Optional. Without it the edit is held locally so the change stands. |
| `emptyLabel` | `string` | Hint shown on an empty value, edit mode only. |

Already wired into: `FactTable` (labels and string values), `VerdictLine` (note), `Prose`,
`RMCommentary`, `SignalNotes`.

### `EditableTableView` / `InlineSelectCell`

`CustomTableView` with its cells editable where they sit. No dialog, no pencil column — a
value is edited in the cell that shows it. A wrapper, not a change inside `CustomTableView`,
so tables outside the CAM flow cannot become editable because a CAM flag was flipped. Out of
edit mode it is a drop-in replacement.

Which columns become editable follows from the data, so existing tables get this untouched:

- **the column has a value under its key** → `EditableText` in place, renderer or not. A
  formatted number is still a number; editing shows the raw one, which is what is being set.
- **the column has nothing under its key** → left alone. This one test catches derived and
  composed columns for free: a share-of-total bar computed from another column has no value of
  its own, and neither does a chip driven by a boolean elsewhere.
- **`editable: true`** → the cell's own rendering becomes the dropdown trigger, via
  `InlineSelectCell`. The chip stays visible and stays put; clicking it swaps the value
  underneath. Nothing moves.

`EditableColumn` extends `Column` with:

| prop | meaning |
| --- | --- |
| `editable?: boolean` | Force on or off, overriding the value test. |
| `editor?: 'text' \| 'number' \| 'select'` | Inferred from the sampled value when omitted. |
| `editorOptions?: {value,label}[]` | For a select. Inferred from the column's distinct values when omitted. |
| `editorKey?: string` | The field the editor writes, when it is not the column key — a "Within terms" chip driven by `adverse` sets this to `'adverse'`. |
| `derived?: boolean` | Computed — shown, never typed over. |

Plus `onCellSave?: (row, key, next)`. Without it the edit is held locally so it stands.

**Derived values must not be editable.** A ratio typed over by hand lets the document disagree
with its own inputs, which is the failure the derived-not-restated rule exists to prevent.
Edit the inputs; the derived value recomputes — that is why the share bar in the debtor-ageing
table moves when you change the amount.

---

## Data display

| Component | What it renders |
| --- | --- |
| `CustomTableView` | The data grid: sorting, frozen columns, totals, CSV export, row selection, pagination. `{ columns: Column[], data }`, where `Column` has `key`, `header`, `render?`, `align?`, `width?`. |
| `FactTable` | A fact registry as two columns — bold heading left on a tinted spine, value right, one pair per row. `{ rows: { label, value, conflictNote? }[], labelWidth? }`. Use instead of a tile grid: no ragged last row, and a label and a sentence get the space they need. |
| `KeyMetrics` | Grid of metric tiles (icon + label + one number). Collapsible, selectable. |
| `StatCard` | One metric tile. |
| `AccordionList` | Collapsible sections with a header row each. |
| `StandardList` / `CustomList/*` | List layouts — plain, timeline, and the grouped variants. |
| `VirtualList` | Windowed list for long datasets. |
| `visualization/` | Charts. |

## Headings and status

| Component | What it renders |
| --- | --- |
| `SectionHeaderWithFlags` | The section heading: icon, title, positive/negative flag rail, optional toggles, right slot, collapse. The house heading — pages compose it rather than hand-rolling a title row. |
| `TabSectionHeading` | Lighter heading for a tab's own header band. |
| `PageHeader` | Page-level title band. |
| `BubbleTag` | The chip. `{ text, color: ColorScheme, size, withBorder }`. |
| `VerdictLine` | A section's one-line conclusion: `{ label, verdict, color, note? }` — label in section-header type, chip beside it. Use when a section answers a question, so the chip is not left floating with nothing to say what it answered. |
| `RedFlagsRender` | Flag list rendering. |

## Input and controls

| Component | What it renders |
| --- | --- |
| `CustomInput` / `CustomSelect` | Themed text input and select. |
| `MultiSelectFilterBar` | The filter row above a table. |
| `ToggleTabs` | Segmented control. |
| `ActionButton` / `CustomButton` | Themed buttons. |
| `CollapseButton` | Expand/collapse affordance. |
| `CustomEditor` | Rich text editor surface. |

## Panels and artifacts

| Component | What it renders |
| --- | --- |
| `ArtifactHeader`, `ArtifactSectionCollapsible`, `SQLEditorArtifact` | Artifact-panel chrome. |
| `PDFSection`, `PDFSectionWrapper` | PDF viewer sections. |
| `InfoCard`, `CustomCard` | Card surfaces. |
| `SourceQuote` | A cited quote card. |

## Cross-cutting

| Component | What it renders |
| --- | --- |
| `CustomColorScheme` | `ColorScheme` — the colour vocabulary every chip, bar and badge names. Use it rather than raw Tailwind colours. |
| `CustomIconScheme` | Icon vocabulary. |
| `CustomLoader`, `LoadingMessage` | Loading states. |
