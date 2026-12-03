# dmcal for Claude

[dmcal](https://dmcal.lukantan.com) is a free scheduling site for tabletop campaigns. This plugin connects Claude to it and adds two skills for DMs:

- **dmcal-after-session**: give it your session notes; it drafts a recap your players can read and any player-wiki updates, shows you everything, and only after you approve writes the recap to dmcal and publishes the wiki.
- **dmcal-wiki**: turns your campaign notes into a spoiler-free player wiki and publishes it to dmcal.

The connector can also read your schedule and schedule, move or cancel sessions. Anything that emails your players is shown to you first and only happens when you confirm.

## Install (Claude Code)

    /plugin marketplace add fortandr/dmcal-claude
    /plugin install dmcal@dmcal

Then run `/mcp`, pick **dmcal**, and sign in to dmcal in the browser window that opens.

## claude.ai and Claude Desktop

See https://dmcal.lukantan.com/claude.html: add the connector, then upload the two skill zips.

## Disconnecting

In dmcal, open the account menu → **Connected assistants** → Revoke.

The skills and connector act only on campaigns you DM. MIT licence.
