/* Utilisateur : accueil (pensé pour le téléphone) et page Budget */
async function homeA(v){
 v.innerHTML=`<div class="script">Bonjour</div><div class="card mute">Chargement…</div>`;
 const tk=can("taches"),presL=can("presence"),presE=canE("presence");
 try{await Promise.all([presL?loadHist():0,tk?tkLoad():0])}catch(x){if(x.message=="auth")return loginView("Session expirée, reconnectez-vous.")}
 if(S.tab!="home")return;
 const nom=ME.nom||"",o=S.open,last=(S.hist||[])[0],T=TK.d&&tk?TK.d.t:[];
 const mine=T.filter(t=>t.statut=="ouverte"&&mineT(t)).sort((a,b)=>a.delai<b.delai?-1:1),late=mine.filter(isLate).length,att=T.filter(t=>t.statut=="en_attente"&&t.cree_par==AU.uid).length;
 const P=S.marks.filter(x=>x.statut=="P").length,R=S.marks.filter(x=>x.statut=="R").length;
 const N=(S.rosters[(last||{}).categorie||"fianarankira"]||[]).length,lp=last&&last.st?last.st.p:0,lr=last&&last.st?last.st.r:0,lpc=N?Math.round((lp+lr)/N*100):0;
 const s=n=>n>1?"s":"";
 const hero=presE?(o?`<section class="card herolive"><h2 style="margin:0"><span class="live"></span>Présence en cours</h2><p class="mute">${e(lieuOf(o))}, ${e(fd(o.date))} <span class="tag tb">${CAT[o.categorie]||""}</span></p><div class="chips" style="grid-template-columns:1fr 1fr"><div class="cP"><b>${P}</b>Présents</div><div class="cR"><b>${R}</b>Retards</div></div><a class="cta" href="#pt">Reprendre le pointage</a></section>`
 :`<section class="card"><h2>Prochaine présence</h2><p class="mute">Aucune présence n’est ouverte. Lancez le pointage dès l’arrivée des premières personnes.</p><a class="cta" href="#pt">Nouveau pointage</a></section>`)
 :tk?`<section class="card"><h2>Vos tâches</h2><p class="mute">${mine.length?mine.length+" tâche"+s(mine.length)+" en cours pour vous"+(late?", dont "+late+" en retard":"")+".":"Aucune tâche ne vous est attribuée pour le moment."}</p><a class="cta" href="#tk">Ouvrir mes tâches</a></section>`
 :`<section class="card"><h2>Bienvenue</h2><p class="mute">Les modules disponibles dépendent des autorisations de votre compte. Contactez le SuperAdmin pour en demander d’autres.</p></section>`;
 const cards=[];
 if(tk)cards.push(`<a class="card" href="#tk"><span class="i">${ic("task",20)}</span><b>${mine.length}</b><small>tâche${s(mine.length)} pour moi${late?", "+late+" en retard":""}</small></a>`);
 if(presL&&last)cards.push(`<a class="card" href="#hist"><span class="i">${ic("pulse",20)}</span><b>${lpc}%</b><small>dernière présence, ${CAT[last.categorie||"fianarankira"]}</small></a>`);
 else if(tk)cards.push(`<a class="card" href="#tk"><span class="i">${ic("msg",20)}</span><b>${att}</b><small>proposition${s(att)} en attente</small></a>`);
 v.innerHTML=`<div class="script">Bonjour${nom?" "+e(nom.split(" ")[0]):""}</div><p class="mute" style="margin:2px 0 4px">${new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})}</p>
 ${hero}
 ${cards.length?`<div class="stat2">${cards.join("")}</div>`:""}
 ${tk?`<section class="card"><div class="hd2"><h2 style="margin:0">Mes échéances</h2><a class="lk" href="#tk">Tout voir</a></div>
 ${TK.err?`<p class="mute">Tâches indisponibles pour le moment.</p>`:`${mine.slice(0,4).map(t=>`<div class="tl"><div><b>${e(t.nom)}</b><div class="mute">Délai : ${fdd(t.delai)}${isLate(t)?` <span class="late">en retard</span>`:""}</div></div><b>${prog(t)}%</b></div>`).join("")||`<p class="mute">Aucune tâche ne vous est attribuée. Bravo !</p>`}`}</section>`:""}`}
function finU(v){const ed=canE("budget");
 v.innerHTML=`<div class="hd2"><h1>Budget</h1><span class="tag cR">Données statiques</span></div><p class="mute">Aperçu de démonstration : aucune donnée financière n’est encore enregistrée.</p>
 ${ed?`<button class="main full" onclick="toast('L’ajout d’écritures sera disponible dans une prochaine version.')">Ajouter une écriture</button>`:`<p class="mute">Vue non détaillée. L’autorisation d’édition permet d’ajouter des écritures.</p>`}
 <div class="kpis"><div class="card"><b>4 280 €</b><span class="mute">Solde en caisse</span></div><div class="card"><b>+1 850 €</b><span class="mute">Recettes de novembre</span></div><div class="card"><b>−920 €</b><span class="mute">Dépenses de novembre</span></div><div class="card"><b>14 / 20</b><span class="mute">Cotisations payées</span></div></div>
 <div class="card"><h2>Cotisations</h2><div class="bar"><i style="width:70%"></i></div><p class="mute">6 en attente, 360 € à encaisser</p></div>`}
