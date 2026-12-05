/* Module Feedback : envoi (Admin et utilisateurs) et traitement (SuperAdmin) */
let FB=[];const FBT={suggestion:"Suggestion",probleme:"Problème",autre:"Autre"};
async function fbLoad(){try{FB=await all("feedbacks?select=*&order=cree_a.desc");FB.err=null}catch(x){if(x.message=="auth")throw x;const m=x.message;FB=[];FB.err=m}}
const fbN=()=>FB.filter(f=>!f.traite).length;
function fbView(v){
 v.innerHTML=`<h1>Feedback</h1><p class="mute">Une suggestion, un problème ? Écrivez-nous : le message est lu par le SuperAdmin.</p>
 <div class="card"><label class="lb" for="fb_t">Type</label><select id="fb_t" class="full">${Object.entries(FBT).map(([k,l])=>`<option value="${k}">${l}</option>`).join("")}</select><label class="lb" for="fb_m">Message</label><textarea id="fb_m" placeholder="Décrivez votre retour"></textarea><div class="err" id="fb_e" role="alert"></div><button class="main" onclick="fbSend()">Envoyer</button></div>
 <h2>Mes feedbacks</h2><div id="fbl"><div class="card mute">Chargement…</div></div>`;
 fbLoad().then(drawFB).catch(x=>{if(x.message=="auth")loginView("Session expirée, reconnectez-vous.")})}
function drawFB(){const el=$("#fbl");if(!el)return;
 if(FB.err){el.innerHTML=`<div class="card"><b>Impossible de charger les feedbacks.</b><p class="mute">${e(FB.err)}</p><p class="mute">Exécutez les scripts 10 et 11 dans Supabase.</p></div>`;return}
 el.innerHTML=FB.length?FB.map(f=>`<div class="card"><div class="hd2"><span class="mute">${fdh(f.cree_a)}, ${FBT[f.type]}</span><span class="tag ${f.traite?"bP":"bR"}">${f.traite?"Traité":"Non traité"}</span></div><p style="margin:0;white-space:pre-wrap">${e(f.message)}</p>${f.traite&&f.reponse?`<div class="cm cl"><b>Réponse du SuperAdmin</b> <span class="trace">${fdh(f.traite_a)}</span><br>${e(f.reponse)}</div>`:""}</div>`).join(""):`<div class="card"><p class="mute">Vous n’avez envoyé aucun feedback pour l’instant.</p></div>`}
async function fbSend(){const m=$("#fb_m").value.trim(),er=$("#fb_e");er.textContent="";if(m.length<5)return er.textContent="Écrivez au moins quelques mots.";
 try{await api("POST","rpc/envoyer_feedback",{p_type:$("#fb_t").value,p_message:m});toast("Feedback envoyé, merci !");await fbLoad();fbView($("#v"))}catch(x){if(x.message=="auth")return loginView("Session expirée.");er.textContent="Échec : "+x.message}}
function fbAdmin(v){
 v.innerHTML=`<h1>Feedbacks</h1><p class="mute">Retours des Admin et des utilisateurs. Marquez-les comme traités une fois pris en compte : l’auteur voit « traité » ou « non traité », et votre réponse si vous en écrivez une.</p><label class="lb" for="fbf">Afficher</label><select id="fbf" class="full" style="max-width:320px" onchange="S.fbf=this.value;drawFBA()"></select><div style="height:12px"></div><div id="fbl"><div class="card mute">Chargement…</div></div>`;
 loadNames().then(fbLoad).then(drawFBA).catch(x=>{if(x.message=="auth")loginView("Session expirée.")})}
function drawFBA(){const el=$("#fbl");if(!el)return;if(FB.err){el.innerHTML=`<div class="card"><b>Impossible de charger les feedbacks.</b><p class="mute">${e(FB.err)}</p></div>`;return}
 const f=S.fbf||"non",L=FB.filter(x=>f=="tous"||(f=="non"?!x.traite:x.traite));
 $("#fbf").innerHTML=[["non","Non traités ("+FB.filter(x=>!x.traite).length+")"],["oui","Traités ("+FB.filter(x=>x.traite).length+")"],["tous","Tous ("+FB.length+")"]].map(([k,l])=>`<option value="${k}" ${f==k?"selected":""}>${l}</option>`).join("");
 const a=id=>PPL.find(x=>x.user_id==id);
 el.innerHTML=L.length?L.map(x=>`<div class="card"><div class="hd2"><span><b>${e(who(x.auteur))}</b> <span class="mute">${a(x.auteur)?ROLE[a(x.auteur).role]:""}, ${fdh(x.cree_a)}, ${FBT[x.type]}</span></span><span class="tag ${x.traite?"bP":"bR"}">${x.traite?"Traité":"Non traité"}</span></div><p style="white-space:pre-wrap">${e(x.message)}</p>
 <label class="lb" for="rp_${x.id}">Réponse visible de l’auteur (facultative)</label><textarea id="rp_${x.id}" placeholder="Votre réponse">${e(x.reponse||"")}</textarea>
 ${x.traite?`<p class="trace">Traité par ${e(who(x.traite_par))} le ${fdh(x.traite_a)}</p>`:""}
 <div class="tools" style="margin-top:10px"><button class="main" onclick="fbMark('${x.id}',true)">${x.traite?"Enregistrer la réponse":"Marquer comme traité"}</button>${x.traite?`<button onclick="fbMark('${x.id}',false)">Remettre en non traité</button>`:""}</div></div>`).join(""):`<div class="card"><p class="mute">Aucun feedback dans cette catégorie.</p></div>`}
async function fbMark(id,t){try{const r=t?($("#rp_"+id)||{value:""}).value.trim():null;await api("POST","rpc/traiter_feedback",{p_id:id,p_traite:t,p_reponse:r});await fbLoad();toast(t?"Feedback traité.":"Remis en non traité.");if(typeof render=="function")render()}catch(x){if(x.message=="auth")return loginView("Session expirée.");toast("Échec : "+x.message)}}
