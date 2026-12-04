"use client"

// A run of text that becomes editable in place when the tab is in edit mode.
//
// The point is that the read view and the write view are the same element. It renders a plain
// inline <span> carrying whatever classes the caller already had on its text, so out of edit
// mode there is literally nothing here — same tag, same type, same spacing — and in edit mode
// the only addition is a focus ring on the text the caret is in. No input boxes, no swapped
// layout, no fields appearing where a paragraph was. That is what makes this safe to drop into
// components that were never designed to be editable.
//
// contentEditable, not <input>: an input carries its own box model, its own font stack and a
// fixed height, so a paragraph turning into one would reflow the whole section. A
// contentEditable span is the paragraph.
//
// React must not own the text of a contentEditable node — re-rendering it on every keystroke
// puts the caret back at the start — so the value is written in imperatively and read back on
// blur.

import * as React from 'react';
import { cn } from '@/lib/utils';
import { useEditModeStore } from '@/app/store/camOnboarding/editModeStore';

export interface EditableTextProps {
  value: string;
  /**
   * Where the edit goes. Optional: with no backend to persist to, an unhandled edit is kept
   * locally so the RM can see their change stand, rather than being silently reverted.
   */
  onCommit?: (next: string) => void;
  className?: string;
  /** Placeholder-ish hint on an empty value, shown only in edit mode. */
  emptyLabel?: string;
}

export function EditableText({ value, onCommit, className, emptyLabel }: EditableTextProps) {
  const isEditing = useEditModeStore(s => s.isEditing);
  const setFieldDirty = useEditModeStore(s => s.setFieldDirty);
  const resetToken = useEditModeStore(s => s.resetToken);
  const [local, setLocal] = React.useState(value);
  const ref = React.useRef<HTMLSpanElement>(null);
  // Identity for the dirty registry. Per node, so two edits to one field count once and an
  // edit typed back to its original value stops counting at all.
  const fieldId = React.useId();

  // A node that goes away — a section removed, a tab unmounted — takes its dirt with it, or
  // the count outlives the field it was about. Safe because navigation prompts before it
  // unmounts anything.
  React.useEffect(() => () => setFieldDirty(fieldId, false), [fieldId, setFieldDirty]);

  // An externally-changed value (a different case loaded, a regenerate) has to win — but not
  // while the RM is typing into this very node. A discard moves resetToken, which comes back
  // through here and puts the original text back.
  React.useEffect(() => {
    setLocal(value);
  }, [value, resetToken]);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || document.activeElement === el) return;
    if (el.textContent !== local) el.textContent = local;
  }, [local, isEditing]);

  if (!isEditing) return <>{local}</>;

  return (
    <span
      ref={ref}
      role="textbox"
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      data-empty={local.length === 0 ? emptyLabel ?? '' : undefined}
      // Reported while typing, not on blur: Save has to light up on the first keystroke, not
      // when the RM happens to click somewhere else.
      onInput={e => setFieldDirty(fieldId, (e.currentTarget.textContent ?? '') !== value)}
      onBlur={e => {
        const next = e.currentTarget.textContent ?? '';
        if (next === local) return;
        setLocal(next);
        onCommit?.(next);
      }}
      onKeyDown={e => {
        // Escape abandons the edit; Enter commits, because these are single runs of text and
        // a newline inside a table cell or a heading is never what was meant.
        if (e.key === 'Escape') {
          e.currentTarget.textContent = local;
          e.currentTarget.blur();
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      className={cn(
        'rounded-[3px] outline-none transition-shadow',
        'hover:ring-1 hover:ring-blue-200 focus:ring-2 focus:ring-blue-400',
        'empty:before:text-gray-300 empty:before:content-[attr(data-empty)]',
        className,
      )}
    />
  );
}

export default EditableText;
