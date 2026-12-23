---
type: Harness/Automation
origin: user
verification: unverified
sync: synced
product_impact: 0
timeline_impact: 0
unlocks: 0
references: []
artifacts:
  - automations/exploratory-testing/agents/momentum-exploratory-testing.md
  - automations/exploratory-testing/trigger.md
---
# Exploratory testing

Tests the product as its users use it, without a script.

- Explores what changed on the main line since its last run first, then the Product entities no test exercises; skips what an open issue or bug already reports
- Runs its own instance of the product with the project's own tools, on its own port and data; installs missing dependencies; stops what it started
- Charters: main paths, edge cases, invalid input, empty and large data, interruptions, repeated and concurrent actions, against what the knowledge graph describes
- Each defect is a Harness/Issue (`source: exploratory_testing`) concerning the entities it breaks; nothing found writes nothing
- Each issue: severity (high for wrong behaviour or a regression), its card with the steps to reproduce, expected and actual, the product's own words quoted; 2-4 options with one recommended
- Never fixes what it finds
