/* Utilisateur : pointage (Fianarankira par numéro, Fivoriana par nom), validation */
function renderPt(){
 const v=$("#v"),o=S.open;
 if(!o&&S.recap){const r=S.recap,L=k=>r.rows.filter(x=>x.statut==k).map(x=>e(ap(x.numero))).join(", ")||"Aucun",c=k=>r.rows.filter(x=>x.statut==k).length;
  v.innerHTML=`<h2>Récapitulatif</h2><p class="mute">${e(lieuOf(r.s))}, ${e(fd(r.s.date))}. Enregistré dans la base.</p><div class="chips"><div class="cP"><b>${c("P")}</b>P</div><div class="cR"><b>${c("R")}</b>R</div><div class="cA"><b>${c("A")}</b>A</div></div><div class="card"><b>Présents</b><div class="mute">${L("P")}</div></div><div class="card"><b>Retards</b><div class="mute">${L("R")}</div></div><div class="card"><b>Absents</b><div class="mute">${L("A")}</div></div><button class="main full" onclick="S.recap=null;render()">Nouvelle présence</button>`;return}
 if(!o){v.innerHTML=`<h2>Nouvelle présence</h2><div class="card"><label class="mute" for="ct">Catégorie</label><br><select id="ct" class="full" onchange="$('#lx_w').hidden=this.value=='fivoriana'"><option value="fianarankira">Fianarankira</option><option value="fivoriana">Fivoriana</option></select><br><br><label class="mute" for="dt">Date</label><br><input id="dt" type="date" value="${new Date().toISOString().slice(0,10)}"><br><br><div id="lx_w"><label class="mute" for="lx">Lieu</label><br><input id="lx" value="Salle principale" class="full"><br><br></div><button class="main full" onclick="create()">Commencer le pointage</button></div>`;return}
 if(o.categorie=="fivoriana")return renderPtF(v,o);
 const P=S.marks.filter(x=>x.statut=="P").length,R=S.marks.filter(x=>x.statut=="R").length;
 const m=S.num?S.roster.find(x=>x.numero==+S.num):null,k=m&&S.marks.find(x=>x.numero==m.numero);
 const rows=[0,1,2,3,4].map(i=>{const x=S.marks[i];return x?`<tr><td>${x.numero}</td><td>${e(ap(x.numero))}</td><td><span class="bd b${x.statut}">${x.statut}</span></td><td>${hm(x.pointe_a)}</td></tr>`:"<tr><td></td><td></td><td></td><td></td></tr>"}).join("");
 v.innerHTML=`<div class="ph"><h1>${e(lieuOf(o))}</h1><div class="mute">${e(fd(o.date))} <span class="tag tb">${CAT[o.categorie]||""}</span></div></div>
 <div class="top"><div class="chip cP"><b>${P}</b>Présents</div><div class="chip cR"><b>${R}</b>Retards</div><button onclick="late()" ${o.retard_a?"disabled":""}><span style="font-size:18px;font-weight:600">Retard</span>${o.retard_a?`<br><span class="mute">dès ${hm(o.retard_a)}</span>`:""}</button></div>
 <div class="disp ${S.num?"":"ph"}" aria-live="polite">${S.num?e(S.num):"Saisissez le numéro du membre"}</div>
 ${S.num?(m?`<div class="card res"><div class="who">${av(m.numero,m.appellation)}<div><b>N° ${m.numero}</b><br><span class="mute">${e(m.appellation)}</span></div></div>${k?(ME.role=="user"?`<span class="tag bP">Déjà pointé ${k.statut}</span>`:`<button onclick="undo(${m.numero})">Déjà pointé ${k.statut} · Annuler</button>`):`<button class="main chk" aria-label="${o.retard_a?"Pointer en retard":"Pointer présent"}" onclick="tap(${m.numero})">✓</button>`}</div>`:`<div class="card res">Aucun membre ne porte ce numéro.</div>`):`<div class="card res mute">Le membre apparaîtra ici.</div>`}
 <div class="pad">${[1,2,3,4,5,6,7,8,9].map(d=>`<button onclick="key('${d}')">${d}</button>`).join("")}<button onclick="key('c')" aria-label="Tout effacer">C</button><button onclick="key('0')">0</button><button onclick="key('x')" aria-label="Effacer un chiffre">⌫</button></div>
 <div class="card"><b>Derniers pointages</b><div class="sc"><table><thead><tr><th>N°</th><th>Appellation</th><th>Statut</th><th>Heure</th></tr></thead><tbody>${rows}</tbody></table></div></div>
 <button class="main full" onclick="S.modal=true;render()">Valider la présence</button>
 ${S.modal?`<div class="modal"><div class="card"><h2>Valider la présence ?</h2><p>${S.roster.length-P-R} membre(s) non pointé(s) seront enregistrés comme <b>Absents (A)</b>. Seul le SuperAdmin pourra ensuite modifier la liste.</p><div class="tools"><button onclick="S.modal=false;render()">Retour</button><button class="main" onclick="validate()">Valider</button></div></div></div>`:""}`;
}
function renderPtF(v,o){
 const P=S.marks.filter(x=>x.statut=="P").length,N=S.roster.length;
 v.innerHTML=`<div class="ph"><h1>Fivoriana</h1><div class="mute">${e(fd(o.date))}</div></div>
 <div class="top" style="grid-template-columns:1fr 1fr"><div class="chip cP"><b>${P}</b>Présents</div><div class="chip cA"><b>${N-P}</b>Absents pour l’instant</div></div>
 <input id="fq" type="search" class="full" placeholder="Rechercher un nom" value="${e(S.fq)}" aria-label="Rechercher par nom" autocomplete="off"><div style="height:10px"></div><div id="fl"></div>
 <button class="main full" onclick="S.modal=true;render()">Valider la présence</button>
 ${S.modal?`<div class="modal"><div class="card"><h2>Valider la présence ?</h2><p>${N-P} personne(s) non pointée(s) seront enregistrées comme <b>absentes</b>. Seul le SuperAdmin pourra ensuite modifier la liste.</p><div class="tools"><button onclick="S.modal=false;render()">Retour</button><button class="main" onclick="validate()">Valider</button></div></div></div>`:""}`;
 $("#fq").oninput=x=>{S.fq=x.target.value;drawF()};drawF();if(S.ff){S.ff=false;$("#fq").focus()}}
function drawF(){const q=S.fq.toLowerCase().trim(),done=new Set(S.marks.map(x=>x.numero)),L=S.roster.filter(m=>!q||m.appellation.toLowerCase().includes(q));
 $("#fl").innerHTML=L.map(m=>`<div class="card res" style="margin:8px 0"><div class="who">${av(m.numero,m.appellation)}<div><b>${e(m.appellation)}</b><br><span class="mute">N° ${m.numero}</span></div></div>${done.has(m.numero)?(ME.role=="user"?`<span class="tag bP">Présent ✓</span>`:`<button onclick="undo(${m.numero})">Présent · Annuler</button>`):`<button class="main chk" aria-label="Marquer ${e(m.appellation)} présent" onclick="tap(${m.numero})">✓</button>`}</div>`).join("")||`<div class="card"><p class="mute">Aucun nom ne correspond.</p></div>`}
function create(){act(async()=>{const d=$("#dt").value,c=$("#ct").value,l=c=="fianarankira"?$("#lx").value.trim():"";if(!d||(c=="fianarankira"&&!l))return toast(c=="fianarankira"?"Renseignez la date et le lieu.":"Renseignez la date.");
 const r=await api("POST","seances",{date:d,lieu:l,categorie:c},{Prefer:"return=representation"});S.open=r[0];S.marks=[];S.roster=S.rosters[S.open.categorie]||[];render()})}
function key(d){S.num=d=="c"?"":d=="x"?S.num.slice(0,-1):(S.num+d).slice(0,4);render()}
function tap(n){const o=S.open,st=(o.retard_a&&o.categorie!="fivoriana")?"R":"P";S.marks.unshift({numero:n,statut:st,pointe_a:new Date().toISOString()});S.num="";S.fq="";S.ff=true;render();
 S.pend++;act(()=>api("POST","pointages",{seance_id:o.id,numero:n,statut:st})).finally(()=>S.pend--)}
function undo(n){if(ME.role=="user")return;const o=S.open;S.marks=S.marks.filter(x=>x.numero!=n);S.num="";render();
 S.pend++;act(()=>api("DELETE","pointages?seance_id=eq."+o.id+"&numero=eq."+n)).finally(()=>S.pend--)}
function late(){const o=S.open;if(o.retard_a)return;o.retard_a=new Date().toISOString();render();act(()=>api("PATCH","seances?id=eq."+o.id,{retard_a:o.retard_a}))}
function validate(){act(async()=>{const o=S.open;S.modal=false;await api("POST","rpc/valider_seance",{p_id:o.id});
 const rows=await all("pointages?select=numero,statut&seance_id=eq."+o.id);S.recap={s:o,rows};S.open=null;S.marks=[];S.hist=null;render()})}
setInterval(()=>{if(S.open&&!S.pend&&!S.modal&&AU&&S.tab=="pt")api("GET","pointages?select=numero,statut,pointe_a&order=pointe_a.desc&seance_id=eq."+S.open.id).then(r=>{if(!S.pend&&JSON.stringify(r)!=JSON.stringify(S.marks)){S.marks=r;render()}}).catch(()=>{})},12000);
S.tab="home";S.hist=null;S.hsel=null;S.hdet={};
