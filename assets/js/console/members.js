/* Données > Membres : liste, fiche, ajout, modification, suppression */
const F=[["nom_complet","Nom complet"],["appellation","Appellation (prénom d’usage)"],["classe","Classe"],["date_naissance","Date de naissance","date"],["annee_adhesion","Année d’adhésion","number"],["adresse","Adresse"],["nom_pere","Père"],["contact_pere","Téléphone du père"],["nom_mere","Mère"],["contact_mere","Téléphone de la mère"],["tuteur","Tuteur(trice)"],["contact_tuteur","Téléphone du tuteur"]];
function mb(v){
 if(LEVEL!="superadmin")return mbLite(v);
 v.innerHTML=`<div class="card"><div class="tools"><input id="q" type="search" placeholder="Numéro ou nom" value="${e(S.q)}" aria-label="Rechercher"><select id="so" aria-label="Trier"><option value="pct">Assiduité (du plus bas)</option><option value="num">Numéro</option><option value="A">Absences</option><option value="R">Retards</option></select><select id="sf" aria-label="Statut">${msOpts(S.ms||"")}</select><button class="main" onclick="formM()">Ajouter un membre</button><button onclick="S.xc='membres';go('ex')">Exporter la liste</button></div><div class="mute" id="mc"></div><div class="sc" id="mt"></div></div>`;
 $("#so").value=S.sort;$("#q").oninput=x=>{S.q=x.target.value;drawM()};$("#so").onchange=x=>{S.sort=x.target.value;drawM()};$("#sf").onchange=x=>{S.ms=x.target.value;drawM()};drawM();
}
function drawM(){
 const q=S.q.toLowerCase().trim();
 const L=S.members.filter(m=>(!q||String(m.numero)==q||m.nom_complet.toLowerCase().includes(q)||m.appellation.toLowerCase().includes(q))&&msOK(m,S.ms)).map(m=>({m,...mst(m)}));
 L.sort(S.sort=="num"?(a,b)=>a.m.numero-b.m.numero:S.sort=="pct"?(a,b)=>a.pct-b.pct:(a,b)=>b[S.sort]-a[S.sort]);
 $("#mc").textContent=L.length+" membre(s)";
 $("#mt").innerHTML=`<table><thead><tr><th>N°</th><th>Statut</th><th>Appellation</th><th>Nom complet</th><th>Classe</th><th>Assiduité</th><th>P</th><th>R</th><th>A</th><th></th></tr></thead><tbody>${L.map(x=>`<tr><td>${x.m.numero}</td><td>${stTag(x.m.statut)}</td><td>${e(ap(x.m))}</td><td>${e(x.m.nom_complet)}</td><td>${e(x.m.classe)}</td><td><div style="display:flex;gap:8px;align-items:center"><div class="bar"><i style="width:${x.pct}%"></i></div>${x.pct}%</div></td><td>${x.P}</td><td>${x.R}</td><td>${x.A}</td><td><button onclick="fiche(${x.m.numero})">Fiche</button></td></tr>`).join("")||`<tr><td colspan="10" class="mute">Aucun membre ne correspond.</td></tr>`}</tbody></table>`;
}
function fiche(n){const m=mem(n),x=mst(m),D=doneF(),f=d=>d?new Date(d+"T12:00").toLocaleDateString("fr-FR"):"";
 $("#md").innerHTML=`<div class="modal" onclick="if(event.target==this)$('#md').innerHTML=''"><div class="card" role="dialog" aria-label="Fiche du membre"><h2>N° ${e(m.numero)} · ${e(m.nom_complet||ap(m))}</h2><p class="mute">Appellation : ${e(ap(m))}. Assiduité ${x.pct}% (${x.P} P, ${x.R} R, ${x.A} A).</p>
 <div class="dots" aria-label="Historique">${D.slice(-16).map(s=>`<span class="b${stt(s,n)}" title="${e(fd(s.date))}">${stt(s,n)}</span>`).join("")}</div><br>
 <dl class="fl">${[["Statut",m.statut||"Inactif"],["Classe",m.classe],["Naissance",f(m.date_naissance)],["Année d’adhésion",m.annee_adhesion],["Adresse",m.adresse],["Père",m.nom_pere],["Contact du père",m.contact_pere],["Mère",m.nom_mere],["Contact de la mère",m.contact_mere],["Tuteur",m.tuteur],["Contact du tuteur",m.contact_tuteur]].map(([k,y])=>`<dt>${k}</dt><dd>${e(y)||"—"}</dd>`).join("")}</dl>
 <div class="tools" style="margin-top:12px"><button onclick="$('#md').innerHTML=''">Fermer</button><button class="main" onclick="formM(${n})">Modifier</button><button onclick="statutM(${n},'${m.statut||"Inactif"}')">Modifier le statut</button></div></div></div>`}
function formM(n){
 const m=n?mem(n):{numero:Math.max(0,...S.members.map(x=>x.numero))+1};
 $("#md").innerHTML=`<div class="modal"><div class="card" role="dialog" aria-label="Membre"><h2>${n?"Modifier le membre":"Nouveau membre"}</h2><label class="mute" for="f_numero">N°</label><br><input id="f_numero" type="number" min="1" value="${e(m.numero)}" class="full" ${n&&LEVEL!="superadmin"?"readonly":""}>${F.map(([k,l,t])=>`<br><label class="mute" for="f_${k}">${l}</label><br>${t=="sec"?`<select id="f_${k}" class="full"><option value="">Aucune</option>${Object.entries(SEC).map(([a,b])=>`<option value="${a}" ${m[k]==a?"selected":""}>${b}</option>`).join("")}</select>`:`<input id="f_${k}" type="${t||"text"}" value="${e(m[k])}" class="full">`}`).join("")}<div class="tools" style="margin-top:14px"><button onclick="$('#md').innerHTML=''">Annuler</button><button class="main" onclick="saveM(${n||"null"})">Enregistrer</button>${n&&LEVEL=="superadmin"?`<button onclick="askDel(${n})" style="color:var(--a)">Supprimer</button>`:""}</div></div></div>`}
function saveM(old){
 const g=k=>$("#f_"+k).value.trim(),o={},n=parseInt(g("numero"),10);
 F.forEach(([k,l,t])=>{o[k]=t=="sec"?(g(k)||null):t=="date"?(g(k)||null):t=="number"?(g(k)?parseInt(g(k),10):null):g(k)});
 if(!n||n<1)return toast("Le numéro est obligatoire.");
 if(!o.nom_complet&&!o.appellation)return toast("Renseignez au moins le nom ou l’appellation.");
 if(S.members.some(m=>m.numero==n&&m.numero!=old))return toast("Ce numéro est déjà attribué à un autre membre.");
 o.numero=n;
 act(()=>old?api("PATCH","members?numero=eq."+old,o):api("POST","members",o),old?"Membre modifié.":"Membre ajouté.");
}
function askDel(n){const m=mem(n);$("#md").innerHTML=`<div class="modal"><div class="card"><h2>Supprimer ce membre ?</h2><p>N° ${e(m.numero)} · ${e(m.nom_complet||ap(m))}. Sa fiche et tous ses pointages seront supprimés. Cette action est définitive.</p><div class="tools"><button onclick="formM(${n})">Retour</button><button class="main" onclick="delM(${n})">Supprimer</button></div></div></div>`}
function delM(n){act(()=>api("DELETE","members?numero=eq."+n),"Membre supprimé.")}


/* Admin : liste membre selon l'autorisation (lecture : sans détails ; édition : fiches et ajout) */
function mbLite(v){const ed=canE("membres");
 v.innerHTML=`<h1>Liste membre</h1><div class="card"><div class="tools"><input id="q" type="search" placeholder="Numéro ou nom" value="${e(S.q)}" aria-label="Rechercher"><select id="sf" aria-label="Statut" onchange="S.ms=this.value;drawML()">${msOpts(S.ms||"")}</select>${ed?`<button class="main" onclick="formM()">Ajouter un membre</button>`:""}</div><div class="mute" id="mc"></div><div class="sc" id="mt"></div></div>${ed?"":`<p class="mute">Vue non détaillée. L’autorisation d’édition donne accès aux fiches, à l’ajout et à la mise à jour des membres.</p>`}`;
 $("#q").oninput=x=>{S.q=x.target.value;drawML()};drawML()}
function drawML(){const ed=canE("membres"),q=S.q.toLowerCase().trim(),L=S.members.filter(m=>(!q||String(m.numero)==q||(m.nom_complet||"").toLowerCase().includes(q)||(m.appellation||"").toLowerCase().includes(q))&&msOK(m,S.ms));
 $("#mc").textContent=L.length+" membre(s)";
 $("#mt").innerHTML=`<table><thead><tr><th>N°</th><th>Statut</th><th>Appellation</th><th>Nom complet</th><th>Classe</th>${ed?"<th></th>":""}</tr></thead><tbody>${L.map(m=>`<tr><td>${m.numero}</td><td>${stTag(m.statut)}</td><td>${e(ap(m))}</td><td>${e(m.nom_complet)}</td><td>${e(m.classe)}</td>${ed?`<td><button onclick="ficheL(${m.numero})">Fiche</button></td>`:""}</tr>`).join("")||`<tr><td colspan="6" class="mute">Aucun membre ne correspond.</td></tr>`}</tbody></table>`}
function ficheL(n){const m=mem(n),f=d=>d?new Date(d+"T12:00").toLocaleDateString("fr-FR"):"";
 $("#md").innerHTML=`<div class="modal" onclick="if(event.target==this)$('#md').innerHTML=''"><div class="card" role="dialog" aria-label="Fiche du membre"><h2>N° ${e(m.numero)} · ${e(m.nom_complet||ap(m))}</h2><dl class="fl">${[["Appellation",ap(m)],["Statut",m.statut||"Inactif"],["Classe",m.classe],["Naissance",f(m.date_naissance)],["Année d’adhésion",m.annee_adhesion],["Adresse",m.adresse],["Père",m.nom_pere],["Contact du père",m.contact_pere],["Mère",m.nom_mere],["Contact de la mère",m.contact_mere],["Tuteur",m.tuteur],["Contact du tuteur",m.contact_tuteur]].map(([k,y])=>`<dt>${k}</dt><dd>${e(y)||"—"}</dd>`).join("")}</dl><div class="tools" style="margin-top:12px"><button class="main" onclick="$('#md').innerHTML=''">Fermer</button>${canE("membres")?`<button onclick="formM(${n})">Modifier</button><button onclick="statutM(${n},'${m.statut||"Inactif"}')">Modifier le statut</button>`:""}</div></div></div>`}
