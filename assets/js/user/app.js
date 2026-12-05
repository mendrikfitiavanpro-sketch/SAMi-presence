/* Utilisateur : routage et navigation (menu selon la section) */
const TKS={};
const routes=()=>{const r=["home","tk","fb","acc"];if(can("presence"))r.push("pt","hist");if(can("finances"))r.push("fin");return r};
function render(){
 const h=(location.hash||"#home").slice(1);S.tab=routes().includes(h)?h:"home";
 const grp=S.tab=="home"?"home":(S.tab=="pt"||S.tab=="hist")?"pres":S.tab;
 const T=[["home","Accueil","home","home"]];if(can("presence"))T.push(["pres","Présence","check","pt"]);if(can("finances"))T.push(["fin","Finances","euro","fin"]);T.push(["tk","Tâches","task","tk"],["fb","Feedback","msg","fb"],["acc","Compte","user","acc"]);
 $("#tb").style.gridTemplateColumns="repeat("+T.length+",1fr)";
 $("#tb").innerHTML=T.map(([g,l,i,to])=>`<a class="tab" href="#${to}" aria-current="${grp==g}">${ic(i,22)}<span>${l}</span></a>`).join("");
 $("#sn").innerHTML=grp=="pres"?[["pt","Nouveau pointage"],["hist","Présences enregistrées"]].map(([k,l])=>`<a href="#${k}" aria-current="${S.tab==k}">${l}</a>`).join(""):"";
 const v=$("#v");
 ({home:homeA,pt:renderPt,hist:hist,fin:finU,tk:()=>tasksView(v),fb:()=>fbView(v),acc:()=>{ACE=false;accountView(v,"user")}})[S.tab](v)}
window.addEventListener("hashchange",()=>{if(AU&&document.body.classList.contains("in")){render();scrollTo(0,0)}});
