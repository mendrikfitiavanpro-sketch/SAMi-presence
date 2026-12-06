/* Utilisateur : routage et navigation (menu selon la section) */
const TKS={};
const desktopMode=()=>screen.width<=600&&window.innerWidth>=800;
const routes=()=>{const r=["home","tk","fb","acc"];if(can("presence"))r.push("pt","hist");if(can("finances"))r.push("fin");return r};
function render(){
 const h=(location.hash||"#home").slice(1);S.tab=routes().includes(h)?h:"home";
 const grp=S.tab=="home"?"home":(S.tab=="pt"||S.tab=="hist")?"pres":S.tab;
 const T=[["home","Accueil","home","home"]];if(can("presence"))T.push(["pres","Présence","check","pt"]);if(can("finances"))T.push(["fin","Finances","euro","fin"]);T.push(["tk","Tâches","task","tk"],["fb","Feedback","msg","fb"],["acc","Compte","user","acc"]);
 $("#tb").style.gridTemplateColumns="repeat("+T.length+",1fr)";
 $("#tb").innerHTML=T.map(([g,l,i,to])=>`<a class="tab" href="#${to}" aria-current="${grp==g}">${ic(i,22)}<span>${l}</span></a>`).join("");
 $("#sn").innerHTML=grp=="pres"?[["pt","Nouveau pointage"],["hist","Présences enregistrées"]].map(([k,l])=>`<a href="#${k}" aria-current="${S.tab==k}">${l}</a>`).join(""):"";
 $("#tbs").innerHTML=ME.section?`<span class="achip sc-${ME.section}">${e(SEC[ME.section])}</span>`:"";
 const d=$("#dmb");d.hidden=!desktopMode();if(!d.hidden)d.innerHTML="Votre navigateur affiche la version ordinateur du site. Dans le menu de Chrome, décochez « Version pour ordinateur », ou installez l’application depuis « Compte ».";
 const v=$("#v");if(S.last!=S.tab){S.last=S.tab;v.classList.add("enter");setTimeout(()=>v.classList.remove("enter"),400)}
 ({home:homeA,pt:renderPt,hist:hist,fin:finU,tk:()=>tasksView(v),fb:()=>fbView(v),acc:()=>{ACE=false;accountView(v,"user")}})[S.tab](v)}
window.addEventListener("hashchange",()=>{if(AU&&document.body.classList.contains("in")){render();pageTop()}});
