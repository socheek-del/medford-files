import {seasons} from './data.mjs';
import {characters,charactersByEpisode,episodeById,episodeCatalog,relationships,sharedCredits} from './archive.mjs';
import {portraits} from './portraits.mjs';
import {factors,profile,score,signed,types} from './model.mjs';

const $ = id => document.getElementById(id);
const byId = new Map(characters.map(c => [c.id,c]));
const key = 'medford-scenario-v1';
let edits = {};
try { edits = JSON.parse(localStorage.getItem(key)) ?? {}; } catch {}
let selected = 'sheldon';
let boardPage = 0;
const compactBoard = matchMedia('(max-width:610px)');
let rosterLimit = 48;

function element(tag, content, className) {
  const item = document.createElement(tag);
  if (content !== undefined) item.textContent = content;
  if (className) item.className = className;
  return item;
}

function portrait(character, className, labeled) {
  const meta = Object.hasOwn(portraits, character.id) && portraits[character.id];
  if (!meta) {
    const initials = character.name.split(' ').slice(0,2).map(word => word[0]).join('');
    return element('span',initials,`monogram ${className}`);
  }
  const img = element('img',undefined,className);
  img.src = `./assets/portraits/${character.id}.jpg`;
  img.alt = labeled ? (meta.kind === 'character' ? character.name : `Cast portrait of ${meta.actor}`) : '';
  img.loading = 'lazy';
  return img;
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
  boardPage = 0;
  selected = id;
  $('focus').value = id;
  if (!ties().length) $('thread-mode').value = 'credits';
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
  const community = $('thread-mode').value === 'credits';
  const matching = community ? sharedCredits(byId.get(selected)) : [];
  const allConnections = community ? matching.slice(0,15) : ties();
  const compact = compactBoard.matches;
  const columns = Math.max(1,Math.floor(width / (compact ? 92 : 112)));
  const pageSize = columns * 2;
  const pageCount = Math.max(1,Math.ceil(allConnections.length / pageSize));
  boardPage = Math.min(boardPage,pageCount - 1);
  const connections = compact ? allConnections.slice(boardPage * pageSize,(boardPage + 1) * pageSize) : allConnections;
  const pages = $('map-pages');
  pages.hidden = !compact || pageCount === 1;
  $('map-page').textContent = `Page ${boardPage + 1} of ${pageCount}`;
  $('map-prev').disabled = boardPage === 0;
  $('map-next').disabled = boardPage >= pageCount - 1;
  const crowded = !compact && connections.length > 10;
  const topCount = Math.ceil(connections.length / 2);
  const topRows = Math.ceil(topCount / columns);
  const bottomRows = Math.ceil((connections.length - topCount) / columns);
  const height = compact ? 103 + Math.ceil(connections.length / columns) * 80 : crowded ? Math.max(485,(topRows + bottomRows) * 94 + 122) : 485;
  const centerY = compact ? 45 : crowded ? height / 2 + (topRows - bottomRows) * 47 : height / 2;
  map.style.height = height + 'px';
  const scale = window.devicePixelRatio || 1;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale,scale);
  $('pins').replaceChildren();
  $('legend').hidden = community;
  let note = $('map-note');
  if (!note) {
    note = element('p',undefined,'map-note');
    note.id = 'map-note';
    $('legend').after(note);
  }
  note.hidden = !community;
  note.textContent = `Showing ${allConnections.length} of ${matching.length} shared-credit neighbors. Season credits can include off-screen regulars.`;
  function pin(character,x,y,active) {
    const button = element('button',undefined,active ? 'pin current' : 'pin');
    button.style.left = x + 'px';
    button.style.top = y + 'px';
    button.append(portrait(character,'pin-photo',false),element('strong',character.name));
    const castPhoto = portraits[character.id]?.kind === 'cast';
    if (castPhoto) button.title = `Cast portrait of ${portraits[character.id].actor}`;
    button.setAttribute('aria-label',`Open ${character.name} dossier`);
    if (active) button.setAttribute('aria-current','true');
    button.onclick = () => {
      select(character.id);
      if (compact) $('dossier').focus();
      else $('pins').querySelector('[aria-current]').focus();
    };
    $('pins').append(button);
  }
  connections.forEach(({other,impact,count}, i) => {
    const angle = i * 2 * Math.PI / connections.length - Math.PI / 2;
    let x = width / 2 + Math.cos(angle) * (width / 2 - 69);
    let y = centerY + Math.sin(angle) * (height / 2 - 47);
    if (compact) {
      const row = Math.floor(i / columns);
      const rowCount = Math.min(columns,connections.length - row * columns);
      x = width / 2 + (i % columns - (rowCount - 1) / 2) * (width / columns);
      y = 125 + row * 80;
    } else if (crowded) {
      const top = i < topCount;
      const position = top ? i : i - topCount;
      const row = Math.floor(position / columns);
      const col = position % columns;
      const itemsInRow = Math.min(columns,(top ? topCount : connections.length - topCount) - row * columns);
      x = width / 2 + (col - (itemsInRow - 1) / 2) * (width / columns);
      y = top ? 47 + row * 94 : height - 47 - row * 94;
    }
    ctx.beginPath();
    ctx.moveTo(width / 2,centerY);
    ctx.lineTo(x,y);
    ctx.strokeStyle = community ? '#b3bc92' : impact.delta > 0 ? '#99bd86' : impact.delta < 0 ? '#efab66' : '#bd685d';
    ctx.lineWidth = community ? Math.min(4,1 + count / 10) : 1 + impact.value / 45;
    ctx.globalAlpha = impact?.delta ? 1 : .67;
    ctx.stroke();
    pin(other,x,y,false);
  });
  pin(byId.get(selected),width / 2,centerY,true);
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
  const header = element('div',undefined,'dossier-header');
  header.append(portrait(c,'dossier-photo',true));
  const title = element('div');
  title.append(element('p',c.group,'eyebrow'),element('h2',c.name));
  const baselineType = byId.get(c.id).type;
  const labelType = baselineType ? ` · ${baselineType} reading` : '';
  title.append(element('p',`${c.episodeIds.length} listed ${c.episodeIds.length === 1 ? 'episode' : 'episodes'}${labelType}`,'evidence'));
  header.append(title);
  pane.replaceChildren(header);
  if (c.people.length) pane.append(element('p',c.people.join(' · '),'cast-names'));
  const meta = portraits[c.id];
  if (meta) {
    const photoCredit = element('a',meta.kind === 'character' ? `Character image${meta.credit ? ' · ' + meta.credit : ''} ↗` : 'Performer portrait source ↗','evidence');
    photoCredit.href = meta.source;
    pane.append(photoCredit);
  }
  const appearances = element('details',undefined,'appearances');
  appearances.append(element('summary',`Episode credits (${c.episodeIds.length})`));
  const list = element('div',undefined,'episode-links');
  for (const id of c.episodeIds) {
    const episode = episodeById.get(id);
    const button = element('button',id);
    button.title = `${episode.title} · ${c.episodes[id].kinds.join(', ')}`;
    button.onclick = () => showEpisode(episode);
    list.append(button);
  }
  appearances.append(list);
  if (!c.recurring) {
    pane.append(appearances);
    return;
  }
  for (const [label,value] of [['Background',byId.get(selected).background],['Story arc',c.arc],['Role in the network',c.role],['How the traits develop',c.development]]) {
    pane.append(element('h3',label),element('p',value));
  }
  const evidence = element('p',c.evidence ? `${c.evidence} · ` : '', 'evidence');
  const link = element('a','Cast and storyline reference ↗');
  link.href = c.sources?.[0] ?? '#';
  if (c.sources) evidence.append(link);
  if (evidence.textContent) pane.append(evidence);
  pane.append(appearances);
  const scenario = element('details',undefined,'scenario');
  scenario.open = true;
  scenario.append(element('summary','What-if scenario'));
  const typeLabel = element('label','MBTI interpretation');
  const typeControl = element('select');
  selectOptions(typeControl,[['','Undetermined'],...types.map(type => [type,type])]);
  typeControl.value = c.type ?? '';
  typeControl.onchange = () => save({type:typeControl.value || null});
  typeLabel.append(typeControl);
  scenario.append(typeLabel);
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
    range.setAttribute('aria-label',name);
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
  if (!ties().length) chart.append(element('p','This character has shared episode credits. An affinity score requires a documented story relationship.'));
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

function characterCard(c) {
  const card = element('button',undefined,'roster-card');
  const text = element('div');
  text.append(element('strong',c.name),element('span',`${c.group} · ${c.episodeIds.length} ${c.episodeIds.length === 1 ? 'credit' : 'credits'}`));
  if (c.people.length) text.append(element('span',c.people.join(' · ')));
  card.append(portrait(c,'roster-photo',false),text);
  card.onclick = () => {
    select(c.id);
    $('focus').focus();
  };
  return card;
}

function renderDirectory() {
  const query = $('search').value.toLowerCase().trim();
  const coverage = $('coverage').value;
  const list = characters.filter(c => {
    if (coverage === 'recurring' && !c.recurring) return false;
    if (coverage === 'single' && c.recurring) return false;
    return `${c.name} ${c.group} ${c.people.join(' ')}`.toLowerCase().includes(query);
  });
  $('roster-count').textContent = `${list.length} matching profiles · Based on published credits and documented appearances`;
  $('roster').replaceChildren(...list.slice(0,rosterLimit).map(characterCard));
  $('more').hidden = list.length <= rosterLimit;
}

function episodeOptions() {
  $('episode-number').replaceChildren();
  selectOptions($('episode-number'),episodeCatalog.filter(ep => ep.season === Number($('episode-season').value)).map(ep => [ep.id,`${ep.number}. ${ep.title}`]));
}

function showEpisode(episode, focusFile = true) {
  openView('episodes');
  if ($('episode-season').value !== String(episode.season) || !$('episode-number').options.length) {
    $('episode-season').value = episode.season;
    episodeOptions();
  }
  $('episode-number').value = episode.id;
  const file = $('episode-file');
  const heading = element('h2',episode.title);
  heading.tabIndex = -1;
  file.replaceChildren(element('p',`${episode.id} / ${episode.date}`,'eyebrow'), heading, element('p',episode.summary));
  const evidence = element('div',undefined,'episode-sources');
  for (const [name,url] of [['Synopsis and guest credits · TVmaze',episode.tvmaze],['Cast credits · TMDB',episode.tmdb]]) {
    if (!url) continue;
    const a = element('a',name + ' ↗');
    a.href = url;
    evidence.append(a);
  }
  file.append(evidence,element('h3','Listed cast'));
  const cast = element('div',undefined,'episode-cast');
  for (const character of charactersByEpisode.get(episode.id)) {
    const card = characterCard(character);
    card.lastElementChild.append(element('span',character.episodes[episode.id].kinds.join(' · ')));
    cast.append(card);
  }
  file.append(cast);
  if (focusFile) heading.focus();
}

for (const [n,title,summary] of seasons) {
  const entry = element('article');
  const copy = element('div');
  const browse = element('button','Browse season episodes','text-button');
  browse.onclick = () => showEpisode(episodeCatalog.find(episode => episode.season === n));
  copy.append(element('h2',title),element('p',summary),browse);
  entry.append(element('span',`SEASON 0${n}`,'eyebrow'),copy);
  $('story').append(entry);
}
for (const button of document.querySelectorAll('[data-view]')) button.onclick = () => openView(button.dataset.view);
selectOptions($('focus'),characters.map(c => [c.id,c.name]));
$('focus').onchange = () => select($('focus').value);
$('thread-mode').onchange = () => {
  boardPage = 0;
  renderGraph();
};
$('dossier-jump').onclick = () => $('dossier').focus();
$('map-prev').onclick = () => {
  boardPage -= 1;
  renderGraph();
  if ($('map-prev').disabled) $('map-next').focus();
};
$('map-next').onclick = () => {
  boardPage += 1;
  renderGraph();
  if ($('map-next').disabled) $('map-prev').focus();
};
compactBoard.addEventListener('change',() => {
  if (!$('board').hidden) renderGraph();
});
for (const control of [$('search'), $('coverage')]) control.oninput = () => {
  rosterLimit = 48;
  renderDirectory();
};
$('more').onclick = () => {
  rosterLimit += 48;
  renderDirectory();
};
selectOptions($('episode-season'),seasons.map(([n]) => [n,`Season ${n}`]));
episodeOptions();
$('episode-season').onchange = () => {
  episodeOptions();
  showEpisode(episodeById.get($('episode-number').value), false);
};
$('episode-number').onchange = () => showEpisode(episodeById.get($('episode-number').value), false);
document.querySelector('[data-view="episodes"]').onclick = () => showEpisode(episodeById.get($('episode-number').value), false);
$('reset').onclick = () => {
  edits = {};
  try { localStorage.removeItem(key); } catch {}
  select(selected);
  $('status').textContent = 'Scenario reset to baseline.';
};
new ResizeObserver(() => { if (!$('board').hidden) renderGraph(); }).observe($('map'));
renderDirectory();
select(selected);
