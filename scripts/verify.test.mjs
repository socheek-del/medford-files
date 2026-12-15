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
