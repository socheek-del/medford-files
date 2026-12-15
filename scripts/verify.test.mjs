import {test} from 'node:test';
import assert from 'node:assert/strict';
import {characters,relationships,seasons} from '../src/data.mjs';
import {profile,score,types} from '../src/model.mjs';

const people = new Map(characters.map(c => [c.id,c]));

test('the seven season summaries are in order', () => {
  assert.deepEqual(seasons.map(([number]) => number), [1,2,3,4,5,6,7]);
  for (const [,title,summary] of seasons) assert.ok(title && summary);
});

test('every dossier is unique, connected, and includes a sourced arc and interpretation', () => {
  assert.equal(people.size, characters.length);
  for (const c of characters) {
    assert.ok(c.name && c.group && c.background && c.arc && c.role && c.development && c.seasons);
    assert.ok(c.type === null || types.includes(c.type));
    assert.ok(c.sources.every(url => url.startsWith('https://')));
    assert.ok(relationships.some(edge => edge.a === c.id || edge.b === c.id));
  }
});

test('ties resolve to distinct characters and preserve their unedited baseline', () => {
  const seen = new Set();
  for (const edge of relationships) {
    assert.ok(people.has(edge.a) && people.has(edge.b) && edge.a !== edge.b);
    assert.ok(edge.base >= 0 && edge.base <= 100);
    const pair = [edge.a,edge.b].sort().join('/');
    assert.ok(!seen.has(pair));
    seen.add(pair);
    assert.equal(score(edge,people.get(edge.a),people.get(edge.b),{}).value,edge.base);
  }
});

test('profile changes update the relevant relationships and keep source profiles intact', () => {
  const sheldon = people.get('sheldon');
  const mary = people.get('mary');
  const edge = relationships.find(edge => edge.a === sheldon.id && edge.b === mary.id);
  const edits = {mary:{type:'INTJ', background:'An alternate history.', factors:{family:3}}};
  assert.equal(profile(mary,edits).background,'An alternate history.');
  assert.equal(mary.type,'ISFJ');
  assert.equal(score(edge,sheldon,mary,edits).value,100);
  assert.equal(score(edge,sheldon,mary,edits).reasons.length,2);
  assert.equal(score(edge,sheldon,mary,{mary:{factors:{school:3}}}).delta,0);
  assert.equal(score(edge,sheldon,mary,{mary:{factors:{family:-3}}}).delta,-15);
});

test('episode files cover all seasons and distinguish recurring and single-episode profiles', async () => {
  const {characters, charactersByEpisode, episodeCatalog} = await import('../src/archive.mjs');
  const expectedCounts = [22,22,21,18,22,22,14];
  assert.equal(episodeCatalog.length, 141);
  assert.equal(charactersByEpisode.size, 141);
  expectedCounts.forEach((count,index) => {
    const season = episodeCatalog.filter(episode => episode.season === index + 1);
    assert.deepEqual(season.map(episode => episode.number),Array.from({length:count},(_,i) => i + 1));
  });
  for (const ep of episodeCatalog) {
    assert.ok(ep.title && ep.summary && ep.tvmaze);
    assert.ok(charactersByEpisode.get(ep.id).length > 0, ep.id);
  }
  assert.equal(new Set(characters.map(character => character.id)).size,characters.length);
  assert.ok(characters.some(character => !character.recurring));
  for (const c of characters) {
    assert.equal(c.recurring, c.episodeIds.length >= 2);
    assert.equal(new Set(c.episodeIds).size,c.episodeIds.length);
    for (const id of c.episodeIds) {
      assert.ok(charactersByEpisode.get(id).includes(c));
      assert.ok(c.episodes[id].sources.length && c.episodes[id].kinds.length);
    }
    if (c.recurring) assert.ok(c.background && c.arc && c.role && c.development,c.id);
  }
});

test('every original dossier remains available and supplementary relationships refer to recurring characters', async () => {
  const {characters: catalog, relationships: allTies, sharedCredits} = await import('../src/archive.mjs');
  const known = new Map(catalog.map(c => [c.id,c]));
  for (const c of characters) assert.ok(known.get(c.id)?.recurring,c.id);
  const pairs = new Set();
  for (const edge of allTies) {
    assert.ok(known.get(edge.a)?.recurring && known.get(edge.b)?.recurring);
    const pair = [edge.a,edge.b].sort().join('/');
    assert.ok(!pairs.has(pair));
    pairs.add(pair);
  }
  const focus = known.get('paige');
  const shared = sharedCredits(focus);
  assert.ok(shared.length);
  for (const {other,count} of shared) {
    assert.notEqual(other.id,focus.id);
    assert.equal(count,other.episodeIds.filter(id => focus.episodeIds.includes(id)).length);
  }
});

test('each attributed portrait is present as a local JPEG', async () => {
  const {readFile} = await import('node:fs/promises');
  const {portraits} = await import('../src/portraits.mjs');
  const {characters: catalog} = await import('../src/archive.mjs');
  const ids = new Set(catalog.map(c => c.id));
  for (const [id,photo] of Object.entries(portraits)) {
    assert.ok(ids.has(id),id);
    assert.ok(photo.source.startsWith('https://'),id);
    assert.ok(photo.kind === 'character' || (photo.kind === 'cast' && photo.actor),id);
    const image = await readFile(new URL(`../assets/portraits/${id}.jpg`,import.meta.url));
    assert.equal(image.subarray(0,3).toString('hex'),'ffd8ff',id);
  }
});

test('a scenario can assign a type to a previously undetermined profile', () => {
  const mary = people.get('mary');
  const baby = people.get('ceecee');
  const edge = {a: mary.id, b: baby.id, kind: 'family', base: 80};
  assert.equal(score(edge,mary,baby,{}).value,80);
  assert.equal(score(edge,mary,baby,{ceecee:{type:'ISFJ'}}).value,88);
});
