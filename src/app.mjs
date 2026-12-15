import {characters,relationships,seasons} from './data.mjs';
import {factors,profile,score,signed,types} from './model.mjs';

const $ = id => document.getElementById(id);
const byId = new Map(characters.map(c => [c.id,c]));
const key = 'medford-scenario-v1';
let edits = {};
try { edits = JSON.parse(localStorage.getItem(key)) ?? {}; } catch {}
let selected = 'sheldon';

function element(tag, content, className) {
  const item = document.createElement(tag);
  if (content !== undefined) item.textContent = content;
  if (className) item.className = className;
  return item;
}

function openView(view) {
  for (const tab of document.querySelectorAll('[data-view]')) {
    const active = tab.dataset.view === view;
    tab.setAttribute('aria-pressed', active);
    $(tab.dataset.view).hidden = !active;
  }
  if (view === 'board') renderGraph();
}

function select(id) {
  selected = id;
  $('focus').value = id;
  openView('board');
  renderDossier();
  renderChart();
}

function ties() {
  return relationships.filter(edge => edge.a === selected || edge.b === selected).map(edge => ({
    edge, other: byId.get(edge.a === selected ? edge.b : edge.a),
    impact: score(edge,byId.get(edge.a),byId.get(edge.b),edits),
  }));
}

function selectOptions(control, entries) {
  for (const [value,label] of entries) control.add(new Option(label,value));
}

function renderGraph() {
  const map = $('map');
  const canvas = $('threads');
  const width = map.clientWidth;
  const height = map.clientHeight;
  const scale = window.devicePixelRatio || 1;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale,scale);
  $('pins').replaceChildren();
  const connections = ties();
  function pin(character,x,y,active) {
    const button = element('button',undefined,active ? 'pin current' : 'pin');
    button.style.left = x + 'px';
    button.style.top = y + 'px';
    const initials = character.name.split(' ').slice(0,2).map(word => word[0]).join('');
    button.append(element('span',initials,'monogram'),element('strong',character.name));
    button.setAttribute('aria-label',`Open ${character.name} dossier`);
    if (active) button.setAttribute('aria-current','true');
    button.onclick = () => {
      select(character.id);
      $('pins').querySelector('[aria-current]').focus();
    };
    $('pins').append(button);
  }
  connections.forEach(({other,impact}, i) => {
    const angle = i * 2 * Math.PI / connections.length - Math.PI / 2;
    const x = width / 2 + Math.cos(angle) * (width / 2 - 69);
    const y = height / 2 + Math.sin(angle) * (height / 2 - 47);
    ctx.beginPath();
    ctx.moveTo(width / 2,height / 2);
    ctx.lineTo(x,y);
    ctx.strokeStyle = impact.delta > 0 ? '#99bd86' : impact.delta < 0 ? '#efab66' : '#bd685d';
    ctx.lineWidth = 1 + impact.value / 45;
    ctx.globalAlpha = impact.delta ? 1 : .67;
    ctx.stroke();
    pin(other,x,y,false);
  });
  pin(byId.get(selected),width / 2,height / 2,true);
}

function save(change, refresh = true) {
  edits[selected] = {...edits[selected],...change};
  try { localStorage.setItem(key,JSON.stringify(edits)); } catch {}
  if (refresh) {
    renderGraph();
    renderChart();
    $('status').textContent = 'Relationship impact updated.';
  }
}

function renderDossier() {
  const c = profile(byId.get(selected),edits);
  const pane = $('dossier');
  pane.replaceChildren(element('p',`${c.group} / Seasons ${c.seasons}`,'eyebrow'),element('h2',c.name));
  for (const [label,value] of [['Background',byId.get(selected).background],['Story arc',c.arc],['Role in the network',c.role],['How the traits develop',c.development]]) {
    pane.append(element('h3',label),element('p',value));
  }
  const evidence = element('p',c.evidence ? `${c.evidence} · ` : '', 'evidence');
  const link = element('a','Cast and storyline reference ↗');
  link.href = c.sources[0];
  evidence.append(link);
  pane.append(evidence);
  const scenario = element('details',undefined,'scenario');
  scenario.open = true;
  scenario.append(element('summary','What-if scenario'));
  if (c.type) {
    const label = element('label','MBTI interpretation');
    const control = element('select');
    selectOptions(control,types.map(type => [type,type]));
    control.value = c.type;
    control.onchange = () => save({type:control.value});
    label.append(control);
    scenario.append(label);
  } else {
    scenario.append(element('p','Personality type is undetermined.'));
  }
  const notes = element('label','Alternate backstory');
  const area = element('textarea');
  area.rows = 3;
  area.value = c.background;
  area.oninput = () => save({background:area.value},false);
  notes.append(area);
  scenario.append(notes,element('p','Use the sliders to translate your backstory into changes the model can score. Each slider starts at the recorded baseline.', 'evidence'));
  for (const [factor,name] of Object.entries(factors)) {
    const label = element('label',name);
    const current = element('output',signed(c.factors[factor]));
    const range = element('input');
    range.type = 'range';
    range.min = -3;
    range.max = 3;
    range.value = c.factors[factor];
    range.oninput = () => {
      current.value = signed(Number(range.value));
      const values = profile(byId.get(selected),edits).factors;
      save({factors:{...values,[factor]:Number(range.value)}});
    };
    label.append(current,range);
    scenario.append(label);
  }
  pane.append(scenario);
}

function renderChart() {
  const chart = $('chart');
  chart.replaceChildren();
  for (const {edge,other,impact} of ties().sort((a,b) => Math.abs(b.impact.delta) - Math.abs(a.impact.delta))) {
    const row = element('div',undefined,'chart-row');
    const description = element('div');
    description.append(element('strong',other.name),element('small',edge.kind));
    const track = element('div',undefined,'track');
    track.setAttribute('aria-hidden','true');
    const band = element('span',undefined,impact.delta < 0 ? 'loss' : impact.delta > 0 ? 'gain' : '');
    band.style.width = impact.value + '%';
    const baseline = element('i');
    baseline.style.left = edge.base + '%';
    track.append(band,baseline);
    const values = element('strong',`${edge.base} → ${impact.value} (${signed(impact.delta)})`);
    row.append(description,track,values);
    if (impact.reasons.length) row.append(element('small',impact.reasons.join(' · '),'reasons'));
    chart.append(row);
  }
}

function renderDirectory() {
  const query = $('search').value.toLowerCase().trim();
  const list = characters.filter(c => `${c.name} ${c.group}`.toLowerCase().includes(query));
  $('roster').replaceChildren();
  if (!list.length) $('roster').append(element('p','No matching characters.'));
  for (const c of list) {
    const card = element('button',undefined,'roster-card');
    card.append(element('strong',c.name),element('span',`${c.group} · Seasons ${c.seasons}`),element('p',c.role));
    card.onclick = () => {
      select(c.id);
      $('focus').focus();
    };
    $('roster').append(card);
  }
}

for (const [n,title,summary] of seasons) {
  const entry = element('article');
  const copy = element('div');
  copy.append(element('h2',title),element('p',summary));
  entry.append(element('span',`SEASON 0${n}`,'eyebrow'),copy);
  $('story').append(entry);
}
for (const button of document.querySelectorAll('[data-view]')) button.onclick = () => openView(button.dataset.view);
selectOptions($('focus'),characters.map(c => [c.id,c.name]));
$('focus').onchange = () => select($('focus').value);
$('search').oninput = renderDirectory;
$('reset').onclick = () => {
  edits = {};
  try { localStorage.removeItem(key); } catch {}
  select(selected);
  $('status').textContent = 'Scenario reset to baseline.';
};
new ResizeObserver(() => { if (!$('board').hidden) renderGraph(); }).observe($('map'));
renderDirectory();
select(selected);
