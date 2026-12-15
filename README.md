# The Medford Files

An unofficial detective board for *Young Sheldon*. Follow seven seasons of story summaries, open character dossiers, and explore how alternate histories and personalities could affect the relationships on the board.

## Run locally

Requires Node.js 20 or newer. Run `./init.sh` and open **http://127.0.0.1:4173/**. The app has no external runtime dependencies. Images are served locally. Set `PORT` to use a different port.

To share the app with other devices on the same local network, bind it to this computer’s LAN address. For example, run `MEDFORD_HOST=192.168.1.10 npm start` and open `http://192.168.1.10:4173/` on those devices. Replace the example address with the current Wi-Fi or Ethernet address if it changes. Scenario edits are saved per browser and address.

- **Connection board** shows story relationships and a second view for shared episode credits. Open a character’s dossier from a portrait or the focus selector.
- **Series timeline** follows the central arcs from Medford High to Caltech and the adult memoir.
- **Episode files** cover all 141 episodes, each with a synopsis, credited cast and source links.
- **Character index** searches names, performers and social circles. Filter to recurring characters or one-episode credits.

## Scenarios

Enter an alternate backstory, select an MBTI interpretation, and adjust the sliders for school and career pressure, family stability and community support. The sliders translate your backstory into model inputs while the text field keeps your notes. The chart and story threads update immediately. The browser saves edits locally. **Reset scenario** restores the starting scores and profiles.

Each story tie starts with an editorial support or affinity score on a 0–100 scale. Each changed matching MBTI letter adds or removes four points relative to the starting pair. Pairs with an undetermined type use a neutral two-letter match as the reference. Each slider step changes applicable ties by five points per edited participant, with higher school or career pressure lowering applicable academic and work scores. The model clamps the result to 0–100. These are simplified rules for exploring alternate readings of the story.

## Coverage

The archive indexes 506 character and role profiles, with 77 recurring dossiers, 84 editorial story ties, and 463 local images. Actor portraits are labeled where used in place of a character still. Eligibility reflects published episode credits and documented story evidence. See [appearance evidence and limitations](docs/research.md) for the source cross-check and why the listed credits cannot guarantee coverage of every on-screen or uncredited appearance.

## Project harness

This repo follows the staged workflow in [Learn Harness Engineering](https://github.com/walkinglabs/learn-harness-engineering#quick-start-improve-your-agent-today). [AGENTS.md](AGENTS.md) defines the working process, [feature_list.json](feature_list.json) records acceptance criteria and status, and [claude-progress.md](claude-progress.md) records verification and open work. Run `./init.sh --check` to verify the repo without starting the server.
