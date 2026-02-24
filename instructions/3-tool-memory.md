i want to add cli tool memory. if usage about the tool is not known, ask for a link to docs, or help command to be able to search through the documentation. it should start reading the docs, and save it to a file in `~/.clai/memory/<name-of-tool>.md`. Per cli tool we need a separate memory file (for example `~/.clai/moneybird.md`)

please suggest solutions for these challenges:
- what is the depth and breadth of going throught the docs and saving it into memory?
- how to we setup the ~/.clai/memory folder? do we add `clai setup` command? 
- what if we still cannot find how to use the cli tool at best for the users query, also after reading the summarized docs in memory folder?

come up with a multi-phase plan for this