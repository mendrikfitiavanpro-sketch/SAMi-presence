/* Utilisateur : état, démarrage, chargement de la présence en cours */
const S={fq:"",ff:false,rosters:{fianarankira:[],fivoriana:[]},hf:"",roster:[],open:null,marks:[],num:"",modal:false,recap:null,pend:0};
const ap=n=>{const m=S.roster.find(x=>x.numero==n);return m?m.appellation:"?"};
async function start(){
 if(!AU)return loginView();
 try{
  if(!(await gate("user")))return;
  S.rosters.fianarankira=await all("roster?select=numero,appellation&order=numero");S.rosters.fivoriana=await all("roster_fivoriana?select=numero,appellation&order=numero").catch(()=>[]);S.roster=S.rosters.fianarankira;await loadOpen();document.body.classList.add("in");render();
 }catch(x){x.message=="auth"?loginView("Session expirée, reconnectez-vous."):fail(x)}
}
function fail(x){$("#v").innerHTML=`<div class="card"><b>Erreur de chargement.</b><p class="mute">${e(x.message)}</p><button onclick="start()">Réessayer</button></div>`}
async function loadOpen(){
 const s=await api("GET","seances?select=*&statut=eq.open&limit=1");S.open=s[0]||null;S.roster=S.rosters[(S.open||{}).categorie||"fianarankira"]||[];
 S.marks=S.open?await api("GET","pointages?select=numero,statut,pointe_a&order=pointe_a.desc&seance_id=eq."+S.open.id):[];
}
async function act(f){try{await f()}catch(x){if(x.message=="auth")loginView("Session expirée, reconnectez-vous.");else{toast("Échec : "+x.message);try{await loadOpen()}catch(y){}render()}}}
