> **Prefere ler em português? [Clique aqui](README.md).**

# kio-pipeline

A Claude Code plugin with an AI development workflow, from idea to pull request. You describe the idea; the agent interviews you until every decision is settled, writes a PRD with an explicit go/no-go call, breaks it into verifiable phases, builds phase by phase with done criteria and safety hooks, and opens the PR. Skill instructions are in Portuguese.

Built for any developer who wants to build with AI without losing control of what gets built.

![From idea to merge, with AI: your idea, interview, PRD, phased plan, build, PR and merge](assets/fluxo-en.png)

## The workflow

| Step | Command | What happens |
|---|---|---|
| 1. Interview | `/grill` | Questions in rounds, each with a recommended answer, until no decision is left open. The agent searches the code and the web before asking you anything it can find out itself. In a project with code, it records ADRs and a `GLOSSARY.md`. |
| 2. PRD | `/write-a-prd` | Problem, solution, user stories, implementation and testing decisions, and a required **go/no-go** section. Published as a GitHub issue. |
| 3. Plan | `/prd-to-plan` | Phases as vertical slices (each one works end to end on its own), with binary success criteria written before any code. Creates the feature branch. |
| 4. Activate | `/pipe-init` | Once per project: 6 safety hooks, a guardrail in pre-commit and CI (the project's own typecheck/lint/tests), `pipeline-state.md` and a section in `CLAUDE.md`. |
| 5. Build | `/pipe-resume` | Runs the phases in order. Each phase goes through the gate: guardrail green, every criterion verified with evidence, one commit, state updated. Stops and asks when it needs you. |
| 6. PR | `/pipe-open-pr` | Checks everything passed, looks for stale docs and weakened checks, offers an optional adversarial review of the whole diff, and opens the PR. |

At any time, `/pipe-status` shows which phase you are on.

Supporting skills: `grilling` (the interview method) and `domain-modeling` (glossary and ADRs), called by `/grill`. Agent: `reviewer` (the optional PR review).

## Safety hooks

Installed per project by `/pipe-init`. They run before each tool call and block:

1. writes to `.env` and secrets files;
2. credentials and API keys in code;
3. migrations and schema changes (asks first);
4. changes to auth code (asks first);
5. calls to external production APIs (outside localhost and sandboxes);
6. destructive operations (`rm -rf`, `Remove-Item -Recurse -Force`, `DROP`, `git reset --hard`, `git push --force`).

They cover Bash and PowerShell commands. They guard against mistakes, not against someone bypassing them on purpose.

Activated an older version? Run `/kio-pipeline:pipe-init --upgrade` in each project to update the hooks.

They need Python 3.

## Install

In Claude Code:

```
/plugin marketplace add caiovictorpcb/kio-skills
/plugin install kio-pipeline@kio-skills
```

Then describe an idea or type `/kio-pipeline:grill`. In a project you will build in, run `/kio-pipeline:pipe-init` once.

Requirements: `git`, the [GitHub CLI](https://cli.github.com/) (`gh`) signed in for issues and the PR, and Python 3 for the hooks.

## When the agent stops to ask (optional)

The plugin ships a [`dev-profile.example.md`](dev-profile.example.md): a template of the escalation rules (new dependency, new table, new infrastructure, out-of-scope work, new page, ambiguous spec, paid run) and of what the agent decides on its own. Copy it, adjust it and point to it from your `CLAUDE.md`. Without it, the escalation table `/pipe-init` adds to the project applies.

## Credits

The `grill`, `grilling` and `domain-modeling` skills are translated and adapted from [mattpocock/skills](https://github.com/mattpocock/skills) (MIT).

## Author

Built by [Caio Victor](https://caiovictor.com.br/en).

MIT license.
