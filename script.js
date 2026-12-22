const $ = (id) => document.getElementById(id);
const money = (n) => "Rs " + Math.round(Number(n)||0).toLocaleString("en-PK");
const weights = [0.25,0.20,0.20,0.20,0.15];
const criteria = ["Market demand","Innovation","Financial feasibility","Technical feasibility","Competitive advantage"];
const defaultState = {
  ideas:[
    {id:1,name:"Standard Solar Wall",description:"A basic modular solar installation for suitable exterior walls.",status:"Under Review",scores:[8,5,8,9,5]},
    {id:2,name:"Decorative Solar Wall",description:"Solar modules designed with attractive facade patterns and finishes.",status:"Pending",scores:[6,7,6,8,6]},
    {id:3,name:"Smart Monitoring Solar Wall",description:"Individual module performance monitoring with a connected dashboard and alerts.",status:"Selected",scores:[8,8,7,7,8]},
    {id:4,name:"Battery Backup Solar Wall",description:"A modular wall solar system with optional energy storage for backup use.",status:"Under Review",scores:[8,7,6,7,7]},
    {id:5,name:"LED Solar Wall",description:"A facade solar system with optional decorative LED lighting.",status:"Pending",scores:[6,6,7,8,6]}
  ],
  stages:[
    {name:"Idea Generation",desc:"Generate different product ideas and possible improvements.",status:"Completed"},
    {name:"Idea Screening",desc:"Evaluate alternatives and select the most promising concept.",status:"Completed"},
    {name:"Concept Development",desc:"Finalize product features, packages, target customers and design.",status:"In Progress"},
    {name:"Commercial Feasibility",desc:"Evaluate costs, selling price, market demand and profitability.",status:"Pending"},
    {name:"Product Development",desc:"Develop and validate a working prototype and installation system.",status:"Pending"},
    {name:"Test Marketing",desc:"Test the prototype with selected customers and collect feedback.",status:"Pending"},
    {name:"Commercialization",desc:"Launch the final product and make it available to customers.",status:"Pending"}
  ],
  costs:[27000,6000,4000,1000,3000],
  costNames:["Solar modules and components","Installation labour","Mounting and electrical accessories","Packaging","Transportation"],
  sellingPrice:52000,competitorPrice:55000,fixedCost:1500000,beVariable:41000,bePrice:52000,
  factors:{internal:[false,false,false,false,false,false],external:[false,false,false,false,false,false]},
  distribution:"Dual"
};
let state = loadState();
let chart;
let toastTimer;
function clone(x){return JSON.parse(JSON.stringify(x))}
function loadState(){try{const x=JSON.parse(localStorage.getItem("solarplan-data"));if(x&&Array.isArray(x.ideas)&&Array.isArray(x.stages))return {...clone(defaultState),...x};}catch(e){}return clone(defaultState)}
function save(){localStorage.setItem("solarplan-data",JSON.stringify(state));$("saveState").textContent="● All changes saved"}
function notify(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2300)}
function weighted(idea){return idea.scores.reduce((s,v,i)=>s+Number(v)*weights[i],0)}
function ranked(){return [...state.ideas].sort((a,b)=>weighted(b)-weighted(a))}
function progress(){return Math.round(state.stages.filter(s=>s.status==="Completed").length/7*100)}
function totalCost(){return state.costs.reduce((a,b)=>a+Number(b||0),0)}
function profit(){return Number(state.sellingPrice)-totalCost()}
function margin(){return Number(state.sellingPrice)>0?profit()/Number(state.sellingPrice)*100:0}
function beExact(){const c=Number(state.bePrice)-Number(state.beVariable);return c>0?Number(state.fixedCost)/c:Infinity}
function beUnits(){return Number.isFinite(beExact())?Math.ceil(beExact()):null}
function renderDashboard(){
 const best=ranked()[0];$("metricIdeas").textContent=String(state.ideas.length).padStart(2,"0");$("metricScore").innerHTML=(best?weighted(best).toFixed(2):"0.00")+'<span class="unit">/10</span>';$("metricWinner").textContent=best?best.name:"No ideas yet";$("metricBE").innerHTML=(beUnits()??"—")+'<span class="unit"> units</span>';$("metricProgress").innerHTML=progress()+'<span class="unit">%</span>';$("metricProgressBar").style.width=progress()+"%";
 $("dashboardWinner").textContent=best?best.name:"Add an idea";$("dashboardWinnerScore").innerHTML=(best?weighted(best).toFixed(2):"0.00")+' <small>/ 10</small>';
 $("dashboardStages").innerHTML=state.stages.slice(0,4).map((s,i)=>`<div class="journey-item"><span class="stage-dot ${s.status==="Pending"?"pending":""}">${s.status==="Completed"?"✓":i+1}</span><div><b>${esc(s.name)}</b><small>${esc(s.desc)}</small></div><span class="status-text ${s.status==="Pending"?"pending":""}">${s.status}</span></div>`).join("");
 $("dashPrice").textContent=money(state.sellingPrice);$("dashCost").textContent=money(totalCost());$("dashProfit").textContent=money(profit());$("dashDistribution").textContent=state.distribution+" distribution";
}
function renderIdeas(){
 $("ideaCountLabel").textContent=state.ideas.length+" ideas";
 $("ideaGrid").innerHTML=state.ideas.map((it,i)=>`<article class="idea-card"><div class="idea-card-top"><span class="idea-number">${String(i+1).padStart(2,"0")}</span><span class="rank-pill">${weighted(it).toFixed(2)} / 10</span></div><h3>${esc(it.name)}</h3><p>${esc(it.description)}</p><div class="idea-card-bottom"><select class="status-select" data-status="${it.id}" aria-label="Idea status"><option ${it.status==="Pending"?"selected":""}>Pending</option><option ${it.status==="Under Review"?"selected":""}>Under Review</option><option ${it.status==="Selected"?"selected":""}>Selected</option></select><div class="card-actions"><button class="icon-btn" data-edit="${it.id}" aria-label="Edit idea">✎</button><button class="icon-btn delete" data-delete="${it.id}" aria-label="Delete idea">×</button></div></div></article>`).join("");
}
function renderScore(){
 $("scoreBody").innerHTML=ranked().map((it,i)=>`<tr><td><span class="rank-pill">#${i+1}</span> &nbsp;${esc(it.name)}</td>${it.scores.map((v,j)=>`<td><input class="score-input" type="number" min="1" max="10" step="1" value="${v}" data-score="${it.id}" data-criterion="${j}" aria-label="${criteria[j]} score for ${esc(it.name)}"></td>`).join("")}<td><span class="score-number">${weighted(it).toFixed(2)}</span></td></tr>`).join("");
 const best=ranked()[0];$("scoreInsight").textContent=best?`${best.name} currently leads with ${weighted(best).toFixed(2)}/10. Scores are sample academic evaluations; update them as you gather evidence.`:"Add ideas to compare them.";
}
function renderStages(){
 $("stageList").innerHTML=state.stages.map((s,i)=>`<div class="stage-row ${s.status==="Completed"?"done":s.status==="In Progress"?"current":""}"><span class="stage-index">${s.status==="Completed"?"✓":String(i+1).padStart(2,"0")}</span><div><b>${esc(s.name)}</b><p>${esc(s.desc)}</p></div><select class="stage-select" data-stage="${i}" aria-label="${esc(s.name)} status"><option ${s.status==="Pending"?"selected":""}>Pending</option><option ${s.status==="In Progress"?"selected":""}>In Progress</option><option ${s.status==="Completed"?"selected":""}>Completed</option></select></div>`).join("");
 $("stagePercent").textContent=progress()+"%";$("stageCount").textContent=state.stages.filter(s=>s.status==="Completed").length+" of 7 stages completed";$("stageProgressBar").style.width=progress()+"%";
}
function renderPricing(){
 $("costInputs").innerHTML=state.costNames.map((name,i)=>`<div class="cost-row"><label for="cost${i}">${name}</label><div class="money-input"><span>Rs</span><input id="cost${i}" type="number" min="0" value="${state.costs[i]}"></div></div>`).join("");
 $("sellingPrice").value=state.sellingPrice;$("competitorPrice").value=state.competitorPrice;$("totalCost").textContent=money(totalCost());$("profitValue").textContent=money(profit());$("marginValue").textContent=margin().toFixed(2)+"%";const diff=Number(state.sellingPrice)-Number(state.competitorPrice);$("differenceValue").textContent=(diff>0?"+":diff<0?"−":"")+money(Math.abs(diff));$("compareOwn").textContent=money(state.sellingPrice);$("compareCompetitor").textContent=money(state.competitorPrice);
 $("pricePosition").textContent=diff<0?money(Math.abs(diff))+" below the assumed competitor price":diff>0?money(diff)+" above the assumed competitor price":"At the assumed competitor price";$("pricingWarning").classList.toggle("hidden",profit()>=0);
}
const factorData={internal:[["Material cost","Solar modules, mounting materials and electrical components."],["Labour cost","Installation and assembly labour."],["Production expenses","Operating and assembly-related expenses."],["Profit target","Desired return and profit margin."],["Product quality","Durability, reliability and after-sales support."],["Company objectives","Growth targets and overall pricing strategy."]],external:[["Competitor prices","Prices of comparable solar and facade solutions."],["Market demand","Customer interest and demand conditions."],["Customer purchasing power","Affordability for target customer segments."],["Government policies","Applicable taxes, incentives and regulations."],["Technology changes","Changes in solar technology and component prices."],["Economic conditions","Inflation and electricity price changes."]]};
function renderFactors(){["internal","external"].forEach(type=>{$(type+"Factors").innerHTML=factorData[type].map((f,i)=>`<label class="check-item"><input type="checkbox" data-factor="${type}" data-index="${i}" ${state.factors[type][i]?"checked":""}><span><b>${f[0]}</b><small>${f[1]}</small></span></label>`).join("");$(type+"Count").textContent=state.factors[type].filter(Boolean).length+"/6"});const n=[...state.factors.internal,...state.factors.external].filter(Boolean).length;$("factorPercent").textContent=Math.round(n/12*100)+"%"}
function renderBE(){
 $("fixedCost").value=state.fixedCost;$("beVariable").value=state.beVariable;$("bePrice").value=state.bePrice;const exact=beExact(),units=beUnits();$("beUnits").innerHTML=(units===null?"Not available":units+' <span>units</span>');$("beExact").textContent=Number.isFinite(exact)?"Exact calculation: "+exact.toFixed(2)+" units":"Selling price must be greater than variable cost.";
 const maxQ=Math.max(200,units&&units!==null?Math.ceil(units*1.45/10)*10:200);const qs=[0,Math.round(maxQ*.25),Math.round(maxQ*.5),Math.round(maxQ*.75),maxQ];const rev=qs.map(q=>q*Number(state.bePrice));const cost=qs.map(q=>Number(state.fixedCost)+q*Number(state.beVariable));
 if(chart){chart.destroy()}const ctx=$("beChart").getContext("2d");chart=new Chart(ctx,{type:"line",data:{labels:qs, datasets:[{label:"Revenue",data:rev,borderColor:"#39845c",backgroundColor:"#39845c",borderWidth:2.5,pointRadius:3,tension:0.2},{label:"Total cost",data:cost,borderColor:"#e3b84d",backgroundColor:"#e3b84d",borderWidth:2.5,pointRadius:3,tension:0.2}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>c.dataset.label+": "+money(c.raw)}}},scales:{x:{title:{display:true,text:"Units sold"},grid:{display:false}},y:{title:{display:true,text:"PKR"},ticks:{callback:v=>v>=1000000?(v/1000000).toFixed(1)+"m":v>=1000?(v/1000).toFixed(0)+"k":v},grid:{color:"#edf1ed"}}}}});
 const scenarios=[50,100,136,137,150,200];$("scenarioGrid").innerHTML=scenarios.map(q=>{const net=q*(Number(state.bePrice)-Number(state.beVariable))-Number(state.fixedCost);return `<div class="scenario"><small>${q} units</small><b class="${net>=0?"positive":"negative"}">${net>=0?"+":"−"}${money(Math.abs(net))}</b></div>`}).join("");
}
const distData={Direct:{icon:"↗",title:"Direct distribution",desc:"The company sells directly to customers without intermediaries.",detail:"Best suited to offices, universities and large commercial buildings that may need technical consultation, site assessment and customized installation. Direct sales give the company more control over customer relationships and service quality."},Indirect:{icon:"⇢",title:"Indirect distribution",desc:"Dealers and solar installation partners sell the product to customers.",detail:"Solar dealers and installation partners can help reach residential customers through existing networks. This approach can expand geographic reach, although partner training and service standards need to be managed."},Dual:{icon:"⇄",title:"Dual distribution",desc:"Use both direct sales and partner channels.",detail:"Recommended approach: serve large commercial customers directly while reaching residential customers through solar dealers and qualified installation partners. This balances consultation-led sales with wider market access."}};
function renderDistribution(){$("distributionCards").innerHTML=Object.entries(distData).map(([key,d])=>`<button class="distribution-card ${state.distribution===key?"selected":""}" data-distribution="${key}"><span class="dist-icon">${d.icon}</span><h3>${d.title}</h3><p>${d.desc}</p><span class="radio-line">${state.distribution===key?"● Selected":"○ Select strategy"}</span></button>`).join("");const d=distData[state.distribution];$("strategyDetail").innerHTML=`<span class="distribution-icon">${d.icon}</span><div><strong>${d.title}</strong><p>${d.detail}</p></div>`}
function renderSummary(){const best=ranked()[0];$("summaryWinner").textContent=best?best.name:"—";$("summaryScore").textContent=best?weighted(best).toFixed(2)+" / 10":"—";$("summaryPrice").textContent=money(state.sellingPrice);$("summaryProfit").textContent=money(profit())+" profit / unit";$("summaryBE").textContent=(beUnits()??"—")+" units";$("summaryMargin").textContent=margin().toFixed(2)+"% margin";$("summaryDistribution").textContent=state.distribution+" distribution";$("summaryProgress").textContent=progress()+"%"}
function renderAll(){renderDashboard();renderIdeas();renderScore();renderStages();renderPricing();renderFactors();renderBE();renderDistribution();renderSummary()}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
const pageNames={dashboard:"Dashboard",ideas:"Idea board",scorecard:"Weighted scorecard",stages:"Stage tracker",pricing:"Pricing calculator",factors:"Pricing factors",breakeven:"Break-even analysis",distribution:"Distribution strategy",summary:"Product summary"};
function showPage(name){if(!pageNames[name])name="dashboard";document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));document.querySelectorAll(".nav-link").forEach(a=>a.classList.toggle("active",a.dataset.page===name));$("topTitle").textContent=pageNames[name];history.replaceState(null,"","#"+name);$("sidebar").classList.remove("open");if(name==="breakeven")setTimeout(()=>chart&&chart.resize(),50)}
function openIdeaModal(idea){$("ideaModal").classList.remove("hidden");$("modalTitle").textContent=idea?"Edit idea":"Add an idea";$("ideaId").value=idea?idea.id:"";$("ideaName").value=idea?idea.name:"";$("ideaDescription").value=idea?idea.description:"";$("ideaStatus").value=idea?idea.status:"Pending";$("ideaName").focus()}
function closeIdeaModal(){$("ideaModal").classList.add("hidden")}
$("nav").addEventListener("click",e=>{const a=e.target.closest("[data-page]");if(a){e.preventDefault();showPage(a.dataset.page)}});
document.addEventListener("click",e=>{const go=e.target.closest("[data-go]");if(go)showPage(go.dataset.go)});
$("menuBtn").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("addIdeaBtn").addEventListener("click",()=>openIdeaModal());$("closeModal").addEventListener("click",closeIdeaModal);$("cancelModal").addEventListener("click",closeIdeaModal);$("ideaModal").addEventListener("click",e=>{if(e.target===$("ideaModal"))closeIdeaModal()});
$("ideaForm").addEventListener("submit",e=>{e.preventDefault();const id=$("ideaId").value;const item={id:id?Number(id):Date.now(),name:$("ideaName").value.trim(),description:$("ideaDescription").value.trim(),status:$("ideaStatus").value,scores:[6,6,6,6,6]};if(!item.name||!item.description)return;if(id){const old=state.ideas.find(x=>x.id===Number(id));item.scores=old.scores;state.ideas=state.ideas.map(x=>x.id===Number(id)?item:x)}else state.ideas.push(item);save();renderAll();closeIdeaModal();notify(id?"Idea updated":"Idea added")});
$("ideaGrid").addEventListener("click",e=>{const edit=e.target.closest("[data-edit]");const del=e.target.closest("[data-delete]");if(edit){openIdeaModal(state.ideas.find(x=>x.id===Number(edit.dataset.edit)))}if(del){const id=Number(del.dataset.delete);const item=state.ideas.find(x=>x.id===id);if(confirm(`Delete "${item.name}"?`)){state.ideas=state.ideas.filter(x=>x.id!==id);save();renderAll();notify("Idea deleted")}}});
$("ideaGrid").addEventListener("change",e=>{if(e.target.dataset.status){const item=state.ideas.find(x=>x.id===Number(e.target.dataset.status));item.status=e.target.value;save();notify("Idea status updated")}});
$("scoreBody").addEventListener("change",e=>{if(e.target.dataset.score){const idea=state.ideas.find(x=>x.id===Number(e.target.dataset.score));const j=Number(e.target.dataset.criterion);idea.scores[j]=Math.max(1,Math.min(10,Number(e.target.value)||1));save();renderAll();notify("Score updated")}});
$("stageList").addEventListener("change",e=>{if(e.target.dataset.stage!==undefined){state.stages[Number(e.target.dataset.stage)].status=e.target.value;save();renderAll();notify("Stage status updated")}});
$("costInputs").addEventListener("input",e=>{if(e.target.id.startsWith("cost")){state.costs[Number(e.target.id.slice(4))]=Math.max(0,Number(e.target.value)||0);save();renderPricing();renderDashboard();renderSummary()}});
["sellingPrice","competitorPrice"].forEach(id=>$(id).addEventListener("input",e=>{state[id]=Math.max(0,Number(e.target.value)||0);save();renderPricing();renderDashboard();renderSummary()}));
document.querySelectorAll("[data-factor]").forEach(()=>{});["internalFactors","externalFactors"].forEach(id=>$(id).addEventListener("change",e=>{if(e.target.dataset.factor){state.factors[e.target.dataset.factor][Number(e.target.dataset.index)]=e.target.checked;save();renderFactors();notify("Checklist saved")}}));
["fixedCost","beVariable","bePrice"].forEach(id=>$(id).addEventListener("input",e=>{state[id]=Math.max(0,Number(e.target.value)||0);save();renderBE();renderDashboard();renderSummary()}));
$("distributionCards").addEventListener("click",e=>{const btn=e.target.closest("[data-distribution]");if(btn){state.distribution=btn.dataset.distribution;save();renderDistribution();renderDashboard();renderSummary();notify("Distribution strategy updated")}});
function exportJSON(){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="solarplan-project-data.json";a.click();URL.revokeObjectURL(url);notify("Project JSON exported")}
$("exportBtn").addEventListener("click",exportJSON);$("printBtn").addEventListener("click",()=>window.print());$("importBtn").addEventListener("click",()=>$("importFile").click());
$("importFile").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{const incoming=JSON.parse(await file.text());if(!incoming||!Array.isArray(incoming.ideas)||!Array.isArray(incoming.stages)||!Array.isArray(incoming.costs)||!incoming.factors)throw new Error("Invalid project format");state={...clone(defaultState),...incoming};save();renderAll();notify("Project data imported")}catch(err){alert("This file is not a valid SolarPlan project JSON.")}finally{e.target.value=""}});
window.addEventListener("hashchange",()=>showPage(location.hash.slice(1)));
renderAll();showPage(location.hash.slice(1)||"dashboard");
