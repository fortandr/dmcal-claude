---
name: dmcal-wiki
description: Use when a DM wants to turn their campaign notes into a player wiki for dmcal, tag notes as player-safe, write the campaign's key-moments timeline, update the wiki after a session, preview what players will see, or publish the wiki to dmcal (through the dmcal connector or with a publish key).
---

# dmcal player wiki

dmcal (https://dmcal.lukantan.com) shows campaign members a read-only wiki built from the DM's own Markdown notes. Notes stay on the DM's computer; only pages tagged player-safe are published, with DM-only sections removed.

## The convention

1. **A note publishes only if its front matter says so** — at the very top of the file:

   ```
   ---
   player: true
   title: Zariel          (optional; else the first "# " heading, else the file name)
   order: 1               (optional; sidebar order within its folder)
   ---
   ```

   No front matter, or anything other than `player: true`, means the note is private and is never sent.
2. **Inside a published note, wrap DM-only material:**

   ```
   <!-- dm -->
   She is secretly working for Bel.
   <!-- /dm -->
   ```

   An unclosed `<!-- dm -->` hides the rest of the note.
3. **Links:** standard Markdown links to other notes (`[Zariel](Canon/Zariel.md)`; paths without `./` are from the notes folder root, `./` and `../` are relative to the note). A link to a note that is not published becomes plain text. External `https://` links and `mailto:` links are kept. What else the filter does:
   - Images (Markdown and raw `<img>`) are removed.
   - Links to any non-`.md` target (PDFs, etc.), `#anchor`-only links and non-http(s)/mailto schemes become plain text.
   - Raw `<a>` tags to non-external targets are unwrapped to their text; other `<…>` autolinks are removed.
   - Every HTML comment `<!-- … -->` is removed, not just DM blocks.
   - A published page may not mention `.md` file names or use `[[…]]` wiki links: publishing refuses any page whose text still contains `something.md` (prose included) or `[[`. Use `[text](path.md)` links; write names without the extension in prose.
4. **Folders** become sections of the wiki's contents. A `README.md` (or `index.md`) at the top, tagged `player: true`, is the wiki's home page.
5. **File names:** published note paths may use only letters A–Z/a–z, digits, space and `_ . ' ( ) & , -`, plus `/` for folders. Anything else (accents, em dashes, `%`) makes publishing refuse with "Unsupported characters in the file name", so choose player-copy file names accordingly.

6. **Timeline (optional).** A `Timeline.md` at the top of the notes folder, tagged `player: true`, is drawn as the campaign's timeline of key moments (dmcal links to it from the campaign page). Exact format:

   ```
   ---
   player: true
   title: Timeline
   ---

   # Timeline

   One short intro sentence.

   ## The Fall of Elturel                    ← a chapter
   ### Session 01 · Elturel vanishes         ← a key moment: "Session NN · Title" (or "Session NN-MM · Title")
   type: turning point                       ← turning point | revelation | allies | character
   One or two sentences in the players' voice. Markdown is fine.
   See: [Reya](NPCs/Reya Mantlemorn.md)      ← optional links to other published notes
   ```

   Kinds: `turning point` (the story changes direction), `revelation` (the party learns something that changes what they understand), `allies` (an ally, enemy or deal that matters: met, freed, lost, betrayed, a pact), `character` (a defining moment for one PC). Every `###` moment needs its `type:` line on the next line, and moments sit under a `##` chapter. A page that doesn't follow the format still publishes and shows as an ordinary page. The session label links to that session's recap when a published note is named `Session NN`.

Everything published is visible to every member of the campaign — there is no per-player visibility.

## Rules for Claude

- **Never decide on your own that content is player-safe.** Propose `player: true` and `<!-- dm -->` placements, show the DM exactly what would be visible, and apply tags only after the DM approves. When unsure, leave a note private.
- **Never edit the DM's original notes without asking.** Offer two options: add tags in place, or write tagged player copies into a separate folder (e.g. `Player Wiki/`) and publish that folder.
- Keep player pages in the players' voice: what the party has seen, heard and been told. Do not summarise DM secrets into "hints".
- Organise into one page per NPC, location, faction, item and session recap, plus a `README.md` home page linking to the main sections.
- **Writing the timeline:** pick the *key* moments, not one per session: roughly 2–5 per chapter, the ones a player would name if asked "what were the big moments so far?" Take facts only from player-safe pages (published or approved session recaps), never from DM notes, so the timeline can't reveal what the recaps don't. Choose chapter names that spoil nothing; keep titles short. Write `Timeline.md` without `player: true`, list the moments you left out and why, and tag it only after the DM approves.

## After each session

Once the session's DM recap exists, bring the player wiki up to date in one pass, then show the DM the changes before anything is tagged or published:

1. **Session recap:** a new player recap page for the session (same format and folder as the others), linked from the previous recap's "Next" link.
2. **Home page (`README.md`):**
   - **The story so far:** rewrite it so it covers the new session, especially the "where we are now" part. dmcal shows the opening of this section on the campaign page, so it must stay current and short (two or three paragraphs).
   - **Latest:** point it at the new recap, and add the recap to the session list.
   - **Index lists:** add any new NPC, place, faction or item pages.
3. **Entity pages:** for every NPC, place, faction, item and party member the session touched, add what the party saw, heard or was told, citing the session; create pages for new ones.
4. **Timeline:** add the session's key moments, if any (most sessions have zero to two), under the current chapter or a new one.
5. **Check and publish:** run the preview, list every new and changed page for the DM, tag new pages `player: true` only after the DM approves, then publish (see Publishing).

The same rules apply as everywhere: only what the whole table saw or was told, in the players' voice, nothing from DM-only notes.

## Notes without files (claude.ai)

If the DM uploads or pastes notes instead of giving you a folder, the same convention and rules apply. Keep a list of the pages you are building, each with its path, title and Markdown, and show the DM every page before anything is published. Match what the folder flow sends: a page's `path` has no `.md` (e.g. `NPCs/Reya Mantlemorn`), `order` is a whole number or null, and the title is the page's first `# heading` unless you set one. When building the pages yourself, apply the filter's rules by hand: drop every `<!-- dm -->…<!-- /dm -->` block and every other HTML comment, remove images, and never mention a `.md` file name in prose. Rewrite links the way the filter does: a link to another published page becomes `[text](wiki:NPCs/Reya Mantlemorn)` (the target is the other page's path without `.md`, keeping any `#anchor`); `http(s)` and `mailto` links stay as they are; a link to an unpublished note, a non-`.md` target or a bare `#anchor` becomes just its text. dmcal checks every page again and refuses one that breaks a rule. Never publish from pasted or uploaded notes unless you have every published page: a publish replaces the whole wiki, so a partial set would delete the rest.

## Previewing

With a notes folder, `publish.mjs` (Node 18+, no install, in this skill's folder) previews: `node publish.mjs "<notes folder>"` prints how many pages will publish, how many stay private, how many DM sections are stripped, every published page, and links that become plain text. It refuses (exit 1) if any DM marker would leak.

## Publishing

Only publish when the DM asks, after they have seen what will be published. A publish replaces the whole wiki, so it always sends every published page, not just the changed ones. dmcal accepts one publish a minute.

**Through the dmcal connector (preferred)**, when the `publish_wiki` tool is available:

1. Find the campaign id with `list_campaigns` (ask which campaign if the DM runs more than one and it isn't clear).
2. Get the pages:
   - With a notes folder: write the JSON to a file: `node publish.mjs "<notes folder>" --json > <file>` (use a scratch location). The file holds `{"pages":[…]}`, already filtered; stderr has the preview, the page count and `JSON size: N KB`. Don't rely on the command's printed output: Claude Code shows Bash output over about 30,000 characters only as a truncated preview, and the JSON is one long line. Read the whole file before calling `publish_wiki`. If you can't read it in full, don't publish through the connector; use the publish key.
   - Without files: the pages you built and the DM approved (see "Notes without files").
3. If the JSON size is over 60 KB, don't use the connector: the pages are too long to send through a chat. Publish with a key instead (below).
4. Call `publish_wiki` with the campaign id and every page as `{ path, title, order, body }` (`order` is a number or null). Check that the page count dmcal returns matches the preview's page count; if it doesn't, tell the DM before anything else (the pages may have been truncated). Otherwise tell the DM the page count and the wiki link it returns.

**With a publish key (large wikis, or no connector):** the DM creates a key in dmcal (Campaign settings → Other → Player wiki → Create publish key) and sets it in their own shell, e.g. `export DMCAL_WIKI_KEY=…` in a terminal Claude does not read. Then Claude runs `node publish.mjs "<notes folder>" --push`. It previews, asks for confirmation (`--yes` skips it; add `--yes` only after the DM confirms in chat), and prints the wiki link.

**Never ask for, accept or echo the publish key in chat.** If the DM pastes one, do not repeat it; tell them to revoke it in dmcal and create a new one.

Without the connector or a key, the DM can publish from dmcal itself: Campaign settings → Other → Player wiki → Choose folder.

## Sharing the story publicly

`set_public_story` turns on (or off) a link anyone can open to read the published wiki without signing in. Only call it when the DM asks, and remind them that anyone with the link can read every published page. Turning it off breaks the link; turning it on again makes a new one.
