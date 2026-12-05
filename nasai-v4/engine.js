(function(root){
'use strict';
// 설정은 초기 실험용 가설이며 실제 선호 확률이 아니다.
const CONFIG={temperature:5,flavor:4,texture:4,mismatch:-3,body:1,mood:.2,novel:1.1,treat:1,repeatBand:.45};
const Q=[
 {id:'mood',kind:'심리·감정',title:'오늘의 장면을 살짝 바꾼다면?',a:['편안하게 쉬어 갈래요','comfort'],b:['기분을 환기하고 싶어요','change']},
 {id:'novel',kind:'심리·감정',title:'메뉴 탐정이 어떤 파일을 열까요?',a:['익숙한 단골 파일','familiar'],b:['아는데 잊고 있던 메뉴 파일','novel']},
 {id:'treat',kind:'심리·감정',title:'오늘의 한 끼에 붙일 리본은?',a:['평소와 같은 선택','ordinary'],b:['나를 위한 작은 사치','treat']},
 {id:'hunger',kind:'신체·상황',title:'배 속에서 보내온 신호는?',a:['든든하게 채우고 싶어요','filling'],b:['가볍게 먹고 싶어요','light']},
 {id:'purpose',kind:'신체·상황',title:'이번 음식의 역할은?',a:['제대로 한 끼','meal'],b:['간식이나 디저트','snack']},
 {id:'temp',kind:'음식·감각',title:'첫 입의 온도를 고른다면?',a:['따끈따끈 후우','warm'],b:['차갑고 시원하게','cold']},
 {id:'flavor',kind:'음식·감각',title:'입안의 방향키는 어디로?',a:['짭짤하거나 고소하게','savory'],b:['달콤한 쪽으로','sweet']},
 {id:'texture',kind:'음식·감각',title:'한 입의 소리, 무엇이 끌려요?',a:['바삭바삭','crisp'],b:['쫄깃쫄깃','chewy']}
];
function questions(a){return Q.map(q=>q.id==='novel'&&a.mood==='change'?{...q,title:'기분 전환의 방향은 어디일까요?'}:q.id==='texture'&&a.temp==='cold'?{...q,title:'시원한 한 입의 식감은?'}:q)}
function needsClarify(a){return a.purpose==='meal'&&a.flavor==='sweet'&&!a.priority}
function classify(f){const x=f.texture||'',t=f.taste||'',temp=f.temp||'';return {cold:temp.includes('차가움'),warm:/뜨거움|따뜻함/.test(temp),sweet:t.includes('단맛'),savory:/짭짤|고소함|감칠맛/.test(t),crisp:/바삭/.test(x),chewy:/쫄깃|탱글|탄력/.test(x),light:(f.fullness||'').startsWith('가벼움'),filling:/높음/.test(f.fullness||''),popular:(f.familiar||'').startsWith('C:'),fresh:(f.freshness||'').startsWith('C:'),special:(f.special||'').startsWith('C:')};}
function categoryAllowed(f,a){const small=f.category==='디저트·베이커리'||f.category==='편의점·간편식'&&classify(f).light||f.category==='분식·간식'&&classify(f).light; if(a.priority==='sweet')return true;if(a.purpose==='meal')return !small; if(a.purpose==='snack')return small||f.category==='분식·간식';return true}
function score(f,a){const t=classify(f),c=[]; const add=(key,value)=>{if(value)c.push({key,value})};
 for(const [field,w] of [['temp',CONFIG.temperature],['flavor',CONFIG.flavor],['texture',CONFIG.texture]]){const val=a[field];if(!val)continue;const yes=t[val],opposite=field==='temp'?(val==='cold'?'warm':'cold'):field==='flavor'?(val==='sweet'?'savory':'sweet'):(val==='crisp'?'chewy':'crisp');if(yes)add(field,field==='texture'&&a.extra==='texture'?w+1:w);else if(t[opposite])add(field,CONFIG.mismatch)}
 if(a.hunger==='filling'&&t.filling||a.hunger==='light'&&t.light)add('hunger',CONFIG.body);
 if(a.mood==='comfort'&&t.popular)add('mood',CONFIG.mood);
 if(a.novel==='novel'&&t.popular&&t.fresh)add('novel',CONFIG.novel);
 if(a.novel==='familiar'&&t.popular)add('familiar',CONFIG.novel);
 if(a.treat==='treat'&&t.special)add('treat',CONFIG.treat);
 return {score:c.reduce((s,x)=>s+x.value,0),contributions:c};}
function hash(s){let x=2166136261;for(let i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);return x>>>0}
function ranked(foods,a,recent=[],excluded=[]){let candidates=foods.filter(f=>categoryAllowed(f,a)&&!excluded.includes(f.id));
 // 직접 선택한 온도에 맞는 가설이 존재하면 반대 온도만 가진 후보를 제외한다.
 if(a.temp){const compatible=candidates.filter(f=>{const t=classify(f);return t[a.temp]});if(compatible.length)candidates=candidates.filter(f=>{const t=classify(f);return t[a.temp]||(!t.cold&&!t.warm)})}
 let list=candidates.map(f=>({food:f,...score(f,a)})).sort((x,y)=>y.score-x.score||hash(JSON.stringify(a)+x.food.id)-hash(JSON.stringify(a)+y.food.id));
 if(list.length&&recent.length){const top=list[0].score,band=list.filter(x=>x.score>=top-CONFIG.repeatBand),rest=list.filter(x=>x.score<top-CONFIG.repeatBand);band.sort((x,y)=>(recent.includes(x.food.id)?1:0)-(recent.includes(y.food.id)?1:0)||y.score-x.score||hash(JSON.stringify(a)+x.food.id)-hash(JSON.stringify(a)+y.food.id));list=[...band,...rest]}
 return list}
const api={CONFIG,questions,needsClarify,classify,categoryAllowed,score,ranked};if(typeof module!=='undefined')module.exports=api;else root.NASAI_ENGINE=api;
})(typeof window==='undefined'?globalThis:window);
