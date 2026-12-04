/* Noyau : outils communs, connexion à Supabase (api), session. Dépend de config.js */
const SB=CFG.SB,KEY=CFG.KEY;
const $=s=>document.querySelector(s);
const e=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const hm=t=>new Date(t).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"});
const fd=d=>new Date(d+"T12:00").toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"});
const ds=d=>new Date(d+"T12:00").toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"});
const toast=t=>{$("#ts").innerHTML=`<div class="toast" role="status">${e(t)}</div>`;setTimeout(()=>$("#ts").innerHTML="",3500)};
let AU=null;try{AU=JSON.parse(localStorage.getItem("sbauth")||"null")}catch(x){}
const store=a=>{AU=a;try{a?localStorage.setItem("sbauth",JSON.stringify(a)):localStorage.removeItem("sbauth")}catch(x){}};
async function auth(body,grant){
 const r=await fetch(SB+"/auth/v1/token?grant_type="+grant,{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify(body)});
 const j=await r.json();if(!r.ok)throw new Error(j.error_description||j.msg||"Connexion impossible");
 store({access_token:j.access_token,refresh_token:j.refresh_token,exp:Date.now()+j.expires_in*1000-60000,uid:j.user.id,email:j.user.email});return AU}
async function tok(){if(!AU)throw new Error("auth");if(Date.now()>AU.exp){try{await auth({refresh_token:AU.refresh_token},"refresh_token")}catch(x){store(null);throw new Error("auth")}}return AU.access_token}
async function api(m,p,b,h){
 const r=await fetch(SB+"/rest/v1/"+p,{method:m,headers:Object.assign({apikey:KEY,Authorization:"Bearer "+await tok(),"Content-Type":"application/json"},h||{}),body:b===undefined?undefined:JSON.stringify(b)});
 if(r.status==401){store(null);throw new Error("auth")}
 const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(x){}
 if(!r.ok)throw new Error((j&&(j.message||j.hint))||"Erreur "+r.status);return j}
async function all(p){let o=[],i=0;for(;;){const r=await api("GET",p,undefined,{Range:i+"-"+(i+999),"Range-Unit":"items"});o=o.concat(r);if(r.length<1000)return o;i+=1000}}
async function myRole(){const r=await api("GET","profiles?select=role&user_id=eq."+AU.uid);return r[0]?r[0].role:null}
