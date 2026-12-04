"use client"

// Cell editors that leave the cell where it is.
//
// Two of them, because a table cell is one of two things.
//
// If the cell is text or a number, it is already an editable surface — EditableText turns it
// into one with no wrapper and no reflow, so the value is edited exactly where it is read.
//
// If the cell is *rendered* — a status chip, a coloured score — the value behind it is not
// what is on screen, so it cannot be typed into. But it does not need a form either: the
// rendering itself becomes the trigger. The chip stays visible and stays put; clicking it
// opens the options in place and swaps the value underneath. Nothing moves.

import * as React from 'react';
import { Check, ChevronDown } from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export interface InlineSelectCellProps {
  value: string;
  options: { value: string; label: string }[];
  onChange: (next: string) => void;
  /** The cell as it already renders — the chip, the badge, the score. Used as the trigger. */
  children: React.ReactNode;
}

export function InlineSelectCell({ value, options, onChange, children }: InlineSelectCellProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {/* Negative margin against the padding: the hover ring sits around the chip without
            taking any width, so the column does not shift when edit mode turns on. */}
        <button
          type="button"
          title="Change"
          className="-m-0.5 inline-flex items-center gap-1 rounded p-0.5 transition-shadow hover:ring-1 hover:ring-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          {children}
          <ChevronDown className="h-3 w-3 shrink-0 text-gray-400" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-64 overflow-y-auto">
        {options.map(o => (
          <DropdownMenuItem key={o.value} onClick={() => onChange(o.value)}>
            <span className="mr-2 w-3.5">
              {o.value === value && <Check className="h-3.5 w-3.5" />}
            </span>
            {o.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default InlineSelectCell;
