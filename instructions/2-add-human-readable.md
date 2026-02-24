I want to expand on the multi-step capabilities of the cli tool:
- for instance, i should be able to ask the tool: `clai docker create localhost url redis container`, or `clai docker kill all containers older then 7 days`

please also:
- add arg --command/-c: the human readable user input
- add arg --raw (default false). if false it will generate human readable text based off the command outcome
- add arg --yes/-y (default false). if false it will ask for permission on each step (executing a possible script)