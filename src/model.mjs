export const types = ['ISTJ','ISFJ','INFJ','INTJ','ISTP','ISFP','INFP','INTP','ESTP','ESFP','ENFP','ENTP','ESTJ','ESFJ','ENFJ','ENTJ'];
export const factors = { school: 'School and career pressure', family: 'Family stability', community: 'Community support' };
const defaults = { school: 0, family: 0, community: 0 };
const contexts = {
  school: ['mentor','school','work','colleagues','rivalry'],
  family: ['family','marriage','separation','romance'],
  community: ['support','church','friendship','neighbors'],
};

export function profile(character, edits) {
  const change = edits[character.id] ?? {};
  return {...character, ...change, factors: {...defaults, ...change.factors}};
}

export function score(edge, a, b, edits) {
  const nextA = profile(a, edits);
  const nextB = profile(b, edits);
  const pairs = [[a, nextA], [b, nextB]];
  let delta = 0;
  const reasons = [];
  if (a.type && b.type) {
    const match = (x, y) => [...x].filter((letter, i) => letter === y[i]).length;
    const change = (match(nextA.type, nextB.type) - match(a.type, b.type)) * 4;
    if (change) reasons.push(`Type alignment ${signed(change)}`);
    delta += change;
  }
  for (const [before, after] of pairs) {
    for (const [factor, kinds] of Object.entries(contexts)) {
      if (!kinds.includes(edge.kind)) continue;
      const change = after.factors[factor] * (factor === 'school' ? -5 : 5);
      if (change) reasons.push(`${before.name.split(' ')[0]} · ${factors[factor]} ${signed(change)}`);
      delta += change;
    }
  }
  const value = Math.min(100, Math.max(0, edge.base + delta));
  return {value, delta: value - edge.base, reasons};
}

export const signed = n => n > 0 ? `+${n}` : String(n);
