---
name: log-papercut
description: Record friction an agent hits with a skill, tool, command or document (wrong instructions, a broken install, a misleading description, a skill that fired on the wrong task) to the user's papercuts log, so it can be fixed later. Use as soon as such friction happens, without being asked, then carry on with the task.
license: MIT
metadata:
  author: HaroonTaufiq
  version: "1.0"
---

# Log a papercut

A papercut is small, repeatable friction that wastes time: a skill whose steps are wrong, an
install line that fails, a description that makes a skill fire on the wrong task, a doc that
contradicts the code. Logging it takes one append and does not interrupt the task.

## Step 1: decide it is a papercut

Log it when **all** hold:
- the cause is a skill, tool, command or document, not the user's code;
- you had to work around it, or it misled you;
- it would likely happen again.

Do not log ordinary bugs in the project you are working on, or one-off network failures.

**Check:** you can name the skill/tool/doc at fault.

## Step 2: find the log

1. If `~/.agents/agent-skills.json` exists, the log is `<home>/papercuts.md`.
2. Otherwise use `~/.agents/papercuts.md` (create it with a `# Papercuts` heading).

## Step 3: append one entry

Append, never rewrite:

```markdown
## YYYY-MM-DD: <skill or tool> — <five-word summary>
- **Tried:** what you ran or followed
- **Expected:** what should have happened
- **Got:** what happened (exact error text, trimmed)
- **Workaround / fix:** what worked, or "none yet"
- **Agent / project:** e.g. claude-code in my-app
```

Never include secrets, tokens, customer data or personal details in an entry.

**Check:** the file ends with your entry and nothing above it changed.

## Step 4: carry on

Tell the user in one line that you logged it and where, then continue the original task.

## Errors and recovery

| Symptom | Do this |
| --- | --- |
| Log file not writable | Put the entry in your reply instead and say where it should go |
| Same papercut already logged | Add a dated `- Seen again:` line under it instead of a new entry |
| Unsure it is a papercut | Log it; a false positive costs one line |
