(()=>{
const CFG={url:'https://uvmmujmjfegcmurintkm.supabase.co',key:'sb_publishable_KsdEWloZnIK5gHTMZpWsTw_vnQ5N_wh'}; // Supabase project URL and publishable key
const Real=window.WebSocket, socks=new Set(); let server=null, blocked=true, sid=null, jwt=null, hash='';
const ls=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch{return null}};
const token=ls('mu_t')||[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join(''); ls('mu_t',token);
class Guard extends Real{constructor(u,p){if(blocked)throw new Error('Blocked by Munity');super(u,p);socks.add(this);
 const h=new URL(u,location.href).hostname; server=/^[\d.]+$|:/.test(h)?'direct address (hidden)':h;
 this.addEventListener('close',()=>{socks.delete(this);if(!socks.size)server=null});}}
window.WebSocket=Guard;
async function rpc(fn,body,auth){const r=await fetch(CFG.url+'/rest/v1/rpc/'+fn,{method:'POST',keepalive:!!body.p_end,headers:{apikey:CFG.key,'Content-Type':'application/json',...(auth&&{Authorization:'Bearer '+jwt})},body:JSON.stringify(body)});
 const t=await r.text(),d=t?JSON.parse(t):null;if(!r.ok)throw new Error(d.message);return d;}
function h(tag,props,...kids){const e=Object.assign(document.createElement(tag),props);e.append(...kids.filter(k=>k!=null));return e}
let root,news;
function ui(){if(root)return;document.head.append(h('style',{textContent:`
#mua,#mua-news{font:14px/1.45 system-ui,sans-serif;color:#e8edf2;position:fixed;z-index:99999}
#mua{inset:0;background:#111a24;overflow:auto;padding:24px;display:none}#mua-news{top:10px;left:50%;transform:translateX(-50%);width:min(520px,92vw)}
#mua input,#mua button,#mua-news button{font:inherit;padding:8px 10px;margin:3px;border:1px solid #41536a;background:#1b2838;color:inherit;border-radius:4px}
#mua button{cursor:pointer}#mua [aria-current]{background:#f2b63d;color:#111a24}#mua table{border-collapse:collapse;width:100%}#mua td,#mua th{border-bottom:1px solid #2b3b4f;padding:6px 10px;text-align:left;vertical-align:top}
#mua .w{max-width:980px;margin:auto}#mua .s{overflow-x:auto}#mua-news div{background:#1b2838;border-left:4px solid #f2b63d;padding:10px;margin-bottom:6px}`}));
 root=h('div',{id:'mua'});news=h('div',{id:'mua-news'});document.body.append(root,news);
 for(const t of ['keydown','keyup','keypress'])root.addEventListener(t,e=>e.stopPropagation());}
function screen(...k){ui();root.style.display='block';root.replaceChildren(h('div',{className:'w'},...k))}
const close=()=>blocked?welcome():root.style.display='none';
const input=(placeholder,type='text')=>h('input',{placeholder,type,ariaLabel:placeholder});
const btn=(text,onclick)=>h('button',{textContent:text,onclick});
const list=(title,items)=>h('div',{},h('h3',{textContent:title}),h('ul',{},...items.map(i=>h('li',{textContent:i}))));
function stop(title,msg){blocked=true;sid=null;socks.forEach(s=>s.close());screen(h('h2',{textContent:title}),h('p',{textContent:msg}))}
function welcome(){const name=input('Your Minecraft username');name.value=ls('mu_n')||'';const note=h('p',{});
 screen(h('h2',{textContent:'Before you play on Munity Client'}),
 list('What it can do',['Run Minecraft in your browser and join servers','Show announcements from administrators','Block banned users and end sessions']),
 list('What it cannot do',['Read other tabs, files or passwords','Prove by itself that someone did or did not cheat']),
 list('What is collected',['The username you enter and a random ID for this browser','Login, logout and server name with connection times','Which client modules (hacks) you turn on or off, and when','A fingerprint of the client file, to detect changes','A scrambled form of your IP address, used for bans. Administrators cannot see it','Where a server is connected to this system: public chat, commands and reports','Never private messages or passwords (hosting providers keep their own access logs)']),
 list('What administrators can see',['Everything listed above, plus your ban and kick history']),
 list('Security and moderation',['Bans, kicks, announcements and file integrity alerts']),
 name,btn('Accept and play',()=>start(name.value.trim(),note).catch(e=>note.textContent=e.message)),note);}
async function start(name,note){
 if(!/^\w{3,16}$/.test(name)){note.textContent='Use 3 to 16 letters, numbers or underscores.';return}
 ls('mu_n',name);blocked=false;
 if(!CFG.url){close();return}
 try{const b=await(await fetch(location.href,{cache:'force-cache'})).arrayBuffer();hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('')}catch{hash='unavailable'}
 const r=await rpc('client_start',{p_token:token,p_username:name,p_hash:hash});
 if(r.banned)return stop('You are banned',r.banned);
 sid=r.session;close();beat();}
const seen=new Set(), mods=[];
window.munityModule=(name,on)=>{if(mods.length<500)mods.push({name,on,t:performance.now()})};
async function beat(end){if(!sid)return;
 const batch=mods.splice(0,100);
 if(batch.length)rpc('client_modules',{p_token:token,p_session:sid,p_list:batch.map(m=>({name:m.name,on:m.on,age:(performance.now()-m.t)/1000}))}).catch(()=>mods.unshift(...batch));
 try{
 const r=await rpc('client_beat',{p_token:token,p_session:sid,p_server:server,p_alert:window.WebSocket!==Guard?'Connection monitor was replaced':null,p_end:!!end});
 if(r.banned)return stop('You are banned',r.banned);if(r.kick)return stop('You were kicked',r.kick);
 if(r.gone)return;
 news.replaceChildren(...r.news.filter(n=>!seen.has(n.id)).map(n=>{const d=h('div',{},n.body+' ');if(!n.sticky)d.append(btn('Dismiss',()=>{seen.add(n.id);d.remove()}));return d}))
}catch(e){console.warn('Munity: '+e.message)}}
setInterval(()=>beat(),10000);addEventListener('pagehide',()=>beat(true));
function login(){const em=input('Admin email','email'),pw=input('Password','password'),code=input('Access code','password'),note=h('p',{});
 screen(h('h2',{textContent:'Administrator sign in'}),em,pw,code,btn('Sign in',async()=>{try{
  const r=await(await fetch(CFG.url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:CFG.key,'Content-Type':'application/json'},body:JSON.stringify({email:em.value,password:pw.value})})).json();
  jwt=r.access_token;if(!jwt||!await rpc('admin_unlock',{p_code:code.value},true))throw 0;panel('Overview')
 }catch{note.textContent=CFG.url?'Sign in failed. Check your details; five wrong codes lock you out for 15 minutes.':'Add your Supabase URL and key to this file first.'}}),btn('Close',close),note)}
const TABS=['Overview','Users','Active Sessions','Moderation','Bans','Chat Logs','Command Logs','Announcements','Security','Admin Settings'];
async function panel(tab,q=''){try{
 const rows=await rpc('admin_data',{p_section:tab,p_search:q},true),search=input('Search');search.value=q;search.onchange=()=>panel(tab,search.value);
 const act=(a,t,m,n)=>rpc('admin_action',{p_action:a,p_target:t,p_message:m,p_minutes:n||0},true).then(()=>panel(tab,q)).catch(e=>alert(e.message));
 const who=input('Username'),msg=input('Message shown to user'),mins=input('Minutes (blank = persistent)','number'),val=input('Value');
 let tools=[];
 if(['Users','Active Sessions','Moderation','Bans'].includes(tab))tools=[who,msg,...['ban','kick','unban'].map(a=>btn(a[0].toUpperCase()+a.slice(1),()=>who.value&&act(a,who.value,msg.value))),btn('IP ban',()=>who.value&&confirm('IP ban '+who.value+'? Everyone on the same network will be blocked.')&&rpc('admin_ipban',{p_username:who.value,p_message:msg.value},true).then(()=>panel(tab,q)).catch(e=>alert(e.message)))];
 if(tab==='Announcements')tools=[msg,mins,btn('Send',()=>msg.value&&act('announce','all',msg.value,+mins.value)),val,btn('Remove by id',()=>act('remove_announcement',val.value))];
 if(tab==='Admin Settings')tools=[val,btn('Approve this file hash',()=>act('approve_build',val.value||hash)),btn('Change access code',()=>act('change_code',val.value))];
 const cols=Object.keys(rows[0]||{});
 screen(h('nav',{},...TABS.map(t=>h('button',{textContent:t,ariaCurrent:t===tab?'page':null,onclick:()=>panel(t)})),btn('Close',close)),h('h2',{textContent:tab}),h('div',{},...tools),search,btn('Refresh',()=>panel(tab,q)),
  h('div',{className:'s'},rows.length?h('table',{},h('tr',{},...cols.map(c=>h('th',{textContent:c.replace(/_/g,' ')}))),...rows.map(r=>h('tr',{},...cols.map(c=>h('td',{textContent:r[c]??''}))))):h('p',{textContent:'No records yet.'})));
}catch(e){jwt=null;login()}}
addEventListener('keydown',e=>{if(e.ctrlKey&&e.shiftKey&&e.code==='KeyZ'){e.preventDefault();e.stopImmediatePropagation();if(blocked&&!jwt&&!document.body)return;ui();jwt?panel('Overview'):login()}},true);
addEventListener('DOMContentLoaded',welcome);
})();
