# clai

Use any CLI tool with natural language.

```
clai docker -c 'remove all stopped containers'
clai git undo my last commit but keep the changes
```

## Install

```sh
# requires Node.js (latest) and pnpm
git clone <repo>
cd clai
pnpm install
pnpm build

# link globally
cd apps/cli
npm link
```

## Setup

```sh
export OPENAI_API_KEY=your_key_here
```

## Usage

```
clai <binary> [natural language...]
clai <binary> -c "natural language"
```

**Flags**

| Flag | Description |
|------|-------------|
| `-c` | Pass input as a string instead of positional args |
| `-y`, `--yes` | Auto-confirm all commands (no prompt) |

## How it works

`clai` sends your natural language + the target binary to an LLM, which generates a shell command. You confirm before it runs. Output feeds back in so the LLM can issue follow-up commands if needed.
