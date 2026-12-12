// Emberfall Reliquary — input + boot. Auto-starts straight into combat (no title screen).
import { createRun, playCard, endTurn, chooseReward, enterNode, applyEventChoice, gainRelic, startCombat, log } from "./engine.js";
import { render } from "./render.js";
import { CARD_BY_ID } from "./data.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261212) >>> 0;
let st = createRun(seed);

// Deterministic screenshot states (?shot=...): still live gameplay screens, never a title.
const shot = params.get("shot");
if (shot === "boss") {
  st.act = 2; st.floor = 6; st.hp = 58; st.gold = 214;
  st.relics = ["brass_lantern","iron_rosary","kiln_glove","moth_amulet","ashen_crown"];
  st.deck.push("twin_pyres","furnace_breath","oathbound","wardens_wall","brand");
  startCombat(st, "boss");
  st.hand = ["twin_pyres","furnace_breath","iron_vow","brand","kindle"];
  st.drawPile = st.deck.slice(0, 7); st.discard = ["ember_strike","ash_guard","bell_toll"];
  st.enemies[0].hp = Math.round(st.enemies[0].maxHp * 0.72); st.enemies[0].vuln = 2; st.enemies[0].poison = 4;
  st.log = ["The Unlit King raises a candle that has never burned.", "BOSS: The Unlit King — intent ATK shows incoming damage.", "Act II · The Unlit Court, floor 7 of 7."];
} else if (shot === "map") {
  st.gold = 167; st.hp = 63; st.floor = 2;
  st.deck.push("cinder_arc","twin_pyres","wax_seal");
  st.screen = "map"; st.overlay = null;
  // pretend a mid-map node just finished so its successors glow (prefer a fork)
  const cur = st.map[2].find(n => n.next.length >= 2) || st.map[2][0];
  cur.done = true; st.currentNode = cur.id; st.floor = cur.floor;
  log(st, "Choose the next room. Elites guard relics.");
} else if (shot === "reward") {
  st.gold = 142; st.hp = 66;
  st.enemies.forEach(e => e.hp = 0);
  st.reward = { choices: ["cathedral_fall","twin_pyres","aegis_of_coals"], gold: 38 };
  st.screen = "reward";
  log(st, "Victory! +38 Gold.");
} else if (shot === "shop") {
  st.gold = 231; st.screen = "shop";
  st.shop = { cards: [{id:"last_procession",price:90},{id:"venom_liturgy",price:150},{id:"pilgrim_step",price:55},{id:"oathbound",price:90},{id:"glass_dagger",price:90}], relicPrice:160, healPrice:50, removePrice:75 };
} else {
  // Default / combat shot: a readable mid-combat hand with statuses already in play.
  st.hand = ["ember_strike","cinder_arc","ash_guard","brand","kindle"];
  st.drawPile = st.deck.slice(0, 4); st.discard = ["ash_guard"];
  if (st.enemies[1]) { st.enemies[1].poison = 3; st.enemies[1].vuln = 1; }
  log(st, "Intent ATK shows incoming damage. Block it, or kill first.");
}

const root = document.getElementById("app");
const status = document.getElementById("status");
function draw(){ render(st, root); if (status) status.textContent = `${st.hp} HP, ${st.energy} energy, hand ${st.hand.length}, foes ${st.enemies.filter(e=>e.hp>0).length}`; }
function act(action, el){
  const i = Number(el?.dataset?.i), id = el?.dataset?.id;
  if (action === "play") { const r = playCard(st, i, st.target); if (!r.ok) log(st, `Cannot play: ${r.why}.`); }
  else if (action === "target") st.target = i;
  else if (action === "end") endTurn(st);
  else if (action === "map") st.overlay = st.overlay === "map" ? null : "map";
  else if (action === "deck") st.overlay = "deck";
  else if (action === "help") st.overlay = "help";
  else if (action === "close") st.overlay = null;
  else if (action === "new") { st = createRun((Math.random()*1e9)>>>0); }
  else if (action === "reward") chooseReward(st, id || null);
  else if (action === "node") enterNode(st, id);
  else if (action === "event") applyEventChoice(st, id);
  else if (action === "ending") { st.ending = id; st.screen = "end"; }
  else if (action === "restheal") { st.hp = Math.min(st.maxHp, st.hp + Math.round(st.maxHp*0.3)); log(st,"You sleep. The hearth keeps watch."); st.screen="map"; }
  else if (action === "upgrade") { st.upgrades[id]=1; log(st,`Upgraded ${CARD_BY_ID[id].name}.`); st.screen="map"; }
  else if (action === "buy") { const s=st.shop.cards[i]; if (s && st.gold>=s.price){ st.gold-=s.price; st.deck.push(s.id); log(st,`Bought ${CARD_BY_ID[s.id].name}.`); st.shop.cards.splice(i,1);} else log(st,"Not enough Gold."); }
  else if (action === "buyrelic") { if (st.gold>=st.shop.relicPrice){ st.gold-=st.shop.relicPrice; gainRelic(st);} else log(st,"Not enough Gold."); }
  else if (action === "buyheal") { if (st.gold>=st.shop.healPrice){ st.gold-=st.shop.healPrice; st.hp=Math.min(st.maxHp,st.hp+20);} else log(st,"Not enough Gold."); }
  else if (action === "leave") st.screen = "map";
  draw();
}
root.addEventListener("click", ev => {
  const el = ev.target.closest("[data-act]");
  if (el && !el.disabled) act(el.dataset.act, el);
});

document.addEventListener("keydown", ev => {
  const k = ev.key.toLowerCase();
  if (k >= "1" && k <= "9") { const r = playCard(st, Number(k)-1, st.target); if (!r.ok) log(st, `Cannot play: ${r.why}.`); draw(); }
  else if (k === "e") { endTurn(st); draw(); }
  else if (k === "m") { st.overlay = st.overlay === "map" ? null : "map"; draw(); }
  else if (k === "d") { st.overlay = "deck"; draw(); }
  else if (k === "escape") { st.overlay = null; draw(); }
  else if (k === "tab") { ev.preventDefault(); const alive = st.enemies.map((e,i)=>e.hp>0?i:-1).filter(i=>i>=0); if (alive.length) st.target = alive[(alive.indexOf(st.target)+1)%alive.length]; draw(); }
});
draw();
// Exposed for headless playtests / debugging.
window.__emberfall = { get state(){ return st; }, playCard, endTurn, enterNode, chooseReward };
