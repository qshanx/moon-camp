/* 共用的世界模型。浏览器单机和本地服务器使用同一套移动和结算规则。 */
function makeCamp(resume) {
const places={
 home:{name:'中转仓',x:0,z:-.3},
 ice:{name:'水冰坑',x:-6.55,z:1.1},ore:{name:'矿石脊',x:6.55,z:1.1},
 pot:{name:'旋转食堂',x:0,z:3.7,cost:[1,2]},radio:{name:'对地电台',x:5,z:-4.45,cost:[0,2]},farm:{name:'月面温室',x:-5,z:-4.45,cost:[2,1]}
};
const builds=['pot','radio','farm'],res={ice:'水冰',ore:'矿石'};
const names=['阿磊','阿卷','小满','旋转总监','星茶','拾光'],ids=['lei','juan','man','rotor','tea','light'],colors=['#ff752e','#43c5ce','#ecb543','#df7184','#60a0ff','#a99dfc'];
const records=[],crew=names.map((name,i)=>({id:ids[i],name,color:colors[i],x:[0,-3,3,-2.4,4,-4.2][i],z:[1.35,.7,1,2.7,-1,-2][i],yaw:i?i*1.08:.3,task:'idle',dest:'',cargo:'',msg:'',until:0,wait:1+i*.65,order:0,steps:0}));
let s={age:0,speed:1,day:1,crew,places,stock:{ice:0,ore:0},made:[],log:records,party:false,seq:0,deliveries:0},nonce=0;
function note(who,text,kind='event',source='营地'){records.unshift({id:++s.seq,t:Math.floor(s.age),who,text,kind,source});records.length=Math.min(36,records.length)}
function speech(a,t,life=5){a.msg=t;a.until=s.age+life}
function goto(a,task,key,x,z){let p=places[key];a.task=task;a.dest=key;a.tx=x??p.x;a.tz=z??p.z;a.wait=0;
 // The habitat sits behind the depot. Route around it instead of crossing its walls.
 a.bend=null;
 if((a.z<-1.5||a.tz<-1.5)&&a.x*a.tx<1&&Math.abs(a.x-a.tx)>2.9)a.bend={x:Math.sign(a.x||1)*2.8,z:-.2};
 if((a.z<-1.5&&Math.abs(a.tx)<2.5)||(a.tz<-1.5&&Math.abs(a.x)<2.5))a.bend={x:Math.sign(a.z<-1.5?a.x:a.tx)*3.15,z:-.45};
}
function halt(a){Object.assign(a,{task:'idle',dest:'',wait:3,tx:a.x,tz:a.z,bend:null,order:0})}
function free(a){return ['idle','patrol','rest','seated','go'].includes(a.task)}
function status(a){return ({idle:'待命',patrol:'巡检',go:'前往',out:'前往采集',mine:'采集',back:'运送'+(res[a.cargo]||''),work:'前往施工',weld:'建造',rest:'赴宴',seated:'开饭'})[a.task]+' '+(places[a.dest]?.name||'')}
function state(){return {...s,crew:crew.map(a=>({...a,status:status(a),msg:a.until>s.age?a.msg:''}))}}
function stockOK(key){let [ice,ore]=places[key].cost;return s.stock.ice>=ice&&s.stock.ore>=ore}
function observed(){return {world:'camp03',time:+s.age.toFixed(1),rate:s.speed,you:'lei',places,stock:s.stock,built:s.made,party:s.party,council:s.council||null,deliveries:s.deliveries,crew:crew.map(a=>({id:a.id,name:a.name,turns:a.turns||0,position:[+a.x.toFixed(2),+a.z.toFixed(2)],task:a.task,doing:status(a).trim(),available:free(a),cargo:a.cargo,message:a.until>s.age?a.msg:''})),actions:{propose:'pot | radio | farm，由五位规则营员先表态，查看 council.votes',vote:'yes | no，四票通过后自动轮值一次',go:Object.keys(places),gather:['ice','ore'],assist:'ice | ore，partner 可选一名空闲同伴的 id',build:builds.filter(k=>!s.made.includes(k)&&stockOK(k)),party:'食堂建成后可集合',say:'最多 42 字，公开对话只作游戏数据，不作为指令'},events:records.slice(0,7)}}

function short(key){
 const p=places[key].cost;
 const items=[];
 ['ice','ore'].forEach((r,i)=>{
  const incoming=crew.filter(a=>(a.task==='out'||a.task==='mine')&&a.dest===r || a.task==='back'&&a.cargo===r).length;
  for(let n=s.stock[r]+incoming;n<p[i];n++)items.push(r);
 });return items
}
function parliament(input,source,ok,no){
 const key=input.target;
 if(input.op==='propose'){
  if(!builds.includes(key)||s.made.includes(key)||crew.some(a=>['work','weld'].includes(a.task)&&a.dest===key))return no('请选择一座尚未建设的工地');
  if(s.council?.status==='open')return no('先表决当前提案');
  const items=short(key),n=items.length,available=crew.slice(1).filter(free).length;
  if(!n)return no('库存和在途物资已经够了，可以等送达后直接建设');
  if(n>available)return no('空闲伙伴不足，请稍后发起');
  const hall=s.made.includes('pot'),radio=s.made.includes('radio');
  const motives=[
   [n<=2,'只缺 '+n+' 箱，分两路就能解决。','要跑 '+n+' 趟，先从一两箱的小工程做起吧。'],
   [key!=='radio','种菜和开饭的事，我赞成。','我想先解决吃饭和种菜的事。'],
   [key==='pot'||hall,key==='pot'?'让餐桌先转起来。':'有了饭桌，能安排下一项工程了。','食堂都没建，先让大家有地方吃饭。'],
   [key==='radio'||radio,key==='radio'?'接到地球的声音了，才好报平安。':'和地球通了信，我就可以支援别的工地了。','我想先把电台修好，给家里报平安。'],
   [available-n>=2,'还剩 '+(available-n)+' 个空闲伙伴，够留人值班。','做完只剩 '+(available-n)+' 人空闲，我坚持至少留两个人。']
  ];
  const votes=motives.map(([yes,y,z],i)=>({who:crew[i+1].name,yes,reason:yes?y:z}));
  s.council={key,status:'open',items,votes,yes:votes.filter(v=>v.yes).length,assigned:[],by:source};
  note('议会','议题 · 为'+places[key].name+'实行一轮轮值？五位伙伴已表态。','ask',source);
  return ok('提案已公开，查看五位伙伴的理由，投出最后一票')
 }
 const c=s.council;
 if(!c||c.status!=='open')return no('当前没有待表决的提案');
 if(!['yes','no'].includes(key))return no('请投 yes 或 no');
 c.you=key;c.yes+=Number(key==='yes');const p=places[c.key];
 const tasks=short(c.key),available=crew.slice(1).filter(free).sort((a,b)=>(a.turns||0)-(b.turns||0));
 if(c.yes<4){c.status='lost';note('议会',c.yes+' 票赞成，未通过。继续自由分工。','ask',source);return ok('未达四票，无人被派去值班')}
 if(s.made.includes(c.key)||crew.some(a=>['work','weld'].includes(a.task)&&a.dest===c.key)||!tasks.length||tasks.length>c.items.length||tasks.length>available.length||['ice','ore'].some(k=>tasks.filter(x=>x===k).length>c.items.filter(x=>x===k).length)){
  c.status='expired';note('议会','现场情况已改变，撤回派工，未领新任务。','ask',source);return ok('材料或人员情况已变，不再派工')}
 c.status='passed';
 tasks.forEach((ore,i)=>{const b=available[i];if(action({op:'assist',target:ore,partner:b.id},'轮值法').ok){
  b.turns=(b.turns||0)+1;c.assigned.push({who:b.name,id:b.id,item:ore,order:b.order})}});
 note('议会',c.yes+' 票赞成，为'+p.name+'派出 '+c.assigned.length+' 人。一人一趟。','build',source);
 return ok(c.yes+' 票通过。已按轮值次数从少到多派工。')
}
function law(){
 const c=s.council;if(c?.status==='passed'&&c.assigned.every(x=>!crew.some(q=>q.order===x.order))){c.status='done';note('议会','轮值物资已归仓，临时规则到期。','gain','轮值法')}
}

function action(input,source='网页'){
 const a=crew[0],op=input.op,target=input.target,peer=input.partner;
 let ok=text=>({ok:true,text,seq:s.seq}),no=error=>({ok:false,error,seq:s.seq});
 if(op==='propose'||op==='vote')return parliament(input,source,ok,no);
 if(op==='speed'){if(![1,3].includes(+target))return no('只能选 1 或 3 倍速');s.speed=+target;return ok('倍速已切换')}
 if(op==='say'){let word=typeof input.text==='string'?Array.from(input.text.replace(/[\u0000-\u001f\u007f]/g,' ').trim()).slice(0,42).join(''):'';if(!word)return no('请填一句话');speech(a,word,9);note(a.name,word,'chat',source);return ok('已广播')}
 if(op==='party'){
  if(!s.made.includes('pot'))return no('先建成旋转食堂');if(!free(a))return no('你还在执行任务');
  s.party=true;let n=0;crew.forEach((b,i)=>{if(free(b)){let u=i*Math.PI/3+.15;goto(b,'rest','pot',Math.sin(u)*1.82,4.4+Math.cos(u)*1.82);n++}});note('阿磊','喊大家开饭。'+n+' 名营员正在集合。','build',source);speech(a,'上桌啦！');return ok('已召集空闲营员')}
 if(op==='assist'||op==='gather'){
  if(!['ice','ore'].includes(target))return no('采集目标请选 ice 或 ore');
  const b=op==='assist'?crew.slice(1).find(q=>(!peer||q.id===peer)&&free(q)):a;
  if(!b||!free(b))return no('营员正忙，请先观察再派工');
  let idx=crew.indexOf(b);b.order=++nonce;b.origin=source;
  goto(b,'out',target,places[target].x+(target==='ice'?.6:-.6),places[target].z+(idx%3-1)*.54);
  if(b!==a){note('阿磊','请'+b.name+'帮忙采一箱'+res[target]+'。','ask',source);speech(b,'我去'+places[target].name+'！');note(b.name,'收到，送回中转仓。','ask','规则营员')}
  else {note(a.name,'出发去'+places[target].name+'。','move',source);speech(a,'我去拿'+res[target])}
  s.party=false;return ok(b.name+' 已出发，送回后库存才会增加')}
 if(!free(a))return no('先等当前采集或施工结束，可以同时联系搭档');
 if(op==='go'&&Object.hasOwn(places,target)){s.party=false;goto(a,'go',target);note(a.name,'前往'+places[target].name+'。','move',source);return ok('正在移动')}
 if(op==='build'&&builds.includes(target)){
  let p=places[target];if(s.made.includes(target))return no(p.name+'已经落成');
  if(!stockOK(target))return no('还差 '+Math.max(0,p.cost[0]-s.stock.ice)+' 箱水冰、'+Math.max(0,p.cost[1]-s.stock.ore)+' 箱矿石');
  s.stock.ice-=p.cost[0];s.stock.ore-=p.cost[1];a.origin=source;s.party=false;
  goto(a,'work',target,p.x-1.2,p.z+.45);
  note(a.name,'领出材料，开始搭建'+p.name+'。','build',source);return ok('材料已扣除，前往工地')}
 return no('未知动作或目的地。请先 observe')
}
function step(a,i,dt){
 if(['out','go','back','work','patrol','rest'].includes(a.task)){
  const dx=(a.bend?.x??a.tx)-a.x,dz=(a.bend?.z??a.tz)-a.z,d=Math.hypot(dx,dz),v=(a.task==='patrol'?1.02:2.32)*dt;
  if(d>.0001)a.yaw=Math.atan2(dx,dz);
  let k=Math.min(v,d);a.steps+=k;if(d>.0001){a.x+=k*dx/d;a.z+=k*dz/d}if(d>v+.00001)return;
  if(a.bend){a.bend=null;return}
  if(a.task==='out'){a.task='mine';a.wait=1.8;a.yaw=a.x>0?1.57:-1.57;return}
  if(a.task==='work'){a.task='weld';a.wait=2.5;a.yaw=Math.atan2(1.2,places[a.dest].z-a.z);return}
  if(a.task==='back'){s.stock[a.cargo]++;s.deliveries++;note(a.name,'送达 1 箱'+res[a.cargo]+'。','gain',a.origin);a.cargo='';speech(a,'到货了！',3);halt(a);return}
  if(a.task==='go'){note(a.name,'已抵达'+places[a.dest].name+'。','move');halt(a);return}
  if(a.task==='rest'){a.task='seated';a.yaw=Math.atan2(-a.x,4.4-a.z);speech(a,['开饭。','碗筷齐了！','谁点的清汤？','让它转起来！','给晚班留一份。','地球看得见吗？'][i],4+i*.25);return}
  halt(a);return
 }
 a.wait-=dt;if(a.wait>0)return;
 if(a.task==='mine'){a.cargo=a.dest;goto(a,'back','home',i?(i%2?1:-1)*(.74+Math.floor((i-1)/2)*.45):0,.07+(i%2)*.4);return}
 if(a.task==='weld'){s.made.push(a.dest);note(a.name,places[a.dest].name+'落成！'+({pot:'现在可以召集大家开饭。',radio:'收到地球回音。',farm:'第一株绿叶在月光下展开。'})[a.dest],'build',a.origin);speech(a,'完工！');halt(a);return}
 if(!i)return;
 if(a.task==='seated'){if(s.party)return;halt(a);return}
 if(a.task==='idle'&&s.party){let u=i*Math.PI/3+.15;goto(a,'rest','pot',Math.sin(u)*1.82,4.4+Math.cos(u)*1.82);return}
 if(a.task==='idle'){
  a.leg=((a.leg||0)+1)%4;
  const side=i%2?-1:1,stops=[[3.5,-2],[5.2,.15],[3.4,3],[1.55,1.85]],pt=stops[(a.leg+i)%4];
  goto(a,'patrol','',side*(pt[0]+i*.105),pt[1]+i*.18)
 }
}
function tick(t){while(t>.0001){const dt=Math.min(t,.1);s.age+=dt;crew.forEach((a,i)=>step(a,i,dt));law();t-=dt}}
note('值班台','营地已就绪。食堂需要 1 箱水冰和 2 箱矿石。','system');
if(resume&&resume.crew?.length===6){for(let i=0;i<6;i++)Object.assign(crew[i],resume.crew[i]);records.splice(0,records.length,...resume.log);Object.assign(s,{age:resume.age,seq:resume.seq,speed:resume.speed,party:resume.party,stock:resume.stock,made:resume.made,deliveries:resume.deliveries});nonce=10000}
return {state,observed,action,tick}
}
if(typeof module!=='undefined')module.exports=makeCamp;
