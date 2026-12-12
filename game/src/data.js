// Emberfall Reliquary — all content data, authored for this game.
// Counts claimed in the title are counted from these tables at runtime.
export const TITLE = "Emberfall Reliquary";
export const SUBTITLE = "36 cards · 14 enemy kinds · 3 bosses · 12 relics · 3 acts / 21 floors · 2 endings";

// fx keys: dmg, hits, aoe, block, draw, energy, vuln, weak, poison, str, heal, exhaust, gold, self
export const CARDS = [
 {id:"ember_strike",name:"Ember Strike",cost:1,type:"Attack",rarity:"Starter",glyph:"E",text:"Deal 6 damage.",flavor:"The reliquary remembers every hand that held it.",fx:{dmg:6}},
 {id:"ash_guard",name:"Ash Guard",cost:1,type:"Skill",rarity:"Starter",glyph:"A",text:"Gain 5 Block.",flavor:"Ash is only armor that has already burned.",fx:{block:5}},
 {id:"kindle",name:"Kindle",cost:0,type:"Skill",rarity:"Common",glyph:"K",text:"Gain 1 Energy. Draw 1.",flavor:"A small flame, politely insistent.",fx:{energy:1,draw:1}},
 {id:"cinder_arc",name:"Cinder Arc",cost:1,type:"Attack",rarity:"Common",glyph:"C",text:"Deal 4 damage to ALL enemies.",flavor:"Sparks do not aim. They arrive.",fx:{dmg:4,aoe:1}},
 {id:"iron_vow",name:"Iron Vow",cost:1,type:"Skill",rarity:"Common",glyph:"I",text:"Gain 8 Block.",flavor:"Sworn in a voice like a closing gate.",fx:{block:8}},
 {id:"soot_dart",name:"Soot Dart",cost:0,type:"Attack",rarity:"Common",glyph:"S",text:"Deal 3 damage. Apply 2 Poison.",flavor:"It leaves a signature in the lung.",fx:{dmg:3,poison:2}},
 {id:"bell_toll",name:"Bell Toll",cost:1,type:"Skill",rarity:"Common",glyph:"B",text:"Apply 2 Weak and 1 Vulnerable.",flavor:"The third toll is always for you.",fx:{weak:2,vuln:1}},
 {id:"pilgrim_step",name:"Pilgrim Step",cost:0,type:"Skill",rarity:"Common",glyph:"P",text:"Draw 2 cards.",flavor:"Every shrine is closer than it looks.",fx:{draw:2}},
 {id:"wax_seal",name:"Wax Seal",cost:1,type:"Skill",rarity:"Common",glyph:"W",text:"Gain 6 Block. Draw 1.",flavor:"Sealed, stamped, and still warm.",fx:{block:6,draw:1}},
 {id:"brand",name:"Brand of Dawn",cost:1,type:"Attack",rarity:"Common",glyph:"D",text:"Deal 8 damage. Apply 1 Vulnerable.",flavor:"A sunrise you can be hit with.",fx:{dmg:8,vuln:1}},
 {id:"grave_salt",name:"Grave Salt",cost:1,type:"Skill",rarity:"Common",glyph:"G",text:"Apply 5 Poison.",flavor:"For things that refuse to stay buried.",fx:{poison:5}},
 {id:"lantern_swing",name:"Lantern Swing",cost:2,type:"Attack",rarity:"Common",glyph:"L",text:"Deal 13 damage.",flavor:"Light, swung at head height.",fx:{dmg:13}},
 {id:"moth_veil",name:"Moth Veil",cost:1,type:"Skill",rarity:"Uncommon",glyph:"M",text:"Gain 4 Block. Apply 2 Weak to ALL.",flavor:"They gather where the light is lying.",fx:{block:4,weak:2,aoe:1}},
 {id:"twin_pyres",name:"Twin Pyres",cost:1,type:"Attack",rarity:"Uncommon",glyph:"T",text:"Deal 5 damage twice.",flavor:"Two fires, one argument.",fx:{dmg:5,hits:2}},
 {id:"relic_thief",name:"Relic Thief",cost:1,type:"Attack",rarity:"Uncommon",glyph:"R",text:"Deal 7 damage. Gain 12 Gold.",flavor:"Saints forgive. Accountants do not.",fx:{dmg:7,gold:12}},
 {id:"oathbound",name:"Oathbound Heart",cost:1,type:"Power",rarity:"Uncommon",glyph:"O",text:"Gain 2 Strength.",flavor:"It beats in the old metre.",fx:{str:2}},
 {id:"furnace_breath",name:"Furnace Breath",cost:2,type:"Attack",rarity:"Uncommon",glyph:"F",text:"Deal 9 damage to ALL. Apply 1 Vulnerable to ALL.",flavor:"The kiln exhales through you.",fx:{dmg:9,aoe:1,vuln:1}},
 {id:"confession",name:"Confession",cost:1,type:"Skill",rarity:"Uncommon",glyph:"N",text:"Heal 4. Draw 1. Exhaust.",flavor:"Say it once. The ash keeps it.",fx:{heal:4,draw:1,exhaust:1}},
 {id:"glass_dagger",name:"Glass Dagger",cost:0,type:"Attack",rarity:"Uncommon",glyph:"V",text:"Deal 9 damage. Lose 2 HP.",flavor:"Beautiful, transparent, regrettable.",fx:{dmg:9,self:2}},
 {id:"wardens_wall",name:"Warden's Wall",cost:2,type:"Skill",rarity:"Uncommon",glyph:"U",text:"Gain 15 Block.",flavor:"The wardens built inward, then stopped answering.",fx:{block:15}},
 {id:"ember_rain",name:"Ember Rain",cost:2,type:"Attack",rarity:"Uncommon",glyph:"Y",text:"Deal 3 damage 3 times to random foes.",flavor:"Weather, weaponised by grief.",fx:{dmg:3,hits:3,aoe:0,random:1}},
 {id:"saints_ledger",name:"Saint's Ledger",cost:1,type:"Skill",rarity:"Uncommon",glyph:"J",text:"Draw 3 cards. Exhaust.",flavor:"Every miracle, itemised.",fx:{draw:3,exhaust:1}},
 {id:"hollow_chime",name:"Hollow Chime",cost:1,type:"Attack",rarity:"Uncommon",glyph:"H",text:"Deal 6 damage. Gain 1 Energy if it kills.",flavor:"It rings only for the departing.",fx:{dmg:6,killEnergy:1}},
 {id:"pyre_offering",name:"Pyre Offering",cost:1,type:"Skill",rarity:"Rare",glyph:"Q",text:"Lose 3 HP. Gain 2 Energy. Draw 2.",flavor:"The fire accepts exact change.",fx:{self:3,energy:2,draw:2}},
 {id:"cathedral_fall",name:"Cathedral Fall",cost:3,type:"Attack",rarity:"Rare",glyph:"X",text:"Deal 24 damage to ALL enemies.",flavor:"Architecture, at terminal velocity.",fx:{dmg:24,aoe:1}},
 {id:"undying_wick",name:"Undying Wick",cost:2,type:"Power",rarity:"Rare",glyph:"Z",text:"Gain 3 Strength. Heal 3.",flavor:"It has burned through nine custodians.",fx:{str:3,heal:3}},
 {id:"venom_liturgy",name:"Venom Liturgy",cost:2,type:"Skill",rarity:"Rare",glyph:"L",text:"Apply 8 Poison to ALL enemies.",flavor:"Sung softly, in a minor key.",fx:{poison:8,aoe:1}},
 {id:"aegis_of_coals",name:"Aegis of Coals",cost:2,type:"Skill",rarity:"Rare",glyph:"A",text:"Gain 12 Block. Gain 1 Strength.",flavor:"Warm to hold. Worse to strike.",fx:{block:12,str:1}},
 {id:"last_procession",name:"Last Procession",cost:2,type:"Attack",rarity:"Rare",glyph:"P",text:"Deal 7 damage 3 times.",flavor:"They march in step. So does the pain.",fx:{dmg:7,hits:3}},
 {id:"mirror_shard",name:"Mirror Shard",cost:1,type:"Skill",rarity:"Rare",glyph:"M",text:"Gain Block equal to enemy intent. Draw 1.",flavor:"It shows the blow arriving early.",fx:{mirror:1,draw:1}},
 {id:"thief_of_hours",name:"Thief of Hours",cost:0,type:"Skill",rarity:"Rare",glyph:"H",text:"Gain 2 Energy. Exhaust.",flavor:"Stolen from a saint who was not using them.",fx:{energy:2,exhaust:1}},
 {id:"sunder",name:"Sunder the Seal",cost:2,type:"Attack",rarity:"Rare",glyph:"S",text:"Deal 18 damage. Apply 2 Vulnerable.",flavor:"Some doors open only by breaking.",fx:{dmg:18,vuln:2}},
 {id:"quietus",name:"Quietus",cost:1,type:"Attack",rarity:"Uncommon",glyph:"Q",text:"Deal 10 damage to a Poisoned foe, else 5.",flavor:"A full stop, delivered by hand.",fx:{dmg:5,poisonBonus:5}},
 {id:"ember_mend",name:"Ember Mend",cost:1,type:"Skill",rarity:"Common",glyph:"E",text:"Heal 5. Exhaust.",flavor:"Cauterise the story, keep the teller.",fx:{heal:5,exhaust:1}},
 {id:"choir_of_knives",name:"Choir of Knives",cost:2,type:"Attack",rarity:"Uncommon",glyph:"K",text:"Deal 6 damage to ALL. Draw 1.",flavor:"Harmony, in a very sharp register.",fx:{dmg:6,aoe:1,draw:1}},
 {id:"crown_of_cinders",name:"Crown of Cinders",cost:3,type:"Power",rarity:"Rare",glyph:"C",text:"Gain 4 Strength. Lose 4 HP.",flavor:"It fits everyone. Briefly.",fx:{str:4,self:4}},
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map(c=>[c.id,c]));
export const STARTER_DECK = ["ember_strike","ember_strike","ember_strike","ember_strike","ash_guard","ash_guard","ash_guard","ash_guard","kindle","bell_toll"];

// moves: [kind, amount] kind = atk|atk2|buff|debuff|block|summonBuff ; intent label built in engine
export const ENEMIES = [
 {id:"ash_imp",name:"Ash Imp",hp:[28,34],glyph:"i",hue:18,act:1,moves:[["atk",6],["atk",8],["debuff",1]],note:"Steals warmth, returns insults."},
 {id:"soot_hound",name:"Soot Hound",hp:[32,40],glyph:"h",hue:28,act:1,moves:[["atk",7],["atk2",4],["atk",9]],note:"Tracks you by the smell of fear."},
 {id:"wax_acolyte",name:"Wax Acolyte",hp:[30,38],glyph:"a",hue:44,act:1,moves:[["buff",2],["atk",7],["block",10]],note:"Melts a little more each prayer."},
 {id:"bell_wraith",name:"Bell Wraith",hp:[36,44],glyph:"b",hue:210,act:1,moves:[["debuff",2],["atk",10],["atk",6]],note:"You hear it after it strikes."},
 {id:"kiln_brute",name:"Kiln Brute",hp:[52,62],glyph:"k",hue:8,act:1,moves:[["atk",12],["block",12],["atk",14]],note:"Fired at a temperature for war."},
 {id:"moth_priest",name:"Moth Priest",hp:[40,48],glyph:"m",hue:270,act:2,moves:[["debuff",2],["atk",9],["buff",2]],note:"Preaches to the flame. The flame listens."},
 {id:"glass_knight",name:"Glass Knight",hp:[55,66],glyph:"g",hue:190,act:2,moves:[["atk",11],["block",14],["atk2",6]],note:"Every scar is a window."},
 {id:"ledger_ghoul",name:"Ledger Ghoul",hp:[46,56],glyph:"l",hue:120,act:2,moves:[["atk",8],["buff",3],["atk",13]],note:"Collects debts in teeth."},
 {id:"cinder_witch",name:"Cinder Witch",hp:[44,54],glyph:"w",hue:330,act:2,moves:[["atk",10],["debuff",2],["atk2",5]],note:"Her hat is still smouldering."},
 {id:"iron_choir",name:"Iron Choir",hp:[60,72],glyph:"c",hue:230,act:2,moves:[["buff",2],["atk2",6],["atk",14]],note:"Four throats, one note."},
 {id:"reliquary_thief",name:"Reliquary Thief",hp:[50,60],glyph:"t",hue:90,act:3,moves:[["atk",12],["atk2",6],["debuff",2]],note:"Here for the same thing you are."},
 {id:"dawn_eater",name:"Dawn Eater",hp:[68,80],glyph:"d",hue:50,act:3,moves:[["atk",15],["block",16],["atk",17]],note:"It has eaten nine mornings."},
 {id:"saint_husk",name:"Saint Husk",hp:[62,74],glyph:"s",hue:160,act:3,moves:[["buff",3],["atk",13],["debuff",2]],note:"The halo outlived the saint."},
 {id:"pyre_titan",name:"Pyre Titan",hp:[84,96],glyph:"p",hue:0,act:3,moves:[["atk",16],["atk2",8],["block",18]],note:"A bonfire with a grudge."},
];
export const BOSSES = [
 {id:"mother_of_ash",name:"Mother of Ash",hp:[110,110],glyph:"M",hue:20,act:1,moves:[["atk",11],["debuff",2],["atk2",6],["buff",2]],note:"She cradles the first ember."},
 {id:"the_unlit_king",name:"The Unlit King",hp:[150,150],glyph:"K",hue:250,act:2,moves:[["atk",14],["block",18],["atk2",8],["buff",3]],note:"His crown is a candle never lit."},
 {id:"emberfall_heart",name:"The Emberfall Heart",hp:[190,190],glyph:"H",hue:350,act:3,moves:[["atk",16],["debuff",2],["atk2",9],["buff",3],["atk",20]],note:"It beats. The mountain answers."},
];
export const RELICS = [
 {id:"brass_lantern",name:"Brass Lantern",glyph:"L",text:"+1 Energy on turn 1 of each combat."},
 {id:"iron_rosary",name:"Iron Rosary",glyph:"R",text:"Start each combat with 8 Block."},
 {id:"moth_amulet",name:"Moth Amulet",glyph:"M",text:"Draw +1 card on turn 1."},
 {id:"kiln_glove",name:"Kiln Glove",glyph:"G",text:"Attacks deal +1 damage."},
 {id:"salt_pouch",name:"Salt Pouch",glyph:"S",text:"Poison you apply is +1."},
 {id:"pilgrim_boots",name:"Pilgrim Boots",glyph:"B",text:"Heal 4 HP after each combat."},
 {id:"gilded_tooth",name:"Gilded Tooth",glyph:"T",text:"+25% Gold from combats."},
 {id:"wax_heart",name:"Wax Heart",glyph:"W",text:"Max HP +12. Heal 12 now."},
 {id:"bell_clapper",name:"Bell Clapper",glyph:"C",text:"Weak/Vulnerable you apply +1."},
 {id:"ashen_crown",name:"Ashen Crown",glyph:"A",text:"Start each combat with 1 Strength."},
 {id:"ember_vial",name:"Ember Vial",glyph:"V",text:"Heal 2 HP at the start of your turn."},
 {id:"thiefs_coin",name:"Thief's Coin",glyph:"O",text:"Shop prices 20% cheaper."},
];
export const EVENTS = [
 {id:"fountain",name:"The Cinder Fountain",text:"Black water steams in a cracked basin. Something glints below.",choices:[["Drink deep (+14 HP)","heal14"],["Reach in (gain a relic, lose 6 HP)","relic6"],["Walk on (+30 Gold found)","gold30"]]},
 {id:"shrine",name:"Shrine of the Ninth Saint",text:"Nine candles burn. A tenth waits, unlit, with your name scratched under it.",choices:[["Light it (upgrade a random card)","upgrade"],["Take the offerings (+45 Gold)","gold45"],["Pray (+8 Max HP)","maxhp8"]]},
 {id:"merchant_ghost",name:"The Ghost Merchant",text:"'Everything must go,' sighs the ghost. 'Including me.'",choices:[["Buy a mystery card (40 Gold)","buycard"],["Sell a memory (lose 5 HP, +70 Gold)","sellmem"],["Leave quietly","leave"]]},
 {id:"forge",name:"The Sleeping Forge",text:"The bellows breathe on their own. The anvil is warm.",choices:[["Reforge (upgrade 2 cards)","upgrade2"],["Rest by the fire (+18 HP)","heal18"],["Take the ingot (+55 Gold)","gold55"]]},
 {id:"library",name:"Ash Library",text:"Books of pressed ash. Reading one erases it — and teaches you.",choices:[["Read a war manual (gain a Rare card)","rarecard"],["Read a hymn (heal 12, gain Strength relic path)","heal12"],["Leave the ash undisturbed","leave"]]},
 {id:"crossroads",name:"Crossroads of Bells",text:"Four bells, four winds. One tolls in your heartbeat's rhythm.",choices:[["Follow it (gain a relic)","relic0"],["Ring all four (lose 8 HP, +90 Gold)","gold90"],["Camp here (+16 HP)","heal16"]]},
];
export const ACT_NAMES = ["I · The Ashen Nave","II · The Unlit Court","III · The Emberfall Deep"];
export const NODE_LABEL = {combat:"Combat",elite:"Elite",rest:"Rest",shop:"Shop",event:"Event",boss:"Boss",treasure:"Treasure"};
export const NODE_GLYPH = {combat:"X",elite:"E",rest:"R",shop:"$",event:"?",boss:"B",treasure:"T"};
