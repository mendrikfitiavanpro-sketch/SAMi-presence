/* Comptes Vaomiera et Mpiandraikitra : gestion (SuperAdmin) et supervision (Admin) */
const fdt=t=>t?new Date(t).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}):"Jamais";
const rb=a=>`<span class="tag ${a.role=="superadmin"?"bR":a.role=="admin"?"tb":"bP"}">${ROLE[a.role]}</span>`;
const actOf=a=>{const T=TK.d?TK.d.t:[];return{f:T.filter(x=>x.fait_par==a.user_id).length,o:T.filter(x=>x.statut=="ouverte"&&(x.attrib_type=="libre"||(x.attrib_type=="admins"&&a.role!="user")||(x.attrib_type=="cibles"&&cibOf(x.id).some(c=>c.user_id==a.user_id&&!c.fait))||(x.attrib_type=="personne"&&x.attrib_user==a.user_id)||(x.attrib_type=="section"&&a.section&&x.attrib_section==a.section))),p:Object.values(S.pp).reduce((n,P)=>n+Object.values(P).filter(y=>!y.auto&&y.pointe_par==a.user_id).length,0)}};
async function ga(v){
 v.innerHTML=`<div class="hd2"><h1>Gestion des comptes</h1><button class="main" onclick="formA()">Ajouter un compte</button></div><div id="al"><div class="card mute">Chargement…</div></div>`;
 try{S.adm=await api("POST","rpc/lister_admins",{});drawA()}
 catch(x){x.message=="auth"?loginView("Session expirée."):$("#al").innerHTML=`<div class="card"><b>Impossible de charger la liste.</b><p class="mute">${e(x.message)}</p><p class="mute">Si le message évoque une fonction introuvable, exécutez le script 08_roles_sections.sql dans Supabase.</p></div>`}}
async function us(v){
 v.innerHTML=`<h1>Utilisateurs</h1><p class="mute">Supervision : Vaomiera (utilisateurs) et Mpiandraikitra (admins et SuperAdmin).</p><div id="al"><div class="card mute">Chargement…</div></div>`;
 try{S.adm=await api("POST","rpc/lister_admins",{});drawA()}
 catch(x){x.message=="auth"?loginView("Session expirée."):$("#al").innerHTML=`<div class="card"><b>Impossible de charger la liste.</b><p class="mute">${e(x.message)}</p></div>`}}
function drawA(){const sa=LEVEL=="superadmin";
 const tb=(L,vao)=>`<div class="sc"><table><thead><tr><th>N°</th><th>Nom</th>${sa?"<th>E-mail</th>":""}<th>${vao?"Section":"Niveau"}</th><th>Dernière connexion</th>${sa?"":"<th>Tâches finies</th><th>Pointages</th>"}<th></th></tr></thead><tbody>${L.map(a=>{const c=actOf(a);return `<tr><td>${a.numero||"—"}</td><td>${e(a.nom||"—")}</td>${sa?`<td>${e(a.email)}</td>`:""}<td>${vao?e(SEC[a.section]||"—"):rb(a)}</td><td>${fdt(a.last_sign_in_at)}</td>${sa?"":`<td>${c.f}</td><td>${c.p}</td>`}<td><button onclick="fiA('${a.user_id}')">Consulter</button>${sa&&a.role!="superadmin"?` <button onclick="askDelA('${a.user_id}')" style="color:var(--a)">Supprimer</button>`:""}</td></tr>`}).join("")||`<tr><td colspan="8" class="mute">Aucun compte.</td></tr>`}</tbody></table></div>`;
 const V=S.adm.filter(a=>a.role=="user"),M=S.adm.filter(a=>a.role!="user");
 $("#al").innerHTML=`<div class="card"><h2>Vaomiera <span class="mute">(utilisateurs, ${V.length})</span></h2>${tb(V,true)}</div><div class="card"><h2>Mpiandraikitra <span class="mute">(admins et SuperAdmin, ${M.length})</span></h2>${tb(M,false)}</div>`}
function fiA(id){const a=S.adm.find(x=>x.user_id==id),c=actOf(a),sa=LEVEL=="superadmin";
 $("#md").innerHTML=`<div class="modal" onclick="if(event.target==this)$('#md').innerHTML=''"><div class="card" role="dialog" aria-label="Compte"><div class="who">${av(1,a.nom||a.email)}<div><h2 style="margin:0">${e(a.nom||"Sans nom")}</h2><div class="mute">${ROLE[a.role]}${a.section?", section "+e(SEC[a.section]):""}</div></div></div>
 <dl class="fl" style="margin-top:14px">${sa?`<dt>E-mail</dt><dd>${e(a.email)}</dd>`:""}<dt>Créé le</dt><dd>${fdt(a.created_at)}</dd><dt>Dernière connexion</dt><dd>${fdt(a.last_sign_in_at)}</dd><dt>Tâches finies</dt><dd>${c.f}</dd><dt>Pointages saisis</dt><dd>${c.p}</dd></dl>
 <h3>Tâches en cours qui lui sont attribuées (${c.o.length})</h3>${c.o.map(t=>`<div class="tl"><div><b>${e(t.nom)}</b><div class="mute">Délai : ${fdd(t.delai)}${isLate(t)?` <span class="late">en retard</span>`:""}</div></div><b>${t.progression}%</b></div>`).join("")||`<p class="mute">Aucune.</p>`}
 ${sa&&a.role!="superadmin"?`<h3>Nouveau mot de passe</h3><div class="tools"><input id="np" type="text" placeholder="8 caractères minimum" autocomplete="off"><button onclick="setPw('${id}')">Définir</button></div>`:""}
 <div class="tools" style="margin-top:8px"><button class="main" onclick="$('#md').innerHTML=''">Fermer</button>${sa&&a.role!="superadmin"?`<button onclick="formC('${id}')">Modifier</button>`:""}</div></div></div>`}
async function setPw(id){try{await api("POST","rpc/definir_mot_de_passe",{p_id:id,p_password:$("#np").value});toast("Mot de passe défini. Communiquez-le à la personne.");$("#np").value=""}catch(x){toast("Échec : "+x.message)}}
const secSel=(id,v)=>`<div id="${id}_w" ${v=="user"?"":"hidden"}><label class="lb" for="${id}">Section</label><select id="${id}" class="full">${Object.entries(SEC).map(([k,l])=>`<option value="${k}">${l}</option>`).join("")}</select></div>`;
function formA(ex){S.am=!!ex;
 $("#md").innerHTML=`<div class="modal"><div class="card" role="dialog" aria-label="Nouveau compte"><h2>Ajouter un compte</h2>
 <label class="lb" for="a_n">Nom</label><input id="a_n" class="full"><label class="lb" for="a_e">Adresse e-mail</label><input id="a_e" type="email" class="full">
 <label class="lb" for="a_r">Niveau</label><select id="a_r" class="full" onchange="$('#a_sec_w').hidden=this.value!='user'"><option value="user">Utilisateur</option><option value="admin">Admin (supervision)</option></select>${secSel("a_sec","user")}
 ${ex?`<p class="mute">Le compte doit déjà exister dans Supabase (Authentication, Users). Cette action lui donne seulement le rôle choisi.</p>`:`<label class="lb" for="a_p">Mot de passe provisoire (8 caractères minimum)</label><input id="a_p" type="text" autocomplete="off" class="full">`}
 <div class="tools" style="margin-top:14px"><button onclick="$('#md').innerHTML=''">Annuler</button><button class="main" onclick="addA()">${ex?"Attribuer le rôle":"Créer le compte"}</button></div>
 <p class="mute"><a href="#" onclick="formA(${!ex});return false" style="color:var(--blue)">${ex?"Créer un nouveau compte à la place":"Le compte existe déjà dans Supabase ?"}</a></p></div></div>`}
async function addA(){const n=$("#a_n").value.trim(),m=$("#a_e").value.trim().toLowerCase(),p=$("#a_p")?$("#a_p").value:"",r=$("#a_r").value,sc=r=="user"?$("#a_sec").value:null;
 if(!m.includes("@"))return toast("Adresse e-mail invalide.");
 if(!S.am&&p.length<8)return toast("Mot de passe provisoire : 8 caractères minimum.");
 try{S.am?await api("POST","rpc/attribuer_role",{p_email:m,p_nom:n,p_role:r,p_section:sc}):await api("POST","rpc/creer_admin",{p_email:m,p_password:p,p_nom:n,p_role:r,p_section:sc});$("#md").innerHTML="";toast("Compte ajouté.");ga($("#v"))}
 catch(x){toast("Échec : "+x.message)}}
function formC(id){const a=S.adm.find(x=>x.user_id==id);
 $("#md").innerHTML=`<div class="modal"><div class="card" role="dialog" aria-label="Modifier le compte"><h2>Modifier ${e(a.nom||a.email)}</h2>
 <label class="lb" for="c_r">Niveau</label><select id="c_r" class="full" onchange="$('#c_sec_w').hidden=this.value!='user'"><option value="user" ${a.role=="user"?"selected":""}>Utilisateur</option><option value="admin" ${a.role=="admin"?"selected":""}>Admin (supervision)</option></select>${secSel("c_sec",a.role)}
 <div class="tools" style="margin-top:14px"><button onclick="$('#md').innerHTML=''">Annuler</button><button class="main" onclick="saveC('${id}')">Enregistrer</button></div></div></div>`;
 if(a.section)$("#c_sec").value=a.section}
async function saveC(id){const r=$("#c_r").value;try{await api("POST","rpc/modifier_compte",{p_id:id,p_role:r,p_section:r=="user"?$("#c_sec").value:null});$("#md").innerHTML="";toast("Compte modifié.");ga($("#v"))}catch(x){toast("Échec : "+x.message)}}
function askDelA(id){const a=S.adm.find(x=>x.user_id==id);$("#md").innerHTML=`<div class="modal"><div class="card"><h2>Supprimer cet administrateur ?</h2><p>${e(a.nom||a.email)} (${e(a.email)}) ne pourra plus se connecter. Les pointages qu’il a enregistrés sont conservés.</p><div class="tools"><button onclick="$('#md').innerHTML=''">Annuler</button><button class="main" onclick="delA('${id}')">Supprimer</button></div></div></div>`}
async function delA(id){try{await api("POST","rpc/supprimer_admin",{p_id:id});$("#md").innerHTML="";toast("Administrateur supprimé.");ga($("#v"))}catch(x){toast("Échec : "+x.message)}}

