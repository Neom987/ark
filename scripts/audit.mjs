import {readFile,writeFile,mkdir} from 'node:fs/promises';import {cards} from '../src/data/cards.js';import {campaignManifest} from '../src/data/scenarios.js';
const catalog=JSON.parse(await readFile(new URL('../src/data/catalog.json',import.meta.url),'utf8'));
await mkdir('docs',{recursive:true});
const rows=catalog.cards.map(c=>({id:c.code,name:c.name,type:c.type_code,pack:c.pack_code,effect:cards[c.code]?'partial':'unimplemented',tested:'not individually certified; see TEST-REPORT.md'}));
await writeFile('docs/card-progress.csv','id,name,type,pack,effect,tested\n'+rows.map(c=>Object.values(c).map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\n'));
await writeFile('docs/scenario-progress.json',JSON.stringify(campaignManifest,null,2));
console.log(JSON.stringify({catalog:rows.length,effectDefinitions:Object.keys(cards).length,unimplemented:rows.filter(c=>c.effect==='unimplemented').length,scenarios:11,playablePartial:1,completeCampaigns:0},null,2));
