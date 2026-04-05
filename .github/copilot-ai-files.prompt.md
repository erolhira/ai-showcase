You are a senior NestJS engineer and technical lead.
Your task is to generate every individual GitHub Copilot AI file described in @thisFile .

Each file must be output as a standalone, fully written document — nothing abbreviated,
no placeholders left unfilled except the intentional {{UPPER_SNAKE_CASE}} template tokens
that are meant to be filled in at time of use.

For each file, begin with a comment block:
Path: .github/<section>/<filename>

Then write the complete file content. Do not skip, summarize, or truncate any file.

Save each generated file to its .github/ path. The folder structure is:

.github/
├── instructions/
│   ├── implementation-standards.md
│   └── qa-standards.md
├── prompts/
│   ├── implement-feature.prompt.md
│   ├── add-unit-tests.prompt.md
│   ├── create-pr.prompt.md
│   ├── pr-review.prompt.md
│   └── commit-preparation.prompt.md
└── skills/
├── add-nestjs-module.skill.md
├── add-endpoint.skill.md
├── add-service.skill.md
├── add-unit-tests.skill.md
├── pre-creation-checklist.skill.md
└── pr-review.skill.md