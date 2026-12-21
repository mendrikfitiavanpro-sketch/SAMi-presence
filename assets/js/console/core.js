/* Admin et SuperAdmin : état, démarrage, chargement des données, navigation (selon LEVEL) */
const S={stats:{},ac:{},fbf:"non",tab:"home",acct:[],cf:"",xc:"fianarankira",members:[],seances:[],pts:{},q:"",sort:"pct",sel:null,q3:"",log:[]};
const ap=m=>m.appellation||m.nom_complet||"Sans nom";
const mem=n=>S.members.find(m=>m.numero==n)||{numero:n,appellation:"?",nom_complet:"?"};
const done=()=>S.seances.filter(s=>s.statut=="done").sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.created_at||"")<(b.created_at||"")?-1:1);
const stt=(s,n)=>(S.pts[s.id]||{})[n]||"A";
const pop=s=>(s&&s.categorie=="fivoriana")?S.acct:S.members;
const doneF=()=>done().filter(s=>s.categorie!="fivoriana");
const nameIn=(s,n)=>pop(s).find(m=>m.numero==n)||{numero:n,appellation:"?",nom_complet:"?"};
const cnt=s=>{if(!S.pts[s.id]&&S.stats[s.id]){const t=S.stats[s.id];return{P:t.p,R:t.r,A:Math.max(pop(s).length-t.p-t.r,0)}}let P=0,R=0;const L=pop(s);L.forEach(m=>{const v=stt(s,m.numero);v=="P"?P++:v=="R"&&R++});return{P,R,A:L.length-P-R}};
const pct=s=>pop(s).length?Math.round((cnt(s).P+cnt(s).R)/pop(s).length*100):0;
const mst=m=>{let P=0,R=0,A=0;const D=doneF();D.forEach(s=>{const v=stt(s,m.numero);v=="P"?P++:v=="R"?R++:A++});return{P,R,A,pct:D.length?Math.round((P+R)/D.length*100):0}};
async function start(){
 if(!AU)return loginView();
 try{
  if(!(await gate(LEVEL)))return;buildNav();
  $("#v").innerHTML=`<div class="card mute">Chargement des données…</div>`;await loadAll();await loadNames();await tkLoad();await fbLoad();S.ready=true;document.body.classList.add("in");render();
 }catch(x){x.message=="auth"?loginView("Session expirée, reconnectez-vous."):($("#v").innerHTML=`<div class="card"><b>Erreur de chargement.</b><p class="mute">${e(x.message)}</p><button onclick="start()">Réessayer</button></div>`)}
}
const memSrc=()=>LEVEL=="superadmin"||canE("membres")?all("members?select=*&order=numero"):can("membres")?all("membres_vue?select=*&order=numero").then(a=>a.map(x=>Object.assign({section:null},x))):all("roster?select=numero,appellation&order=numero").then(a=>a.map(x=>Object.assign({nom_complet:"",classe:"",section:null},x)));
async function loadAll(){
 const r=await Promise.all([memSrc(),all("seances?select=*&order=date.desc,created_at.desc"),all("pointages?select=seance_id,numero,statut,pointe_par,pointe_a,auto"),all("roster_fivoriana?select=numero,appellation&order=numero").catch(()=>[]),all("seance_stats?select=*").catch(()=>[])]);
 S.stats={};(r[4]||[]).forEach(x=>S.stats[x.seance_id]=x);S.members=r[0];S.acct=r[3].map(x=>Object.assign({nom_complet:"",classe:""},x));S.seances=r[1];S.pts={};S.pp={};r[2].forEach(x=>{(S.pts[x.seance_id]=S.pts[x.seance_id]||{})[x.numero]=x.statut;(S.pp[x.seance_id]=S.pp[x.seance_id]||{})[x.numero]=x});
}
async function act(f,ok){try{await f();await loadAll();$("#md").innerHTML="";render();if(ok)toast(ok)}catch(x){if(x.message=="auth")loginView("Session expirée, reconnectez-vous.");else toast("Échec : "+x.message)}}
let NAV=[],ALLOWED=[];
const navAll=()=>LEVEL=="superadmin"?[["home","Accueil","home"],["dash","Dashboard","dash",[["dp","Présence","pulse"],["df","Budget","euro","off"],["dt","Tâches","task"]]],["don","Données","db",[["mb","Membres","users"],["se","Présences","cal"],["hira","Hira","music"],["fit","Fitaovana","tool"],["lg","Journal","log"]]],["ev","Événements","cal"],["fin","Budget","euro"],["tk","Tâches","task"],["fbs","Feedbacks","msg"],["ex","Export","dl"],["cpt","Compte","key",[["ga","Gestion des comptes","shield"],["acc","Mon compte","user"]]]]
 :[["home","Accueil","home"],["dash","Dashboard","dash",[["dp","Présence","pulse"],["df","Budget","euro","off"],["dt","Tâches","task"]]],["don","Données","db",[["se","Présences","cal"],["mb","Membres","users"],["hira","Hira","music"],["fit","Fitaovana","tool"]]],["us","Utilisateurs","users"],["ev","Événements","cal"],["fin","Budget","euro"],["tk","Tâches","task"],["fb","Feedback","msg"],["acc","Mon compte","user"]];
const NEED={hira:"hira",fit:"fitaovana",mb:"membres",dp:"presence",se:"presence",dt:"taches",tk:"taches",ev:"evenements",fin:"budget",df:"budget"};
function buildNav(){NAV=navAll().map(it=>it[3]?[it[0],it[1],it[2],it[3].filter(c=>!NEED[c[0]]||can(NEED[c[0]]))]:it).filter(it=>it[3]?it[3].length:(!NEED[it[0]]||can(NEED[it[0]])));ALLOWED=NAV.flatMap(x=>x[3]?x[3].map(c=>c[0]):[x[0]])}
S.og={};S.sx={};S.edit=false;
const go=p=>{location.hash="#"+p};
const drawer=o=>document.body.classList.toggle("nav",o===undefined?!document.body.classList.contains("nav"):o);
const pend=()=>TK.d?TK.d.t.filter(x=>x.statut=="en_attente").length:0;
function render(){
 const V={home,dp,dt,mb,se,lg,fin,ev:evStatic,hira:v=>hiraView(v),fit:v=>fitView(v),us,tk:v=>tasksView(v),fb:v=>fbView(v),fbs:v=>fbAdmin(v),ex,ga,acc:v=>{ACE=false;accountView(v,LEVEL)}},p=(location.hash||"#home").slice(1);S.tab=V[p]&&ALLOWED.includes(p)?p:"home";
 const link=(c,sz)=>c[3]=="off"?`<span class="ni off" aria-disabled="true">${ic(c[2],sz)}${c[1]}<span class="soon">Bientôt</span></span>`:`<a href="#${c[0]}" class="ni" aria-current="${S.tab==c[0]}">${ic(c[2],sz)}${c[1]}${c[0]=="tk"&&pend()?`<span class="nb" title="Tâches à valider">${pend()}</span>`:""}${c[0]=="fbs"&&fbN()?`<span class="nb" title="Feedbacks non traités">${fbN()}</span>`:""}</a>`;
 $("#nav").innerHTML=NAV.map(it=>{if(!it[3])return link(it,19);
  const open=S.og[it[0]]!==undefined?S.og[it[0]]:it[3].some(c=>c[0]==S.tab);
  return `<button class="ni gh" aria-expanded="${open}" onclick="S.og['${it[0]}']=${!open};render()">${ic(it[2],19)}${it[1]}<span class="chv">${ic("chev",16)}</span></button><div class="sub" ${open?"":"hidden"}>${it[3].map(c=>link(c,18)).join("")}</div>`}).join("");
 $("#sf").innerHTML=`<button class="ni" onclick="logout()">${ic("out",19)}Se déconnecter</button><div class="em">${e(AU?AU.email:"")}</div>`;
 const flat=NAV.flatMap(x=>x[3]?x[3]:[x]);$("#pt").textContent=(flat.find(x=>x[0]==S.tab)||["","Accueil"])[1];
 drawer(false);V[S.tab]($("#v"))}
window.addEventListener("hashchange",()=>{if(S.ready){render();scrollTo(0,0)}});
