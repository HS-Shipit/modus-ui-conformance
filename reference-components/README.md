# Bundled reference components

This is a **read-only snapshot** of the Modus component library, copied here so the
skill works on a machine that does not have the source repos. Nothing in this folder
is meant to be edited, imported at runtime, or built. It exists to be **read**.

## Provenance

| Source | Branch | Commit | Commit date | Snapshot taken |
| --- | --- | --- | --- | --- |
| `axis-cam-ui` | `blocked-on-axis` | `a228ed1` | 2026-09-08 | 2026-12-04 |
| `idbi-hackathon-ui` (`IDBI-RM-Workspace/modus-ui`) | `main` | `e9ca010` | 2026-10-05 | 2026-12-04 |

## What is in here

| Path | What it is | Covers |
| --- | --- | --- |
| `axis-cam-ui/custom/`, `axis-cam-ui/ui/` | component library | Step 0 items 1-2 |
| `idbi-hackathon-ui/custom/`, `idbi-hackathon-ui/ui/` | component library | Step 0 items 1-2 |
| `idbi-hackathon-ui/shell/app/` | the app frame: `layout.tsx` -> `ClientRootLayout.tsx` -> `layout/AppSidebar.tsx`, `AppTopbar.tsx`, `AppContent.tsx`, `Workspace/`, `Artifact/`, `ActiveContext/`, plus `globals.css` | Step 0 item 3 |
| `idbi-hackathon-ui/worked-example/MerchantAlerts/` | one real tab end to end - `MerchantAlertsPage.tsx` + `MerchantAlertsTab.tsx` (736 lines) | Step 0 item 4 |
| `idbi-hackathon-ui/config/` | `tailwind.config.ts`, `next.config.ts`, `postcss.config.mjs`, `components.json`, `tsconfig.json`, `package.json` | Step 3b, Tailwind globs + safelist |

Neither repo has a `components/workspace` directory, despite the skill text mentioning
one - the app frame lives in `app/layout/*` instead, which is what `shell/` holds.

Note that "shell" here means the **visual frame** of the app (sidebar, top bar, content
area, artifact panel). It has nothing to do with shell commands.

## The library is the UNION of the two

They have drifted. Verified at snapshot time:

- **68 components exist in both** `custom` folders.
- **Only in axis-cam-ui:** `EditableText`, `EditableTableView`, `EditableCell`,
  `FactTable`, `VerdictLine`.
- **Only in idbi-hackathon-ui:** `SingleSelectFilter`, `CustomPagination`,
  `WebsiteQualityCard`, `WebsiteQualityArtifact`, the whole `visualization-mis/` chart
  set (`ComboChart`, `StatsDisplay`, `DataView`, `CodeView`, `VisualizationHeader`),
  and the whole `EntityGraph/` set.
- `components/ui` is identical in both (30 files each) - it is the shadcn layer.

When looking for a component, **search both folders before concluding it does not exist.**

## This snapshot will drift

It is a copy, not a link. The live repos keep moving and this folder does not. If the
live repos are available on the machine, prefer them and treat this as the fallback.
Re-take the snapshot by re-copying `components/custom` and `components/ui` from both
repos and updating the table above.
