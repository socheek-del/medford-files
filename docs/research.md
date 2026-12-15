# Appearance evidence and interpretation

The archive covers all 141 broadcast episodes of *Young Sheldon*. It combines the TVmaze episode and guest-credit endpoints with a cross-check from 115 TMDB episode cast pages. The 26 episodes without a TMDB cross-check still have TVmaze records. One TVmaze guest list was empty, and the TMDB cast list supplied its regular credits. Published episode recaps establish additional appearances for CeeCee.

- Episode IDs follow broadcast numbering. Each credit keeps its episode, source and type. Season or series credits can include regulars who are off screen in an individual episode.
- One profile represents an identifiable character or a published incidental role. Known aliases and alternate portrayals are merged where evidence supports identity. Generic roles with different performers are treated as separate unless a stable character identity is established. Sources can disagree on labels such as Kimberly and the local newscaster.
- Eligibility for a dossier comes from two distinct listed episodes. These are minimum sourced records for guest roles and may include season-level credits for regulars. They are not a count of scenes or lines. The archive is based on published records, so appearances missing from the sources and uncredited background roles remain outside verified coverage.
- Dossiers combine plot evidence with original interpretation. A short recurring role can have evidence for a social setting but insufficient evidence about upbringing or temperament. In those cases the profile states the evidence gap and leaves MBTI undetermined.
- Story thread scores are editorial baselines for the series overall. Shared-credit threads count episode overlap. Screen sharing and affinity are different claims and may not coincide.
- Character stills are linked to their sources where available. Otherwise the local archive can show a labeled performer portrait or initials.

## Sources and rights

- [TVmaze episode and cast data](https://www.tvmaze.com/shows/26020/young-sheldon), including episode titles, dates, synopses and credit records. TVmaze provides API data under [CC BY-SA](https://www.tvmaze.com/api#licensing). The normalized TVmaze-derived data is available under the same terms.
- [The Movie Database](https://www.themoviedb.org/tv/71728-young-sheldon) supplies supplementary credits and some performer portraits. Each imported episode cast page is linked in the archive.
- [Episode guide](https://en.wikipedia.org/wiki/List_of_Young_Sheldon_episodes) and [character guide](https://en.wikipedia.org/wiki/Young_Sheldon#Cast_and_characters) serve as general story references. Individual scene recaps are linked where used as evidence.
- Additional in-character stills originate with CBS and are credited on the relevant profiles. Image rights remain with their respective owners. The TVmaze data license does not apply to third-party stills and portraits.

## Extending the audit

1. Record a stable character ID, credited role, episode, and source for a newly documented appearance. Verify actor and role aliases against the scene before merging ambiguous records.
2. Add the evidence to `src/credits.mjs`. Keep one appearance entry per character per episode, with multiple source links when appropriate.
3. For a newly eligible recurring role, document background, series arc, social role and personality development in `src/expanded.mjs`. Use the limited-evidence record when the source material is sparse.
4. Run `./init.sh --check` and verify that the profile appears in its episode files and in the matching character-index filter.
