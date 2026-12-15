# The Medford Files

An unofficial detective board for *Young Sheldon*. Follow the story across seven seasons, open recurring-character dossiers, and explore how an alternate backstory or personality might change the relationships around a character.

## Start locally

Requires Node.js 20 or newer. Run `./init.sh` and open **http://127.0.0.1:4173**. The project has no external runtime dependencies. Set `PORT` to use a different port.

- Choose a character on the board or in the searchable index. The board shows that character’s direct ties.
- Open **Series timeline** for the seven season summaries.
- In **What-if scenario**, change the MBTI interpretation or write an alternate backstory. Use the three sliders to specify how the backstory changes academic or career pressure, family stability, and community support. The prose is stored as a note.
- **Relationship impact** shows the baseline, revised score and reasons for the change. The browser saves scenario edits locally. **Reset scenario** clears all edits.

## How scenarios work

Each tie starts with an editorial baseline on a 0–100 support or affinity scale. Each gained or lost matching letter changes the score by four points. Each slider step changes relevant ties by five points per edited participant. Higher school or career pressure reduces relevant academic and work scores. Higher family stability and community support raise their respective scores. Final scores are bounded to 0–100. These simplified assumptions make the scenario reproducible. They are interpretive choices about fictional dynamics.

## Coverage

The starter edition includes 32 dossiers and 54 ties. The seven season entries summarize the main arc from Sheldon’s arrival at Medford High through Caltech and the adult memoir. The episode-by-episode cast inventory, one-off appearance index, and evidence for every recurring character are open in the feature ledger.

## Build sequence

This repository applies the instructions, state, verification, scope and session lifecycle from [Learn Harness Engineering](https://github.com/walkinglabs/learn-harness-engineering#quick-start-improve-your-agent-today).

1. Bootstrap the workspace with `AGENTS.md`, `init.sh`, a feature ledger and a progress log.
2. Verify the series spine and starter dossiers, then render the network and timeline.
3. Add the scenario editor, scoring model, and chart with a repeatable baseline.
4. Audit episode appearances and expand the catalog using [the research protocol](docs/research.md).

Run `./init.sh --check` for verification without starting the server.
