# Modus UI conformance skill

A skill that teaches Claude Code the Modus design language, so the UI it builds comes
out looking like the rest of our products instead of generic AI output.

**You do not need to know how to code to use this.** You do need to be able to download
a file and type sentences in English. Everything else, Claude does.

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

## Setup, once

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
| `SKILL.md` | The instructions Claude reads. You do not need to read this, but it is plain English if you are curious. |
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
