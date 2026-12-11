// Independently written mechanical summaries; no original illustrations or narrative.
const C = (id,name,type,cost,icons,extra={}) => ({id,name,type,cost,icons,level:0,faction:'neutral',...extra});
export const cards = Object.fromEntries([
 C('01006','罗兰的 .38 左轮','asset',3,{combat:1,agility:1,wild:1},{faction:'guardian',signature:true,slots:['hand'],ammo:4,weapon:{bonus:1,clueBonus:3,damage:2}}),
 C('01007','掩盖真相','weakness',0,{}, {signature:true}),
 C('01016','.45 自动手枪','asset',4,{agility:1},{faction:'guardian',slots:['hand'],ammo:4,weapon:{bonus:1,damage:2}}),
 C('01017','体能训练','asset',2,{willpower:1,combat:1},{faction:'guardian',pump:['willpower','combat']}),
 C('01018','巡警','asset',4,{combat:1},{faction:'guardian',slots:['ally'],health:2,sanity:2,combat:1,ability:'cop'}),
 C('01019','急救','asset',2,{willpower:1},{faction:'guardian',supplies:3,ability:'heal'}),
 C('01020','砍刀','asset',3,{combat:1},{faction:'guardian',slots:['hand'],weapon:{bonus:1,damage:1,machete:true}}),
 C('01024','炸药爆破','event',5,{willpower:1},{faction:'guardian',effect:'dynamite'}),
 C('01025','恶意重击','skill',0,{combat:1},{faction:'guardian',success:'damage'}),
 C('01030','放大镜','asset',1,{intellect:1},{faction:'seeker',slots:['hand'],fast:true,investigate:1}),
 C('01033','米兰·克里斯托弗博士','asset',4,{intellect:1},{faction:'seeker',slots:['ally'],health:1,sanity:2,intellect:1,reaction:'milan',unique:true}),
 C('01034','高度警觉','asset',2,{intellect:1,agility:1},{faction:'seeker',pump:['intellect','agility']}),
 C('01035','医学文献','asset',2,{combat:1},{faction:'seeker',slots:['hand'],ability:'medical'}),
 C('01037','灵光一现','event',2,{intellect:2},{faction:'seeker',fast:true,effect:'clue'}),
 C('01039','推理','skill',0,{intellect:1},{faction:'seeker',success:'clue'}),
 C('01040','放大镜 · 1级','asset',0,{intellect:1},{faction:'seeker',level:1,slots:['hand'],fast:true,investigate:1,ability:'returnGlass',base:'01030'}),
 C('01086','小刀','asset',1,{combat:1},{slots:['hand'],weapon:{bonus:1,damage:1,discard:true}}),
 C('01087','手电筒','asset',2,{intellect:1},{slots:['hand'],supplies:3,ability:'flashlight'}),
 C('01088','应急物资','event',0,{}, {effect:'resources'}),
 C('01089','勇气','skill',0,{willpower:2},{success:'draw',maxPerTest:1}),
 C('01090','感知','skill',0,{intellect:2},{success:'draw',maxPerTest:1}),
 C('01091','压倒','skill',0,{combat:2},{success:'draw',maxPerTest:1}),
 C('01092','手法灵巧','skill',0,{agility:2},{success:'draw',maxPerTest:1}),
 C('01093','意外的勇气','skill',0,{wild:2}),
 C('01097','偏执','weakness',0,{}, {basic:true}),
 C('01117','丽塔·钱德勒','asset',0,{}, {story:true,slots:['ally'],health:3,sanity:3,unique:true})
].map(c=>[c.id,c]));
export const summaries = {
 '01006':'4 发弹药。攻击消耗 1 发：战力 +1、伤害 2；若所在地有线索，改为战力 +3。',
 '01007':'入场时放置 3 个线索。发现线索时可改为移除本卡线索。剧本结束仍有线索：获得 1 精神创伤。',
 '01016':'4 发弹药。攻击消耗 1 发：战力 +1，伤害 2。',
 '01017':'检定的玩家窗口内可支付资源，每支付 1 点，意志或战力 +1。',
 '01018':'战力 +1。可弃掉巡警，对同地敌人造成 1 伤害。',
 '01019':'3 次使用。消耗 1 行动及 1 次使用，治疗同地调查员 1 伤害或 1 恐惧。',
 '01020':'攻击战力 +1。若目标是唯一与你交战的敌人，伤害 +1。',
 '01024':'选择所在地或相邻地点，对该地每名敌人和调查员造成 3 伤害；仍会引发借机攻击。',
 '01025':'投入攻击检定且成功时，伤害 +1。',
 '01030':'快速。调查检定中智力 +1，占用一只手。',
 '01033':'智力 +1。成功调查后可获得 1 资源（采用未禁忌基础版能力）。',
 '01034':'检定的玩家窗口内可支付资源，每支付 1 点，智力或敏捷 +1。',
 '01035':'消耗 1 行动，对同地调查员进行智力 (2) 检定：成功治疗 1 伤害；失败使其受到 1 伤害。',
 '01037':'快速。在所在地发现 1 个线索，无需检定。',
 '01039':'投入调查检定且成功时，额外发现 1 个线索。',
 '01040':'快速。调查时智力 +1。所在地没有线索时，可免费收回手牌。',
 '01086':'攻击战力 +1；也可弃掉小刀，改为战力 +2、伤害 2。',
 '01087':'3 次使用。调查时消耗 1 次使用，该次调查隐蔽值 −2。',
 '01088':'获得 3 资源。',
 '01089':'投入时提供 2 意志；成功后抽 1 牌。每次检定最多投入 1 张本卡。',
 '01090':'投入时提供 2 智力；成功后抽 1 牌。每次检定最多投入 1 张本卡。',
 '01091':'投入时提供 2 战力；成功后抽 1 牌。每次检定最多投入 1 张本卡。',
 '01092':'投入时提供 2 敏捷；成功后抽 1 牌。每次检定最多投入 1 张本卡。',
 '01093':'投入时提供 2 万能图标。',
 '01097':'抽到时失去全部资源。',
 '01117':'同地调查员战力 +1。成功攻击怪物时，可使该次伤害 +1。'
};
export const investigator = {id:'01001',name:'罗兰·班克斯',subtitle:'联邦调查员',faction:'guardian',willpower:3,intellect:3,combat:4,agility:2,health:9,sanity:5,deckSize:30};
export const starterDeck = ['01016','01017','01018','01019','01020','01025','01030','01033','01037','01039','01086','01087','01088','01090','01093'].flatMap(x=>[x,x]);
export function validateDeck(ids, {levelBudget=0}={}) {
 const errors=[];
 if(!Array.isArray(ids)||ids.some(x=>typeof x!=='string')) return ['牌组必须是卡牌 ID 数组。'];
 if(ids.length!==30) errors.push(`常规牌组需 30 张，目前 ${ids.length} 张。`);
 const counts={}; let xp=0;
 for(const id of ids){const c=cards[id]; if(!c||c.signature||c.basic||c.story){errors.push(`不可选卡牌：${id}`);continue;}
  if(!['guardian','seeker','neutral'].includes(c.faction)||(c.faction==='seeker'&&c.level>2)) errors.push(`${c.name} 超出罗兰的构筑范围。`);
  const key=c.base||id;counts[key]=(counts[key]||0)+1;xp+=c.level;
 }
 for(const [id,n] of Object.entries(counts)) if(n>2) errors.push(`${cards[id]?.name||id} 同名最多 2 张。`);
 if(xp>levelBudget) errors.push(`等级合计 ${xp} 超出当前许可 ${levelBudget}。`);
 return [...new Set(errors)];
}
