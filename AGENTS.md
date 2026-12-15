# The Medford Files

Start with [README.md](README.md), [claude-progress.md](claude-progress.md), and [feature_list.json](feature_list.json). Review recent commits and run `./init.sh --check`.

Work on one ledger feature at a time. Find acceptance criteria in the ledger. For cast or story edits, follow [the research protocol](docs/research.md). Dossiers, relationship edges and season summaries are in `src/data.mjs`. Scenario calculation is in `src/model.mjs`.

Run `npm test` and verify affected interactions through the normal browser entry point. Update the progress log with concrete evidence and open items. Mark a feature passing only once all of its listed acceptance steps succeed. Leave the workspace ready to resume.

After verifying project changes, deploy the update to GitHub Pages by pushing to `main`. Wait for the Pages workflow to succeed and verify the affected features on the [live site](https://socheek-del.github.io/medford-files/) before reporting completion.
