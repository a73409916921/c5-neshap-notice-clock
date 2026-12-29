
const CFG=window.CFG;let entities=[],selected=null;
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function showError(msg){const el=$("#error");if(!el)return;el.textContent=msg;el.hidden=!msg;}
async function api(p,opt){let r;try{r=await fetch(p,opt);}catch{showError("Cannot reach the server — is it running? (node src/server.js)");throw new Error("network");}
 if(!r.ok){let m="Request failed ("+r.status+")";try{const j=await r.json();m=j.error||(j.errors||[]).join("; ")||m;}catch{}showError(m);throw new Error(m);}
 showError("");return r.json();}
async function load(){const q=$("#q").value,st=$("#status").value;
 entities=await api("/api/entities?q="+encodeURIComponent(q)+"&status="+st);render();}
function badge(s){return '<span class="badge '+s+'">'+s+'</span>';}
function render(){
 $("#summary").textContent=entities.length+" "+CFG.entities+" · "+entities.filter(e=>e.readiness.status==="blocked").length+" blocked · "+entities.filter(e=>e.readiness.status==="ready").length+" ready";
 $("#list").innerHTML=entities.length?entities.map(e=>'<article class="card" tabindex="0" role="button" aria-label="Open '+esc(e.name)+'" data-id="'+e.id+'"><h3>'+esc(e.name)+'</h3>'+badge(e.readiness.status)+
  ' <span>'+e.readiness.score+'%</span><p>'+esc(e.readiness.blockers[0]||e.readiness.warnings[0]||"All clear")+'</p></article>').join("")
  :'<div class="empty"><h3>No projects yet</h3><p>Add your first project below with its state and start date — we will compute the notice deadline.</p></div>';
 document.querySelectorAll(".card").forEach(c=>{const open=()=>{selected=entities.find(e=>e.id===c.dataset.id);detail();};
 c.onclick=open;c.onkeydown=ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();open();}};});
 if(!selected&&entities.length)selected=entities[0];if(selected){selected=entities.find(e=>e.id===selected.id)||selected;detail();}
}
function detail(){const e=selected;if(!e)return;const r=e.readiness;
 $("#detail").innerHTML="<h2>"+esc(e.name)+"</h2>"+badge(r.status)+" <span>"+r.score+"%</span>"+
 "<table>"+Object.entries(r.facts).map(([k,v])=>"<tr><td><b>"+esc(k)+"</b></td><td>"+esc(v)+"</td></tr>").join("")+"</table>"+
 (r.blockers.length?"<h4>Blockers</h4><ul>"+r.blockers.map(b=>"<li>"+esc(b)+"</li>").join("")+"</ul>":"")+
 (r.warnings.length?"<h4>Warnings</h4><ul>"+r.warnings.map(w=>"<li>"+esc(w)+"</li>").join("")+"</ul>":"")+
 "<h4>Checklist</h4>"+CFG.checklist.map(([k,l])=>'<label><input type="checkbox" data-k="'+k+'" '+(e.checklist[k]?"checked":"")+"> "+esc(l)+"</label>").join("")+
 "<h4>Records</h4><ul>"+(e.records.map(x=>"<li><b>"+esc(x.title)+"</b>: "+esc(x.note)+"</li>").join("")||"<li>none</li>")+"</ul>"+
 '<form id="rec"><input name="title" placeholder="Record title" required> <input name="note" placeholder="Note"> <button>Add record</button></form>'+
 '<p>Export packet: <a target="_blank" href="/api/entities/'+e.id+'/packet?format=html">printable HTML</a> · <a target="_blank" href="/api/entities/'+e.id+'/packet?format=md">Markdown</a> · <a target="_blank" href="/api/entities/'+e.id+'/packet?format=txt">text</a> · <a target="_blank" href="/api/entities/'+e.id+'/packet?format=form">state-form packet</a> · <a target="_blank" href="/api/entities/'+e.id+'/packet?format=revision">revision packet</a></p>'+
 document.querySelectorAll("#detail input[type=checkbox]").forEach(cb=>cb.onchange=async()=>{
  await api("/api/entities/"+e.id+"/checklist",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({[cb.dataset.k]:cb.checked})});load();});
 const qf=document.createElement("form");qf.innerHTML='<label>Updated sq ft <input name=sqft type=number min=0></label> <label>Updated linear ft <input name=linearFt type=number min=0></label> <label>Updated cu ft <input name=cuft type=number min=0></label> <button>Update quantities (checks 20% revision rule)</button>';
 $("#detail").appendChild(qf);
 qf.onsubmit=async ev=>{ev.preventDefault();const f=new FormData(qf),meta={};
  if(f.get("sqft")!=="")meta.sqft=+f.get("sqft");if(f.get("linearFt")!=="")meta.linearFt=+f.get("linearFt");if(f.get("cuft")!=="")meta.cuft=+f.get("cuft");
  await api("/api/entities/"+e.id+"/meta",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify(meta)});load();};
 $("#rec").onsubmit=async ev=>{ev.preventDefault();const f=new FormData(ev.target);
  await api("/api/entities/"+e.id+"/records",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({title:f.get("title"),note:f.get("note")})});load();};
}
$("#q").oninput=load;$("#status").onchange=load;
$("#add").onsubmit=async ev=>{ev.preventDefault();const f=new FormData(ev.target),meta={};
 CFG.fields.forEach(([k,,t])=>{const v=f.get(k);meta[k]=t==="number"?(v===""?null:+v):(v||null);});
 await api("/api/entities",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:f.get("name"),meta})});
 ev.target.reset();load();};
$("#reset").onclick=async()=>{await api("/api/reset",{method:"POST"});selected=null;load();};
load();

const ob=$("#onboard");
if(ob&&localStorage.getItem("onboarded"))ob.hidden=true;
const db2=$("#dismiss-onboard");
if(db2)db2.onclick=()=>{localStorage.setItem("onboarded","1");ob.hidden=true;};
const imp=$("#import-file");
if(imp)imp.onchange=async()=>{const f=imp.files[0];if(!f)return;
 try{const data=JSON.parse(await f.text());
  await api("/api/import",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(data)});
  selected=null;load();}catch(e){showError("Import failed: choose a backup JSON exported from this app.");}};

async function loadReminders(){try{const r=await api("/api/reminders");
 $("#reminders").innerHTML=r.length?"<ul>"+r.slice(0,10).map(x=>"<li><b>"+esc(x.when)+"</b> — "+esc(x.project)+" ("+esc(x.state)+"): "+esc(x.label)+(x.overdue?" — OVERDUE":x.dueToday?" — due today":"")+", deadline "+esc(x.deadline)+" — Next: "+esc(x.overdue||x.dueToday?"act today":"confirm owner")+"</li>").join("")+"</ul>"
 :"<p>No upcoming notice deadlines. Add a project with a future start date.</p>";}catch{}}
const _load=load;load=async()=>{await _load();loadReminders();};

// Round 18: onboarding + import + sample
(function(){const K="c5-onboarding";let st={done:[]};try{st=JSON.parse(localStorage.getItem(K)||'{"done":[]}');}catch{}
 const save=()=>localStorage.setItem(K,JSON.stringify(st));
 const paint=()=>{document.querySelectorAll("#steps li").forEach(li=>{li.style.opacity=st.done.includes(li.dataset.step)?.5:1;});
  const r=$("#resume-onboard");if(r)r.hidden=!st.skipped;const f=$("#firstrun");if(f&&st.done.length>=4)f.hidden=true;};
 const firm=$("#firm-name");if(firm)firm.onchange=()=>{if(firm.value.trim()){st.done=[...new Set([...st.done,"firm"])];save();paint();}};
 const sk=$("#skip-onboard");if(sk)sk.onclick=()=>{st.skipped=true;save();$("#firstrun").hidden=true;};
 const rs=$("#resume-onboard");if(rs)rs.onclick=()=>{st.skipped=false;save();$("#firstrun").hidden=false;paint();};
 if(st.skipped)$("#firstrun").hidden=true;paint();
 const prev=async commit=>{const j=await api("/api/import-csv",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({csv:$("#csv").value,commit})});
  $("#import-out").textContent=JSON.stringify(j,null,1);if(commit)load();};
 const pc=$("#preview-csv");if(pc)pc.onclick=()=>prev(false);
 const cc=$("#commit-csv");if(cc)cc.onclick=()=>prev(true);
 const ls=$("#load-sample");if(ls)ls.onclick=async()=>{await api("/api/sample",{method:"POST"});load();};
 const cs=$("#clear-sample");if(cs)cs.onclick=async()=>{await api("/api/sample",{method:"DELETE"});load();};
})();

// Round 21: credentials module
(function(){async function loadCreds(){try{const list=await api("/api/credentials");
 $("#cred-list").innerHTML=list.map(c=>'<li>'+esc(c.name)+' · '+esc(c.type)+' · expires '+esc(c.expires)+(c.owner?' · owner '+esc(c.owner):' · owner unassigned')+' · <b>'+esc(c.status)+'</b> ('+c.daysLeft+'d) '+(c.blocker?esc(c.blocker):c.warning?esc(c.warning):'')+'</li>').join("");}catch{}}
 const f=$("#cred-form");if(f)f.onsubmit=async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(f));
  await api("/api/credentials",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)});f.reset();loadCreds();};
 loadCreds();})();

(function(){async function loadMan(){try{const list=await api("/api/manifests");
 $("#man-list").innerHTML=list.map(m=>'<li>'+esc(m.project)+' · shipped '+esc(m.shipped)+' · due '+esc(m.due)+' · <b>'+esc(m.status)+'</b>'+(m.blocker?' '+esc(m.blocker):'')+'</li>').join("");}catch{}}
 const f=$("#man-form");if(f)f.onsubmit=async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(f));
  await api("/api/manifests",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)});f.reset();loadMan();};
 loadMan();})();

(async()=>{try{const list=await api("/api/closeouts");
 $("#close-list").innerHTML=list.map(c=>'<li>'+esc(c.project)+' · '+c.done+'/'+c.total+' · <b>'+esc(c.status)+'</b>'+(c.blocker?' '+esc(c.blocker):'')+'</li>').join("");}catch{}})();

(async()=>{try{const list=await api("/api/air");
 $("#air-list").innerHTML=list.map(a=>'<li>'+esc(a.project)+' '+esc(a.location)+' · '+a.result+' f/cc · <b>'+esc(a.status)+'</b>'+(a.blocker?' '+esc(a.blocker):'')+'</li>').join("");}catch{}})();

(async()=>{try{const list=await api("/api/milestones");
 $("#ms-list").innerHTML=list.map(m=>'<li>'+esc(m.project)+' · '+esc(m.label)+' · due '+esc(m.due||"—")+' · <b>'+esc(m.status)+'</b> · '+esc(m.source)+(m.citation?' ('+esc(m.citation)+')':'')+'</li>').join("");}catch{}})();

(async()=>{try{const list=await api("/api/permits");
 $("#per-list").innerHTML=list.map(p=>'<li>'+esc(p.name)+' · expires '+esc(p.expires)+' · <b>'+esc(p.status)+'</b> ('+p.daysLeft+'d)</li>').join("");}catch{}})();

(async()=>{try{const d=await api("/api/dashboard");
 $("#dash-line").textContent=d.projects+" projects · "+d.credentials+" credential alerts · "+d.manifests+" overdue manifests · "+d.closeouts+" open closeouts · "+d.air+" air alerts · "+d.permits+" permit alerts · "+(d.milestones||0)+" milestone alerts · "+(d.inspectionReadiness||0)+" inspection-readiness alerts";}catch{}})();

(async()=>{try{const list=await api("/api/inspection-readiness");const el=$("#ir-list");if(el)el.innerHTML=list.map(r=>'<li>'+esc(r.milestone.project)+' · '+esc(r.milestone.label)+' · <b>'+esc(r.verdict)+'</b> '+r.score+'%'+(r.alerts.length?' · '+esc(r.alerts[0].message):'')+'</li>').join("");}catch{}})();

(async()=>{try{const p=await api("/api/compliance-portfolio");const el=$("#portfolio-list");if(el)el.innerHTML=p.facilities.map(f=>'<li><b>'+esc(f.facilityId)+'</b> · '+f.score+'% · <span data-badge="'+esc(f.badge)+'">'+esc(f.verdict)+'</span>'+(f.overdueCount?' · ⚠ '+f.overdueCount+' overdue':'')+' · missing evidence '+f.missingEvidenceCount+(f.nextInspectionDate?' · next inspection '+esc(f.nextInspectionDate):'')+'</li>').join("");}catch{}})();

// Theme toggle: persisted, defaults to OS preference.
(()=>{const root=document.documentElement,btn=document.getElementById("theme-toggle");
 const saved=localStorage.getItem("c5-theme");
 if(saved)root.dataset.theme=saved;
 else if(matchMedia("(prefers-color-scheme: dark)").matches)root.dataset.theme="dark";
 const label=()=>{if(btn){btn.textContent=root.dataset.theme==="dark"?"☀️ Light":"🌙 Dark";btn.setAttribute("aria-pressed",String(root.dataset.theme==="dark"));}};
 label();
 btn?.addEventListener("click",()=>{root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";
  localStorage.setItem("c5-theme",root.dataset.theme);label();});})();

(async()=>{try{const r=await api("/api/compliance-report");const el=$("#report-line");
 if(el)el.innerHTML="<b>"+esc(r.overallScore)+"%</b> · "+esc(r.verdict)+" · "+esc(r.overdue.length)+" overdue · "+esc(r.missingEvidence.length)+" missing evidence";
 const ul=$("#report-actions");
 if(ul)ul.innerHTML=r.nextActions.slice(0,10).map(a=>"<li>"+esc(a)+"</li>").join("")||"<li>No next actions.</li>";
}catch{}})();

(async()=>{try{const r=await api("/api/start-gate");const el=$("#gate-line");
 if(el)el.innerHTML="<b>"+esc(r.go)+" GO</b> · "+esc(r.risk)+" GO-WITH-RISK · "+esc(r.noGo)+" NO-GO — "+esc(r.verdict);
 const ul=$("#gate-actions");
 if(ul)ul.innerHTML=r.projects.filter(p=>p.gate!=="GO").slice(0,10).map(p=>"<li>"+esc(p.gate)+" "+esc(p.project)+" ("+esc(p.startDate)+"): "+esc([...p.noGo,...p.risk].join("; "))+"</li>").join("")||"<li>All upcoming starts GO.</li>";
}catch{}})();

// Per-section print: portfolio dashboard / compliance report only.
document.querySelectorAll("[data-print-target]").forEach(btn=>btn.addEventListener("click",()=>{
 document.body.dataset.printing=btn.dataset.printTarget;window.print();}));
addEventListener("afterprint",()=>delete document.body.dataset.printing);

(async()=>{try{const r=await api("/api/protection-ledger");const el=$("#ledger-line");
 if(el)el.textContent=r.verdict;
 const hd=$("#ledger-heads");if(hd)hd.textContent=[
  r.worst?`Worst slip: ${r.worst.name} (${r.worst.state}) ${r.worst.slipDays} day(s).`:"",
  r.streak&&r.streak.decided?`Protected streak: ${r.streak.current} current, ${r.streak.best} best.`:"",
  r.filingLead&&r.filingLead.filed?`Avg filing lead: ${r.filingLead.avgLeadDays} day(s).`:"",
  r.atRisk&&r.atRisk.length?`At risk (deadline ≤3d): ${r.atRisk.length}.`:"",
  r.health&&r.health.score!=null?`Schedule health: ${r.health.score}/100 (${r.health.band}, hypothesis weights).`:"",
  r.health&&r.health.topFix?`Top fix: ${r.health.topFix}`:"",
  r.health&&r.health.fixPlan&&r.health.fixPlan.length?`Fix plan: ${r.health.fixPlan.length} filing(s) → projected health ${r.health.projectedScore}/100.`:"",
  r.health&&r.health.bandCrossing&&r.health.bandCrossing.next?`Band crossing: health drops to ${r.health.bandCrossing.next.toBand} in ${r.health.bandCrossing.next.inDays}d (${r.health.bandCrossing.next.date}) if ${r.health.bandCrossing.next.causedBy.join(", ")} not filed.`:"",
  r.health&&r.health.nextDrop&&(!r.health.bandCrossing||!r.health.bandCrossing.next||r.health.bandCrossing.next.date!==r.health.nextDrop.date)?`Next health drop: \u2192${r.health.nextDrop.score}/100 in ${r.health.nextDrop.inDays}d (${r.health.nextDrop.date}) if ${r.health.nextDrop.causedBy.join(", ")} not filed.`:"",
  r.health&&r.health.score!=null&&r.health.score<80&&r.health.recovery?(r.health.recovery.toHealthy?`Recovery: ${r.health.recovery.toHealthy.filings} filing(s) by ${r.health.recovery.toHealthy.byDate} restores healthy (\u2192${r.health.recovery.toHealthy.score}/100).`:`Recovery: filing alone cannot restore healthy (max ${r.health.recovery.maxScore}/100).`):"",
  r.health&&r.health.recoveryWindow?`Recovery window closes ${r.health.recoveryWindow.closes} (${r.health.recoveryWindow.criticalNames.join(", ")}): miss it and healthy needs ${r.health.recoveryWindow.filingsAfter==null?`more than filing can reach (max ${r.health.recoveryWindow.maxScoreAfter}/100)`:`${r.health.recoveryWindow.filingsAfter} further filing(s)`}.`:"",
  r.health&&r.health.longestQuietStretch30d!=null&&r.health.dropCount30d?`Longest quiet stretch next 30d: ${r.health.longestQuietStretch30d} day(s) without a health drop if nobody files${r.health.longestQuietWindow30d&&r.health.longestQuietWindow30d.startDate?` (${r.health.longestQuietWindow30d.startDate} to ${r.health.longestQuietWindow30d.endDate})`:""}.`:"",
  r.health&&r.health.quietDayCount30d!=null&&r.health.dropCount30d?`Quiet days next 30d: ${r.health.quietDayCount30d} of 30 without a health drop if nobody files.`:"",
  r.health&&r.health.worstDropWeek30d&&r.health.worstDropWeek30d.drops>=2?`Worst drop week next 30d: \u2212${r.health.worstDropWeek30d.points} points across ${r.health.worstDropWeek30d.drops} drops, ${r.health.worstDropWeek30d.startDate} to ${r.health.worstDropWeek30d.endDate}, if nobody files.`:"",
  r.health&&r.health.spreadDrop30d?`Health drop spread: ${r.health.spreadDrop30d} points.`:"",
  r.health&&r.health.medianDrop30d?`Typical health drop: ${r.health.medianDrop30d} points.`:"",
  r.health&&r.health.minDrop30d?`Smallest health drop: ${r.health.minDrop30d} points.`:"",
  r.health&&r.health.totalDrop30d?`Health at stake next 30d: ${r.health.totalDrop30d} points.`:"",
  r.health&&r.health.avgDrop30d?`Avg health drop: ${r.health.avgDrop30d} points.`:"",
  r.health&&r.health.dropCount30d?`Health drops next 30d: ${r.health.dropCount30d} if nobody files.`:"",
  r.health&&r.health.steepestDrop?`Steepest health drop: \u2212${r.health.steepestDrop.drop} on ${r.health.steepestDrop.date} (\u2192${r.health.steepestDrop.to}/100) if nobody files.`:"",
  r.health&&r.health.stabilityDays!=null?`Health holds ${r.health.stabilityDays} day(s) before first drop if nobody files.`:"",
  r.health&&r.health.decayRate30d&&r.health.decayRate30d.pointsPerWeek?`Health decay: ${r.health.decayRate30d.pointsPerWeek} points/week if nobody files.`:"",
  r.health&&r.health.halfLife?`Health half-life: \u2192${r.health.halfLife.score}/100 in ${r.health.halfLife.inDays}d (${r.health.halfLife.date}) if nobody files.`:"",
  r.health&&r.health.floor?`Health floor: \u2192${r.health.floor.score}/100 (${r.health.floor.band}) by ${r.health.floor.date} if nobody files.`:"",
  r.health&&r.health.trajectory&&r.health.trajectory.length>=2?`Health trajectory: ${r.health.trajectory.length} drops \u2192${r.health.trajectory[r.health.trajectory.length-1].score}/100 by ${r.health.trajectory[r.health.trajectory.length-1].date} if nobody files.`:"",
  r.health&&r.health.bandExposure30d&&r.health.bandExposure30d.critical?`Band exposure 30d: ${r.health.bandExposure30d.critical} critical / ${r.health.bandExposure30d.watch} watch day(s) if nobody files.`:"",
  r.health&&r.health.scoreExposure30d&&r.health.scoreExposure30d.pointDaysLost&&!(r.health.bandExposure30d&&r.health.bandExposure30d.critical)?`Score exposure 30d: avg health ${r.health.scoreExposure30d.avgScore}/100 if nobody files (${r.health.scoreExposure30d.pointDaysLost} point-days lost vs today).`:"",
  r.nextPending?`Next pending deadline: ${r.nextPending.name} by ${r.nextPending.noticeDeadline}.`:""
 ].filter(Boolean).join(" ");
 const ul=$("#ledger-states");if(ul)ul.innerHTML=(r.byState||[]).map(x=>`<li>${x.state}: ${x.protected} protected, ${x.exposed} exposed, ${x.pending} pending (${x.slipDays} slip day(s))</li>`).join("");
 const ar=$("#ledger-atrisk");if(ar)ar.innerHTML=(r.atRisk||[]).map(x=>`<li>At risk: ${x.name} (${x.state}) deadline ${x.noticeDeadline} (${x.daysToDeadline}d)</li>`).join("");
 const ml=$("#ledger-months");if(ml)ml.innerHTML=(r.byMonth||[]).map(x=>`<li>${x.month}: ${x.protected} protected, ${x.exposed} exposed, ${x.pending} pending</li>`).join("");
 }catch{}})();
