## Clai - ClI AI

A wrapper around any cli tool that enables the user to work with cli tools in natural language

## Functional requirements

- name of the binary `clai`
- the api looks like this: `clai <local binary> <natural language string input>`. for example: `clai docker remove all images older then 7 days`
- write it in nodejs typescript
- make compatible with only the latest nodejs version
- for now use openapi (expect OPENAI_API_KEY env), but build for llm agnostic capabilities so that users can use any API KEY of their llm preference

At the end of each plan, give me a list of unresvolved questions if there are any
