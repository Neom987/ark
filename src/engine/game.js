import {cards, investigator, starterDeck, validateDeck} from '../data/cards.js';
import {locations, enemies, encounterCounts, encounterNames, agendas, acts, bags, tokenNames} from '../data/scenarios.js';
export const SAVE_VERSION=1;
export const clone=x=>structuredClone(x);
const assert=(ok,message)=>{if(!ok)throw new Error(message);};
export function random(s){let x=s.rng|0;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0;return s.rng/4294967296;}
export function shuffle(s,array){const a=[...array];for(let i=a.length-1;i>0;i--){const j=Math.floor(random(s)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function log(s,text,source='规则'){s.log.push({id:s.sequence++,round:s.round,phase:s.phase,text,source});}
const player=(s,id=s.active)=>s.players.find(p=>p.id===id);
const loc=(s,id)=>s.locations[id];
const live=s=>s.players.filter(p=>!p.defeated&&!p.resigned);
const nplayers=s=>s.players.length;
const enqueue=(s,...tasks)=>s.queue.push(...tasks.filter(Boolean));
const prepend=(s,...tasks)=>s.queue.unshift(...tasks.filter(Boolean));
function choice(s,title,options,extra={}){assert(options.length,'选择缺少选项');s.pending={kind:'choice',title,options,...extra};}
function inst(s,id){return {uid:`c${s.sequence++}`,id,damage:0,horror:0,ready:true,uses:cards[id]?.ammo??cards[id]?.supplies??0};}
function discardAsset(s,p,a){p.assets=p.assets.filter(x=>x.uid!==a.uid);p.discard.push(a);log(s,`${cards[a.id].name} 进入弃牌堆。`);}
function getAsset(p,uid){return p.assets.find(a=>a.uid===uid);}
function engage(s,e){if(!e.ready||e.engaged)return;const ps=live(s).filter(p=>p.location===e.location);if(ps.length===1){e.engaged=ps[0].id;log(s,`${e.name} 与 ${ps[0].name} 交战。`);}else if(ps.length>1){choice(s,`选择与 ${e.name} 交战的调查员`,ps.map(p=>({label:p.name,task:{type:'engageEnemy',enemy:e.uid,player:p.id}})));}}
function syncEngagement(s){for(const e of s.enemies){if(e.engaged){const p=player(s,e.engaged);if(!p||p.defeated||p.resigned)e.engaged=null;else e.location=p.location;}engage(s,e);if(s.pending)return;}}
function spawn(s,id,where,drawnBy=s.active){const def=enemies[id];const target=def.spawn||where||player(s,drawnBy).location;if(!s.locations[target]){s.encounterDiscard.push(id);log(s,`${def.name} 的生成地点未在场，弃掉该遭遇牌。`);return;}
 const e={...clone(def),id,uid:`e${s.sequence++}`,location:target,health:def.health*(def.perPlayer?nplayers(s):1),damageTaken:0,ready:true,engaged:null};s.enemies.push(e);log(s,`${e.name} 出现在${loc(s,target).name}。`,id);engage(s,e);
}
function draw(s,p,count=1,opening=false){const setAside=[];for(let i=0;i<count;i++){
 if(!p.deck.length){if(!p.discard.length)break;p.deck=shuffle(s,p.discard);p.discard=[];if(!opening)enqueue(s,{type:'damage',player:p.id,horror:1,source:'牌库耗尽'});log(s,`${p.name} 将弃牌堆洗回牌库。`);}
 const c=p.deck.shift();if(cards[c.id].type==='weakness'){
  if(opening){setAside.push(c);i--;continue;}
  log(s,`${p.name} 抽到弱点：${cards[c.id].name}。`,c.id);
  if(c.id==='01097'){p.resources=0;p.discard.push(c);}else if(c.id==='01007'){p.threats.push({...c,clues:3});}
 }else p.hand.push(c);
 } if(setAside.length)p.deck=shuffle(s,[...p.deck,...setAside]);
}
export function createGame({seed=Date.now(),difficulty='standard',deck=starterDeck,tutorial=true}={}){
 assert(bags[difficulty],'当前只实现简单与标准难度。');const errors=validateDeck(deck);assert(!errors.length,errors.join(' '));
 const s={version:SAVE_VERSION,scenario:'gathering',rng:Number(seed)>>>0||1,sequence:1,revision:0,round:1,phase:'investigation',active:'p1',players:[],locations:{study:{...clone(locations.study),clues:2}},enemies:[],agenda:0,doom:0,act:0,encounterDeck:[],encounterDiscard:[],victory:[],bag:[...bags[difficulty]],difficulty,queue:[],pending:null,test:null,lastTest:null,result:null,log:[],campaign:{id:'notz',index:0,notes:[],results:[]},tutorial,window:'action'};
 const p={...investigator,id:'p1',investigatorId:investigator.id,location:'study',resources:5,actions:3,damage:0,horror:0,trauma:{physical:0,mental:0},xp:0,deckList:[...deck],hand:[],assets:[],discard:[],threats:[],deck:[],ended:false,defeated:false,resigned:false,roundFlags:{}};s.players.push(p);
 p.deck=shuffle(s,[...deck,'01006','01007','01097'].map(id=>inst(s,id)));
 s.encounterDeck=shuffle(s,Object.entries(encounterCounts).flatMap(([id,n])=>Array(n).fill(id)));
 draw(s,p,5,true);s.pending={kind:'mulligan',title:'整理起始手牌',player:p.id};
 log(s,'调查从书房开始。第一回合跳过神话阶段。','剧本设置');return s;
}
function skillValue(s,p,skill,kind){let base=p[skill];const sources=[{label:`基础${skill}`,value:base}];for(const a of p.assets){const c=cards[a.id];const v=(c[skill]||0)+(kind==='investigate'&&skill==='intellect'?(c.investigate||0):0);if(v){base+=v;sources.push({label:c.name,value:v});}}
 if(skill==='combat'&&s.players.some(o=>o.location===p.location&&o.assets.some(a=>a.id==='01117'))){base++;sources.push({label:'丽塔·钱德勒',value:1});}
 return {base,sources};
}
function beginTest(s,t){const p=player(s,t.player);if(p.defeated||p.resigned)return;const v=skillValue(s,p,t.skill,t.kind);s.test={...t,base:v.base,sources:v.sources,difficulty:Math.max(0,t.difficulty),stage:'commit',committed:[],boost:0,token:null,modifier:null,total:null,success:null};log(s,`${p.name} 开始${t.label}检定，难度 ${Math.max(0,t.difficulty)}。`);}
export function testTotal(s){const t=s.test;if(!t)return 0;return Math.max(0,t.base+t.boost+t.committed.reduce((n,x)=>n+(cards[x.card.id].icons[t.skill]||0)+(cards[x.card.id].icons.wild||0),0)+(t.modifier||0));}
function reveal(s){const t=s.test,p=player(s,t.player);const token=s.bag[Math.floor(random(s)*s.bag.length)];t.token=token;t.stage='revealed';const g=s.enemies.filter(e=>e.location===p.location&&e.ghoul).length;
 t.modifier=typeof token==='number'?token:token==='skull'?-g:token==='cultist'?-1:token==='tablet'?-2:token==='elder'?(loc(s,p.location)?.clues||0):0;
 t.total=token==='fail'?0:testTotal(s);t.success=token!=='fail'&&t.total>=t.difficulty;t.margin=t.success?t.total-t.difficulty:t.difficulty-t.total;
 log(s,`混乱标记：${tokenNames[token]||token}；${t.base} 基础 + ${t.boost} 强化 + ${t.committed.reduce((n,x)=>n+(cards[x.card.id].icons[t.skill]||0)+(cards[x.card.id].icons.wild||0),0)} 投入 ${t.modifier>=0?'+':''}${t.modifier} 标记 = ${t.total}，${t.success?'成功':'失败'}。`,'技能检定');
}
function finishTest(s){const t=s.test,p=player(s,t.player);s.lastTest=clone(t);s.test=null;
 // Side effects of tokens occur before applying the test's result.
 const tasks=[];
 if(t.token==='tablet'&&s.enemies.some(e=>e.location===p.location&&e.ghoul))tasks.push({type:'damage',player:p.id,damage:1,source:'石板标记'});
 if(t.token==='cultist'&&!t.success)tasks.push({type:'damage',player:p.id,horror:1,source:'异教徒标记'});
 tasks.push({type:'testResult',test:t});prepend(s,...tasks);
}
function killEnemy(s,e,by){s.enemies=s.enemies.filter(x=>x.uid!==e.uid);if(e.victory)s.victory.push({id:e.id,points:e.victory});else s.encounterDiscard.push(e.id);log(s,`${e.name} 被击败。`,e.id);
 const p=player(s,by);if(p&&!p.defeated&&!p.resigned&&!p.roundFlags.roland){const l=loc(s,p.location);if(l?.clues>0)prepend(s,{type:'rolandReaction',player:p.id,location:p.location});}
 if(e.id==='01116')enqueue(s,{type:'houseDecision'});
}
function harmEnemy(s,uid,n,by){const e=s.enemies.find(x=>x.uid===uid);if(!e)return;e.damageTaken+=n;log(s,`${e.name} 受到 ${n} 伤害。`);if(e.damageTaken>=e.health)killEnemy(s,e,by);}
function discover(s,t){const p=player(s,t.player),l=loc(s,t.location);if(!l||p.defeated)return;const amount=Math.min(l.clues,t.count);if(!amount)return;
 const cover=p.threats.find(a=>a.id==='01007'&&a.clues>0);if(cover&&!t.redirected){choice(s,'掩盖真相：如何处理本次发现？',[{label:`发现 ${amount} 个地点线索`,task:{...t,redirected:true}},{label:`改为移除弱点上的 ${Math.min(amount,cover.clues)} 个线索`,task:{type:'coverClues',player:p.id,count:amount}}]);return;}
 l.clues-=amount;p.clues=(p.clues||0)+amount;log(s,`${p.name} 在${l.name}发现 ${amount} 个线索。`,l.card);
}
function allocateDamage(s,t){const p=player(s,t.player);if(p.defeated||p.resigned)return;const damage=t.damage||0,horror=t.horror||0,assigned=t.assigned||{};
 if(!damage&&!horror){
  for(const [target,amount] of Object.entries(assigned)){const a=target==='self'?p:getAsset(p,target);if(!a)continue;for(const k of ['damage','horror'])a[k]=(a[k]||0)+(amount[k]||0);}
  for(const a of [...p.assets]){const c=cards[a.id];if(a.damage>=(c.health??Infinity)||a.horror>=(c.sanity??Infinity))discardAsset(s,p,a);}
  log(s,`${t.source}：已同时应用本次分配的伤害与恐惧。`);checkDefeat(s,p);return;
 }
 const options=[];
 for(const kind of ['damage','horror']){if(!(kind==='damage'?damage:horror))continue;const label=kind==='damage'?'伤害':'恐惧';
  options.push({label:`${p.name}：分配 1 ${label}`,task:{...t,type:'assign',assignType:kind,target:'self',assigned}});
  for(const a of p.assets){const c=cards[a.id],soak=kind==='damage'?c.health:c.sanity;if(soak>(a[kind]||0)+(assigned[a.uid]?.[kind]||0))options.push({label:`${c.name}：分配 1 ${label}`,task:{...t,type:'assign',assignType:kind,target:a.uid,assigned}});}
 }
 choice(s,`${t.source}：待分配${damage?` ${damage} 伤害`:''}${horror?` ${horror} 恐惧`:''}`,options,{damagePrompt:true,assigned});
}
function checkDefeat(s,p){if(p.damage<p.health&&p.horror<p.sanity)return;const physical=p.damage>=p.health,mental=p.horror>=p.sanity;
 if(physical&&mental){choice(s,'同时因伤害与恐惧被击败：选择一种创伤',[{label:'肉体创伤 +1',task:{type:'defeat',player:p.id,trauma:'physical'}},{label:'精神创伤 +1',task:{type:'defeat',player:p.id,trauma:'mental'}}]);}else defeat(s,p,physical?'physical':'mental');
}
function defeat(s,p,trauma){p.defeated=true;p.ended=true;p.trauma[trauma]++;if(loc(s,p.location))loc(s,p.location).clues+=(p.clues||0);p.clues=0;log(s,`${p.name} 被击败，${trauma==='physical'?'肉体':'精神'}创伤 +1。`);for(const e of s.enemies)if(e.engaged===p.id)e.engaged=null;if(!live(s).length){s.queue=[];resolveScenario(s,'none');}}
function resolveScenario(s,resolution){if(s.result)return;let xp=s.victory.reduce((n,c)=>n+c.points,0)+Object.values(s.locations).filter(l=>l.revealed&&l.clues===0).reduce((n,l)=>n+(l.victory||0),0);
 const notes=[];
 if(resolution==='burn'){notes.push('房屋被烧毁');s.players[0].trauma.mental++;s.players[0].storyCards=['01117'];}
 if(resolution==='spare')notes.push('房屋仍然矗立');
 if(resolution==='none'){notes.push('房屋仍然矗立');if(!s.victory.some(x=>x.id==='01116'))notes.push('食尸鬼祭司仍然活着');s.players[0].storyCards=['01117'];}
 if(resolution==='killed'){notes.push('丽塔被迫寻找其他帮手','房屋仍然矗立','食尸鬼祭司仍然活着');for(const p of s.players)if(!p.resigned)p.killed=true;xp=0;}
 else xp+=2;
 for(const p of s.players){if(p.threats.some(a=>a.id==='01007'&&a.clues>0)){p.trauma.mental++;log(s,`${p.name} 未完成掩盖真相，精神创伤 +1。`);}p.xp+=xp+(resolution==='spare'&&p.id===s.players[0].id?1:0);p.insane=p.trauma.mental>=p.sanity;p.killed=!!p.killed||p.trauma.physical>=p.health;}
 s.campaign.notes.push(...notes);s.campaign.results.push({scenario:'gathering',resolution,xp,notes});s.result={resolution,xp,notes};s.phase='resolution';s.pending=null;s.test=null;s.queue=[];log(s,`剧本结束，胜利点结算 ${xp} 经验。后续剧本尚未实现，战役进度已保留。`,'战役');
}
function advanceAgenda(s){s.doom=0;log(s,`${agendas[s.agenda].name} 达到末日阈值。`,'密谋');
 if(s.agenda===0){s.agenda=1;choice(s,'第一张密谋推进：首席调查员选择代价',[{label:'每位调查员随机弃 1 张手牌',task:{type:'agendaDiscard'}},{label:'首席调查员受到 2 恐惧',task:{type:'damage',player:s.players[0].id,horror:2,source:'密谋推进'}}]);}
 else if(s.agenda===1){s.agenda=2;s.encounterDeck=shuffle(s,[...s.encounterDeck,...s.encounterDiscard]);s.encounterDiscard=[];let id;while(s.encounterDeck.length){id=s.encounterDeck.shift();if(enemies[id]?.ghoul)break;s.encounterDiscard.push(id);id=null;}if(id)spawn(s,id,null,s.players[0].id);}
 else if(s.act<2)resolveScenario(s,'killed');else{for(const p of live(s)){p.trauma.physical++;p.defeated=true;}resolveScenario(s,'none');}
}
function encounter(s,pid){const p=player(s,pid);if(!p||p.defeated||p.resigned)return;if(!s.encounterDeck.length){s.encounterDeck=shuffle(s,s.encounterDiscard);s.encounterDiscard=[];}const id=s.encounterDeck.shift();if(!id)return;
 log(s,`${p.name} 抽取遭遇：${enemies[id]?.name||encounterNames[id]}。`,id);
 if(enemies[id]){spawn(s,id,null,pid);return;}
 if(id==='01164'||id==='01165'){p.threats.push({id,uid:`t${s.sequence++}`});return;}
 if(id==='01168'){if(!loc(s,p.location).fog)loc(s,p.location).fog=true;else s.encounterDiscard.push(id);return;}
 s.encounterDiscard.push(id);
 if(id==='01166'){s.doom++;if(s.doom>=agendas[s.agenda].threshold)advanceAgenda(s);return;}
 const skill=id==='01162'?'agility':'willpower',difficulty=id==='01167'?4:3;
 beginTest(s,{player:pid,skill,difficulty,kind:'encounter',label:encounterNames[id],encounter:id});
}
function endTurn(s,p){p.ended=true;p.actions=0;log(s,`${p.name} 结束回合。`);if(live(s).every(p=>p.ended))enqueue(s,{type:'enemyPhase'});else{s.active=live(s).find(p=>!p.ended).id;}}
function shortest(s,from,to){const visited=new Set([from]),queue=[[from]];while(queue.length){const path=queue.shift(),id=path.at(-1);if(id===to)return path;for(const x of loc(s,id)?.links||[])if(s.locations[x]&&!loc(s,x).blocked&&!visited.has(x)){visited.add(x);queue.push([...path,x]);}}return null;}
function attackTasks(s,e,p,source){return [{type:'damage',player:p.id,damage:e.damage,horror:e.horror,source:`${e.name} · ${source}`}];}
function actionCost(p,kind,fast=false){return fast?0:1+(p.threats.some(t=>t.id==='01164')&&!p.roundFlags.frozen&&['move','fight','evade'].includes(kind)?1:0);}
function takeAction(s,p,kind,task,{fast=false,cost=0}={}){const actions=actionCost(p,kind,fast);assert(p.actions>=actions,`需要 ${actions} 个行动，目前剩余 ${p.actions} 个。`);assert(p.resources>=cost,`需要 ${cost} 资源，目前只有 ${p.resources}。`);p.actions-=actions;p.resources-=cost;if(actions>1)p.roundFlags.frozen=true;
 const attacks=actions&&!['fight','evade','parley','resign'].includes(kind)?s.enemies.filter(e=>e.ready&&e.engaged===p.id):[];
 if(attacks.length>1){prepend(s,{type:'opportunities',player:p.id,enemies:attacks.map(e=>e.uid),continuation:task});}else prepend(s,...attacks.flatMap(e=>attackTasks(s,e,p,'借机攻击')),{type:'ifAlive',player:p.id,task});
}
function processTask(s,t){const p=t.player?player(s,t.player):null;
 switch(t.type){
 case 'ifAlive':if(!p.defeated&&!p.resigned)prepend(s,t.task);break;
 case 'engageEnemy':{const e=s.enemies.find(x=>x.uid===t.enemy);if(e)e.engaged=t.player;break;}
 case 'opportunities':{const remaining=t.enemies.filter(uid=>s.enemies.some(e=>e.uid===uid));if(p.defeated)break;if(!remaining.length){prepend(s,{type:'ifAlive',player:p.id,task:t.continuation});break;}choice(s,'选择下一名进行借机攻击的敌人',remaining.map(uid=>{const e=s.enemies.find(x=>x.uid===uid);return{label:e.name,task:{type:'opportunityOne',...t,type:'opportunityOne',chosen:uid}}}));break;}
 case 'opportunityOne':{const e=s.enemies.find(x=>x.uid===t.chosen);prepend(s,...attackTasks(s,e,p,'借机攻击'),{...t,type:'opportunities',enemies:t.enemies.filter(x=>x!==t.chosen)});break;}
 case 'damage':allocateDamage(s,t);break;
 case 'assign':{const a=t.target==='self'?p:getAsset(p,t.target);assert(a,'受伤对象已不在场。');const assigned=clone(t.assigned||{});assigned[t.target]??={damage:0,horror:0};assigned[t.target][t.assignType]++;log(s,`向 ${a===p?p.name:cards[a.id].name} 分配 1 ${t.assignType==='damage'?'伤害':'恐惧'}。`,t.source);prepend(s,{...t,type:'damage',assigned,[t.assignType]:(t[t.assignType]||0)-1});break;}
 case 'defeat':defeat(s,p,t.trauma);break;
 case 'resource':p.resources++;log(s,`${p.name} 获得 1 资源。`);break;
 case 'draw':draw(s,p);log(s,`${p.name} 抽取 1 张牌。`);break;
 case 'move':{p.location=t.location;for(const e of s.enemies)if(e.engaged===p.id)e.location=p.location;const l=loc(s,p.location);l.revealed=true;log(s,`${p.name} 移动到${l.name}。`);if(l.entry)prepend(s,{type:'damage',player:p.id,[l.entry]:1,source:l.name});syncEngagement(s);break;}
 case 'startTest':beginTest(s,t.test);break;
 case 'testResult':{const test=t.test;const pp=player(s,test.player);if(pp.defeated||pp.resigned)break;const l=loc(s,pp.location);const bonus=key=>test.committed.filter(x=>cards[x.card.id].success===key).length;
  if(test.kind==='investigate'&&test.success){if(l.fog){l.fog=false;s.encounterDiscard.push('01168');}prepend(s,{type:'discover',player:pp.id,location:pp.location,count:1+bonus('clue')});if(pp.assets.some(a=>a.id==='01033'))enqueue(s,{type:'milanReaction',player:pp.id});}
  if(test.kind==='fight'){const e=s.enemies.find(e=>e.uid===test.enemy);if(e){if(test.success){let damage=test.damage+bonus('damage');if(s.players.some(o=>o.location===pp.location&&o.assets.some(a=>a.id==='01117'))&&e.monster){prepend(s,{type:'litaReaction',enemy:e.uid,player:pp.id,damage});}else prepend(s,{type:'harmEnemy',enemy:e.uid,count:damage,player:pp.id});}
  else {if(e.engaged&&e.engaged!==pp.id)prepend(s,{type:'damage',player:e.engaged,damage:test.damage,source:'攻击误伤'});if(e.retaliate&&e.ready)prepend(s,...attackTasks(s,e,pp,'报复'));}}}
  if(test.kind==='evade'&&test.success){const e=s.enemies.find(x=>x.uid===test.enemy);if(e){e.ready=false;e.engaged=null;log(s,`${e.name} 被闪避并疲竭。`);}}
  if(test.kind==='parley'&&test.success)prepend(s,{type:'gainLita',player:pp.id});
  if(test.kind==='medical')prepend(s,test.success?{type:'heal',player:test.target,kind:'damage'}:{type:'damage',player:test.target,damage:1,source:'医学文献失败'});
  if(test.kind==='encounter'&&!test.success){const id=test.encounter;
   if(id==='01162'||id==='01163')prepend(s,{type:'damage',player:pp.id,[id==='01162'?'damage':'horror']:Math.max(0,test.margin),source:encounterNames[id]});
   if(id==='01167')prepend(s,{type:'cryptDiscard',player:pp.id});}
  if(test.kind==='fear'&&test.success){const i=pp.threats.findIndex(x=>x.id==='01164');if(i>=0){pp.threats.splice(i,1);s.encounterDiscard.push('01164');}}
  for(const item of test.committed){player(s,item.player).discard.push(item.card);if(test.success&&cards[item.card.id].success==='draw')enqueue(s,{type:'draw',player:item.player});}
  break;}
 case 'discover':discover(s,t);break;
 case 'coverClues':{const a=p.threats.find(a=>a.id==='01007');a.clues=Math.max(0,a.clues-t.count);log(s,`掩盖真相剩余 ${a.clues} 个线索。`);break;}
 case 'harmEnemy':harmEnemy(s,t.enemy,t.count,t.player);break;
 case 'rolandReaction':if(!p.roundFlags.roland)choice(s,'罗兰：是否在所在地发现 1 线索？',[{label:'发动调查员能力',task:{type:'rolandClue',player:p.id,location:t.location}},{label:'跳过',task:{type:'noop'}}]);break;
 case 'rolandClue':p.roundFlags.roland=true;prepend(s,{type:'discover',player:p.id,location:t.location,count:1});break;
 case 'milanReaction':choice(s,'米兰博士：是否获得 1 资源？',[{label:'获得资源',task:{type:'resource',player:p.id}},{label:'跳过',task:{type:'noop'}}]);break;
 case 'litaReaction':choice(s,'丽塔：是否使本次攻击伤害 +1？',[{label:`造成 ${t.damage+1} 伤害`,task:{type:'harmEnemy',player:p.id,enemy:t.enemy,count:t.damage+1}},{label:`保持 ${t.damage} 伤害`,task:{type:'harmEnemy',player:p.id,enemy:t.enemy,count:t.damage}}]);break;
 case 'cryptDiscard':if(!p.assets.length)prepend(s,{type:'damage',player:p.id,damage:2,source:'墓穴寒意'});else choice(s,'墓穴寒意：选择弃掉的支援',p.assets.map(a=>({label:cards[a.id].name,task:{type:'discardAsset',player:p.id,asset:a.uid}})));break;
 case 'discardAsset':{const a=getAsset(p,t.asset);if(a)discardAsset(s,p,a);break;}
 case 'heal':p[t.kind]=Math.max(0,p[t.kind]-1);log(s,`${p.name} 治疗 1 ${t.kind==='damage'?'伤害':'恐惧'}。`);break;
 case 'play':{const i=p.hand.findIndex(c=>c.uid===t.card);if(i<0)break;const c=p.hand.splice(i,1)[0],def=cards[c.id];
  if(def.type==='asset')prepend(s,{type:'equip',player:p.id,card:c});else{p.discard.push(c);if(def.effect==='resources')p.resources+=3;if(def.effect==='clue')prepend(s,{type:'discover',player:p.id,location:p.location,count:1});if(def.effect==='dynamite'){for(const e of s.enemies.filter(e=>e.location===t.location))enqueue(s,{type:'harmEnemy',player:p.id,enemy:e.uid,count:3});for(const pp of live(s).filter(pp=>pp.location===t.location))enqueue(s,{type:'damage',player:pp.id,damage:3,source:'炸药爆破'});}}
  log(s,`${p.name} 打出${def.name}。`,c.id);break;}
 case 'equip':{const c=cards[t.card.id];const conflicts=(c.slots||[]).filter(slot=>p.assets.flatMap(a=>cards[a.id].slots||[]).filter(x=>x===slot).length+(c.slots||[]).filter(x=>x===slot).length>(slot==='hand'?2:1));
  const unique=c.unique?p.assets.filter(a=>a.id===c.id):[];const options=p.assets.filter(a=>unique.includes(a)||(cards[a.id].slots||[]).some(x=>conflicts.includes(x)));
  if(options.length)choice(s,'槽位不足：选择弃掉的支援',options.map(a=>({label:cards[a.id].name,task:{type:'replaceAsset',player:p.id,asset:a.uid,card:t.card}})));else p.assets.push(t.card);break;}
 case 'replaceAsset':{const a=getAsset(p,t.asset);discardAsset(s,p,a);prepend(s,{type:'equip',player:p.id,card:t.card});break;}
 case 'gainLita':{if(s.litaControlled)break;s.litaControlled=true;prepend(s,{type:'equip',player:p.id,card:inst(s,'01117')});log(s,`${p.name} 说服了丽塔。`);break;}
 case 'advanceAct':if(s.act===0){s.act=1;delete s.locations.study;for(const id of ['hallway','attic','cellar','parlor'])s.locations[id]={...clone(locations[id]),clues:locations[id].clues*nplayers(s),revealed:!!locations[id].revealed};for(const e of s.enemies.filter(e=>e.location==='study'))s.encounterDiscard.push(e.id);s.enemies=s.enemies.filter(e=>e.location!=='study');for(const pp of live(s))pp.location='hallway';log(s,'书房消失；调查员来到走廊。','场景推进');}
 else if(s.act===1){s.act=2;s.locations.parlor.blocked=false;s.locations.parlor.revealed=true;spawn(s,'01116','hallway');log(s,'屏障消失，食尸鬼祭司出现在走廊。','场景推进');}break;
 case 'houseDecision':choice(s,'祭司被击败。如何处理这栋房屋？',[{label:'烧毁房屋：获得丽塔，首席调查员 +1 精神创伤',task:{type:'resolve',resolution:'burn'}},{label:'保住房屋：首席调查员额外获得 1 经验',task:{type:'resolve',resolution:'spare'}}]);break;
 case 'resolve':resolveScenario(s,t.resolution);break;
 case 'resign':p.resigned=true;p.ended=true;loc(s,p.location).clues+=(p.clues||0);p.clues=0;log(s,`${p.name} 从客厅撤退。`);if(!live(s).length)resolveScenario(s,'none');break;
 case 'agendaDiscard':for(const pp of live(s)){if(pp.hand.length){const i=Math.floor(random(s)*pp.hand.length);pp.discard.push(pp.hand.splice(i,1)[0]);}}log(s,'每位调查员随机弃掉 1 张手牌。');break;
 case 'endTurn':endTurn(s,p);break;
 case 'enemyPhase':s.phase='enemy';log(s,'进入敌人阶段。');enqueue(s,{type:'hunters'},{type:'enemyAttacks'},{type:'ghoulMovement'},{type:'upkeep'});break;
 case 'hunters':for(const e of s.enemies.filter(e=>e.hunter&&e.ready&&!e.engaged)){const paths=live(s).map(p=>({p,path:shortest(s,e.location,p.location)})).filter(x=>x.path).sort((a,b)=>a.path.length-b.path.length);if(paths[0]?.path.length>1){e.location=paths[0].path[1];log(s,`${e.name} 猎手移动至${loc(s,e.location).name}。`);}engage(s,e);}break;
 case 'enemyAttacks':{const attackers=s.enemies.filter(e=>e.ready&&e.engaged);if(attackers.length>1){choice(s,'选择先攻击的敌人',attackers.map(e=>({label:e.name,task:{type:'enemyAttackOne',enemy:e.uid}})));}else if(attackers.length)prepend(s,{type:'enemyAttackOne',enemy:attackers[0].uid});break;}
 case 'enemyAttackOne':{const e=s.enemies.find(e=>e.uid===t.enemy);if(e?.ready&&e.engaged){const pp=player(s,e.engaged);e.ready=false;prepend(s,...attackTasks(s,e,pp,'敌人攻击'),{type:'enemyAttacks'});}break;}
 case 'ghoulMovement':if(s.agenda===2){for(const e of s.enemies.filter(e=>e.ghoul&&!e.engaged)){const path=shortest(s,e.location,'parlor');if(path?.length>1)e.location=path[1];}syncEngagement(s);}break;
 case 'upkeep':s.phase='upkeep';log(s,'进入维持阶段：重置卡牌、抽牌、获得资源。');for(const e of s.enemies)e.ready=true;for(const pp of live(s)){for(const a of pp.assets)a.ready=true;pp.resources++;draw(s,pp);pp.threats=pp.threats.filter(t=>{if(t.id==='01165'){s.encounterDiscard.push(t.id);return false;}return true;});}syncEngagement(s);enqueue(s,{type:'handLimit'},{type:'roundEnd'});break;
 case 'handLimit':{const pp=live(s).find(pp=>pp.hand.length>8);if(pp)choice(s,`${pp.name}：手牌上限 8 张，选择弃牌`,pp.hand.map(c=>({label:cards[c.id].name,task:{type:'handDiscard',player:pp.id,card:c.uid}})));break;}
 case 'handDiscard':{const i=p.hand.findIndex(c=>c.uid===t.card);p.discard.push(p.hand.splice(i,1)[0]);prepend(s,{type:'handLimit'});break;}
 case 'roundEnd':{if(s.agenda===2)s.doom+=s.enemies.filter(e=>e.ghoul&&['hallway','parlor'].includes(e.location)).length;
  if(s.act===1&&live(s).filter(p=>p.location==='hallway').reduce((n,p)=>n+(p.clues||0),0)>=3*nplayers(s)){choice(s,'回合结束：走廊中的线索足以解除屏障',[{label:`支付 ${3*nplayers(s)} 线索，推进场景`,task:{type:'payActTwo'}},{label:'暂不推进',task:{type:'noop'}}]);}
  enqueue(s,{type:'betweenRounds'});break;}
 case 'payActTwo':{let cost=3*nplayers(s);for(const pp of live(s).filter(p=>p.location==='hallway')){const v=Math.min(cost,pp.clues||0);pp.clues-=v;cost-=v;}prepend(s,{type:'advanceAct'});break;}
 case 'betweenRounds':s.phase='between';s.pending={kind:'nextRound',title:'回合结束。准备进入神话阶段。'};break;
 case 'mythos':s.round++;s.phase='mythos';log(s,'进入神话阶段：放置末日、检查密谋、抽取遭遇。');for(const pp of live(s)){pp.ended=false;pp.actions=3;pp.roundFlags={};}s.doom++;if(s.doom>=agendas[s.agenda].threshold)advanceAgenda(s);enqueue(s,...live(s).map(p=>({type:'encounter',player:p.id})),{type:'investigation'});break;
 case 'encounter':encounter(s,t.player);break;
 case 'investigation':s.phase='investigation';s.active=live(s)[0]?.id;log(s,'进入调查阶段。');break;
 case 'noop':break;
 default:throw new Error(`未知任务 ${t.type}`);
 }
}
function pump(s){let safety=0;while(!s.pending&&!s.test&&!s.result&&s.queue.length){assert(safety++<1000,'效果队列超出安全限制');processTask(s,s.queue.shift());}return s;}
function validateActive(s){assert(!s.result,'剧本已结束。');assert(s.phase==='investigation','当前不是调查阶段。');const p=player(s);assert(p&&!p.defeated&&!p.resigned&&!p.ended,'当前调查员无法行动。');return p;}
export function command(state,cmd){const s=clone(state);assert(cmd&&typeof cmd.type==='string','无效命令。');
 if(cmd.type==='choose'){assert(s.pending?.kind==='choice','当前没有待选效果。');assert(Number.isInteger(cmd.index)&&s.pending.options[cmd.index],'无效选项。');const task=s.pending.options[cmd.index].task;s.pending=null;prepend(s,task);}
 else if(cmd.type==='mulligan'){assert(s.pending?.kind==='mulligan','当前不能调度起手。');const p=player(s,s.pending.player);assert(Array.isArray(cmd.cards)&&new Set(cmd.cards).size===cmd.cards.length,'起手选择重复。');assert(cmd.cards.every(uid=>p.hand.some(c=>c.uid===uid)),'无效手牌。');const removed=p.hand.filter(c=>cmd.cards.includes(c.uid));p.hand=p.hand.filter(c=>!cmd.cards.includes(c.uid));draw(s,p,removed.length,true);p.deck=shuffle(s,[...p.deck,...removed]);s.pending=null;log(s,`替换 ${removed.length} 张起始手牌。`);}
 else if(cmd.type==='nextRound'){assert(s.pending?.kind==='nextRound','当前不能进入下一回合。');s.pending=null;prepend(s,{type:'mythos'});}
 else if(s.test){const t=s.test,p=player(s,t.player);
  if(cmd.type==='commit'){assert(t.stage==='commit','已经抽取标记，不能继续投入。');const owner=player(s,cmd.player||p.id);assert(owner&&!owner.defeated&&!owner.resigned,'无法投入。');assert(owner.location===p.location,'只能协助同地调查员。');assert(owner.id===p.id||!t.committed.some(c=>c.player===owner.id),'其他调查员每次最多投入 1 张。');const i=owner.hand.findIndex(c=>c.uid===cmd.card);assert(i>=0,'手牌不存在。');const c=owner.hand[i],d=cards[c.id];assert((d.icons[t.skill]||0)+(d.icons.wild||0)>0,'该卡没有匹配的技能图标。');assert(!d.maxPerTest||!t.committed.some(x=>x.card.id===d.id),'本次检定已投入同名限定技能。');t.committed.push({card:owner.hand.splice(i,1)[0],player:owner.id});}
  else if(cmd.type==='uncommit'){assert(t.stage==='commit','已经抽取标记。');const i=t.committed.findIndex(x=>x.card.uid===cmd.card);assert(i>=0,'该卡未投入。');const x=t.committed.splice(i,1)[0];player(s,x.player).hand.push(x.card);}
  else if(cmd.type==='boost'){assert(t.stage==='commit','此窗口已经关闭。');const a=getAsset(p,cmd.asset);assert(a&&cards[a.id].pump?.includes(t.skill),'没有符合当前技能的强化能力。');assert(p.resources>=1,'资源不足。');p.resources--;t.boost++;t.sources.push({label:cards[a.id].name,value:1});}
  else if(cmd.type==='reveal'){assert(t.stage==='commit','已经抽过混乱标记。');reveal(s);}
  else if(cmd.type==='resolveTest'){assert(t.stage==='revealed','先抽取混乱标记。');finishTest(s);}
  else throw new Error('先完成当前技能检定。');
 }
 else {assert(!s.pending,'先完成当前结算。');const p=validateActive(s);
  switch(cmd.type){
  case 'resource':case 'draw':takeAction(s,p,cmd.type,{type:cmd.type,player:p.id});break;
  case 'move':{const l=loc(s,cmd.location);assert(l&&loc(s,p.location).links.includes(cmd.location),'地点不相连。');assert(!l.blocked,'屏障仍在，无法进入客厅。');takeAction(s,p,'move',{type:'move',player:p.id,location:cmd.location});break;}
  case 'investigate':{const l=loc(s,p.location);assert(l.clues>0,'此地已没有线索。');let modifier=0;if(cmd.asset){const a=getAsset(p,cmd.asset);assert(a&&cards[a.id].ability==='flashlight'&&a.uses>0,'手电筒没有可用次数。');a.uses--;modifier=-2;}
   takeAction(s,p,'investigate',{type:'startTest',test:{kind:'investigate',label:'调查',player:p.id,skill:'intellect',difficulty:Math.max(0,l.shroud+(l.fog?2:0)+modifier)}});break;}
  case 'fight':{const e=s.enemies.find(e=>e.uid===cmd.enemy);assert(e&&e.location===p.location,'敌人不在此地。');let bonus=0,damage=1;if(cmd.asset){const a=getAsset(p,cmd.asset);assert(a&&cards[a.id].weapon,'该支援不能攻击。');const c=cards[a.id],w=c.weapon;assert(!c.ammo||a.uses>0,'弹药不足。');if(c.ammo)a.uses--;bonus=w.clueBonus&&loc(s,p.location).clues>0?w.clueBonus:w.bonus;damage=w.damage;if(w.machete&&e.engaged===p.id&&s.enemies.filter(x=>x.engaged===p.id).length===1)damage++;if(cmd.discard){assert(w.discard,'该武器没有弃掉能力。');discardAsset(s,p,a);bonus=2;damage=2;}}
   takeAction(s,p,'fight',{type:'startTest',test:{kind:'fight',label:'攻击',player:p.id,skill:'combat',difficulty:e.fight,enemy:e.uid,damage,weaponBonus:bonus}});break;}
  case 'evade':{const e=s.enemies.find(e=>e.uid===cmd.enemy);assert(e&&e.engaged===p.id,'只能闪避与你交战的敌人。');takeAction(s,p,'evade',{type:'startTest',test:{kind:'evade',label:'闪避',player:p.id,skill:'agility',difficulty:e.evade,enemy:e.uid}});break;}
  case 'engage':{const e=s.enemies.find(e=>e.uid===cmd.enemy);assert(e&&e.location===p.location&&e.engaged!==p.id,'没有可交战的目标。');takeAction(s,p,'engage',{type:'engageEnemy',player:p.id,enemy:e.uid});break;}
  case 'play':{const card=p.hand.find(x=>x.uid===cmd.card);assert(card,'手牌不存在。');const c=cards[card.id];assert(['asset','event'].includes(c.type),'技能牌只能投入检定。');assert(!p.threats.some(t=>t.id==='01165'),'刺耳之声禁止打出支援和事件。');if(c.effect==='clue')assert(loc(s,p.location).clues>0,'此地没有可发现的线索。');if(c.effect==='dynamite')assert(cmd.location===p.location||loc(s,p.location).links.includes(cmd.location),'爆破地点必须为所在地或相邻地点。');takeAction(s,p,'play',{type:'play',player:p.id,card:card.uid,location:cmd.location},{fast:c.fast,cost:c.cost});break;}
  case 'activate':{const a=getAsset(p,cmd.asset);assert(a,'支援不在场。');const c=cards[a.id];if(c.ability==='cop'){const e=s.enemies.find(e=>e.uid===cmd.enemy);assert(e&&e.location===p.location,'敌人不在此地。');discardAsset(s,p,a);prepend(s,{type:'harmEnemy',player:p.id,enemy:e.uid,count:1});}
   else if(c.ability==='heal'||c.ability==='medical'){const target=player(s,cmd.target||p.id);assert(target&&target.location===p.location&&!target.defeated&&!target.resigned,'治疗目标不合法。');const kind=c.ability==='medical'?'damage':cmd.kind;assert(['damage','horror'].includes(kind)&&target[kind]>0,'没有可治疗的伤害或恐惧。');if(c.ability==='heal'){assert(a.uses>0,'急救已耗尽。');a.uses--;takeAction(s,p,'activate',{type:'heal',player:target.id,kind});}else takeAction(s,p,'activate',{type:'startTest',test:{kind:'medical',label:'医学文献',player:p.id,skill:'intellect',difficulty:2,target:target.id}});}
   else if(c.ability==='returnGlass'){assert(loc(s,p.location).clues===0,'所在地仍有线索。');p.assets=p.assets.filter(x=>x.uid!==a.uid);p.hand.push(a);}
   else throw new Error('请通过调查、攻击或检定窗口使用该支援。');break;}
  case 'advanceAct':assert(s.act===0,'第二幕只能在回合结束时推进。');assert((p.clues||0)>=2*nplayers(s),`需要 ${2*nplayers(s)} 个线索。`);p.clues-=2*nplayers(s);prepend(s,{type:'advanceAct'});break;
  case 'parley':assert(p.location==='parlor'&&s.act===2&&!s.litaControlled,'此地没有可交涉的丽塔。');takeAction(s,p,'parley',{type:'startTest',test:{kind:'parley',label:'说服丽塔',player:p.id,skill:'intellect',difficulty:4}});break;
  case 'resign':assert(p.location==='parlor'&&s.act===2,'必须在已开放的客厅才能撤退。');takeAction(s,p,'resign',{type:'resign',player:p.id});break;
  case 'endTurn':if(p.threats.some(t=>t.id==='01164'))prepend(s,{type:'startTest',test:{kind:'fear',label:'摆脱恐惧',player:p.id,skill:'willpower',difficulty:3}},{type:'endTurn',player:p.id});else endTurn(s,p);break;
  default:throw new Error('不支持的行动。');
  }
 }
 // Include weapon modifiers in the breakdown after the test has been created.
 pump(s);if(s.test&&s.test.weaponBonus&&!s.test.weaponApplied){s.test.base+=s.test.weaponBonus;s.test.sources.push({label:'武器能力',value:s.test.weaponBonus});s.test.weaponApplied=true;}
 s.revision++;validateState(s);return s;
}
export function legalAction(state,cmd){try{command(state,cmd);return {ok:true,reason:''};}catch(e){return {ok:false,reason:e.message};}}
export function validateState(s){assert(s?.version===SAVE_VERSION,'不支持的存档版本。');assert(s.scenario==='gathering','存档剧本尚不支持。');assert(Array.isArray(s.players)&&s.players.length===1,'当前版本只支持单调查员。');
 const safeId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x);
 const integer=(x,min=0,max=100000)=>Number.isInteger(x)&&x>=min&&x<=max;
 assert(['mythos','investigation','enemy','upkeep','between','resolution'].includes(s.phase),'阶段无效。');
 assert(integer(s.round,1)&&integer(s.sequence,1)&&integer(s.revision),'回合或版本计数无效。');
 assert(s.campaign&&Array.isArray(s.campaign.notes)&&s.campaign.notes.every(x=>typeof x==='string')&&Array.isArray(s.campaign.results),'战役日志无效。');
 assert(s.pending===null||s.pending&&['choice','mulligan','nextRound'].includes(s.pending.kind),'待结算选择无效。');
 if(s.pending?.kind==='choice')assert(Array.isArray(s.pending.options)&&s.pending.options.length>0&&s.pending.options.length<200&&s.pending.options.every(x=>typeof x.label==='string'&&x.task&&typeof x.task.type==='string'),'结算选项无效。');
 if(s.test){assert(['willpower','intellect','combat','agility'].includes(s.test.skill)&&['commit','revealed'].includes(s.test.stage),'技能检定结构无效。');for(const k of ['base','boost','difficulty'])assert(integer(s.test[k],0,1000),'检定数值无效。');assert(Array.isArray(s.test.committed)&&Array.isArray(s.test.sources)&&s.test.sources.every(x=>typeof x.label==='string'&&integer(x.value,-1000,1000)),'检定来源无效。');if(s.test.stage==='revealed')assert(integer(s.test.total,0,1000)&&integer(s.test.modifier,-1000,1000)&&typeof s.test.success==='boolean','标记结果无效。');}
assert(Array.isArray(s.bag)&&s.bag.length>0&&s.bag.length<=100,'混乱袋无效。');assert(s.bag.every(x=>Number.isInteger(x)&&Math.abs(x)<=20||['skull','cultist','tablet','elder','fail'].includes(x)),'混乱标记无效。');assert(Array.isArray(s.queue)&&Array.isArray(s.log),'存档结构不完整。');assert(Number.isInteger(s.rng)&&s.rng>0,'随机状态无效。');assert(Number.isInteger(s.act)&&s.act>=0&&s.act<=2,'场景阶段无效。');assert(Number.isInteger(s.agenda)&&s.agenda>=0&&s.agenda<=2,'密谋阶段无效。');assert(s.locations&&Array.isArray(s.enemies),'地图结构无效。');const uids=new Set();
 for(const p of s.players){assert(p.id==='p1'&&p.investigatorId==='01001','调查员尚不支持。');for(const k of ['health','sanity','willpower','intellect','combat','agility'])assert(p[k]===investigator[k],'调查员基础属性无效。');assert(p.clues===undefined||integer(p.clues),'线索无效。');assert(p.trauma&&['physical','mental'].every(k=>Number.isInteger(p.trauma[k])&&p.trauma[k]>=0),'创伤数据无效。');for(const key of ['actions','resources','damage','horror','xp'])assert(Number.isInteger(p[key])&&p[key]>=0,`${key} 数值无效。`);assert(Array.isArray(p.threats)&&p.threats.every(x=>['01007','01164','01165'].includes(x.id)&&safeId(x.uid)&&(x.clues===undefined||integer(x.clues))),'威胁区无效。');for(const area of ['hand','deck','discard','assets']){assert(Array.isArray(p[area]),`缺少 ${area} 区域。`);for(const c of p[area]){assert(cards[c.id]&&safeId(c.uid),'存档含未知卡牌或无效标识。');for(const k of ['uses','damage','horror'])assert(c[k]===undefined||integer(c[k]),'卡牌数值无效。');assert(!uids.has(c.uid),'卡牌在多个区域重复出现。');uids.add(c.uid);}}assert(s.result||s.locations[p.location],'调查员地点不存在。');}
 for(const [id,l] of Object.entries(s.locations)){assert(locations[id]&&l.id===id&&l.name===locations[id].name&&integer(l.clues)&&integer(l.shroud,0,100)&&Array.isArray(l.links)&&l.links.every(x=>locations[x]),'地点数据无效。');}for(const e of s.enemies){assert(enemies[e.id]&&safeId(e.uid)&&e.name===enemies[e.id].name&&s.locations[e.location]&&integer(e.health,1,1000)&&integer(e.damageTaken)&&integer(e.damage)&&integer(e.horror),'敌人数据无效。');}
 if(s.test)for(const x of s.test.committed){assert(x.player==='p1'&&cards[x.card.id]&&safeId(x.card.uid)&&!uids.has(x.card.uid),'投入区卡牌重复或未知。');uids.add(x.card.uid);}
 return true;
}
export function exportSave(s){validateState(s);return JSON.stringify({format:'arkham-archive',version:SAVE_VERSION,savedAt:new Date().toISOString(),state:s},null,2);}
export function importSave(text){assert(typeof text==='string'&&text.length<5_000_000,'存档过大。');const data=JSON.parse(text);assert(data.format==='arkham-archive'&&data.version===SAVE_VERSION,'不支持的存档格式或版本。');validateState(data.state);return data.state;}
export function currentPlayer(s){return player(s);}
export function modifyBag(s,tokens){assert(!s.test&&!s.pending&&!s.result,'先完成当前结算。');const next=clone(s);next.bag=tokens;validateState(next);log(next,`手动裁定：混乱袋改为 ${tokens.map(t=>tokenNames[t]||t).join('、')}。`,'手动裁定');next.revision++;return next;}
export function upgrade(s,removeId,addId){assert(s.result,'剧本结束后才能升级。');const next=clone(s),p=next.players[0],old=cards[removeId],add=cards[addId];assert(old&&add&&!add.signature&&!add.story&&!add.basic,'不能升级为该卡。');const index=p.deckList.indexOf(removeId);assert(index>=0,'原卡不在牌组。');const cost=Math.max(1,(add.base||add.id)===(old.base||old.id)?add.level-old.level:add.level);assert(p.xp>=cost,'经验不足。');p.deckList[index]=addId;assert(validateDeck(p.deckList,{levelBudget:999}).length===0,'升级后牌组不合法。');p.xp-=cost;log(next,`花费 ${cost} 经验，将 ${old.name} 替换为 ${add.name}。`,'战役升级');return next;}
