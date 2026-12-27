/* Comptes Vaomiera et Mpiandraikitra : gestion (SuperAdmin) et supervision (Admin) */
const fdt=t=>t?new Date(t).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}):"Jamais";
const rb=a=>`<span class="tag ${a.role=="superadmin"?"bR":a.role=="admin"?"tb":"bP"}">${ROLE[a.role]}</span>`;
const actOf=a=>{const T=TK.d?TK.d.t:[];return{f:T.filter(x=>x.fait_par==a.user_id).length,o:T.filter(x=>x.statut=="ouverte"&&(x.attrib_type=="libre"||(x.attrib_type=="admins"&&a.role!="user")||(x.attrib_type=="cibles"&&cibOf(x.id).some(c=>c.user_id==a.user_id&&!c.fait))||(x.attrib_type=="personne"&&x.attrib_user==a.user_id)||(x.attrib_type=="section"&&a.section&&x.attrib_section==a.section))),p:Object.values(S.pp).reduce((n,P)=>n+Object.values(P).filter(y=>!y.auto&&y.pointe_par==a.user_id).length,0)}};
async function ga(v){
 v.innerHTML=`<div class="hd2"><h1>Gestion des comptes</h1><button class="main" onclick="formA()">Ajouter un compte</button></div><div id="al"><div class="card mute">Chargement…</div></div>`;
 try{S.adm=await api("POST","rpc/lister_admins",{});await loadPrm();await loadLnk();drawA()}
 catch(x){x.message=="auth"?loginView("Session expirée."):$("#al").innerHTML=`<div class="card"><b>Impossible de charger la liste.</b><p class="mute">${e(x.message)}</p><p class="mute">Si le message évoque une fonction introuvable, exécutez le script 08_roles_sections.sql dans Supabase.</p></div>`}}
async function us(v){
 v.innerHTML=`<h1>Utilisateurs</h1><p class="mute">Supervision : Vaomiera (utilisateurs) et Mpiandraikitra (admins et SuperAdmin).</p><div id="al"><div class="card mute">Chargement…</div></div>`;
 try{S.adm=await api("POST","rpc/lister_admins",{});drawA()}
 catch(x){x.message=="auth"?loginView("Session expirée."):$("#al").innerHTML=`<div class="card"><b>Impossible de charger la liste.</b><p class="mute">${e(x.message)}</p></div>`}}
let PRM=[];
const pm=(id,c)=>PRM.find(x=>x.user_id==id&&x.categorie==c)||{lecture:false,edition:false};
async function loadPrm(){try{PRM=await all("permissions?select=*")}catch(x){if(x.message=="auth")throw x;PRM=[]}}
let LNK=[];
const lk=id=>LNK.find(x=>x.user_id==id)||{};
async function loadLnk(){try{LNK=await all("numeros_sami?select=*")}catch(x){if(x.message=="auth")throw x;LNK=[]}}
function formL(id){const a=S.adm.find(x=>x.user_id==id),k=lk(id);
 $("#md").innerHTML=`<div class="modal"><div class="card" role="dialog" aria-label="N° SAMi et mobile"><h2>${e(a.nom||a.email)}</h2><label class="lb" for="ln">N° SAMi (numéro dans la liste Membre)</label><input id="ln" type="number" min="1" class="full" value="${e(k.numero_sami||"")}" placeholder="Laisser vide pour détacher"><label class="lb" for="lm">Numéro de mobile</label><input id="lm" type="tel" class="full" value="${e(k.mobile||"")}" placeholder="034 00 000 00"><div class="err" id="le" role="alert"></div><div class="tools" style="margin-top:12px"><button onclick="$('#md').innerHTML=''">Annuler</button><button class="main" onclick="saveL('${id}')">Enregistrer</button></div></div></div>`}
async function saveL(id){const n=$("#ln").value.trim(),m=$("#lm").value.trim();$("#le").textContent="";
 try{await api("POST","rpc/definir_lien_sami",{p_user:id,p_numero:n?parseInt(n,10):null,p_mobile:m});await loadLnk();$("#md").innerHTML="";toast("N° SAMi et mobile enregistrés.");drawA()}
 catch(x){if(x.message=="auth")return loginView("Session expirée.");$("#le").textContent=x.message}}
const permBlock=a=>`<h3>Autorisations</h3><div class="pm"><div class="pmh"><span></span><span>Lecture</span><span>Écriture</span></div>${Object.entries(CATS).map(([k,l])=>{const p=pm(a.user_id,k);return `<div class="pmr"><span><b>${l}</b></span><label class="pc2"><input type="checkbox" aria-label="Lecture, ${l}" ${p.lecture||p.edition?"checked":""} onchange="setPerm('${a.user_id}','${k}','l',this.checked)"></label><label class="pc2"><input type="checkbox" aria-label="Écriture, ${l}" ${p.edition?"checked":""} onchange="setPerm('${a.user_id}','${k}','e',this.checked)"></label></div>`}).join("")}</div>`;
async function setPerm(id,c,w,on){const p=pm(id,c);let l=p.lecture||p.edition,ed=p.edition;if(w=="e"){ed=on;if(on)l=true}else{l=on;if(!on)ed=false}
 try{await api("POST","rpc/maj_permission",{p_user:id,p_cat:c,p_lecture:l,p_edition:ed});await loadPrm();toast("Autorisation modifiée.")}catch(x){if(x.message=="auth")return loginView("Session expirée.");toast("Échec : "+x.message)}drawA()}
function drawA(){const sa=LEVEL=="superadmin";
 const item=a=>{const id=a.user_id,op=!!S.ac[id];
  return `<div class="card tkc"><button class="trow" aria-expanded="${op}" onclick="S.ac['${id}']=${!op};drawA()"><span class="tn"><b>${e(a.nom||"—")}</b><span class="mute">N° ${a.numero||"—"}${sa?", "+e(a.email):""}${sa&&lk(id).numero_sami?", n° SAMi "+e(lk(id).numero_sami):""}</span></span><span class="tag ${a.role=="user"?"tb":a.role=="admin"?"bP":"bR"}">${a.role=="user"?e(SEC[a.section]||"—"):ROLE[a.role]}</span><span class="chv2">${ic("chev",18)}</span></button>${op?`<div class="det">
  <dl class="fl">${sa?`<dt>E-mail</dt><dd>${e(a.email)}</dd>`:""}<dt>Niveau</dt><dd>${ROLE[a.role]}</dd>${a.section?`<dt>Section</dt><dd>${e(SEC[a.section])}</dd>`:""}<dt>Créé le</dt><dd>${fdt(a.created_at)}</dd><dt>Dernière connexion</dt><dd>${fdt(a.last_sign_in_at)}</dd>${sa?`<dt>N° SAMi</dt><dd>${lk(id).numero_sami?e(lk(id).numero_sami):"Non rattaché"}</dd><dt>Mobile</dt><dd>${e(lk(id).mobile)||"—"}</dd>`:""}</dl>
  ${sa&&a.role!="superadmin"?permBlock(a):a.role=="superadmin"?`<p class="mute">Accès complet à tous les modules.</p>`:""}
  <div class="tools" style="margin-top:12px"><button onclick="actA('${id}')">Activités</button>${sa?`<button onclick="formL('${id}')">N° SAMi et mobile</button>`:""}${sa&&a.role!="superadmin"?`<button onclick="formC('${id}')">Modifier le niveau ou la section</button><button onclick="askReset('${id}')">Réinitialiser le mot de passe</button><button onclick="askDelA('${id}')" style="color:var(--a)">Supprimer le compte</button>`:""}</div></div>`:""}</div>`};
 const nb=f=>S.adm.filter(f).length,fn=S.fn||"",fs=fn=="user"?(S.fs||""):"";
 const L=S.adm.filter(a=>(!fn||a.role==fn)&&(!fs||a.section==fs));
 const lv=[["","Tous les niveaux",S.adm.length],["user","Utilisateur",nb(a=>a.role=="user")],["admin","Admin",nb(a=>a.role=="admin")],["superadmin","SuperAdmin",nb(a=>a.role=="superadmin")]];
 const nom=fn=="user"?"Vaomiera":fn?"Mpiandraikitra":"Vaomiera et Mpiandraikitra";
 $("#al").innerHTML=`<div class="filt"><div><label class="lb" for="fn">Niveau</label><select id="fn" class="full" onchange="S.fn=this.value;S.fs='';drawA()">${lv.map(([k,l,n])=>`<option value="${k}" ${fn==k?"selected":""}>${l} (${n})</option>`).join("")}</select></div>
 ${fn=="user"?`<div><label class="lb" for="fs">Section</label><select id="fs" class="full" onchange="S.fs=this.value;drawA()"><option value="">Toutes les sections (${nb(a=>a.role=="user")})</option>${Object.entries(SEC).map(([k,l])=>`<option value="${k}" ${fs==k?"selected":""}>${l} (${nb(a=>a.role=="user"&&a.section==k)})</option>`).join("")}</select></div>`:""}</div>
 <p class="mute" style="margin:0 0 8px">${nom} : ${L.length} compte${L.length>1?"s":""}</p>
 ${L.map(item).join("")||`<div class="card"><p class="mute">Aucun compte ne correspond à ces filtres.</p></div>`}`}
const PW0="sami0000";
function askReset(id){const a=S.adm.find(x=>x.user_id==id);$("#md").innerHTML=`<div class="modal"><div class="card" role="dialog" aria-label="Réinitialiser le mot de passe"><h2>Réinitialiser le mot de passe ?</h2><p>Le mot de passe de <b>${e(a.nom||a.email)}</b> sera remis à <b>${PW0}</b>. Communiquez-le à la personne et demandez-lui de le changer dans « Compte ».</p><div class="tools"><button onclick="$('#md').innerHTML=''">Annuler</button><button class="main" onclick="doReset('${id}')">Réinitialiser</button></div></div></div>`}
async function doReset(id){$("#md").innerHTML="";try{await api("POST","rpc/definir_mot_de_passe",{p_id:id,p_password:PW0});toast("Mot de passe remis à "+PW0+".")}catch(x){if(x.message=="auth")return loginView("Session expirée.");toast("Échec : "+x.message)}}
function actA(id){const a=S.adm.find(x=>x.user_id==id),c=actOf(a),F=TK.d?TK.d.t.filter(x=>x.fait_par==id).sort((x,y)=>(y.fait_a||"")>(x.fait_a||"")?1:-1).slice(0,5):[];
 $("#md").innerHTML=`<div class="modal" onclick="if(event.target==this)$('#md').innerHTML=''"><div class="card" role="dialog" aria-label="Activités"><h2>Activités de ${e(a.nom||a.email)}</h2>
 <div class="chips"><div class="cP"><b>${c.f}</b>Tâches finies</div><div class="cR"><b>${c.o.length}</b>Tâches en cours</div><div style="background:var(--bluebg);color:var(--blue)"><b>${c.p}</b>Pointages saisis</div></div>
 <h3>Tâches en cours qui lui sont attribuées</h3>${c.o.map(t=>`<div class="tl"><div><b>${e(t.nom)}</b><div class="mute">Délai : ${fdd(t.delai)}${isLate(t)?` <span class="late">en retard</span>`:""}</div></div><b>${prog(t)}%</b></div>`).join("")||`<p class="mute">Aucune.</p>`}
 <h3>Dernières tâches finies</h3>${F.map(t=>`<div class="tl"><div><b>${e(t.nom)}</b><div class="mute">Finie le ${fdh(t.fait_a)}</div></div></div>`).join("")||`<p class="mute">Aucune.</p>`}
 <div class="tools" style="margin-top:12px"><button class="main" onclick="$('#md').innerHTML=''">Fermer</button></div></div></div>`}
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

