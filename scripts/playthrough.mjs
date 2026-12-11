import {createGame,command,legalAction,currentPlayer} from '../src/engine/game.js';
import {cards} from '../src/data/cards.js';
export function playthrough(seed=42,{difficulty='easy',limit=2500,trace=null}={}){
 let s=createGame({seed,difficulty}),commands=0,visitedAttic=false;
 const dispatch=c=>{s=command(s,c);commands++;if(trace)trace.push(structuredClone(c));};
 while(!s.result&&commands<limit){const p=currentPlayer(s);
  if(s.pending){const q=s.pending;
   if(q.kind==='mulligan'){dispatch({type:'mulligan',cards:p.hand.filter(c=>['01017','01019','01025','01039','01086','01090','01093'].includes(c.id)).map(c=>c.uid)});continue;}
   if(q.kind==='nextRound'){dispatch({type:'nextRound'});continue;}
   if(q.kind==='choice'){let i=0;if(q.damagePrompt){const ai=q.options.findIndex(x=>x.task.target!=='self');if(ai>=0)i=ai;}
    if(q.title.startsWith('掩盖'))i=0;
    if(q.title.includes('整理')||q.title.includes('手牌上限')){const ai=q.options.findIndex(x=>['01017','01019','01086'].includes(p.hand.find(c=>c.uid===x.task.card)?.id));if(ai>=0)i=ai;}
    dispatch({type:'choose',index:i});continue;}
  }
  if(s.test){if(s.test.stage==='revealed'){dispatch({type:'resolveTest'});continue;}const t=s.test;const target=t.difficulty+2;
   const value=t.base+t.boost+t.committed.reduce((n,x)=>n+(cards[x.card.id].icons[t.skill]||0)+(cards[x.card.id].icons.wild||0),0);
   const candidates=p.hand.filter(c=>legalAction(s,{type:'commit',card:c.uid}).ok).sort((a,b)=>(cards[b.id].type==='skill')-(cards[a.id].type==='skill'));
   if(value<target&&candidates.length){dispatch({type:'commit',card:candidates[0].uid});continue;}
   dispatch({type:'reveal'});continue;
  }
  const acts=[];
  const enemy=s.enemies.find(e=>e.location===p.location&&e.ready);
  const weapons=p.assets.filter(a=>cards[a.id].weapon&&(!cards[a.id].ammo||a.uses>0));
  const play=id=>{const c=p.hand.find(c=>c.id===id);if(c)acts.push({type:'play',card:c.uid});};
  if(enemy){if(!weapons.length){play('01016');play('01006');play('01020');}acts.push({type:'fight',enemy:enemy.uid,asset:weapons[0]?.uid});}
  else {
   if(!p.assets.some(a=>a.id==='01030'))play('01030');
   if(s.act===0&&(p.clues||0)>=2)acts.push({type:'advanceAct'});
   if(s.act===2){if(!weapons.length){play('01016');play('01006');play('01020');}if(p.location!=='hallway')acts.push({type:'move',location:'hallway'});else{const priest=s.enemies.find(e=>e.id==='01116');if(priest&&priest.location!==p.location)acts.push({type:'move',location:priest.location});}}
   if(s.act===1){if((p.clues||0)>=3){if(p.location!=='hallway')acts.push({type:'move',location:'hallway'});else acts.push({type:'endTurn'});}
    else if(s.locations[p.location].clues>0){const flash=p.assets.find(a=>a.id==='01087'&&a.uses);acts.push({type:'investigate',asset:flash?.uid});}
    else if(p.location==='hallway'){const destination=s.locations.attic.clues>0?'attic':'cellar';acts.push({type:'move',location:destination});}else acts.push({type:'move',location:'hallway'});
   }
   if(s.act===0)acts.push({type:'investigate'});
   if(!weapons.length){play('01016');play('01020');play('01006');}
   if(p.resources<4)play('01088');
   if(!p.assets.some(a=>cards[a.id].slots?.includes('ally'))){play('01018');play('01033');}
   if(!p.assets.some(a=>a.id==='01087'))play('01087');
   acts.push({type:'resource'});
  }
  acts.push({type:'endTurn'});
  const c=acts.find(c=>legalAction(s,c).ok);if(!c)throw new Error(`stalled at ${seed} ${s.round}`);dispatch(c);
 }
 return {state:s,commands,finished:!!s.result};
}
if(process.argv[1]?.endsWith('/playthrough.mjs')){
 const rows=[];for(let seed=1;seed<=20;seed++){const r=playthrough(seed);rows.push({seed,finished:r.finished,resolution:r.state.result?.resolution,round:r.state.round,commands:r.commands});}
 console.log(JSON.stringify(rows,null,2));
}
