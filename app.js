// FindIt: campus lost-and-found prototype. Reports are stored in this browser.
const STORAGE_KEY = "findit_reports_v1";
const seedReports = [
  {id:"demo1",type:"lost",category:"Electronics",name:"Wireless earbuds case",description:"Small white charging case, possibly left near the study tables.",location:"Central Library",date:todayISO(),contact:"",status:"open",createdAt:Date.now()-1000*60*45},
  {id:"demo2",type:"found",category:"Electronics",name:"White earbuds case",description:"Found a white earbuds charging case beside the second-floor study area.",location:"Central Library, Floor 2",date:todayISO(),contact:"",status:"open",createdAt:Date.now()-1000*60*30},
  {id:"demo3",type:"lost",category:"Keys & Cards",name:"Blue university lanyard",description:"Blue lanyard with two keys attached. Important, please contact me.",location:"Academic Block A",date:todayISO(),contact:"",status:"open",createdAt:Date.now()-1000*60*60*3},
  {id:"demo4",type:"found",category:"Books & Notes",name:"Calculus notebook",description:"A green notebook found on a classroom desk.",location:"Block B, Room 204",date:todayISO(),contact:"",status:"open",createdAt:Date.now()-1000*60*60*5},
  {id:"demo5",type:"lost",category:"Accessories",name:"Black water bottle",description:"Matte black bottle with a small sticker on the side.",location:"Sports Complex",date:todayISO(),contact:"",status:"open",createdAt:Date.now()-1000*60*60*8},
  {id:"demo6",type:"found",category:"Accessories",name:"Black insulated bottle",description:"Black reusable water bottle found near the indoor court.",location:"Sports Complex",date:todayISO(),contact:"",status:"open",createdAt:Date.now()-1000*60*60*6}
];
function todayISO(){return new Date().toISOString().slice(0,10)}
function loadReports(){
  try { const saved=localStorage.getItem(STORAGE_KEY); return saved ? JSON.parse(saved) : seedReports; }
  catch(error){ console.error("Could not read saved reports",error); return seedReports; }
}
let reports=loadReports();
let activeView="dashboard";
let activeTypeFilter="all";
let toastTimer;
const $=id=>document.getElementById(id);
const escapeHTML=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
function saveReports(){localStorage.setItem(STORAGE_KEY,JSON.stringify(reports))}
function dateLabel(value){if(!value)return "Date not provided";return new Date(value+"T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}
function showToast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600)}
function getMatches(){
  const lost=reports.filter(r=>r.type==="lost"&&r.status==="open");
  const found=reports.filter(r=>r.type==="found"&&r.status==="open");
  const pairs=[];
  for(const l of lost)for(const f of found){
    const result=matchScore(l,f);
    if(result.score>=25)pairs.push({lost:l,found:f,...result});
  }
  return pairs.sort((a,b)=>b.score-a.score);
}
// Simple transparent similarity scoring: category, shared keywords and location overlap.
function words(text){return new Set(String(text).toLowerCase().replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(w=>w.length>2&&!["the","and","with","near","found","item","from","this","that"].includes(w)))}
function matchScore(a,b){
  let score=0;const reasons=[];
  if(a.category===b.category){score+=25;reasons.push("same category")}
  const wa=words(a.name+" "+a.description),wb=words(b.name+" "+b.description);
  const common=[...wa].filter(w=>wb.has(w));
  const keywordScore=Math.min(55,common.length*18);
  if(keywordScore){score+=keywordScore;reasons.push("similar item details")}
  const la=words(a.location),lb=words(b.location);
  const sharedLocation=[...la].some(w=>lb.has(w));
  if(sharedLocation){score+=20;reasons.push("location overlap")}
  return {score:Math.min(100,score),reasons};
}
function emojiFor(category){return ({Electronics:"🎧",Accessories:"🎒","Books & Notes":"📚","Keys & Cards":"🔑",Clothing:"🧥",Other:"📦"})[category]||"📦"}
function updateStats(){
  $("lostStat").textContent=reports.filter(r=>r.type==="lost"&&r.status==="open").length;
  $("foundStat").textContent=reports.filter(r=>r.type==="found"&&r.status==="open").length;
  $("matchStat").textContent=getMatches().length;
  $("resolvedStat").textContent=reports.filter(r=>r.status==="resolved").length;
  $("matchNavCount").textContent=getMatches().length;
}
function setView(view){
  activeView=view;
  document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  const titles={dashboard:["Overview","Good day. Let's find what's missing.","A little help from your campus community goes a long way.","Recent reports"],lost:["Lost items","Let's help bring something back.","Browse items reported missing around campus.","Lost item reports"],found:["Found items","Someone may be looking for these.","Browse items that kind students have reported finding.","Found item reports"],matches:["Smart matches","A possible match could be just around the corner.","FindIt compares report details to suggest possible pairs.","Possible matches"]};
  const t=titles[view];$("breadcrumbCurrent").textContent=t[0];$("pageTitle").textContent=t[1];$("pageSubtitle").textContent=t[2];$("listHeading").textContent=t[3];
  $("statsGrid")?.classList.toggle("hidden",view!=="dashboard");
  activeTypeFilter=view==="lost"?"lost":view==="found"?"found":"all";
  document.querySelectorAll(".filter-tab").forEach(b=>b.classList.toggle("selected",b.dataset.filter===activeTypeFilter));
  render();
}
function render(){
  updateStats();
  const query=$("searchInput").value.trim().toLowerCase();
  const category=$("categoryFilter").value;
  let list=reports.filter(r=>r.status!=="deleted");
  if(activeView==="lost")list=list.filter(r=>r.type==="lost");
  if(activeView==="found")list=list.filter(r=>r.type==="found");
  if(activeView==="matches"){renderMatches();return}
  if(activeTypeFilter!=="all")list=list.filter(r=>r.type===activeTypeFilter);
  if(category!=="all")list=list.filter(r=>r.category===category);
  if(query)list=list.filter(r=>[r.name,r.description,r.location,r.category].join(" ").toLowerCase().includes(query));
  list.sort((a,b)=>$("sortFilter").value==="oldest"?a.createdAt-b.createdAt:b.createdAt-a.createdAt);
  $("itemGrid").innerHTML=list.map(itemCard).join("");
  $("itemGrid").classList.toggle("hidden",list.length===0);
  $("emptyState").classList.toggle("hidden",list.length!==0);
  $("viewAllBtn").classList.toggle("hidden",activeView!=="dashboard");
}
function itemCard(r){
  const isLost=r.type==="lost";
  return `<article class="item-card"><div class="item-card-top"><span class="type-badge ${isLost?"type-lost":"type-found"}">${isLost?"LOST ITEM":"FOUND ITEM"}</span>${r.status==="resolved"?'<span class="status-badge">RESOLVED</span>':""}</div><div class="item-emoji">${emojiFor(r.category)}</div><h3 title="${escapeHTML(r.name)}">${escapeHTML(r.name)}</h3><p class="item-desc">${escapeHTML(r.description)}</p><div class="item-meta"><span>⌖ &nbsp;${escapeHTML(r.location)}</span><span>▦ &nbsp;${escapeHTML(r.category)} · ${dateLabel(r.date)}</span></div><div class="card-bottom"><span class="card-date">${new Date(r.createdAt).toLocaleDateString(undefined,{day:"numeric",month:"short"})}</span><div class="card-actions">${r.status==="open"?`<button class="mini-btn" data-action="resolve" data-id="${r.id}">Mark resolved</button>`:""}<button class="mini-btn" data-action="details" data-id="${r.id}">Details</button></div></div></article>`;
}
function renderMatches(){
  const pairs=getMatches().filter(p=>{
    const q=$("searchInput").value.trim().toLowerCase();
    const cat=$("categoryFilter").value;
    return (!q||[p.lost.name,p.lost.description,p.lost.location,p.found.name,p.found.description,p.found.location].join(" ").toLowerCase().includes(q))&&
      (cat==="all"||(p.lost.category===cat&&p.found.category===cat));
  });
  $("itemGrid").innerHTML=pairs.map(p=>`<article class="item-card match-card"><div class="item-card-top"><span class="type-badge status-badge">✧ ${p.score}% possible match</span></div><h3>Possible match found</h3><p class="item-desc">${escapeHTML(p.reasons.join(" · "))}</p><div class="item-meta"><span><b>Lost:</b> ${escapeHTML(p.lost.name)} · ${escapeHTML(p.lost.location)}</span><span><b>Found:</b> ${escapeHTML(p.found.name)} · ${escapeHTML(p.found.location)}</span></div><div class="card-bottom"><span class="card-date">Suggested by FindIt matching</span><div class="card-actions"><button class="mini-btn" data-action="details" data-id="${p.lost.id}">Lost details</button><button class="mini-btn" data-action="details" data-id="${p.found.id}">Found details</button></div></div></article>`).join("");
  $("itemGrid").classList.toggle("hidden",pairs.length===0);
  $("emptyState").classList.toggle("hidden",pairs.length!==0);
  if(!pairs.length){$("emptyState").querySelector("h3").textContent="No possible matches yet";$("emptyState").querySelector("p").textContent="Add more detailed lost and found reports to help FindIt compare them."}
  else{$("emptyState").querySelector("h3").textContent="No reports found";$("emptyState").querySelector("p").textContent="Try another search or create a new report."}
  $("viewAllBtn").classList.add("hidden");
}
let modalReturnFocus=null;
function openModal(type="lost"){
  modalReturnFocus=document.activeElement;
  $("reportForm").reset();$("reportType").value=type;$("itemDate").value=todayISO();$("reportModal").classList.remove("hidden");$("itemName").focus();
}
function closeModal(){$("reportModal").classList.add("hidden");if(modalReturnFocus?.isConnected)modalReturnFocus.focus()}
function openDetails(item){
  const fields=[["Report type",`${item.type.toUpperCase()} ITEM`],["Category",item.category],["Description",item.description],["Location",item.location],["Date",dateLabel(item.date)],["Contact",item.contact||"Not provided"],["Status",item.status]];
  $("detailsTitle").textContent=item.name;
  $("detailsIntro").textContent=`${item.type==="lost"?"Lost":"Found"} report · ${item.category}`;
  $("detailsContent").innerHTML=fields.map(([label,value])=>`<div class="detail-row"><span class="detail-label">${escapeHTML(label)}</span><span class="detail-value">${escapeHTML(value)}</span></div>`).join("");
  modalReturnFocus=document.activeElement;
  $("detailsModal").classList.remove("hidden");
  $("closeDetails").focus();
}
function closeDetails(){$("detailsModal").classList.add("hidden");if(modalReturnFocus?.isConnected)modalReturnFocus.focus()}
let resolveTarget=null;
function openResolve(item){
  resolveTarget=item;
  modalReturnFocus=document.activeElement;
  $("resolveMessage").textContent=`Mark “${item.name}” as resolved? It will no longer appear in active Smart Matches.`;
  $("resolveModal").classList.remove("hidden");
  $("confirmResolve").focus();
}
function closeResolve(){resolveTarget=null;$("resolveModal").classList.add("hidden");if(modalReturnFocus?.isConnected)modalReturnFocus.focus()}
function confirmResolve(){
  if(!resolveTarget)return;
  resolveTarget.status="resolved";
  saveReports();
  closeResolve();
  render();
  showToast("Report marked as resolved.");
}
function handleSubmit(event){
  event.preventDefault();
  const item={id:"r"+Date.now()+Math.random().toString(16).slice(2,6),type:$("reportType").value,category:$("itemCategory").value,name:$("itemName").value.trim(),description:$("itemDescription").value.trim(),location:$("itemLocation").value.trim(),date:$("itemDate").value,contact:$("itemContact").value.trim(),status:"open",createdAt:Date.now()};
  if(!item.name||!item.description||!item.location||!item.date){showToast("Please complete all required fields.");return}
  reports.unshift(item);saveReports();closeModal();setView("dashboard");$("searchInput").value="";$("categoryFilter").value="all";showToast("Your report has been published."); 
}
function handleCardAction(event){
  const btn=event.target.closest("button[data-action]");if(!btn)return;
  const item=reports.find(r=>r.id===btn.dataset.id);if(!item)return;
  if(btn.dataset.action==="resolve"){
    openResolve(item);
  }else{
    openDetails(item);
  }
}
document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>setView(b.dataset.view)));
$("topReportBtn").addEventListener("click",()=>openModal());
$("sideReportBtn").addEventListener("click",()=>openModal());
$("quickLost").addEventListener("click",()=>openModal("lost"));
$("quickFound").addEventListener("click",()=>openModal("found"));
$("closeModal").addEventListener("click",closeModal);$("cancelModal").addEventListener("click",closeModal);
$("closeDetails").addEventListener("click",closeDetails);$("closeDetailsAction").addEventListener("click",closeDetails);
$("detailsModal").addEventListener("click",event=>{if(event.target===$("detailsModal"))closeDetails()});
$("closeResolve").addEventListener("click",closeResolve);$("cancelResolve").addEventListener("click",closeResolve);$("confirmResolve").addEventListener("click",confirmResolve);
$("resolveModal").addEventListener("click",event=>{if(event.target===$("resolveModal"))closeResolve()});
document.addEventListener("keydown",event=>{
  const reportOpen=!$("reportModal").classList.contains("hidden"),detailsOpen=!$("detailsModal").classList.contains("hidden"),resolveOpen=!$("resolveModal").classList.contains("hidden");
  if(event.key==="Escape"){if(resolveOpen)closeResolve();else if(detailsOpen)closeDetails();else if(reportOpen)closeModal();return}
  if(event.key!=="Tab"||(!reportOpen&&!detailsOpen&&!resolveOpen))return;
  const dialog=resolveOpen?$("resolveModal"):detailsOpen?$("detailsModal"):$("reportModal");
  const focusable=[...dialog.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[href]')];
  if(!focusable.length)return;
  const first=focusable[0],last=focusable[focusable.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
});
$("reportModal").addEventListener("click",e=>{if(e.target===$("reportModal"))closeModal()});
$("reportForm").addEventListener("submit",handleSubmit);
$("searchInput").addEventListener("input",render);$("categoryFilter").addEventListener("change",render);$("sortFilter").addEventListener("change",render);
document.querySelectorAll(".filter-tab").forEach(b=>b.addEventListener("click",()=>{activeTypeFilter=b.dataset.filter;document.querySelectorAll(".filter-tab").forEach(x=>x.classList.toggle("selected",x===b));render()}));
$("itemGrid").addEventListener("click",handleCardAction);
$("viewAllBtn").addEventListener("click",()=>{activeTypeFilter="all";render()});
$("seeMatchesBtn").addEventListener("click",()=>setView("matches"));
$("emptyReportBtn").addEventListener("click",()=>openModal());
$("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"}).toUpperCase()+" · CAMPUS LOST & FOUND";
$("itemDate").value=todayISO();
setView("dashboard");
