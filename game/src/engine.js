// Emberfall Reliquary — deterministic run engine (pure, testable in Node).
import { CARDS, CARD_BY_ID, STARTER_DECK, ENEMIES, BOSSES, RELICS, EVENTS } from "./data.js";

export function rng(seed){ let s = (seed>>>0) || 1; return ()=>{ s ^= s<<13; s ^= s>>>17; s ^= s<<5; s>>>=0; return s/4294967296; }; }
export function shuffle(a, rand){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(rand()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const pick=(rand,a)=>a[Math.floor(rand()*a.length)];

export function makeMap(rand, act){
  // 7 floors per act, branching nodes, boss on floor 7. 3 acts = 21 floors.
  const floors=[];
  for(let f=0; f<7; f++){
    const width = f===6 ? 1 : 2+Math.floor(rand()*3); // 2-4
    const nodes=[];
    for(let i=0;i<width;i++){
      let type="combat";
      if(f===6) type="boss";
      else if(f===5) type = i%2? "rest":"elite";
      else if(f===0) type="combat";
      else { const r=rand(); type = r<0.42?"combat":r<0.58?"elite":r<0.72?"event":r<0.84?"shop":r<0.94?"rest":"treasure"; }
      nodes.push({id:`a${act}f${f}n${i}`, floor:f, idx:i, type, next:[], done:false});
    }
    floors.push(nodes);
  }
  for(let f=0;f<6;f++){
    for(const n of floors[f]){
      const targets=floors[f+1];
      const near=targets.filter(t=>Math.abs(t.idx-n.idx)<=1);
      const pool=near.length?near:targets;
      n.next=[pick(rand,pool).id];
      if(rand()<0.45){ const extra=pick(rand,pool).id; if(!n.next.includes(extra)) n.next.push(extra); }
    }
    // guarantee every next node is reachable
    for(const t of floors[f+1]) if(!floors[f].some(n=>n.next.includes(t.id))){
      const src=floors[f].reduce((b,n)=>Math.abs(n.idx-t.idx)<Math.abs(b.idx-t.idx)?n:b,floors[f][0]);
      src.next.push(t.id);
    }
  }
  return floors;
}
export function nodeById(map,id){ for(const fl of map) for(const n of fl) if(n.id===id) return n; return null; }

export function createRun(seed=20261212){
  const rand=rng(seed);
  const st={
    seed, rand, act:1, floor:0, screen:"combat", overlay:null,
    hp:75, maxHp:75, gold:99, deck:[...STARTER_DECK], upgrades:{},
    relics:["brass_lantern","iron_rosary"], log:[], turn:1,
    energy:3, maxEnergy:3, block:0, str:0, weak:0, vuln:0,
    hand:[], drawPile:[], discard:[], exhaustPile:[], enemies:[], target:0,
    map:null, currentNode:null, reward:null, shop:null, event:null, kills:0, cardsPlayed:0,
    ending:null, message:"The reliquary door seals behind you. Fight.",
  };
  st.map=makeMap(rand,1);
  st.currentNode=st.map[0][0].id;
  startCombat(st, st.map[0][0].type);
  log(st,"Act I · The Ashen Nave — the door seals. No way but up.");
  return st;
}
export function log(st,msg){ st.log.unshift(msg); if(st.log.length>9) st.log.length=9; }
export function hasRelic(st,id){ return st.relics.includes(id); }
export function gainRelic(st, rand){
  const pool=RELICS.filter(r=>!st.relics.includes(r.id));
  if(!pool.length){ st.gold+=50; log(st,"No relics remain — +50 Gold instead."); return null; }
  const r=pick(rand||st.rand, pool); st.relics.push(r.id);
  if(r.id==="wax_heart"){ st.maxHp+=12; st.hp=Math.min(st.maxHp, st.hp+12); }
  log(st,`Relic gained: ${r.name} — ${r.text}`);
  return r;
}
function spawnEnemy(st, def, scale){
  // Balance pass (playtested): foes at ~62% table HP, attacks softened early so
  // a starter deck can clear Act I; scaling still bites by Act III.
  const hp=Math.round((def.hp[0]+st.rand()*(def.hp[1]-def.hp[0]))*scale*0.62);
  const soften = st.act===1 ? 3 : st.act===2 ? 2 : 1;
  const moves=def.moves.map(([k,a])=>[k, k.startsWith("atk") ? Math.max(3,a-soften) : a]);
  return {defId:def.id,name:def.name,glyph:def.glyph,hue:def.hue,note:def.note,
    hp, maxHp:hp, block:0, str:0, weak:0, vuln:0, poison:0,
    moves, moveIdx:Math.floor(st.rand()*def.moves.length), intent:null, flash:0};
}
export function intentOf(e){
  const [kind,amt]=e.moves[e.moveIdx % e.moves.length];
  const atk = Math.max(0, amt + e.str);
  if(kind==="atk") return {kind,amt:atk,label:`ATK ${atk}`,desc:`Attack ${atk}`};
  if(kind==="atk2") return {kind,amt:atk,label:`ATK ${atk}×2`,desc:`Attack ${atk} twice`};
  if(kind==="buff") return {kind,amt,label:`▲ STR +${amt}`,desc:`Gain ${amt} Strength`};
  if(kind==="debuff") return {kind,amt,label:`▼ Hex ${amt}`,desc:`Apply Weak/Vulnerable ${amt}`};
  if(kind==="block") return {kind,amt,label:`◆ Block ${amt}`,desc:`Gain ${amt} Block`};
  return {kind,amt,label:kind,desc:kind};
}
export function startCombat(st, kind="combat"){
  st.screen="combat"; st.overlay=null; st.turn=1; st.block=0; st.str=0; st.weak=0; st.vuln=0;
  st.hand=[]; st.discard=[]; st.exhaustPile=[];
  st.drawPile=shuffle([...st.deck], st.rand);
  const scale = 1 + (st.act-1)*0.22 + st.floor*0.03;
  if(kind==="boss"){ st.enemies=[spawnEnemy(st, BOSSES[st.act-1], 1)]; }
  else{
    const pool=ENEMIES.filter(e=>e.act<=st.act);
    const count = kind==="elite" ? 2 : (st.floor===0 && st.act===1 ? 2 : 1+Math.floor(st.rand()*3));
    st.enemies=[];
    for(let i=0;i<count;i++) st.enemies.push(spawnEnemy(st, pick(st.rand,pool), kind==="elite"?scale*1.25:scale));
    if(kind==="elite") st.enemies[0].name="Elite "+st.enemies[0].name;
  }
  st.target=0;
  if(hasRelic(st,"iron_rosary")) st.block+=8;
  if(hasRelic(st,"ashen_crown")) st.str+=1;
  beginTurn(st, true);
  for(const e of st.enemies) e.intent=intentOf(e);
  log(st, `${kind==="boss"?"BOSS":kind==="elite"?"ELITE":"Combat"}: ${st.enemies.map(e=>e.name).join(" + ")}`);
  return st;
}
export function drawCards(st,n){
  for(let i=0;i<n;i++){
    if(!st.drawPile.length){ if(!st.discard.length) break; st.drawPile=shuffle(st.discard.splice(0),st.rand); log(st,"Discard reshuffled into deck."); }
    if(st.hand.length<10) st.hand.push(st.drawPile.pop()); else st.discard.push(st.drawPile.pop());
  }
}
export function beginTurn(st, first=false){
  st.energy=st.maxEnergy + (first && hasRelic(st,"brass_lantern") ? 1:0);
  if(!first) st.block=0;
  if(hasRelic(st,"ember_vial") && !first) st.hp=Math.min(st.maxHp, st.hp+2);
  drawCards(st, 5 + (first && hasRelic(st,"moth_amulet") ? 1:0));
}

function damageEnemy(st,e,raw){
  let dmg=raw + st.str + (hasRelic(st,"kiln_glove")?1:0);
  if(st.weak>0) dmg=Math.floor(dmg*0.75);
  if(e.vuln>0) dmg=Math.floor(dmg*1.5);
  dmg=Math.max(0,dmg);
  const blocked=Math.min(e.block,dmg); e.block-=blocked; e.hp-=(dmg-blocked); e.flash=1;
  log(st,`${e.name} takes ${dmg-blocked}${blocked?` (${blocked} blocked)`:""} — ${Math.max(0,e.hp)}/${e.maxHp} HP`);
  return dmg-blocked;
}
function damagePlayer(st,raw,src){
  let dmg=raw; if(st.vuln>0) dmg=Math.floor(dmg*1.5);
  const blocked=Math.min(st.block,dmg); st.block-=blocked; st.hp-=(dmg-blocked);
  log(st,`${src} hits you for ${dmg-blocked}${blocked?` (${blocked} blocked)`:""} — ${Math.max(0,st.hp)}/${st.maxHp} HP`);
  if(st.hp<=0){ st.hp=0; st.screen="end"; st.ending="death"; log(st,"The ember gutters out."); }
}
export function cardDef(st,id){
  const base=CARD_BY_ID[id]; if(!base) return null;
  if(!st.upgrades[id]) return base;
  const fx={...base.fx}; if(fx.dmg)fx.dmg+=3; if(fx.block)fx.block+=3; if(fx.poison)fx.poison+=2; if(fx.heal)fx.heal+=2;
  return {...base, name:base.name+"+", fx, text:base.text+" (upgraded)"};
}
export function playCard(st, handIdx, targetIdx){
  if(st.screen!=="combat") return {ok:false,why:"not in combat"};
  const id=st.hand[handIdx]; if(!id) return {ok:false,why:"no card"};
  const card=cardDef(st,id);
  if(card.cost>st.energy) return {ok:false,why:"not enough energy"};
  const alive=st.enemies.map((e,i)=>[e,i]).filter(([e])=>e.hp>0);
  if(!alive.length) return {ok:false,why:"no enemies"};
  let ti = (targetIdx!==undefined && st.enemies[targetIdx] && st.enemies[targetIdx].hp>0) ? targetIdx : alive[0][1];
  st.energy-=card.cost; st.hand.splice(handIdx,1); st.cardsPlayed++;
  const fx=card.fx; const target=st.enemies[ti];
  const debuffBonus=hasRelic(st,"bell_clapper")?1:0;
  const poisonBonus=hasRelic(st,"salt_pouch")?1:0;
  const targets = fx.aoe ? alive.map(([e])=>e) : [target];
  if(fx.self) { st.hp-=fx.self; log(st,`${card.name}: you lose ${fx.self} HP.`); }
  if(fx.dmg){
    const hits=fx.hits||1;
    for(let h=0;h<hits;h++){
      if(fx.random){ const a=st.enemies.filter(e=>e.hp>0); if(a.length) damageEnemy(st,pick(st.rand,a),fx.dmg); }
      else for(const e of targets){ if(e.hp>0){ let d=fx.dmg; if(fx.poisonBonus && e.poison>0) d+=fx.poisonBonus; damageEnemy(st,e,d); } }
    }
  }
  if(fx.poison) for(const e of targets) if(e.hp>0){ e.poison+=fx.poison+poisonBonus; log(st,`${e.name}: +${fx.poison+poisonBonus} Poison (now ${e.poison}).`); }
  if(fx.vuln) for(const e of targets) if(e.hp>0) e.vuln+=fx.vuln+debuffBonus;
  if(fx.weak) for(const e of targets) if(e.hp>0) e.weak+=fx.weak+debuffBonus;
  if(fx.mirror){ const inc=target.intent && target.intent.kind.startsWith("atk") ? target.intent.amt*(target.intent.kind==="atk2"?2:1) : 6; st.block+=inc; log(st,`Mirror Shard: +${inc} Block.`); }
  if(fx.block){ st.block+=fx.block; log(st,`+${fx.block} Block (now ${st.block}).`); }
  if(fx.str){ st.str+=fx.str; log(st,`+${fx.str} Strength (now ${st.str}).`); }
  if(fx.heal){ st.hp=Math.min(st.maxHp,st.hp+fx.heal); log(st,`Heal ${fx.heal} — ${st.hp}/${st.maxHp} HP.`); }
  if(fx.energy){ st.energy+=fx.energy; log(st,`+${fx.energy} Energy.`); }
  if(fx.gold){ st.gold+=fx.gold; log(st,`+${fx.gold} Gold.`); }
  if(fx.draw) drawCards(st,fx.draw);
  if(fx.killEnergy && target.hp<=0){ st.energy+=fx.killEnergy; log(st,"Hollow Chime rings: +1 Energy."); }
  (fx.exhaust?st.exhaustPile:st.discard).push(id);
  if(st.hp<=0){ st.hp=0; st.screen="end"; st.ending="death"; }
  checkCombatEnd(st);
  return {ok:true,card:card.name};
}
export function checkCombatEnd(st){
  if(st.screen!=="combat") return false;
  if(st.enemies.every(e=>e.hp<=0)){
    st.kills+=st.enemies.length;
    const node=nodeById(st.map,st.currentNode);
    const isBoss=node && node.type==="boss", isElite=node && node.type==="elite";
    let gold=Math.round((18+Math.floor(st.rand()*22)+st.act*6)*(isElite?1.8:isBoss?3:1));
    if(hasRelic(st,"gilded_tooth")) gold=Math.round(gold*1.25);
    st.gold+=gold;
    if(hasRelic(st,"pilgrim_boots")) st.hp=Math.min(st.maxHp,st.hp+4);
    log(st,`Victory! +${gold} Gold.`);
    if(isBoss && st.act===3){ st.screen="choice"; st.overlay=null; return true; }
    if(isBoss){ gainRelic(st); st.act++; st.floor=0; st.map=makeMap(st.rand,st.act); st.currentNode=null; st.screen="map"; log(st,`Act ${st.act} begins.`); return true; }
    if(isElite) gainRelic(st);
    const pool=CARDS.filter(c=>c.rarity!=="Starter" && !st.deck.includes(c.id));
    const choices=[]; const used=new Set();
    while(choices.length<3 && pool.length){ const c=pick(st.rand,pool); if(!used.has(c.id)){used.add(c.id);choices.push(c.id);} }
    st.reward={choices,gold}; st.screen="reward";
    return true;
  }
  return false;
}
export function endTurn(st){
  if(st.screen!=="combat") return {ok:false};
  st.discard.push(...st.hand.splice(0));
  for(const e of st.enemies){
    if(e.hp<=0) continue;
    if(e.poison>0){ e.hp-=e.poison; log(st,`Poison: ${e.name} loses ${e.poison} HP.`); e.poison=Math.max(0,e.poison-1); if(e.hp<=0){ log(st,`${e.name} dissolves.`); continue; } }
    const it=intentOf(e);
    if(it.kind==="atk") damagePlayer(st, Math.max(0,it.amt-(e.weak>0?Math.floor(it.amt*0.25):0)), e.name);
    else if(it.kind==="atk2"){ const d=Math.max(0,it.amt-(e.weak>0?Math.floor(it.amt*0.25):0)); damagePlayer(st,d,e.name); if(st.hp>0) damagePlayer(st,d,e.name); }
    else if(it.kind==="buff"){ e.str+=it.amt; log(st,`${e.name} gains ${it.amt} Strength.`); }
    else if(it.kind==="debuff"){ st.weak+=it.amt; st.vuln+=1; log(st,`${e.name} hexes you: Weak ${st.weak}, Vulnerable ${st.vuln}.`); }
    else if(it.kind==="block"){ e.block+=it.amt; log(st,`${e.name} gains ${it.amt} Block.`); }
    e.moveIdx++;
    if(st.hp<=0) return {ok:true,dead:true};
  }
  if(checkCombatEnd(st)) return {ok:true};
  st.turn++; if(st.weak>0)st.weak--; if(st.vuln>0)st.vuln--;
  for(const e of st.enemies){ if(e.weak>0)e.weak--; if(e.vuln>0)e.vuln--; e.intent=intentOf(e); }
  beginTurn(st);
  log(st,`— Turn ${st.turn}: ${st.energy} Energy, hand of ${st.hand.length}.`);
  return {ok:true};
}
export function chooseReward(st,id){
  if(id && !st.deck.includes(id)){ st.deck.push(id); log(st,`Added ${CARD_BY_ID[id].name} to your deck (${st.deck.length} cards).`); }
  else if(!id){ st.gold+=15; log(st,"Skipped card: +15 Gold."); }
  st.reward=null; st.screen="map"; return st;
}
export function availableNodes(st){
  if(!st.currentNode) return st.map[0];
  const cur=nodeById(st.map,st.currentNode);
  if(!cur) return st.map[0];
  if(cur.floor===6) return [];
  // after finishing a node, next are its successors; at run start current is floor0 combat already done via reward flow
  return cur.next.map(id=>nodeById(st.map,id)).filter(Boolean);
}
export function enterNode(st,id){
  const node=nodeById(st.map,id); if(!node) return {ok:false};
  const cur=nodeById(st.map,st.currentNode);
  if(cur) cur.done=true;
  st.currentNode=id; st.floor=node.floor; st.overlay=null;
  log(st,`Floor ${node.floor+1}: ${node.type}.`);
  if(node.type==="combat"||node.type==="elite"||node.type==="boss") startCombat(st,node.type);
  else if(node.type==="rest") st.screen="rest";
  else if(node.type==="shop"){ st.shop=makeShop(st); st.screen="shop"; }
  else if(node.type==="event"){ st.event=pick(st.rand,EVENTS); st.screen="event"; }
  else if(node.type==="treasure"){ gainRelic(st); st.gold+=40; st.screen="map"; log(st,"Treasure: relic + 40 Gold."); }
  return {ok:true,type:node.type};
}
export function makeShop(st){
  const pool=CARDS.filter(c=>c.rarity!=="Starter");
  const cards=[]; const used=new Set();
  while(cards.length<5){ const c=pick(st.rand,pool); if(!used.has(c.id)){used.add(c.id); cards.push({id:c.id,price:Math.round((c.rarity==="Rare"?150:c.rarity==="Uncommon"?90:55)*(hasRelic(st,"thiefs_coin")?0.8:1))});} }
  return {cards, relicPrice:Math.round(160*(hasRelic(st,"thiefs_coin")?0.8:1)), healPrice:50, removePrice:75};
}
export function applyEventChoice(st,code){
  const up=()=>{ const c=pick(st.rand,st.deck); st.upgrades[c]=1; log(st,`Upgraded ${CARD_BY_ID[c].name}.`); };
  if(code==="heal14")st.hp=Math.min(st.maxHp,st.hp+14);
  else if(code==="relic6"){st.hp-=6;gainRelic(st);}
  else if(code==="gold30")st.gold+=30;
  else if(code==="upgrade")up();
  else if(code==="gold45")st.gold+=45;
  else if(code==="maxhp8"){st.maxHp+=8;st.hp+=8;}
  else if(code==="buycard"){ if(st.gold>=40){st.gold-=40;const c=pick(st.rand,CARDS.filter(x=>x.rarity!=="Starter"));st.deck.push(c.id);log(st,`Bought ${c.name}.`);} }
  else if(code==="sellmem"){st.hp-=5;st.gold+=70;}
  else if(code==="upgrade2"){up();up();}
  else if(code==="heal18")st.hp=Math.min(st.maxHp,st.hp+18);
  else if(code==="gold55")st.gold+=55;
  else if(code==="rarecard"){const c=pick(st.rand,CARDS.filter(x=>x.rarity==="Rare"));st.deck.push(c.id);log(st,`Learned ${c.name}.`);}
  else if(code==="heal12")st.hp=Math.min(st.maxHp,st.hp+12);
  else if(code==="relic0")gainRelic(st);
  else if(code==="gold90"){st.hp-=8;st.gold+=90;}
  else if(code==="heal16")st.hp=Math.min(st.maxHp,st.hp+16);
  if(st.hp<=0){st.hp=0;st.screen="end";st.ending="death";return st;}
  st.event=null; st.screen="map"; return st;
}
export const COUNTS={cards:CARDS.length,enemies:ENEMIES.length,bosses:BOSSES.length,relics:RELICS.length,acts:3,floors:21,endings:2,events:EVENTS.length};
