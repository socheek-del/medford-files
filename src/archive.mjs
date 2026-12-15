import {characters as original, relationships as originalTies, sources} from './data.mjs';
import {creditCatalog, episodeCatalog} from './credits.mjs';
import {expanded, sparse} from './expanded.mjs';

export {episodeCatalog};
const existing = new Map(original.map(character => [character.id, character]));
export const episodeById = new Map(episodeCatalog.map(episode => [episode.id, episode]));
export const characters = creditCatalog.map(credit => {
  const episodeIds = Object.keys(credit.episodes);
  const seasonNumbers = [...new Set(episodeIds.map(id => episodeById.get(id).season))];
  const additions = { ...credit, episodeIds, seasons: seasonNumbers.join(', '), recurring: episodeIds.length > 1 };
  const prior = existing.get(credit.id);
  if (prior) return {...additions, ...prior};
  if (expanded[credit.id]) {
    const [group,type,background,arc,role,development] = expanded[credit.id];
    return {...additions, group,type,background,arc,role,development, sources:[sources.episodes]};
  }
  const [group, background, role] = sparse[credit.id] ?? [
    'Other appearances', 'The available credits establish this role’s appearances in the episodes below.',
    'Open an episode to trace the storyline and the other characters credited with this role.',
  ];
  if (!additions.recurring) return {...additions,group, type:null};
  return {
    ...additions, group, background, role, type:null,
    arc:'The linked episodes document the character’s recurring appearances. The available synopsis and credit evidence provide limited detail about a continuing arc.',
    development:'The recorded appearances offer too little evidence about formative events and behavior across settings to assign an MBTI type.',
  };
}).sort((a,b) => b.episodeIds.length - a.episodeIds.length || a.name.localeCompare(b.name));

export const relationships = [
  ...originalTies,
  ...Object.entries(expanded).map(([id,values]) => {
    const [b,kind,base] = values.slice(6);
    return {a:id,b,kind,base};
  }),
];

export const charactersByEpisode = new Map(episodeCatalog.map(episode => [episode.id, []]));
for (const character of characters) {
  for (const id of character.episodeIds) charactersByEpisode.get(id).push(character);
}

export function sharedCredits(character) {
  const counts = new Map();
  for (const id of character.episodeIds) {
    for (const other of charactersByEpisode.get(id)) {
      if (other.id === character.id) continue;
      counts.set(other, (counts.get(other) ?? 0) + 1);
    }
  }
  return [...counts].map(([other,count]) => ({other,count})).sort(
    (a,b) => b.count - a.count || a.other.name.localeCompare(b.other.name),
  );
}
