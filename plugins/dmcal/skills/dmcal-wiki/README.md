# dmcal-wiki skill

Install: copy the `dmcal-wiki` folder into `~/.claude/skills/` (Claude Code) or upload the zip in claude.ai, or install the dmcal plugin (https://dmcal.lukantan.com/claude.html). Then ask Claude to "make a player wiki from my campaign notes".

Publishing: with the dmcal connector Claude publishes for you (`publish_wiki`). Large wikis (over 60 KB) publish with a key: `DMCAL_WIKI_KEY=… node publish.mjs "<notes folder>" --push`. Or publish from dmcal: Campaign settings → Other → Player wiki → Choose folder.

A published page may not mention `.md` file names or use `[[…]]` wiki links: publishing refuses it. Use `[text](path.md)` links.
