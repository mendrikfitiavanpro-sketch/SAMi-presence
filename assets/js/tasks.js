/* Module Tâches : liste, détail, types, attribution, validation, commentaires */
const TK={d:null,f:null,open:{},x:{},err:null,v:null};
const TYP={groupe:"Tâche de groupe",personnelle:"Tâche personnelle",collective:"Tâche collective"};
const who=id=>id?(NM[id]||"Ancien compte"):"—";
const today=()=>new Date().toISOString().slice(0,10);
const fdd=d=>d?new Date(d+"T12:00").toLocaleDateString("fr-FR"):"—";
const fdh=t=>t?new Date(t).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"";
const isLate=t=>t.statut=="ouverte"&&t.delai<today();
const cibOf=id=>TK.d?TK.d.ci.filter(x=>x.tache_id==id):[];
const secOfU=id=>((PPL.find(x=>x.user_id==id)||{}).section)||null;
const secOfT=t=>{if(t.attrib_type=="section")return t.attrib_section;if(t.attrib_type=="personne")return secOfU(t.attrib_user);if(t.attrib_type=="cibles"){const z=[...new Set(cibOf(t.id).map(c=>secOfU(c.user_id)))];return z.length==1?z[0]:null}return null};
const aLabel=t=>t.attrib_type=="libre"?"Libre":t.attrib_type=="admins"?"Admins":t.attrib_type=="section"?"Section "+(SEC[t.attrib_section]||"?"):t.attrib_type=="personne"?who(t.attrib_user):t.attrib_type=="cibles"?(TK.d&&TK.d.ci.length?cibOf(t.id).length+" personne(s)":"Plusieurs personnes"):"À attribuer";
const mineT=t=>t.attrib_type=="cibles"?cibOf(t.id).some(c=>c.user_id==AU.uid):(t.attrib_type=="libre"||(t.attrib_type=="admins"&&SUP())||(t.attrib_type=="section"&&!!ME.section&&t.attrib_section==ME.section)||(t.attrib_type=="personne"&&t.attrib_user==AU.uid));
const canFin=t=>t.statut=="ouverte"&&(t.attrib_type=="cibles"?cibOf(t.id).some(c=>c.user_id==AU.uid&&!c.fait):mineT(t));
const concerne=t=>mineT(t)||t.cree_par==AU.uid;
const prog=t=>t.statut=="faite"?100:t.progression;
async function loadNames(){try{const a=await api("POST","rpc/annuaire",{}),n={};a.forEach(x=>n[x.user_id]=x.label);NM=n;PPL=a}catch(x){if(x.message=="auth")throw x}}
async function tkLoad(){try{
 if(canE("taches")){const r=await Promise.all([all("taches?select=*&order=delai.asc,cree_a.desc"),all("commentaires?select=*&order=cree_a.asc"),all("tache_cibles?select=*"),all("notes_admin?select=*").catch(()=>[]),loadNames()]);TK.d={t:r[0],c:r[1],ci:r[2],n:r[3]}}
 else{const r=await Promise.all([all("taches_vue?select=*&order=delai.asc,cree_a.desc"),loadNames()]);TK.d={t:r[0],c:[],ci:[],n:[]}}
 TK.err=null}catch(x){if(x.message=="auth")throw x;TK.err=x.message}}
const tkErr=()=>`<div class="card"><b>Impossible de charger les tâches.</b><p class="mute">${e(TK.err)}</p><p class="mute">Si le message évoque une table ou une fonction introuvable, exécutez le script 10_taches_types_feedback.sql dans Supabase.</p></div>`;
function tasksView(v){TK.v=v;TK.draw=()=>drawT();
 v.innerHTML=`<h1>Tâches</h1><div class="card mute">Chargement…</div>`;
 tkLoad().then(drawT).catch(x=>{if(x.message=="auth")loginView("Session expirée, reconnectez-vous.")})}
function drawT(){
 const v=TK.v,sp=SUP();
 if(TK.err){v.innerHTML=`<h1>Tâches</h1>`+tkErr();return}
 const T=TK.d.t,G={mine:T.filter(x=>x.statut=="ouverte"&&mineT(x)),open:T.filter(x=>x.statut=="ouverte"),att:T.filter(x=>x.statut=="en_attente"),done:T.filter(x=>x.statut=="faite"),ref:T.filter(x=>x.statut=="refusee")};
 if(!TK.f)TK.f=sp&&G.att.length?"att":"mine";
 const F=[["mine","Mes tâches"],["open","En cours"],["att","En attente de validation"],["done","Finies"],["ref","Refusées"]];
 v.innerHTML=`<div class="hd2"><h1>Tâches</h1><span class="tools" style="margin:0">${typeof LEVEL!="undefined"&&LEVEL=="superadmin"?`<button onclick="S.xc='taches';go('ex')">Exporter</button>`:""}${canE("taches")?`<button class="main" onclick="formT()">Nouvelle tâche</button>`:""}</span></div>${canE("taches")?"":`<p class="mute">Vue non détaillée. L’autorisation d’édition permet d’ouvrir les tâches, d’en proposer et de les commenter.</p>`}
 ${sp?"":`<p class="mute">Les tâches que vous proposez sont envoyées à un Admin pour validation et attribution.</p>`}
 <div class="legend">${Object.entries(SEC).map(([k,l])=>`<span class="achip sc-${k}">${l}</span>`).join("")}</div>
 <label class="lb" for="tf">Afficher</label><select id="tf" class="full" onchange="TK.f=this.value;drawT()">${F.map(([k,l])=>`<option value="${k}" ${TK.f==k?"selected":""}>${l} (${G[k].length})</option>`).join("")}</select><div style="height:12px"></div>
 ${G[TK.f].length?G[TK.f].map(tRow).join(""):`<div class="card"><p class="mute">Aucune tâche dans cette catégorie.</p></div>`}`}
function tRow(t){
 const ex=!!TK.x[t.id],pr=prog(t),sc=secOfT(t),c=sc?"sc-"+sc:"",B={en_attente:["À valider","bR"],ouverte:["En cours","tb"],faite:["Faite","bP"],refusee:["Refusée","bA"]}[t.statut];
 return `<div class="card tk tkc ${c}"><button class="trow" aria-expanded="${ex}" ${canE("taches")?`onclick="TK.x['${t.id}']=${!ex};drawT()"`:""}><span class="tn"><b class="${t.statut=="faite"?"dn":""}">${e(t.nom)}</b><span class="mute">${fdd(t.delai)}${isLate(t)?` <span class="late">en retard</span>`:""}, <span class="achip ${c}">${e(aLabel(t))}</span></span></span>${t.statut=="ouverte"||t.statut=="faite"?`<span class="mp"><span class="bar"><i style="width:${pr}%"></i></span>${pr}%</span>`:""}<span class="tag ${B[1]}">${B[0]}</span>${canE("taches")?`<span class="chv2">${ic("chev",18)}</span>`:""}</button>${ex&&canE("taches")?tDet(t):""}</div>`}
function tDet(t){
 const sp=SUP(),ci=cibOf(t.id),okc=ci.filter(c=>c.fait).length,col=t.attrib_type=="cibles",C=TK.d.c.filter(c=>c.tache_id==t.id),cl=C.filter(c=>c.cloture).pop(),rf=C.filter(c=>c.refus).pop(),nt=sp?TK.d.n.filter(x=>x.tache_id==t.id):[],pr=prog(t),opts=[...new Set([0,25,50,75,t.progression])].sort((a,b)=>a-b);
 const tr=[(t.valide_par&&t.valide_par==t.cree_par)?`Créée par ${e(who(t.cree_par))} le ${fdh(t.cree_a)}`:`Proposée par ${e(who(t.cree_par))} le ${fdh(t.cree_a)}`];
 if(t.valide_par&&t.valide_par!=t.cree_par)tr.push(`${t.statut=="refusee"?"Refusée":"Validée"} par ${e(who(t.valide_par))} le ${fdh(t.valide_a)}`);
 if(t.statut=="faite")tr.push(`Terminée le ${fdh(t.fait_a)}${t.fait_par?`, dernière validation par ${e(who(t.fait_par))}`:""}`);
 if(t.maj_par&&t.statut=="ouverte"&&!col)tr.push(`Progression mise à jour par ${e(who(t.maj_par))} le ${fdh(t.maj_a)}`);
 const ab=(canFin(t)?`<button class="main" onclick="formF('${t.id}')">${col?"Valider de mon côté":"Finir"}</button>`:"")+(sp&&t.statut=="faite"&&!col?`<button onclick="tkDo('rouvrir_tache',{p_id:'${t.id}'},'Tâche rouverte.')">Rouvrir</button>`:"")+(sp?(t.statut=="en_attente"?`<button class="main" onclick="formV('${t.id}')">Valider et attribuer</button><button onclick="formRef('${t.id}')">Refuser</button>`:"")+(t.statut=="ouverte"||(t.statut=="faite"&&!col)?`<button onclick="formT('${t.id}')">Modifier</button>`:"")+`<button onclick="askDelT('${t.id}')" style="color:var(--a)">Supprimer</button>`:"");
 return `<div class="det">${t.detail?`<p>${e(t.detail)}</p>`:`<p class="mute">Aucun détail.</p>`}
 <div class="trace"><span class="tag tb">${TYP[t.type||"groupe"]}</span> <b>Attribution :</b> ${e(aLabel(t))}${t.statut=="ouverte"&&!canFin(t)&&!(col&&mineT(t))?" (vous ne pouvez pas finir cette tâche)":""}</div>
 ${col?`<div class="prog"><div class="bar" style="flex:1"><i style="width:${pr}%"></i></div><b>${okc}/${ci.length}</b></div><div class="pills">${ci.map(c=>`<span class="pill ${c.fait?"bP":"bR"}" title="${c.fait?"Validé le "+fdh(c.fait_a):"En attente"}">${c.fait?"✓":"○"} ${e(who(c.user_id))}</span>`).join("")}</div>`
 :t.statut=="ouverte"?`<div class="prog"><div class="bar" style="flex:1"><i style="width:${pr}%"></i></div><b>${pr}%</b>${mineT(t)||sp?`<select aria-label="Progression" onchange="tkDo('maj_progression',{p_id:'${t.id}',p_p:+this.value})">${opts.map(o=>`<option ${o==t.progression?"selected":""} value="${o}">${o}%</option>`).join("")}</select>`:""}</div>`:""}
 <div class="trace">${tr.join("<br>")}</div>
 ${nt.map(n=>`<div class="cm nt"><b>Message à l’attention des admins, de ${e(who(n.auteur))}</b> <span class="trace">${fdh(n.cree_a)}</span><br>${e(n.texte)}</div>`).join("")}
 ${ab?`<div class="tools" style="margin-top:10px">${ab}</div>`:""}
 ${rf?`<div class="cm rf"><b>Motif du refus, par ${e(who(rf.auteur))}</b> <span class="trace">${fdh(rf.cree_a)}</span><br>${e(rf.texte)}</div>`:""}
 ${cl&&!col?`<div class="cm cl"><b>Clôture par ${e(who(cl.auteur))}</b> <span class="trace">${fdh(cl.cree_a)}</span><br>${e(cl.texte)}</div>`:""}
 <details ${TK.open[t.id]?"open":""} ontoggle="TK.open['${t.id}']=this.open"><summary>Commentaires (${C.length})</summary>${C.filter(c=>c!==rf&&!(c===cl&&!col)).map(c=>`<div class="cm ${c.cloture?"cl":""}"><b>${e(who(c.auteur))}</b>${c.cloture?` <span class="tag bP">Validation</span>`:""} <span class="trace">${fdh(c.cree_a)}</span><br>${e(c.texte)}</div>`).join("")}<div class="tools" style="margin-top:10px"><input id="cm_${t.id}" placeholder="Ajouter un commentaire" aria-label="Commentaire" onkeydown="if(event.key=='Enter')tkCom('${t.id}')"><button onclick="tkCom('${t.id}')">Envoyer</button></div></details></div>`}
async function tkDo(fn,args,msg){try{await api("POST","rpc/"+fn,args);await tkLoad();if(msg)toast(msg)}catch(x){if(x.message=="auth")return loginView("Session expirée, reconnectez-vous.");toast("Échec : "+x.message);await tkLoad().catch(()=>{})}
 if(TK.v&&TK.draw&&TK.v.isConnected)TK.draw()}
function tkCom(id){const t=$("#cm_"+id).value.trim();if(!t)return;TK.open[id]=true;tkDo("commenter_tache",{p_id:id,p_texte:t},"Commentaire ajouté.")}
let CK=new Set(),AT={ty:"groupe",g:"libre",p:null};
const actifs=()=>PPL.filter(x=>!x.label.endsWith("(supprimé)"));
const GCH=[["libre","Libre",""],["section:spirituelle","Spirituelle","sc-spirituelle"],["section:administrative","Administrative","sc-administrative"],["section:musicale","Musicale","sc-musicale"],["section:logistique","Logistique","sc-logistique"],["admins","Admins",""]];
const HINT={groupe:"Une seule personne du groupe choisi la finit.",personnelle:"Recherchez une personne : elle sera seule à pouvoir la finir.",collective:"Recherchez et cochez les personnes concernées. Chacune valide de son côté, la progression suit le nombre de validations."};
const pick=(q,lv,list,fn)=>`<div class="tools" style="margin-top:10px"><input id="${q}" type="search" placeholder="Rechercher un nom" oninput="${fn}" aria-label="Rechercher une personne" autocomplete="off"><select id="${lv}" aria-label="Niveau" onchange="${fn}"><option value="">Tous les niveaux</option><option value="superadmin">SuperAdmin</option><option value="admin">Admin</option><option value="user">Utilisateur</option></select></div><div class="cklist" id="${list}"></div>`;
const attrForm=t=>`<label class="lb" for="a_ty">Type de tâche</label><select id="a_ty" class="full" onchange="AT.ty=this.value;attrSw()"><option value="groupe">Tâche de groupe</option><option value="personnelle">Tâche personnelle</option><option value="collective">Tâche collective</option></select><p class="mute" id="a_hint"></p>
 <div id="a_g"><div id="a_gc"></div></div>
 <div id="a_p" hidden>${pick("a_q1","a_lv1","a_pl","drawP()")}<p class="mute" id="a_ps"></p></div>
 <div id="a_c" hidden>${pick("a_q2","a_lv2","a_ck","fillC()")}<div class="tools" style="margin-top:10px">${Object.entries(SEC).map(([k,l])=>`<button type="button" onclick="ckSec('${k}')">+ ${l}</button>`).join("")}<button type="button" onclick="ckAll(true)">Cocher la liste</button><button type="button" onclick="ckAll(false)">Décocher la liste</button></div><p class="mute" id="a_cn"></p></div>`;
const srch=(q,lv)=>{const s=$(q).value.toLowerCase().trim(),l=$(lv).value;return actifs().filter(x=>(!l||x.role==l)&&(!s||x.label.toLowerCase().includes(s)))};
const who2=x=>`<b>${e(x.label)}</b><br><span class="mute">${ROLE[x.role]}${x.section?", "+SEC[x.section]:""}</span>`;
function attrSw(){const ty=AT.ty;$("#a_g").hidden=ty!="groupe";$("#a_p").hidden=ty!="personnelle";$("#a_c").hidden=ty!="collective";$("#a_hint").textContent=HINT[ty];if(ty=="groupe")drawG();if(ty=="personnelle")drawP();if(ty=="collective")fillC()}
function drawG(){$("#a_gc").innerHTML=GCH.map(([k,l,c])=>`<button type="button" class="chs ${c}" aria-pressed="${AT.g==k}" onclick="AT.g='${k}';drawG()">${l}</button>`).join("")}
function pickP(id){AT.p=id;$("#a_ps").textContent=id?"Personne choisie : "+who(id):""}
function drawP(){$("#a_pl").innerHTML=srch("#a_q1","#a_lv1").map(x=>`<label class="sx"><input type="radio" name="a_pr" ${AT.p==x.user_id?"checked":""} onchange="pickP('${x.user_id}')"><span>${who2(x)}</span></label>`).join("")||`<p class="mute">Aucun résultat.</p>`;pickP(AT.p)}
function fillC(){$("#a_ck").innerHTML=srch("#a_q2","#a_lv2").map(x=>`<label class="sx"><input type="checkbox" ${CK.has(x.user_id)?"checked":""} onchange="ckT('${x.user_id}',this.checked)"><span>${who2(x)}</span></label>`).join("")||`<p class="mute">Aucun résultat.</p>`;$("#a_cn").textContent=CK.size+" personne(s) sélectionnée(s)"}
function ckT(id,on){on?CK.add(id):CK.delete(id);$("#a_cn").textContent=CK.size+" personne(s) sélectionnée(s)"}
function ckSec(k){actifs().forEach(x=>{if(x.section==k)CK.add(x.user_id)});fillC()}
function ckAll(on){srch("#a_q2","#a_lv2").forEach(x=>on?CK.add(x.user_id):CK.delete(x.user_id));fillC()}
function attrInit(t){CK=new Set(t.id?cibOf(t.id).map(c=>c.user_id):[]);AT={ty:t.type||"groupe",g:t.attrib_type=="section"?"section:"+t.attrib_section:t.attrib_type=="admins"?"admins":"libre",p:t.attrib_user||null};$("#a_ty").value=AT.ty;attrSw()}
const readAttr=()=>{const ty=AT.ty;
 if(ty=="personnelle")return{p_type:ty,p_attrib_type:"personne",p_attrib_section:null,p_attrib_user:AT.p,p_cibles:null};
 if(ty=="collective")return{p_type:ty,p_attrib_type:"cibles",p_attrib_section:null,p_attrib_user:null,p_cibles:[...CK]};
 const g=AT.g,s=g.startsWith("section:");return{p_type:ty,p_attrib_type:s?"section":g,p_attrib_section:s?g.slice(8):null,p_attrib_user:null,p_cibles:null}};
const attrOk=a=>a.p_type=="collective"&&!a.p_cibles.length?"Sélectionnez au moins une personne.":a.p_type=="personnelle"&&!a.p_attrib_user?"Choisissez une personne.":"";
function formF(id){const t=TK.d.t.find(x=>x.id==id),col=t.attrib_type=="cibles";
 $("#md").innerHTML=`<div class="modal"><div class="card" role="dialog" aria-label="Finir la tâche"><h2>${col?"Valider cette tâche de votre côté ?":"Finir cette tâche ?"}</h2><p><b>${e(t.nom)}</b></p><p class="mute">${col?"Votre validation sera enregistrée à votre nom ; la tâche sera terminée quand toutes les personnes concernées l’auront validée.":"La tâche sera marquée comme faite à votre nom."} Un commentaire de clôture est obligatoire.</p><label class="lb" for="f_c">Commentaire de clôture</label><textarea id="f_c" placeholder="Ce qui a été fait, résultat, remarques…"></textarea><div class="err" id="f_e" role="alert"></div><div class="tools" style="margin-top:10px"><button onclick="$('#md').innerHTML=''">Annuler</button><button class="main" onclick="doFin('${id}')">Confirmer</button></div></div></div>`}
function doFin(id){const c=$("#f_c").value.trim();if(c.length<3){$("#f_e").textContent="Le commentaire de clôture est obligatoire.";return}TK.open[id]=true;$("#md").innerHTML="";tkDo("finir_tache",{p_id:id,p_commentaire:c},"Validation enregistrée.")}
function formRef(id){const t=TK.d.t.find(x=>x.id==id);
 $("#md").innerHTML=`<div class="modal"><div class="card" role="dialog" aria-label="Refuser la tâche"><h2>Refuser cette tâche ?</h2><p><b>${e(t.nom)}</b>, proposée par ${e(who(t.cree_par))}.</p><label class="lb" for="r_m">Motif de refus</label><textarea id="r_m" placeholder="Expliquez pourquoi la tâche est refusée"></textarea><div class="err" id="r_e" role="alert"></div><div class="tools" style="margin-top:10px"><button onclick="$('#md').innerHTML=''">Annuler</button><button class="main" onclick="doRef('${id}')">Confirmer le refus</button></div></div></div>`}
function doRef(id){const m=$("#r_m").value.trim();if(m.length<3){$("#r_e").textContent="Le motif de refus est obligatoire.";return}$("#md").innerHTML="";tkDo("valider_tache",{p_id:id,p_ok:false,p_motif:m},"Tâche refusée.")}
function formV(id){const t=TK.d.t.find(x=>x.id==id),n=TK.d.n.filter(x=>x.tache_id==id);
 $("#md").innerHTML=`<div class="modal"><div class="card" role="dialog" aria-label="Valider la tâche"><h2>Valider la tâche</h2><p><b>${e(t.nom)}</b>, proposée par ${e(who(t.cree_par))}.</p>${n.map(x=>`<div class="cm nt"><b>Message privé</b><br>${e(x.texte)}</div>`).join("")}<p class="mute">Choisissez le type et l’attribution.</p>${attrForm({})}<div class="tools" style="margin-top:14px"><button onclick="$('#md').innerHTML=''">Annuler</button><button class="main" onclick="doVal('${id}')">Valider et attribuer</button></div></div></div>`;attrInit({})}
function doVal(id){const a=readAttr(),m=attrOk(a);if(m)return toast(m);$("#md").innerHTML="";tkDo("valider_tache",Object.assign({p_id:id,p_ok:true},a),"Tâche validée et attribuée.")}
function formT(id){const t=id?TK.d.t.find(x=>x.id==id):{nom:"",detail:"",delai:new Date(Date.now()+7*864e5).toISOString().slice(0,10)},sp=SUP();
 $("#md").innerHTML=`<div class="modal"><div class="card" role="dialog" aria-label="Tâche"><h2>${id?"Modifier la tâche":"Nouvelle tâche"}</h2>${!sp?`<p class="mute">Votre tâche sera envoyée à un Admin pour validation et attribution.</p>`:""}
 <label class="lb" for="t_n">Nom</label><input id="t_n" class="full" value="${e(t.nom)}"><label class="lb" for="t_d">Détail</label><textarea id="t_d">${e(t.detail)}</textarea><label class="lb" for="t_l">Délai de finalisation</label><input id="t_l" type="date" class="full" value="${e(t.delai)}">
 ${sp?attrForm(t):`<label class="lb" for="t_note">Message pour l’administrateur (facultatif)</label><textarea id="t_note" placeholder="Visible uniquement par les Admin et le SuperAdmin"></textarea>`}
 <div class="tools" style="margin-top:14px"><button onclick="$('#md').innerHTML=''">Annuler</button><button class="main" onclick="saveT(${id?`'${id}'`:"null"})">${id?"Enregistrer":sp?"Créer la tâche":"Envoyer pour validation"}</button></div></div></div>`;if(sp)attrInit(t)}
async function saveT(id){const n=$("#t_n").value.trim(),d=$("#t_d").value.trim(),l=$("#t_l").value;
 if(!n||!l)return toast("Le nom et le délai sont obligatoires.");
 const base={p_nom:n,p_detail:d,p_delai:l};let a={};
 if(SUP()){a=readAttr();const m=attrOk(a);if(m)return toast(m)}else a={p_note:$("#t_note").value.trim()};
 $("#md").innerHTML="";await tkDo(id?"modifier_tache":"creer_tache",id?Object.assign({p_id:id},base,a):Object.assign(base,a),id?"Tâche modifiée.":SUP()?"Tâche créée.":"Tâche envoyée pour validation.")}
function askDelT(id){const t=TK.d.t.find(x=>x.id==id);$("#md").innerHTML=`<div class="modal"><div class="card"><h2>Supprimer cette tâche ?</h2><p>${e(t.nom)} et ses commentaires seront supprimés. Cette action est définitive.</p><div class="tools"><button onclick="$('#md').innerHTML=''">Annuler</button><button class="main" onclick="$('#md').innerHTML='';tkDo('supprimer_tache',{p_id:'${id}'},'Tâche supprimée.')">Supprimer</button></div></div></div>`}
// ----- Feedback -----
