---
name: modus-ui-conformance
description: Bring a Modus/Modus-AI product UI into the shared design language, using an existing repo as the visual reference. Use when a UI (dashboard, deck screen, hackathon build, new page/section, table, key-metric tiles, filters, section headers, charts, or a side chatbot/agent panel) looks off-language, inconsistent between tabs, or was built without the standard components — and there is a reference repo (the primary comp sources are axis-cam-ui and idbi-hackathon-ui) to match. Also use when building a NEW Modus product UI from scratch, where the design language has to be right from the first screen rather than corrected later. Triggers: "match our UI", "follow the design language", "this UI is inconsistent / wrong", "rebuild with our comps", "make it look like <repo>", "fix the tables/filters/headers/key metrics/charts", "conform the deck UI", "build the UI for <new product>", "new screen/tab for <Modus product>".
---

# Modus UI conformance

Rebuild an off-language UI to match a reference repo, screen by screen, verified by a
conformance checklist. You usually cannot see renders — verify by **compile + dev
serve (HTTP 200) + rule match**, not by eye. Correct any wrong diagnosis in the doc as
soon as you find it; the checklist must stay truthful.

**The order is not negotiable.** Machine check (Step -1) → context (Step 0) → foundation
→ everything else. Build
no tab, screen, section or component until the whole library has been read and the shell
is standing and verified. A wrong foundation does not stay contained: every screen above
it inherits the error, and the rework is total. If asked to start on a screen before the
shell exists, say so and do the shell first.

---

## Step -1 — On load: check the machine, then orient the user

**Run this before anything else, every time this skill loads.** It is used by people who
do not write code, on machines that may have nothing installed. Assume nothing is set up.
Do not hand the user commands to run - run them yourself and report back in plain English.

### The checks

Run them in one batch, then report a short summary. Never print raw command output at
someone who did not ask for it.

| Check | How | If it fails |
| --- | --- | --- |
| A project folder is open | `pwd` / `ls` | Nothing open -> tell them to use **File > Open Folder...** in Cursor and pick the product folder. Stop here. |
| It is a JS/TS project | `test -f package.json` | Not a web project -> say so, ask which folder the product lives in. If they want a brand-new product, go to Step 3b. |
| Node.js, version 20+ | `node -v` | **Cannot be installed for them. Hand it back - see below.** Stop here. |
| npm | `npm -v` | Ships with Node; missing means the Node install is broken. Reinstall. |
| Dependencies present | `test -d node_modules` | **Fix it yourself:** run `npm install`, and warn them it takes a few minutes. |
| Reference library | `ls <this skill's folder>/reference-components` | Missing -> look for the live repos (Step 1). If neither exists, say plainly that the design language cannot be matched and stop. |
| Typecheck works | `npx tsc --version` | Available through npx; no install needed. |
| Dev port free | `lsof -iTCP -sTCP:LISTEN -n -P` | Note which of 3000-3002 / 5173 is taken and use a free one. Never kill a process without asking. |
| git | `git --version` | **Not required - do not block on it.** The library is bundled. Never ask them to install git or set up GitHub. |

Anything in the "fix it yourself" column, do silently and mention in one line. Anything
that needs them, surface as a single clear instruction, not a list of options.

### When you have to hand something back, walk them through it

A list of what is missing is not help. For anything you cannot fix yourself, give the
**numbered click-by-click steps**, then verify it yourself. The rules:

- **Detect the platform first** (`uname -s`) and give one platform's steps only. Never
  make them pick between Mac and Windows instructions.
- **Say what they will see on screen** at each step, so they know they are in the right
  place: the button's colour and label, the window's name.
- **One path, no alternatives.** Never offer `brew`, `nvm`, `curl | bash` or a version
  manager, and never run an installer with `sudo`. If your first path fails, then give
  the next one - do not list fallbacks up front.
- **Verify it yourself afterwards.** When they say "done", re-run the check. Do not take
  "done" as proof. If it still fails, say so plainly and move to the fallback.
- **Keep the terminal out of it.** They are working in Cursor's chat on purpose.

#### Node.js missing, or below version 20

> Your computer needs Node.js before we can build anything. It is a free, one-time
> install and takes about two minutes.
>
> 1. Open **https://nodejs.org** in your browser.
> 2. Click the big green button that says **LTS** (it will also say "Recommended For
>    Most Users"). A file starts downloading.
> 3. **Mac:** open the downloaded `.pkg` file. An installer window opens. Click
>    **Continue**, **Continue**, **Agree**, then **Install**. Enter your Mac password
>    when asked, then click **Close**.
>    **Windows:** open the downloaded `.msi` file. Click **Next**, tick the licence box,
>    then **Next**, **Next**, **Install**. Click **Yes** if Windows asks permission, then
>    **Finish**.
> 4. **Quit Cursor completely and reopen it.** This matters - it will not see Node
>    until you do.
> 5. Open your project folder again and tell me "done".

Then run `node -v` yourself. If it still fails after a restart, the installer did not
land on the PATH: say that in plain words and ask them to send you what `node -v` prints
in Cursor's terminal panel (**Ctrl+`**) - that is the one time the terminal is worth it.

#### No project folder open

> I cannot see any code yet because no folder is open.
>
> 1. In the menu bar at the top of Cursor, click **File**.
> 2. Choose **Open Folder...**.
> 3. Pick the folder for the product we are working on, then tell me when it is open.

#### The open folder is not the project

Do not just report it. Look: run `ls` one level up and in any obvious subfolder, find the
folder that holds a `package.json`, and name your best guess back to them.

> This folder does not have the project files in it. I had a look around and I think the
> one you want is **<name>**. Open that one the same way - **File > Open Folder...** -
> and tell me when it is open.

If there is no project anywhere nearby, ask whether this is a brand-new product. If it
is, go to Step 3b and build the shell; do not make them set anything up first.

#### `reference-components/` is missing from the skill folder

The skill was installed without its bundled library.

> Part of the skill is missing - the folder with our design components did not come
> across. Easiest fix:
>
> 1. Go to **https://github.com/HS-Shipit/modus-ui-conformance**
> 2. Click the green **Code** button, then **Download ZIP**.
> 3. Unzip it, then tell me where it landed (usually your **Downloads** folder).
>
> I will put it in the right place from there.

Then do the install yourself - copy the `.cursor/skills/modus-ui-conformance/` folder from the unzipped download into `~/.cursor/skills/` (user-level, every project) or into the open project's `.cursor/skills/` (this project only).
Do not talk them through file paths.

#### The dev port is already in use

Fix it silently: pick the next free port and start there. Mention it in one line. Only
ask before stopping anything that is already running, and name what it is first.

### Then orient them, in that same first reply

Before any building, say this much and no more:

1. **What you are about to do:** read the Modus component library, then build from those
   components rather than writing your own markup.
2. **What you need from them:** which screen or tab, and what goes on it. A screenshot
   helps; you will take its layout and data and never its colours.
3. **What will look slow:** reading the library comes first and produces no visible
   output, so a silent gap is not a hang.
4. **One honest limit:** you verify by compiling and loading the page, so ask them to
   glance at the first screen before you roll that pattern across the rest.

Do not paste the rules, the gates or the checklist at them. Those are for you.

### Working with someone who does not read code

- **Never give them a command to run.** Run it. The Node install is the only exception.
- **Never ask them which component to use.** That is your job once you have read the
  library. Ask only product questions: what the screen is for, what the data means.
- **Translate errors.** "Property 'x' does not exist on type 'Y'" becomes "the table is
  missing a column I expected - what should it show there?"
- **You may be able to see the render.** Cursor has a built-in browser the agent can
  drive (the browser tool, or the Browser panel): start the dev server, open the page,
  and fix what you can actually see. That relaxes the
  "cannot see renders" assumption above - but never claim a screen looks right if you
  never loaded it.
- **No build jargon in replies.** They do not need `--distDir`, Tailwind purging or flex
  basis. Say what changed and what it looks like now.

---

## The two gates

Everything below this is reference. These two lists are the part that must actually be
executed, and **their answers get written into the reply** — not self-assessed in silence.
Writing the answer is the point: it forces the check at the moment of the decision, which
is where rules get broken. Every rule in this file has been violated by someone who had
already read it.

### Gate A — preflight, before writing any component or screen

0. Machine checked and the user oriented (Step -1)?
1. Library read in full, both reference repos, union taken? (Step 0)
2. Foundation standing and verified — or is this the foundation? (Step 3b)
3. For **each** visual element about to be built, which library component renders it?
   Name them. If one has no match, say so and ask — do not build your own quietly.
4. Where is this screen's data going? It is `hardcodedData/`, never inline.
5. Working from an image reference? Take data and element placement only. Colours,
   theme and construction come from the library, never from the picture.

### Gate B — postflight, before saying any part of this is done

1. `tsc --noEmit` → 0 errors.
2. Production build passes — with a **separate `--distDir`** if a dev server is running.
3. Dev server returns 200 on every route touched.
4. Donor-residue grep clean (porting jobs only).
5. Every visual element names the library component it used. Any hand-rolled markup is
   called out explicitly, with the reason no component fitted.
6. Fixtures in `hardcodedData/`; that folder is in the Tailwind `content` globs; a
   `safelist` covers runtime-built classes.
7. `UI-CONFORMANCE.md` ticked only where compile-verified.
8. **State plainly what could not be verified** — anything gated behind auth or a
   client-only layout was not seen rendering, and "it compiles and serves 200" must not
   be reported as "it looks right".

If a gate item fails, fix it before reporting, or report it as failed. Do not report a
gate as passed because it was probably fine.

---

## Step 0 — Build the context before writing anything

The failure mode this skill exists to prevent is writing plausible code against a
library you have only skimmed. Do this pass **in full, before the first edit**. It is
not optional and it is not satisfied by sampling.

1. **Read every component in the library.** Both reference repos, `components/custom`
   (including nested folders) and `components/ui`. Not a sample — if you have not seen a
   component you will re-invent it. Extracting each file's props interface in one pass is
   an efficient way to hold all of them at once; read the heavily-used ones in full.
2. **The library is the UNION of the references, not one of them.** They have drifted.
   Diff the two component directories and take what each has that the other lacks.
   (At the last check: axis-cam-ui alone had `EditableText`/`EditableTableView`/
   `EditableCell`/`FactTable`/`VerdictLine`; idbi alone had `SingleSelectFilter`/
   `CustomPagination`/`visualization-mis` and the metallic `platinum|gold|silver|bronze`
   colour schemes. Verify before relying on this.)
3. **Read the foundation chain yourself** and confirm the four parts exist and how they
   nest: left sidebar · global header (breadcrumbs + active-context dropdown) · main
   content hosting the tabs · artifact panel. Follow `app/layout.tsx` →
   `ClientRootLayout` → `AppSidebar`/`AppTopbar`/`AppContent` → `Workspace` → `Artifact`.
4. **Read a real tab end to end** to learn the composition, rather than inferring it.
   A tab is: `TabHeader`, then N sibling `<section>` blocks, each with its own section
   header and its own comps. Subsections carry their own key metrics and their own
   filter row — those are not tab-level-only.
5. **State what you found and stop.** Report the architecture back before building. If
   the user is going to disagree with the shape, it must be now, not after five screens.

**Foundation before features.** No tab, screen or section gets built until the shell is
standing and verified. A wrong foundation makes everything above it inconsistent, and
the rework is total.

## Step 1 — Get and validate the reference(s)

**First look for the bundled snapshot - do not ask for anything you already have.**
This skill ships with `reference-components/`, a read-only copy of both reference
libraries (`axis-cam-ui/` and `idbi-hackathon-ui/`, each with `custom/` and `ui/`). If
it is present, that **is** the reference: read it and move to Step 0. Do not ask the
user for a repo, a path, a GitHub URL or git access. See
`reference-components/README.md` for provenance and which components are unique to
which repo.

**Step 0 items 3 and 4 are also covered by the bundle.** Do not ask for a repo to read
the shell or a worked tab - read these:

- **The shell chain** (Step 0 item 3): `reference-components/idbi-hackathon-ui/shell/app/`
  - `layout.tsx` -> `ClientRootLayout.tsx` -> `layout/AppSidebar.tsx`,
    `layout/AppTopbar.tsx`, `layout/AppContent.tsx`, `layout/Workspace/`,
    `layout/Artifact/`, `layout/ActiveContext/`. `globals.css` is beside them.
- **A real tab end to end** (Step 0 item 4):
  `reference-components/idbi-hackathon-ui/worked-example/MerchantAlerts/` -
  `MerchantAlertsPage.tsx` (the page wrapper) and `MerchantAlertsTab.tsx` (736 lines:
  `TabHeader`, sibling `<section>` blocks, per-section key metrics and filter rows).
- **Config** (Step 3b, Tailwind globs and safelist):
  `reference-components/idbi-hackathon-ui/config/` - `tailwind.config.ts`,
  `next.config.ts`, `postcss.config.mjs`, `components.json`, `tsconfig.json`,
  `package.json`.

If something genuinely is not in the bundle, **you fetch it - do not send the user
looking.** The two repos, by name and location:

| Repo | Where | Branch |
| --- | --- | --- |
| `axis-cam-ui` | `github.com/Modus-AI/axis-cam-ui`, or `/Users/ananya/Desktop/work/modus/axis-cam-ui` on the author's machine | `blocked-on-axis` |
| `idbi-hackathon-ui` | `github.com/Modus-AI/idbi-hackathon-ui`, app in the `IDBI-RM-Workspace/modus-ui` subfolder | `main` |

Both URLs were verified reachable on 2026-12-04, but they are **private Modus-AI repos**:
cloning needs an account with access, which a non-technical user may not have and should
not be asked to set up. Check the local paths first, then try
`git clone --depth 1 <url>`. If that fails on auth, do not send them to GitHub - say
exactly which file you wanted, work from the bundle, and name what you could not check.

If the live repos happen to be on the machine, prefer them; the snapshot drifts.

**Only if `reference-components/` is missing**, ask the user:

> Which repo(s) should I use as the design reference — a GitHub URL or a local path?
> And which repo/folder am I fixing?

Then **confirm each resource is reachable and report back** before proceeding:

- **Local path:** `test -d <path>` and `git -C <path> rev-parse --is-inside-work-tree`.
  Report: exists / is-git / current branch. If a specific branch matters, note it.
- **GitHub URL:** `git ls-remote <url> HEAD` (no clone needed to test access). If it
  responds, it's reachable; if you need the code, `git clone --depth 1` into a temp
  dir. If it fails (private/no network), say so plainly and ask for a local copy.

State the outcome explicitly, e.g. "reference axis-cam-ui @ /Users/.../axis-cam-ui
(git, branch blocked-on-axis) — reachable; target <repo> — reachable." Do not
start editing until the reference is confirmed accessible.

**Primary comp sources — use these two and only these two.** Both are bundled in
`reference-components/`. The paths below are on the original author's machine and will
not exist elsewhere; check before using them and fall back to the bundle:
- `axis-cam-ui` @ `/Users/ananya/Desktop/work/modus/axis-cam-ui` (branch
  `blocked-on-axis`) — primary comp source. Section headers, KeyMetrics,
  CustomTableView, filters, artifact overlay, side chatbot / agent panel.
- `idbi-hackathon-ui` → `/Users/ananya/Desktop/work/modus/idbi-hackathon-ui/IDBI-RM-Workspace/modus-ui`
  (branch `main`) — primary comp source, and the closest thing to a worked example: a
  full build taken to demo against these rules. Note the app lives in that `modus-ui`
  subfolder; the repo root is not a git repo. `ui/` and `IDBI-RM-Workspace 2/ui/` are
  the product lead's design mocks.

**Not references. Do not copy from, do not diff against, do not cite:**
- `insolvency-ui` (any branch, including `kotak`) — explicitly rejected by Ananya as a
  design authority (2026-10-09). See the exception below.
- `ma-intelligence-ui` — same; no longer the layout/CSS source of truth.

**The insolvency-ui exception.** insolvency-ui is a broken project. Never hold it up as
the house design language, and never pull its patterns into another repo. But when the
*target* is insolvency-ui itself, work only from its **own** component library and its
own in-repo precedent (`components/custom/*`, the sibling tabs, the existing call
sites) — self-consistency is the goal there, not conformance to axis-cam-ui or
idbi-hackathon-ui. Do not import the primary comps into it to "fix" it.

## Step 2 — Establish the design language

Read the reference's shared components (`components/custom`, `components/ui`,
`components/workspace`) and skim a couple of screens. Capture the concrete rules in the
target's conformance doc (below). The recurring Modus rules — confirm against the
reference, don't assume:

- **Section headers:** icon + **blue title** (`text-blue-700`), `text-sm
  font-semibold`, bottom border. Actions/toggles on the **right**. **Never** a
  descriptive subtext line under the heading. Every section has an icon.
- **Key-metric tiles:** one component app-wide (`KeyMetrics` → `StatCard`):
  tinted icon square + label + value. **Values are not coloured.** 4 per row then
  wrap; Show-More handled by the component, not overridden.
- **Filters:** a filter **row below** the section header — not dropdowns pinned to the
  header's right. Only **segmented toggles** sit in the header right (e.g.
  Open/Satisfied, Accepted/Unaccepted). Dropdowns → the shared single-select
  (MultiSelect with count chips). Small option sets → pill toggles.
- **Grow-don't-push:** a control that should fill space gets `flex-1` + a `min-w`
  floor; add a `max-w` cap **only** when a sibling follows it on the line, so it can't
  push the sibling to the next row. A capped group must NOT also set `width:100%` (that
  makes its flex basis the whole row).
- **Tables:** cell font = header font (`text-xs`); explicit column widths summing to
  ~100%; last/numeric column right-aligned (or `ml-auto`) so there's no trailing gap;
  never hardcode px widths inside a fixed-layout table.
- **Charts:** use the shared chart component (recharts wrapper), not hand-rolled SVG.
  Check first — a UI may already use recharts and only need presentation polish.
- **Side chatbot / artifact:** clean side panel or overlay (axis-cam-ui is the
  reference). Follow the reference's structure. **An artifact's root element must not
  claim its own height** - see the artifact rules in Step 2b, which have cost time on
  every POC that used this panel.
- **Layout/height:** unbroken `flex-1 min-h-0` (or `h-full` with a definite-height
  chain) from shell → page → section; page owns its scroll. A bare `<div>`/`<section>`/
  `<main>` wrapper with no height breaks the scroll container — a classic
  "works when navigating, breaks on reload" bug.

## Step 2b — Field-learned rules

Each of these was corrected more than once across a long build. Apply them by default;
they are not preferences discovered late, they are the house style.

**Never hand-roll what the library has.** This is the most expensive recurring mistake.
Before writing any markup for a visual element, find the component that already does it
— the library came out of many POCs and covers almost every data presentation and
interactive element. If you genuinely cannot find one, say so and ask; do not quietly
build your own.

The trap has a specific shape: **given an image reference, read it for data and element
placement only, then go find the matching component.** Do not look at a picture and write
CSS that imitates it. The picture tells you *what to show*; the library decides *how it
is built*. Colours and theme always come from the Modus palette, never from the image.

A worked example, because it recurs with charts. A sandbox tab shipped with bar charts
built from divs — `height: n%` on a bar inside a flex column that `items-end` had stopped
from stretching. The percentage had no definite parent height to resolve against (parent
height came from the bar, bar height came from the parent), so every bar rendered at zero
while the labels rendered fine. The fix was not better CSS. It was deleting it and calling
`Visualization` from `components/custom/visualization-mis`, whose `showLabels` prints the
value above each bar — which is the house rule the hand-rolled version was imitating.

**Definitions and tooltips — not hover tooltips.** A metric needing explanation gets an
`i` icon followed by the definition *inline, in italics, beside it* — never an `i` icon
that reveals text on hover. Give the definition its own fixed-width column so it wraps
within itself; letting it wrap under the row header is what makes a column look ragged.
Numeric data then sits to the right of that column. Same fixed-width rule for flag and
assessment tooltips.

**Chips / bubble tags.** `BubbleTag` is **always `size="sm"`** — in headers, in tables, in
cards, everywhere. `md` exists but is not the house size: the references run roughly 100
`sm` to 16 `md`, and a `md` chip beside `sm` ones reads as a different kind of object
rather than the same object emphasised. Scale nothing up to draw attention; use colour.

Every chip in the same column (status, type, tier) gets the same width — ragged chip
widths are the single most frequent complaint. Chips carrying tier or grade meaning use
the metallic skin (gold reads gold, silver silver). When a small table does nothing but
label things, delete the table and hang the values as bubble tags to the right of the
section header.

**Identity bands: one row, not two.** A header that carries a name, an identifier and a
handful of particulars (symbol, ISIN, owner, type) puts them on **one** row — name and id
on the left, particulars and state chips in `PageHeader`'s right slot. Stacking the
particulars under the name spends a full row of vertical height on four short facts, and
that height is taken from the content the screen exists to show.

**Never a native browser control.** No `<select>`, no native date input — always the
shared dropdown / MultiSelect. The whole row must be clickable, not just the caret.

**Actions live in the section header, right side. Always.** Export, download, compile,
add, refresh — every action belongs in the section header's `rightActions`, never under
the content it acts on. A button below a table reads as unrelated to it, and on a long
table it is off-screen when the user wants it.

This bites with `CustomTableView`, whose `showCSVExport` renders its **own** button
*below* the table. Do not use it. Set `showCSVExport={false}`, pass a
`downloadCsvRef={ref}`, and put an `ActionButton` in the section header that calls
`ref.current?.()`. The component exposes that ref for exactly this reason.

**Wide tables are frozen-column tables.** Past about **six columns**, stop trying to fit
100% of the width and switch to the frozen-column mode: pin the left identity columns,
let the rest scroll horizontally underneath them. Cramming twelve columns into 100% is
what produces clipped chips and unreadable headers.

- Pin the columns that identify the row — the primary key and the human-readable name
  (case number, company). Those are what you need on screen while reading the far right.
- **Give every column a px `width` *and* an equal `minWidth`.** This is load-bearing, not
  tidiness: `CustomTableView.getStickyStyle` computes each frozen column's left offset by
  summing the **`minWidth` of the preceding columns, parsed as pixels**. Percentage widths
  make that sum wrong — it falls back to a 150px default per column while the column
  renders at 4%, so the frozen block lands to the right of the columns it covers and hides
  the next column's text underneath itself.
- Set `fixedColumnsCount` explicitly. Left unset, the component **freezes the first two
  columns anyway**, so a wide table is already frozen whether or not it was designed to be.
- **Freeze only a table that actually scrolls.** `CustomTableView` renders
  `<table className="min-w-full" style={{tableLayout:'fixed'}}>`, so when the declared
  widths sum to *less* than the container the table stretches to 100% and spreads the
  slack across every column — while `getStickyStyle` still computes offsets from the
  *declared* widths. The frozen block then paints wider than its offset accounts for and
  covers the columns behind it: a whole column disappears and the next header is clipped
  mid-word. So either make the declared widths sum comfortably past the container (and
  get real horizontal scroll), or drop `fixedColumnsCount` entirely. A table that fits
  has nothing to scroll under the frozen block anyway, so freezing it buys nothing and
  costs a rendering bug.
- **One alignment rule across the table.** Short categorical values and dates centre;
  numbers go right; names, descriptions and remarks stay left. Chips already centre
  themselves inside their cell, so leaving short text hard-left makes a categorical column
  read as two different alignments depending on whether its value happens to be a chip.
- **The last column is right-aligned**, always. A table whose widths do not fill the
  container gives the slack to the final column, so a left-aligned last column leaves a
  dead gap at the right edge and the row stops short of where the border is.
- Chips in a frozen table still obey the equal-width rule, and still must not truncate.
  If a status label is too long for the column, add a **short label to the data** and keep
  the full wording for prose and filters — do not let the chip clip it. Two statuses that
  both read "Approved…" once clipped are two different facts rendered identically.

**Tables.**
- Row headers bold, but *only* on rows whose value cells are also bold.
- Vertically centre row headers and single-glyph cells (a `-` tier value).
- Never truncate. Drop to 90% font and wrap to the next line instead.
- One section header per table. Do not group several tables under one umbrella section —
  unpack them into sibling sections, each with the standard header.
- Empty state: an explicit, appropriate message in the table body, never a blank area.

**Charts.**
- Print the absolute value above every bar and every dot, with a small gap.
- Every series needs a legend entry, with its explanatory `i` tooltip to the right of
  the legend label.
- Adopt a reference image's *data and element placement* only — never its colours or
  theme. The Modus palette and the shared chart component always win.

**View toggles.** Standard segmented toggle, identical across tabs. Where a tab holds
several single-section views, add an **All** view: each view becomes a full-width
collapsible tile whose header is that section's own header, with the expanded-state
arrow and feedback icon on the right. Expanded content renders as-is, full width.

**Filters.** The default remains a filter row below the header (Step 2), but specific
screens were deliberately moved to header-right. Confirm placement per screen instead
of assuming either one.

**Artifact panel: two traps that have bitten every POC using it.**

*The blank artifact.* The panel renders content inside an `absolute inset-0` wrapper
whose height is indeterminate, with a `ScrollArea` above owning the scroll. So an
artifact root carrying `h-full`, `min-h-0`, `flex-1` or `overflow-y-auto` **collapses to
zero height and the panel renders blank** - the tab appears with its title, the content
mounts, and nothing is visible. It looks like a data or render failure and is neither.

Artifact roots flow. Use a plain `<div className="w-full">` with normal spacing and let
the panel scroll it. This is the opposite of the page-level rule, where an unbroken
`flex-1 min-h-0` chain is required - inside the artifact, claiming height is what breaks
it. If an artifact comes up empty, check its root's height classes before anything else.

*The render loop.* `ArtifactContent` has effects keyed on the whole `tabs` array while
`updateTab` maps that array and so always yields a fresh identity. Any code that clears a
cache or writes to the store on every run of those effects produces
clear -> cache -> new tabs -> clear and ends in "Maximum update depth exceeded" the first
time a tab is actually opened. Gate cache-clearing on `uiRefreshKey` changing, via a ref -
never on `tabs`.

**`ActionButton` is not the primary button.** `ActionButton variant="solid" color="blue"`
resolves to `getColorClasses('blue')`, which is the **chip** palette - `bg-blue-100
text-blue-700`. It renders a pale blue pill, not a primary action. The house primary is
the shadcn `Button`:

```tsx
<Button className="bg-blue-600 hover:bg-blue-700">Save</Button>   // primary
<Button variant="outline">Cancel</Button>                          // secondary
```

Reach for `ActionButton` only for small inline table and header actions in outline or
ghost form. A component whose name sounds right is not evidence that it is - check what
its variants actually resolve to. The same trap applies to `CustomSelect`, which despite
the name renders a **native `<select>`** and must never be used.

**No em or en dashes. Anywhere.** Not in UI strings, not in labels, not in empty-cell
placeholders, not in code comments. Use a plain hyphen `-`. An empty value is `-` or
`N/A` in muted weight. `—` and `–` are not house punctuation and read as foreign in
every screen they appear in.

**Currency is the symbol, not the abbreviation.** `₹1,20,000`, never `Rs. 1,20,000` and
never `(Rs.)` in a field label. Indian digit grouping via `toLocaleString('en-IN')`.

**An empty pair of panels is worse than none.** A before/after or original/response layout
earns its place only once there is something on at least one side. Rendering "-" beside
"No response received yet" states nothing and reads like data that failed to load - show
a single line saying what will appear there instead.

**Copy.** Write for a fresh graduate: short, scannable, two lines on a card rather than
a paragraph. No hedging and no internal disclaimers anywhere client-facing — a line like
"screening signals from demo enrichment" nearly sank a hackathon submission. Never imply
an AI action ran when it did not.

**Data never lives in component files.** Every fixture — table rows, metric values, chip
labels, dropdown options, status vocabularies, checklists, copy blocks — goes in a
dedicated top-level folder (`hardcodedData/`), and the component imports it. This holds
on every job, not only a fresh build: if you are adding one tab to an existing repo, its
data still goes in that folder.

Why it is a hard rule and not a preference: these UIs demo on fixtures, so the data gets
reviewed, corrected and regenerated by someone who is not reading JSX — and a component
that imports its data can be re-pointed at a real API by changing one import instead of
being rewritten. One file per subject area, named exports, typed. Put a README in the
folder stating the rule so it survives you.

**Demo data.** Synthetic data must be internally cohesive per record. Inflow/outflow
figures that contradict the stated balances get spotted instantly.

## Working rules

- **Surgical edits only.** Change exactly what was asked, nothing adjacent. Removing a
  table, section or control that was not mentioned has caused more rework on these
  projects than every other mistake combined. If a change seems to require removing
  something else, ask first.
- **No attribution trailers in commits.** Never add `Co-Authored-By` or any AI-tool
  attribution (Cursor or otherwise) — it is not permitted at this company. Hand over the
  commit as a command the user runs; do not commit unprompted.
- Answer every item in a multi-part request and say so item by item. The user counts
  them and will notice a dropped one.
- Verify by compile + dev-serve, but after the first screen of a new pattern, ask for
  one glance before rolling it across the remaining screens.

## Step 3 — Write / maintain the conformance MD

Create `<TARGET>/UI-CONFORMANCE.md` to this shape. Tick items only when
compile-verified. Keep it truthful — if you misdiagnosed (e.g. "charts are bespoke SVG"
when they're already recharts), correct the doc.

```markdown
# <TARGET> — UI conformance spec

Acceptance checklist for bringing this UI to the Modus design language.
Reference: <bundled snapshot | repo @ path, branch>. Verified <YYYY-MM-DD>.
`[ ]` = pending, `[x]` = done & compile-verified.

Constraint: verified by **compile (tsc) + dev serve (200) + rule match**, not by
visual inspection. Visual tuning may follow.

## A. Design-language rules (apply everywhere)
<the concrete rules from Step 2 and Step 2b, as they apply to this target: section
headers, key-metric tiles, filter placement, view toggles, tables, charts, artifact
panel, layout/height chain. Write them out - this file has to stand alone for whoever
picks the repo up next.>

## B. Per-screen checklist

### <Screen 1> — `<file>`
- [ ] section headers to language
- [ ] key-metric tiles single style, uncoloured
- [ ] filters row placement
- [ ] table widths / alignment / cell font
- [ ] charts (component or polish)

### <Screen 2> — `<file>`
- [ ] ...

## C. Cleanup (last)
- [ ] Prune unused packages once imports are settled
```

For a non-technical user, say in one line that this file is the running checklist and
where it lives. Do not read it out to them.

## Step 3b — Starting a new product: port the shell, then purge

For a NEW product, do not rebuild the shell by hand. Copy it from a reference repo and
strip that project's domain. Copying is recommended; the risk is leaving data behind.

- **Copy:** root config, `lib/`, `hooks/`, `components/` (ui + custom, as the union),
  `app/layout.tsx`, `ClientRootLayout`, `app/layout/*`, `app/globals.css`, fonts, and
  only the stores the shell actually needs.
- **Leave:** the donor's `app/pages/*`, its fixtures folder, services, and domain stores.
- **Then resolve every unresolved import.** Script it: walk the tree, collect every
  `@/...` import, check the target exists. Triage into *port the small generic dep*,
  *rewire the path*, or *the component is domain-locked and goes*.
- **Fixtures live in their own top-level folder** (e.g. `hardcodedData/`), never beside
  component code. Add a README there stating the rule. Wire that folder into the
  Tailwind `content` globs in the same breath — see the build-hygiene list below.
- **State plainly which components you dropped and why.** A component that needs the
  donor's services is not portable; say so rather than leaving it broken.

**Imports resolving is not proof the purge is done.** After it compiles, grep the whole
tree for the donor's vocabulary (its product name, entity names, route names) and open
every hit. The things that hid behind a green `tsc` on the last run:

- a context/constants file still mapping a widget to the donor's sidebar group
- a 600-line "generic" filter bar hardwired to the donor's category keys
- 700+ lines of donor domain types, of which exactly one interface was imported
- donor CSS blocks for a feature that no longer exists
- donor CSVs and sample data sitting in `public/`
- an orphan store nothing imports

**Open every file you copy, including config.** `next.config.ts`, `tailwind.config.ts`,
`Providers.tsx`, and any `constants.ts` are where donor data hides from a compile check.

## Step 4 — Rebuild, screen by screen

Fix the highest-leverage shared component first (e.g. the section-header component —
one edit conforms every tab). Then go screen by screen. After each change:
`tsc --noEmit` (or the repo's typecheck), confirm the dev server still returns 200,
run the repo's lint on touched files, tick the MD. Recommend the user glance once
after the first screen before rolling across untouched screens — a wrong layout call
propagates.

**`tsc` passing is the start of verification, not the end.** Run the ladder:

1. `tsc --noEmit` → 0 errors.
2. **A production build.** It catches what dev never will — above all, Tailwind purging.
   Use a separate `--distDir`; see Environment cautions.
3. Dev server still 200 on the routes you touched.
4. The donor-residue grep above.
5. **Build hygiene, for a new repo:** `.gitignore` present (or a `git init` commits
   `node_modules/`); `.env.local` present if any store reads `process.env`; the fixtures
   folder inside the Tailwind `content` globs; and a Tailwind `safelist` for every class
   the library builds at runtime — `text-${color}-700` (BubbleTag),
   `text-${colorClass}-500` (KeyMetrics), `border-${c}-200 bg-${c}-50` (InfoCard),
   `hover:bg-${c}` (CustomTableView). Tailwind scans source text, so a concatenated class
   is invisible to it: it works all through dev and silently loses its colour in prod.
6. Say what you could **not** verify. If the app gates render behind auth or a client-only
   layout, SSR HTML is empty by design and headless checks prove compile-and-serve only —
   state that and ask for one glance rather than implying the screen was seen.

When the user pushes back on a "done" claim, re-audit before answering. That push has
repeatedly surfaced real misses; treat it as a prompt to go and look, not to defend.

Reuse existing components before creating new ones. If the target's stack differs from
the reference (e.g. Tailwind v4 vs v3, umbrella `radix-ui` import vs per-package
`@radix-ui/react-*`), compose the same way but write against the target's imports —
do not paste reference files verbatim.

## Step 5 — Cleanup, last

Prune unused packages only once imports have settled — never mid-rebuild.

## Environment cautions

- Never run a production `build` into the same `.next`/output dir a dev server is
  serving — it replaces the dev chunks and the page goes blank with 404s on
  `main-app.js` etc. Use a separate `--distDir` for build checks.
- Stop the dev server **before** clearing its build cache, never during.
- Identify the target's dev port explicitly (`lsof -iTCP -sTCP:LISTEN`); multiple Modus
  apps may run on 3000–3002/5173 at once.

## Maintaining this skill

This skill is meant to grow. When a new rule, reference repo, or failure mode is
learned during a conformance job, add it here (rules in Step 2, references in Step 1,
cautions in Environment) so the next run starts smarter.
