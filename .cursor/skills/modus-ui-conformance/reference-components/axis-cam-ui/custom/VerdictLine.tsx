"use client"

// A labelled verdict: the one-line conclusion a section reaches, stated as "<label> <chip>".
//
// Exists because a bare chip under a heading says nothing about what it is answering. The
// sensitive-sector block had a green "Not sensitive sector" chip floating on its own line
// below the header, which reads as a stray tag rather than as the section's finding — the
// reader has to infer both that it is a verdict and what it is a verdict on.
//
// The label carries the section-header type (text-lg font-semibold, same blue) on purpose:
// the verdict is the section's answer, so it sits at the same weight as the section's
// question, and the chip beside it is the value rather than a decoration.

import * as React from 'react';
import { cn } from '@/lib/utils';
import { BubbleTag } from './BubbleTag';
import { EditableText } from './EditableText';
import { ColorScheme } from './CustomColorScheme';

export interface VerdictLineProps {
  /** What is being answered — "Basis", "Classification", "Outcome". */
  label: string;
  /** The answer, as a chip. */
  verdict: string;
  color: ColorScheme;
  /** Supporting sentence, rendered after the chip at body weight. Optional. */
  note?: string;
  /** Override for flows whose headings are not the CAM blue. */
  labelColorClass?: string;
  className?: string;
}

export function VerdictLine({
  label,
  verdict,
  color,
  note,
  labelColorClass = 'text-blue-700',
  className,
}: VerdictLineProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-2.5 gap-y-1', className)}>
      <span className={cn('text-lg font-semibold', labelColorClass)}>{label}</span>
      <BubbleTag text={verdict} color={color} size="sm" withBorder />
      {note && (
        <span className="text-sm leading-relaxed text-gray-600">
          <EditableText value={note} />
        </span>
      )}
    </div>
  );
}

export default VerdictLine;
