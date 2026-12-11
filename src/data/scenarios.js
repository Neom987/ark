export const campaignManifest = [
 {id:'notz',name:'狂热之夜',en:'Night of the Zealot',scenarios:[
  {id:'gathering',name:'聚集',status:'partial',note:'可游玩规则开发版；尚未通过完整卡牌、规则和战役验收。'},
  {id:'midnight',name:'午夜假面',status:'unimplemented'},
  {id:'devourer',name:'吞噬者之下',status:'unimplemented'}]},
 {id:'dunwich',name:'敦威治遗产',en:'The Dunwich Legacy',scenarios:[
  ['extracurricular','课外活动'],['house','赌场惊魂'],['museum','米斯卡塔尼克博物馆'],['essex','艾塞克斯特快'],['blood','血染祭坛'],['unseen','无形之物'],['doom','毁灭之地'],['lost','迷失时空']
 ].map(([id,name])=>({id,name,status:'unimplemented'}))}
];
export const locations={
 study:{id:'study',card:'01111',name:'书房',shroud:2,clues:2,x:0,y:0,links:[],revealed:true,description:'门消失了。先搜集足够线索，找出离开书房的方法。'},
 hallway:{id:'hallway',card:'01112',name:'走廊',shroud:1,clues:0,x:0,y:0,links:['attic','cellar','parlor'],revealed:true,description:'楼上传来拖曳声。黑色屏障仍封住客厅。'},
 attic:{id:'attic',card:'01113',name:'阁楼',shroud:1,clues:2,x:-1,y:-1,links:['hallway'],entry:'horror',victory:1,description:'房梁下的阴影没有随着灯光移动。进入时受到 1 恐惧。'},
 cellar:{id:'cellar',card:'01114',name:'地窖',shroud:4,clues:2,x:-1,y:1,links:['hallway'],entry:'damage',victory:1,description:'寒意从阶梯深处涌来。进入时受到 1 伤害。'},
 parlor:{id:'parlor',card:'01115',name:'客厅',shroud:2,clues:0,x:1,y:0,links:['hallway'],blocked:true,description:'屏障后有一位陌生人。解除屏障后可以进入、交涉或撤退。'}
};
export const enemies={
 '01116':{name:'食尸鬼祭司',fight:4,evade:4,health:5,perPlayer:true,damage:2,horror:2,hunter:true,retaliate:true,ghoul:true,monster:true,victory:2,prey:'combat'},
 '01118':{name:'食肉者',fight:4,evade:1,health:4,damage:1,horror:2,spawn:'attic',ghoul:true,monster:true,victory:1},
 '01119':{name:'寒冰食尸鬼',fight:3,evade:4,health:4,damage:2,horror:1,spawn:'cellar',ghoul:true,monster:true,victory:1},
 '01159':{name:'鼠群',fight:1,evade:3,health:1,damage:1,horror:0,hunter:true},
 '01160':{name:'食尸鬼喽啰',fight:2,evade:2,health:2,damage:1,horror:1,ghoul:true,monster:true},
 '01161':{name:'贪婪食尸鬼',fight:3,evade:3,health:3,damage:1,horror:1,ghoul:true,monster:true,prey:'health'}
};
export const encounterCounts={'01118':1,'01119':1,'01159':3,'01160':3,'01161':1,'01162':3,'01163':3,'01164':2,'01165':2,'01166':3,'01167':2,'01168':2};
export const encounterNames={'01162':'攫取之手','01163':'腐烂残骸','01164':'恐惧缠身','01165':'刺耳之声','01166':'远古邪恶','01167':'墓穴寒意','01168':'遮蔽迷雾'};
export const agendas=[{name:'发生了什么？',threshold:3},{name:'食尸鬼崛起',threshold:7},{name:'它们要逃出来了！',threshold:10}];
export const acts=[{name:'受困',clues:2,hint:'全队支付每位调查员 2 个线索，离开书房。'},{name:'屏障',clues:3,hint:'回合结束时，走廊内的调查员可支付每人 3 个线索。'},{name:'你做了什么？',hint:'击败食尸鬼祭司；也可从客厅撤退。'}];
export const bags={easy:[1,1,0,0,0,-1,-1,-1,-2,-2,'skull','skull','cultist','tablet','elder','fail'],standard:[1,0,0,-1,-1,-1,-2,-2,-3,-4,'skull','skull','cultist','tablet','elder','fail']};
export const tokenNames={skull:'骷髅',cultist:'异教徒',tablet:'石板',elder:'长老印记',fail:'自动失败'};
