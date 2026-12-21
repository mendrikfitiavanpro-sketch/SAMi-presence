/* Utilisateur : liste membre (lecture : liste sans détails ; édition : fiches et ajout de membres) */
let UM=[];
const FM=[["nom_complet","Nom complet"],["appellation","Appellation (prénom d’usage)"],["classe","Classe"],["date_naissance","Date de naissance","date"],["annee_adhesion","Année d’adhésion","number"],["adresse","Adresse"],["nom_pere","Père"],["contact_pere","Téléphone du père"],["nom_mere","Mère"],["contact_mere","Téléphone de la mère"],["tuteur","Tuteur(trice)"],["contact_tuteur","Téléphone du tuteur"]];
async function membresU(v){
 v.innerHTML=`<h1>Liste membre</h1><div class="card mute">Chargement…</div>`;
 try{UM=await all((canE("membres")?"members":"membres_vue")+"?select=*&order=numero")}
 catch(x){if(x.message=="auth")return loginView("Session expirée, reconnectez-vous.");v.innerHTML=`<h1>Liste membre</h1><div class="card"><b>Impossible de charger la liste.</b><p class="mute">${e(x.message)}</p><p class="mute">Exécutez le script 14_autorisation_membres.sql dans Supabase.</p></div>`;return}
 drawMU(v)}
function drawMU(v){const ed=canE("membres"),q=(S.mq||"").toLowerCase().trim(),L=UM.filter(m=>!q||String(m.numero)==q||(m.nom_complet||"").toLowerCase().includes(q)||(m.appellation||"").toLowerCase().includes(q));
 v.innerHTML=`<div class="hd2"><h1>Liste membre</h1>${ed?`<button class="main" onclick="formMU()">Ajouter</button>`:""}</div>${ed?"":`<p class="mute">Vue non détaillée. L’autorisation d’édition donne accès aux fiches, à l’ajout et à la mise à jour des membres.</p>`}
 <input id="mq" type="search" class="full" placeholder="Rechercher un nom ou un numéro" value="${e(S.mq||"")}" aria-label="Rechercher" autocomplete="off"><p class="mute">${L.length} membre${L.length>1?"s":""}</p>
 ${L.slice(0,150).map(m=>`<div class="card res" style="margin:8px 0"><div class="who">${av(m.numero,m.appellation||m.nom_complet)}<div><b>${e(m.appellation||m.nom_complet)}</b><br><span class="mute">N° ${m.numero}${m.classe?", "+e(m.classe):""}</span></div></div>${ed?`<button onclick="ficheMU(${m.numero})">Fiche</button>`:""}</div>`).join("")}${L.length>150?`<p class="mute">150 premiers résultats : affinez la recherche.</p>`:""}`;
 const q2=$("#mq");q2.oninput=x=>{S.mq=x.target.value;drawMU(v);const z=$("#mq");z.focus();z.setSelectionRange(99,99)}}
function ficheMU(n){const m=UM.find(x=>x.numero==n),f=d=>d?new Date(d+"T12:00").toLocaleDateString("fr-FR"):"";
 $("#md").innerHTML=`<div class="modal" onclick="if(event.target==this)$('#md').innerHTML=''"><div class="card" role="dialog" aria-label="Fiche du membre"><h2>N° ${e(m.numero)}, ${e(m.nom_complet||m.appellation)}</h2><dl class="fl">${[["Appellation",m.appellation],["Classe",m.classe],["Naissance",f(m.date_naissance)],["Année d’adhésion",m.annee_adhesion],["Adresse",m.adresse],["Père",m.nom_pere],["Contact du père",m.contact_pere],["Mère",m.nom_mere],["Contact de la mère",m.contact_mere],["Tuteur",m.tuteur],["Contact du tuteur",m.contact_tuteur]].map(([k,y])=>`<dt>${k}</dt><dd>${e(y)||"—"}</dd>`).join("")}</dl><div class="tools" style="margin-top:12px"><button class="main" onclick="$('#md').innerHTML=''">Fermer</button><button onclick="formMU(${m.numero})">Modifier</button></div></div></div>`}
function formMU(n){const m=n?UM.find(x=>x.numero==n):null,nx=Math.max(0,...UM.map(x=>x.numero))+1;
 $("#md").innerHTML=`<div class="modal"><div class="card" role="dialog" aria-label="${m?"Modifier le membre":"Nouveau membre"}"><h2>${m?"Modifier le membre":"Nouveau membre"}</h2><label class="lb" for="g_numero">N°</label><input id="g_numero" type="number" min="1" value="${m?m.numero:nx}" class="full" ${m?"readonly":""}>${FM.map(([k,l,t])=>`<label class="lb" for="g_${k}">${l}</label><input id="g_${k}" type="${t||"text"}" value="${m?e(m[k]):""}" class="full">`).join("")}<div class="tools" style="margin-top:14px"><button onclick="$('#md').innerHTML=''">Annuler</button><button class="main" onclick="saveMU(${m?m.numero:"null"})">Enregistrer</button></div><p class="mute">La suppression d’un membre est réservée aux Admin et au SuperAdmin.</p></div></div>`}
async function saveMU(old){const g=k=>$("#g_"+k).value.trim(),o={},n=parseInt(g("numero"),10);
 FM.forEach(([k,l,t])=>{o[k]=t=="date"?(g(k)||null):t=="number"?(g(k)?parseInt(g(k),10):null):g(k)});
 if(!n||n<1)return toast("Le numéro est obligatoire.");
 if(!o.nom_complet&&!o.appellation)return toast("Renseignez au moins le nom ou l’appellation.");
 if(!old&&UM.some(m=>m.numero==n))return toast("Ce numéro est déjà attribué.");
 o.numero=n;
 try{await (old?api("PATCH","members?numero=eq."+old,o):api("POST","members",o));$("#md").innerHTML="";toast(old?"Membre mis à jour.":"Membre ajouté.");membresU($("#v"))}catch(x){if(x.message=="auth")return loginView("Session expirée.");toast("Échec : "+x.message)}}
