# Modus UI conformance skill

A skill that teaches Claude Code or Cursor the Modus design language, so the UI it builds
comes out looking like the rest of our products instead of generic AI output.

This repo carries both versions, side by side:

| Tool | Skill location in this repo | Setup |
| --- | --- | --- |
| Claude Code | `SKILL.md` + `reference-components/` (repo root) | [Setup, once](#setup-once-claude-code) (below) |
| Cursor | `.cursor/skills/modus-ui-conformance/` + `.cursor/rules/modus-ui-conformance.mdc` | [Using it in Cursor](#using-it-in-cursor) (below) |

**You do not need to know how to code to use this.** You do need to be able to download
a file and type sentences in English. Everything else, Claude does.

---

## Using it in Cursor

The Cursor version is the same skill, adapted to Cursor's skill format
(`.cursor/skills/<name>/SKILL.md` with `name` and `description` frontmatter). It is
self-contained: the skill folder carries its own copy of `reference-components/`.

### Option A: install for one project (project-level)

The skill then travels with that project's repo, so teammates get it too.

1. Download this repo (green **Code** button, then **Download ZIP**) and unzip it, or
   `git clone https://github.com/HS-Shipit/modus-ui-conformance`.
2. Copy `.cursor/skills/modus-ui-conformance/` into your product's `.cursor/skills/`
   folder. Optionally also copy `.cursor/rules/modus-ui-conformance.mdc` into its
   `.cursor/rules/` folder (see [What the rule is for](#what-the-rule-is-for)).
3. From a terminal, the same thing in one go:

   ```bash
   scripts/cursor-skill.sh install --project /path/to/your-product
   ```

### Option B: install for every project (user-level)

Copy the skill folder into `~/.cursor/skills/` (on Windows,
`%USERPROFILE%\.cursor\skills\`) so it is available in all your projects:

```bash
scripts/cursor-skill.sh install --user
# or by hand:
mkdir -p ~/.cursor/skills && cp -R .cursor/skills/modus-ui-conformance ~/.cursor/skills/
```

The folder must stay named `modus-ui-conformance` (Cursor requires it to match the `name`
in `SKILL.md`) and must keep `reference-components/` inside it.

If you would rather not touch files, open the unzipped folder in Cursor and paste:

> Install the skill in `.cursor/skills/modus-ui-conformance` as a user-level Cursor skill:
> copy that whole folder into `~/.cursor/skills/`, then tell me how to confirm it worked.

Cursor also reads `~/.claude/skills/` and `.claude/skills/` for compatibility, so a copy
already installed for Claude Code may show up in Cursor as well. If you see it twice,
keep one copy.

### Confirm it loaded

Open your product folder in Cursor, open Agent chat, and type `/`. **modus-ui-conformance**
should be in the list (you can also see it under Cursor's **Customize > Skills** settings).
If not, restart Cursor.

### Invoking it

Type `/modus-ui-conformance` followed by what you want, exactly as in the examples in
[Using it](#using-it) below. Cursor's agent will also pick the skill up on its own when
your request is about building or fixing a Modus UI.

### What the rule is for

`.cursor/rules/modus-ui-conformance.mdc` is a short, agent-requested rule (not
always-on) that summarises the non-negotiables and points the agent at the skill. It is a
safety net for the case where the agent starts UI work without loading the skill. It is
optional.

### Keeping the two copies in sync

Cursor skills must be self-contained, so `reference-components/` exists twice: at the repo
root (for Claude Code) and inside `.cursor/skills/modus-ui-conformance/` (for Cursor).
After refreshing the root copy, run:

```bash
scripts/cursor-skill.sh sync    # re-copy reference-components/ into the Cursor skill
scripts/cursor-skill.sh check   # validate frontmatter, referenced paths, and drift
```

`SKILL.md` itself is maintained separately for each tool: the Cursor copy differs only in
the tool-specific wording (opening a folder in Cursor, Cursor's browser, the install
location). When you add a rule to one, add it to the other.

---

## What this is for

Building a new screen, tab, dashboard or table for a Modus product, or fixing one that
looks wrong. The skill carries the rules that were learned the hard way across many
builds: how section headers look, what a key-metric tile is, where filters go, when a
table becomes a frozen-column table, which component to reach for instead of inventing
one. It also bundles a copy of the actual Modus component library so Claude can read the
real components rather than guess at them.

It is **not** a general website builder. It assumes you are working on a Modus product.

---

## Setup, once (Claude Code)

### 1. Install the Claude Code desktop app

This is the version with buttons and panels. No terminal, no black screen with text.

- **Mac:** https://claude.ai/claude-code/desktop-download?platform=mac
- **Windows:** https://claude.ai/claude-code/desktop-download?platform=win-x64

Open it, sign in, and click the **Code** tab at the top of the left sidebar.

You need a paid Claude plan (Pro, Max, Team or Enterprise). The free plan does not
include Claude Code. You do **not** need to install Node.js, git, or anything else to
get Claude itself running - the app includes what it needs.

### 2. Download this skill

Go to https://github.com/ananya-modusai/modus-ui-conformance, click the green **Code**
button, then **Download ZIP**. Unzip it. You will get a folder called
`modus-ui-conformance-main`.

You do not need a GitHub account or git installed for this. It is just a file download.

### 3. Let Claude install it for you

In the Claude Code desktop app, open the folder you just unzipped (click the project
folder control under the prompt box, then **Open folder...**), and paste this:

> Install this folder as a personal Claude Code skill, so I can use it in any project.
> Copy it to the right place on my machine, rename the folder to `modus-ui-conformance`
> if it has a `-main` suffix, and tell me how to confirm it worked.

Claude will put it where it belongs (`~/.claude/skills/modus-ui-conformance/`) and tell
you how to check. Restart the app afterwards.

### 4. Confirm it loaded

Open the folder of the product you want to work on, then type `/` in the prompt box. You
should see **modus-ui-conformance** in the list. Select it and send.

The skill checks your machine first and tells you if anything is missing before you
start building. If something is missing it will either fix it or give you the exact
thing to click.

---

## Using it

Open the project folder you want to work on, then type `/modus-ui-conformance` and
describe what you want in plain English. There is no special syntax.

Good opening messages look like this:

> /modus-ui-conformance I need a new tab called Vendors. It should show a row of key
> metric tiles at the top, then a table of vendors with their status, tier and last
> audit date. Match how the rest of this app looks.

> /modus-ui-conformance The Board tab looks nothing like our other screens. Fix it.

> /modus-ui-conformance Here is a screenshot of what the client wants. Build this
> screen using our components.

Things worth knowing:

- **The skill reads the whole component library before it writes anything.** That first
  step is slow and looks like nothing is happening. Let it finish. Skipping it is what
  produces screens that have to be rebuilt.
- **It will not build a screen before the app shell exists.** If you ask for a tab in an
  empty project, it will build the frame first and say so. This is deliberate.
- **Attach a screenshot if you have one.** Claude takes the layout and the data from your
  picture, but the colours and the components always come from the Modus library. A
  screenshot of a competitor's dashboard will not come back looking like that competitor,
  and that is the point.
- **Describe what the screen is for, not how to build it.** "A table of vendors, the
  overdue ones need to stand out" works better than "use a red badge component".
- **Say when something looks wrong.** "The chips in that column are different widths" is
  a perfectly good instruction. The skill has a rule for that exact complaint.
- **Ask to see it.** Say "run it and show me" and Claude will start the app and open it
  in the preview pane so you can look at the actual screen.

---

## What is in this folder

| | |
| --- | --- |
| `.cursor/skills/modus-ui-conformance/` | The Cursor version of the skill (its own `SKILL.md` plus a copy of `reference-components/`). |
| `.cursor/rules/modus-ui-conformance.mdc` | Optional short Cursor rule that points the agent at the skill. |
| `scripts/cursor-skill.sh` | Installs, syncs and validates the Cursor skill. |
| `SKILL.md` | The instructions Claude Code reads. You do not need to read this, but it is plain English if you are curious. |
| `reference-components/` | A copy of the real Modus component library, so Claude can read the actual components. Do not edit these. |

---

## When something goes wrong

Tell Claude, in plain words, what you see. It has the context and can usually sort it
out. The most useful sentences are:

- "The screen is blank."
- "It says there is an error, here is what it says: ..."
- "This does not look like the other tabs."
- "You said this was done but it is not."

That last one matters. The skill is explicitly instructed to go back and re-check rather
than defend itself when you push back, and that push has caught real problems before.
