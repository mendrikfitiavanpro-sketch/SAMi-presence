/* Module Feedback : tickets des Admin et utilisateurs, commentaires, clôture (SuperAdmin) */
let FB=[],FBC=[],FBV=null;const FBO={};
const FBT={suggestion:"Suggestion",probleme:"Problème",autre:"Autre"};
async function fbLoad(){try{const r=await Promise.all([all("feedbacks?select=*&order=cree_a.desc"),all("feedback_commentaires?select=*&order=cree_a.asc")]);FB=r[0];FBC=r[1];FB.err=null}catch(x){if(x.message=="auth")throw x;const m=x.message;FB=[];FBC=[];FB.err=m}}
const fbN=()=>FB.filter(f=>!f.traite).length;
function fbView(v){FBV=drawFB;
 v.innerHTML=`<h1>Feedback</h1><p class="mute">Une suggestion, un problème ? Écrivez-nous : le message devient un ticket lu par le SuperAdmin. Vous pouvez le commenter tant qu’il n’est pas clos.</p>
 <div class="card"><label class="lb" for="fb_t">Type</label><select id="fb_t" class="full">${Object.entries(FBT).map(([k,l])=>`<option value="${k}">${l}</option>`).join("")}</select><label class="lb" for="fb_m">Message</label><textarea id="fb_m" placeholder="Décrivez votre retour"></textarea><div class="err" id="fb_e" role="alert"></div><button class="main" onclick="fbSend()">Envoyer</button></div>
 <h2>Mes tickets</h2><div id="fbl"><div class="card mute">Chargement…</div></div>`;
 loadNames().then(fbLoad).then(drawFB).catch(x=>{if(x.message=="auth")loginView("Session expirée, reconnectez-vous.")})}
function fbCard(f,sup){
 const C=FBC.filter(c=>c.feedback_id==f.id),a=PPL.find(x=>x.user_id==f.auteur);
 return `<div class="card"><div class="hd2"><span>${sup?`<b>${e(who(f.auteur))}</b> <span class="mute">${a?ROLE[a.role]+", ":""}`:`<span class="mute">`}${fdh(f.cree_a)}, ${FBT[f.type]}</span></span><span class="tag ${f.traite?"bP":"bR"}">${f.traite?"Traité":"Non traité"}</span></div>
 <p style="white-space:pre-wrap;margin:8px 0">${e(f.message)}</p>
 <details ${FBO[f.id]?"open":""} ontoggle="FBO['${f.id}']=this.open"><summary>Commentaires (${C.length})</summary>${C.map(c=>`<div class="cm"><b>${e(who(c.auteur))}</b> <span class="trace">${fdh(c.cree_a)}</span><br>${e(c.texte)}</div>`).join("")}${f.traite?"":`<div class="tools" style="margin-top:10px"><input id="fc_${f.id}" placeholder="Ajouter un commentaire" aria-label="Commentaire" onkeydown="if(event.key=='Enter')fbCom('${f.id}')"><button onclick="fbCom('${f.id}')">Envoyer</button></div>`}</details>
 ${f.traite?`<div class="cm cl"><b>Commentaire de clôture</b>${f.traite_par?" par "+e(who(f.traite_par)):""} <span class="trace">${fdh(f.traite_a)}</span><br>${e(f.reponse||"Aucun commentaire de clôture (ticket clos avant l’obligation).")}</div>`
 :sup?`<label class="lb" for="rp_${f.id}">Commentaire de clôture (obligatoire)</label><textarea id="rp_${f.id}" placeholder="Réponse apportée, décision prise…"></textarea><div class="err" id="re_${f.id}" role="alert"></div>`:""}
 ${sup?`<div class="tools" style="margin-top:10px">${f.traite?"":`<button class="main" onclick="fbClose('${f.id}')">Clôturer le ticket</button>`}<button onclick="fbAskDel('${f.id}')" style="color:var(--a)">Supprimer</button></div>`:""}</div>`}
function drawFB(){const el=$("#fbl");if(!el)return;
 if(FB.err){el.innerHTML=`<div class="card"><b>Impossible de charger les tickets.</b><p class="mute">${e(FB.err)}</p><p class="mute">Exécutez les scripts 10, 11 et 12 dans Supabase.</p></div>`;return}
 el.innerHTML=FB.length?FB.map(f=>fbCard(f,false)).join(""):`<div class="card"><p class="mute">Vous n’avez envoyé aucun ticket pour l’instant.</p></div>`}
async function fbSend(){const m=$("#fb_m").value.trim(),er=$("#fb_e");er.textContent="";if(m.length<5)return er.textContent="Écrivez au moins quelques mots.";
 try{await api("POST","rpc/envoyer_feedback",{p_type:$("#fb_t").value,p_message:m});toast("Ticket envoyé, merci !");await fbLoad();fbView($("#v"))}catch(x){if(x.message=="auth")return loginView("Session expirée.");er.textContent="Échec : "+x.message}}
async function fbCom(id){const t=$("#fc_"+id).value.trim();if(!t)return;FBO[id]=true;
 try{await api("POST","rpc/commenter_feedback",{p_id:id,p_texte:t});await fbLoad();if(FBV)FBV()}catch(x){if(x.message=="auth")return loginView("Session expirée.");toast("Échec : "+x.message)}}
function fbAdmin(v){FBV=drawFBA;
 v.innerHTML=`<h1>Tickets de feedback</h1><p class="mute">Commentez les tickets, puis clôturez-les avec un commentaire obligatoire, visible de l’auteur. Un ticket clos ne se modifie plus, mais peut être supprimé.</p><label class="lb" for="fbf">Afficher</label><select id="fbf" class="full" style="max-width:320px" onchange="S.fbf=this.value;drawFBA()"></select><div style="height:12px"></div><div id="fbl"><div class="card mute">Chargement…</div></div>`;
 loadNames().then(fbLoad).then(drawFBA).catch(x=>{if(x.message=="auth")loginView("Session expirée.")})}
function drawFBA(){const el=$("#fbl");if(!el)return;if(FB.err){el.innerHTML=`<div class="card"><b>Impossible de charger les tickets.</b><p class="mute">${e(FB.err)}</p><p class="mute">Exécutez le script 12_feedback_tickets.sql dans Supabase.</p></div>`;return}
 const f=S.fbf||"non",L=FB.filter(x=>f=="tous"||(f=="non"?!x.traite:x.traite));
 $("#fbf").innerHTML=[["non","Non traités ("+FB.filter(x=>!x.traite).length+")"],["oui","Traités ("+FB.filter(x=>x.traite).length+")"],["tous","Tous ("+FB.length+")"]].map(([k,l])=>`<option value="${k}" ${f==k?"selected":""}>${l}</option>`).join("");
 el.innerHTML=L.length?L.map(x=>fbCard(x,true)).join(""):`<div class="card"><p class="mute">Aucun ticket dans cette catégorie.</p></div>`}
async function fbClose(id){const c=$("#rp_"+id).value.trim(),er=$("#re_"+id);er.textContent="";if(c.length<3)return er.textContent="Le commentaire de clôture est obligatoire.";
 try{await api("POST","rpc/cloturer_feedback",{p_id:id,p_commentaire:c});await fbLoad();toast("Ticket clôturé.");if(typeof render=="function")render()}catch(x){if(x.message=="auth")return loginView("Session expirée.");toast("Échec : "+x.message)}}
function fbAskDel(id){$("#md").innerHTML=`<div class="modal"><div class="card"><h2>Supprimer ce ticket ?</h2><p>Le ticket et ses commentaires seront supprimés. Cette action est définitive.</p><div class="tools"><button onclick="$('#md').innerHTML=''">Annuler</button><button class="main" onclick="fbDel('${id}')">Supprimer</button></div></div></div>`}
async function fbDel(id){$("#md").innerHTML="";try{await api("POST","rpc/supprimer_feedback",{p_id:id});await fbLoad();toast("Ticket supprimé.");if(typeof render=="function")render()}catch(x){if(x.message=="auth")return loginView("Session expirée.");toast("Échec : "+x.message)}}
