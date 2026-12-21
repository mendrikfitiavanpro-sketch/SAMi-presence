/* Rôles, sections, accès par section et contrôle d'accès de la page (gate) */
let NM={},PPL=[];
const SEC={administrative:"Administrative",spirituelle:"Spirituelle",logistique:"Logistique",musicale:"Musicale"};
const CAT={fianarankira:"Fianarankira",fivoriana:"Fivoriana"};
const lieuOf=s=>s.lieu||CAT[s.categorie||"fianarankira"]||"";
const ROLE={user:"Utilisateur",admin:"Admin",superadmin:"SuperAdmin"};
const ACC={administrative:["finances","presence","taches"],spirituelle:["presence","taches"],logistique:["taches"],musicale:["taches"]};
const PAGE_OF={user:"utilisateur.html",admin:"admin.html",superadmin:"superadmin.html"};
let ME={role:null,section:null,nom:""};
let PERM={};
const CATS={presence:"Présence",taches:"Tâches",evenements:"Événements",budget:"Budget",membres:"Liste membre",hira:"Hira",fitaovana:"Fitaovana"};
const can=m=>ME.role=="superadmin"||!!(PERM[m]&&(PERM[m].l||PERM[m].e));
const canE=m=>ME.role=="superadmin"||!!(PERM[m]&&PERM[m].e);
function legacyPerm(){const P={},on=c=>P[c]={l:true,e:true};if(ME.role!="user")Object.keys(CATS).forEach(on);else{const a=ACC[ME.section]||[];if(a.includes("presence"))on("presence");if(a.includes("taches"))on("taches");if(a.includes("finances"))on("budget")}return P}
const SUP=()=>ME.role=="admin"||ME.role=="superadmin";
async function gate(expected){
 const r=await api("GET","profiles?select=role,section,nom&user_id=eq."+AU.uid);ME=r[0]||{role:null};
 if(!ME.role){$("#v").innerHTML=`<div class="card"><b>Accès refusé.</b><p class="mute">Ce compte n’a pas de rôle attribué. Contactez le SuperAdmin.</p><button onclick="logout()">Se déconnecter</button></div>`;return false}
 if(ME.role!=expected){location.replace(PAGE_OF[ME.role]);return false}
 if(ME.role=="user"&&!ME.section){$("#v").innerHTML=`<div class="card"><b>Aucune section attribuée.</b><p class="mute">Le SuperAdmin doit d’abord vous rattacher à une section.</p><button onclick="logout()">Se déconnecter</button></div>`;return false}
 try{const p=await api("GET","permissions?select=categorie,lecture,edition&user_id=eq."+AU.uid);PERM={};p.forEach(x=>PERM[x.categorie]={l:x.lecture||x.edition,e:x.edition})}catch(x){if(x.message=="auth")throw x;PERM=legacyPerm()}
 return true}
