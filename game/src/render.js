// Emberfall Reliquary — DOM rendering. Every screen keeps the HUD + hand visible.
import { TITLE, SUBTITLE, ACT_NAMES, NODE_GLYPH, NODE_LABEL, RELICS, CARD_BY_ID } from "./data.js";
import { cardDef, availableNodes, nodeById } from "./engine.js";

const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const relicById=id=>RELICS.find(r=>r.id===id);

function topBar(st){
  const hpPct=Math.max(0,Math.round(st.hp/st.maxHp*100));
  const relics=st.relics.map(id=>{const r=relicById(id);return `<span class="relic" title="${esc(r.name)}: ${esc(r.text)}">${r.glyph}</span>`;}).join("");
  return `<header id="top">
    <div class="brand"><b>${TITLE}</b><small>${SUBTITLE}</small></div>
    <div class="hud hpbox"><span class="lbl">HP</span><div class="bar"><i style="width:${hpPct}%"></i></div><b>${st.hp}/${st.maxHp}</b>${st.block?`<span class="chip block">◆ Block ${st.block}</span>`:""}</div>
    <div class="hud"><span class="lbl">Gold</span><b class="gold">${st.gold}</b></div>
    <div class="hud"><span class="lbl">${esc(ACT_NAMES[st.act-1])}</span><b>Floor ${st.floor+1}/7 · Turn ${st.turn}</b></div>
    <div class="hud"><span class="lbl">Deck ${st.deck.length} · Draw ${st.drawPile.length} · Discard ${st.discard.length} · Exhaust ${st.exhaustPile.length}</span><b>Seed ${st.seed}</b></div>
    <div class="hud relics"><span class="lbl">Relics ${st.relics.length}/12</span><div>${relics}</div></div>
    <nav><button data-act="map">Map [M]</button><button data-act="deck">Deck</button><button data-act="help">Help</button><button data-act="new">New</button></nav>
  </header>`;
}
function heroPanel(st){
  const statuses=[st.str?`▲ Strength ${st.str}`:"",st.weak?`▼ Weak ${st.weak}`:"",st.vuln?`▼ Vulnerable ${st.vuln}`:""].filter(Boolean).join(" · ")||"No status";
  return `<section class="hero">
    <div class="portrait heroP"><span>W</span><i class="flame"></i></div>
    <h2>Wren, Ember Custodian</h2>
    <div class="bar big"><i style="width:${Math.max(0,st.hp/st.maxHp*100)}%"></i></div>
    <p class="hpnum">${st.hp} / ${st.maxHp} HP ${st.block?`· ◆ ${st.block} Block`:""}</p>
    <p class="status">${statuses}</p>
    <div class="energy" title="Energy"><b>${st.energy}</b><small>/ ${st.maxEnergy} ENERGY</small></div>
    <p class="hint">Click a card (or press 1–9). Click a foe to target it. <b>E</b> ends turn.</p>
  </section>`;
}
function enemyCard(st,e,i){
  const pct=Math.max(0,Math.round(e.hp/e.maxHp*100));
  const stt=[e.block?`◆ ${e.block}`:"",e.str?`▲ STR ${e.str}`:"",e.weak?`Weak ${e.weak}`:"",e.vuln?`Vuln ${e.vuln}`:"",e.poison?`☠ Poison ${e.poison}`:""].filter(Boolean).join(" · ");
  return `<article class="enemy ${e.hp<=0?"dead":""} ${st.target===i?"targeted":""}" data-act="target" data-i="${i}" style="--hue:${e.hue}">
    <div class="intent" title="${esc(e.intent?e.intent.desc:"")}">${esc(e.intent?e.intent.label:"—")}</div>
    <div class="portrait"><span>${e.glyph}</span><i class="flame"></i></div>
    <h3>${esc(e.name)}</h3>
    <div class="bar enemybar"><i style="width:${pct}%"></i></div>
    <p class="hpnum">${Math.max(0,e.hp)} / ${e.maxHp} HP</p>
    <p class="status">${stt||esc(e.note)}</p>
  </article>`;
}
function arena(st){
  return `<main id="arena">${heroPanel(st)}
    <section class="foes">${st.enemies.map((e,i)=>enemyCard(st,e,i)).join("")||"<p>No foes.</p>"}</section>
    <aside class="log"><h3>Reliquary Log</h3>${st.log.map(l=>`<p>${esc(l)}</p>`).join("")}
      <div class="objective"><b>Objective</b><br>Climb 21 floors, slay 3 bosses, decide the Ember's fate. Kills ${st.kills} · Cards played ${st.cardsPlayed}</div>
    </aside></main>`;
}
export function cardHTML(st,id,i,opts={}){
  const c=cardDef(st,id);
  const afford = opts.shop||opts.reward || c.cost<=st.energy;
  return `<article class="card ${c.rarity.toLowerCase()} ${c.type.toLowerCase()} ${afford?"":"cant"}" ${opts.attrs||`data-act="play" data-i="${i}"`} title="${esc(c.flavor)}">
    <div class="cost">${c.cost}</div><div class="ctype">${c.type} · ${c.rarity}</div>
    <h4>${esc(c.name)}</h4><div class="art"><span>${c.glyph}</span></div>
    <p>${esc(c.text)}</p><small>${esc(c.flavor)}</small>
    ${i!==undefined&&!opts.reward&&!opts.shop?`<kbd>${i+1}</kbd>`:""}
    ${opts.price?`<div class="price">${opts.price} Gold</div>`:""}
  </article>`;
}
function handRow(st){
  const cards=st.hand.map((id,i)=>cardHTML(st,id,i)).join("")||`<p class="emptyhand">Hand empty — end your turn [E].</p>`;
  return `<footer id="handrow">
    <div class="pile"><b>${st.drawPile.length}</b><small>DRAW<br>PILE</small></div>
    <section id="hand">${cards}</section>
    <div class="pile"><b>${st.discard.length}</b><small>DISCARD</small><b class="ex">${st.exhaustPile.length}</b><small>EXHAUST</small></div>
    <button id="endturn" data-act="end">END TURN<br><small>[E] foes act next</small></button>
  </footer>`;
}

function mapOverlay(st){
  const avail=new Set(availableNodes(st).map(n=>n.id));
  const cols=st.map.map((floor,fi)=>`<div class="mapcol"><small>Floor ${fi+1}</small>${floor.map(n=>{
    const cur=n.id===st.currentNode, can=avail.has(n.id) && st.screen==="map";
    return `<button class="node ${n.type} ${cur?"cur":""} ${n.done?"done":""} ${can?"can":""}" ${can?`data-act="node" data-id="${n.id}"`:"disabled"}>
      <b>${NODE_GLYPH[n.type]}</b><span>${NODE_LABEL[n.type]}</span>${cur?"<em>YOU</em>":n.done?"<em>done</em>":""}</button>`;
  }).join("")}</div>`).join('<div class="maparrow">›</div>');
  return `<div class="overlay"><section class="panel wide">
    <h2>${esc(ACT_NAMES[st.act-1])} — Map of Rooms</h2>
    <p class="sub">Branching route to the boss. X Combat · E Elite (relic) · R Rest · $ Shop · ? Event · T Treasure · B Boss. ${st.screen==="map"?"Choose a glowing room.":"Preview — finish this room first. [M] closes."}</p>
    <div class="mapgrid">${cols}</div>
    <p class="sub">HP ${st.hp}/${st.maxHp} · Gold ${st.gold} · Deck ${st.deck.length} cards · Relics ${st.relics.length}/12 · Act ${st.act}/3 · Overall floor ${(st.act-1)*7+st.floor+1}/21</p>
    ${st.screen!=="map"?'<button data-act="close">Close [M]</button>':""}
  </section></div>`;
}
function rewardOverlay(st){
  const cards=st.reward.choices.map(id=>cardHTML(st,id,undefined,{reward:1,attrs:`data-act="reward" data-id="${id}"`})).join("");
  return `<div class="overlay"><section class="panel wide"><h2>Victory — Choose a Card</h2>
    <p class="sub">+${st.reward.gold} Gold looted. Add 1 of 3 cards to your ${st.deck.length}-card deck, or skip for +15 Gold.</p>
    <div class="choices">${cards}</div><button data-act="reward" data-id="">Skip (+15 Gold)</button></section></div>`;
}
function shopOverlay(st){
  const cards=st.shop.cards.map((s,i)=>cardHTML(st,s.id,undefined,{shop:1,price:s.price,attrs:`data-act="buy" data-i="${i}"`})).join("");
  return `<div class="overlay"><section class="panel wide"><h2>The Cinder Market — ${st.gold} Gold</h2>
    <p class="sub">Click a card to buy it into your deck.</p><div class="choices small">${cards}</div>
    <div class="row"><button data-act="buyrelic">Buy Relic — ${st.shop.relicPrice}g</button>
    <button data-act="buyheal">Heal 20 — ${st.shop.healPrice}g</button>
    <button data-act="leave">Leave to Map</button></div></section></div>`;
}
function restOverlay(st){
  const upgradable=[...new Set(st.deck)].filter(id=>!st.upgrades[id]).slice(0,4);
  return `<div class="overlay"><section class="panel"><h2>Rest at the Cold Hearth</h2>
    <p class="sub">HP ${st.hp}/${st.maxHp}. Choose one:</p>
    <div class="row"><button data-act="restheal">Sleep — heal ${Math.round(st.maxHp*0.3)} HP</button></div>
    <p class="sub">…or smith a card (+damage/block):</p>
    <div class="row">${upgradable.map(id=>`<button data-act="upgrade" data-id="${id}">Upgrade ${esc(CARD_BY_ID[id].name)}</button>`).join("")}</div>
  </section></div>`;
}
function eventOverlay(st){
  return `<div class="overlay"><section class="panel"><h2>${esc(st.event.name)}</h2>
    <p class="story">${esc(st.event.text)}</p>
    <div class="col">${st.event.choices.map(([label,code])=>`<button data-act="event" data-id="${code}">${esc(label)}</button>`).join("")}</div>
  </section></div>`;
}
function endOverlay(st){
  const titles={death:"The Ember Gutters Out",claim:"Ending I — Claim the Ember",shatter:"Ending II — Shatter the Reliquary"};
  const texts={death:"Wren falls, and the reliquary waits for the next custodian. The ash keeps your deck.",
    claim:"You take the Heart into your chest. Dawn returns — and so does the hunger. You are the new Mother of Ash.",
    shatter:"You break the Heart on the cold hearth. No dawn, no hunger: only ordinary mornings, earned."};
  return `<div class="overlay"><section class="panel"><h2>${titles[st.ending]||"Run Over"}</h2>
    <p class="story">${texts[st.ending]||""}</p>
    <p class="sub">Act ${st.act}/3 · Floor ${st.floor+1}/7 · Kills ${st.kills} · Cards played ${st.cardsPlayed} · Deck ${st.deck.length} · Relics ${st.relics.length}/12 · Gold ${st.gold} · Seed ${st.seed}</p>
    <button data-act="new">New Run (new seed)</button></section></div>`;
}
function choiceOverlay(st){
  return `<div class="overlay"><section class="panel"><h2>The Emberfall Heart Lies Open</h2>
    <p class="story">Three bosses dead. The Heart beats in your hands, warm as a held bird. Two endings wait:</p>
    <div class="col"><button data-act="ending" data-id="claim">Ending I — Claim the Ember (become its keeper)</button>
    <button data-act="ending" data-id="shatter">Ending II — Shatter the Reliquary (end the cycle)</button></div>
  </section></div>`;
}
function deckOverlay(st){
  const counts={}; for(const id of st.deck) counts[id]=(counts[id]||0)+1;
  const rows=Object.entries(counts).map(([id,n])=>{const c=cardDef(st,id);return `<div class="deckrow"><b>${c.cost}</b><span>${esc(c.name)} ×${n}</span><small>${esc(c.text)}</small></div>`;}).join("");
  return `<div class="overlay"><section class="panel wide"><h2>Your Deck — ${st.deck.length} cards</h2>
    <div class="deckgrid">${rows}</div><button data-act="close">Close</button></section></div>`;
}
function helpOverlay(){
  return `<div class="overlay"><section class="panel"><h2>How to Play</h2>
  <p class="story">You are Wren, Ember Custodian. Each turn: 3 Energy, draw 5. Play Attacks/Skills/Powers, watch enemy <b>intents</b> (⚔ attack, ▲ buff, ▼ hex, ◆ block), then End Turn. Block absorbs damage and expires. Vulnerable = +50% damage taken; Weak = −25% dealt; Poison ticks each turn. Win rooms → draft 1 of 3 cards → choose rooms on the map (Elites drop relics, Rest heals/upgrades, Shops sell). Slay each act's boss; after Act III, choose one of 2 endings. Death ends the run.</p>
  <p class="sub">Mouse: click cards / foes / rooms. Keys: 1–9 play card · E end turn · M map · D deck · Esc close.</p>
  <button data-act="close">Close</button></section></div>`;
}
export function render(st, root){
  let overlay="";
  if(st.overlay==="map"||st.screen==="map") overlay=mapOverlay(st);
  else if(st.overlay==="deck") overlay=deckOverlay(st);
  else if(st.overlay==="help") overlay=helpOverlay();
  else if(st.screen==="reward") overlay=rewardOverlay(st);
  else if(st.screen==="shop") overlay=shopOverlay(st);
  else if(st.screen==="rest") overlay=restOverlay(st);
  else if(st.screen==="event") overlay=eventOverlay(st);
  else if(st.screen==="choice") overlay=choiceOverlay(st);
  else if(st.screen==="end") overlay=endOverlay(st);
  root.innerHTML = topBar(st) + arena(st) + handRow(st) + overlay;
  document.title = `${TITLE} — ${SUBTITLE}`;
}
