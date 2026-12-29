'use strict';
const http=require('node:http'),{randomBytes}=require('node:crypto'),create=require('./world.cjs');
const port=18473,rooms=new Map,gate=new Map,ttl=2*3600*1000,origins=['https://cpafml.com','https://www.cpafml.com'];
function allowed(key,limit,ms){
 const now=Date.now(),a=gate.get(key);
 if(!a||now>=a.exp){if(gate.size>6000)return false;gate.set(key,{n:1,exp:now+ms});return true}
 return ++a.n<=limit;
}
function sweep(){const now=Date.now();for(const [key,val] of rooms)if(now-val.last>ttl)rooms.delete(key);for(const [key,val] of gate)if(now>val.exp)gate.delete(key)}
setInterval(sweep,60000).unref();
function sync(x){const at=Date.now();if(at>x.last)x.game.tick(Math.min(22,(at-x.last)/1000)*x.speed);x.last=at}
const server=http.createServer({maxHeaderSize:6144,requestTimeout:8000,headersTimeout:6000},(req,res)=>{
 function send(status,value){if(res.writableEnded)return;res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value))}
 function reject(code,error){send(code,{ok:false,error})}
 const url=req.url.split('?')[0],ip=req.headers['x-real-ip']||'loopback',origin=req.headers.origin;
 if(origin&&!origins.includes(origin)&&origin!=='http://127.0.0.1:'+port||req.headers['sec-fetch-site']==='cross-site')return reject(403,'仅限营地页面和受邀 Agent');
 if(req.method==='GET'&&url==='/health')return send(200,{ready:true,world:'camp03'});
 if(!allowed('ip'+ip,100,1000))return reject(429,'请稍后重试');
 if(req.method==='POST'&&url==='/rooms'){
  if(req.headers['x-moon-camp']!=='03')return reject(400,'请从营地入口开局');
  if(rooms.size>=1000||!allowed('new'+ip,40,60000)||!allowed('rooms',150,10000))return reject(429,'营地繁忙，请稍后重试');
  const id=randomBytes(24).toString('hex');rooms.set(id,{game:create(),last:Date.now(),speed:1});return send(201,{room:id});
 }
 const key=req.headers['x-camp-room'],x=rooms.get(key);
 if(!x||Date.now()-x.last>ttl)return reject(410,'本局已过期，请重新开局');
 if(!allowed('s'+key,30,1000))return reject(429,'请求太快');
 if(req.method==='GET'&&['/observe','/state'].includes(url)){
  sync(x);const data=url==='/observe'?x.game.observed():x.game.state();
  if(url==='/state'&&req.headers['x-moon-seq']===String(data.seq)){delete data.log;delete data.places}
  return send(200,data)
 }
 if(req.method!=='POST'||url!=='/action')return reject(404,'没有此入口');
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return reject(415,'请发送 JSON');
 if(!allowed('a'+key,10,1000))return reject(429,'请稍后行动');
 let body='';req.setEncoding('utf8');req.on('data',s=>{if(body.length<=2048)body+=s});req.on('end',()=>{
  try{if(body.length>2048)throw Error();
   const a=JSON.parse(body);if(!a||Array.isArray(a)||typeof a!=='object'||Object.keys(a).some(k=>!['op','target','text','partner'].includes(k)||typeof a[k]!=='string'&&typeof a[k]!=='number'))throw Error();
   if(typeof a.op!=='string'||(a.target!==undefined&&!['speed'].includes(a.op)&&typeof a.target!=='string'))throw Error();
   sync(x);const ans=x.game.action(a,origin?'网页':'Agent');if(a.op==='speed'&&ans.ok)x.speed=+a.target;send(200,ans)
  }catch{reject(400,'请检查动作格式')}
 })
});
server.listen(port,'127.0.0.1',()=>console.log('camp03 ready'));

