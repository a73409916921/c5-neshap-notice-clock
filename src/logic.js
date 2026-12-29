export const APP_NAME="NESHAP Notice Clock";
// Packet signature block (field-diary UX gap #7): who attests this packet, when.
export const SIGNATURE_LINES=["Signature: ________________________________________","Printed name / title: ________________________________________","Date: ____________________"];
export const signatureBlockHtml=()=>"<h2>Signature</h2>"+SIGNATURE_LINES.map(l=>"<p>"+l+"</p>").join("");
export const LEGAL="40 CFR 61.145: written notice at least 10 working days before stripping/removal or site prep; thresholds 260 linear ft / 160 sq ft / 35 cu ft; update notice when quantity changes \u226520%. Emergency/ordered-demolition exceptions are narrow \u2014 verify with the delegated authority. Not legal advice.";
import {packFor,isFederalHoliday,RULE_PACKS} from "./rules.js";
import {isRealDate} from "./data_quality.js";
export {RULE_PACKS};
export const CHECKLIST=[["survey", "Asbestos survey on file / on site"], ["notice", "Written notification filed"], ["quantities", "Quantities verified (update if \u00b120%)"], ["workplan", "Work-practice plan ready"], ["disposal", "Disposal / manifest arranged"]];

export function workingDaysBefore(dateStr,n,holidaysExcluded=false){const d=new Date(dateStr+"T12:00:00Z");let c=0;while(c<n){d.setUTCDate(d.getUTCDate()-1);const w=d.getUTCDay();const iso=d.toISOString().slice(0,10);if(w!==0&&w!==6&&!(holidaysExcluded&&isFederalHoliday(iso)))c++;}return d.toISOString().slice(0,10);}
export function readiness(e,today){
 const m=e.meta||{},blockers=[],warnings=[];
 const pack=packFor(m.state);
 const sf=m.buildingType==="single-family";
 const sqftT=sf&&pack.sfSqft?pack.sfSqft:pack.sqft, linT=sf&&pack.sfLinearFt?pack.sfLinearFt:pack.linearFt;
 const cuftT=pack.cuft??35; // federal RACM volume threshold, 40 CFR 61.145(a)
 const overCuft=+m.cuft>=cuftT&&cuftT>0;
 const overLocal=(+m.sqft>=sqftT&&sqftT>0)||(+m.linearFt>=linT&&linT>0)||overCuft;
 const applies=pack.anyAmount||overLocal||(pack.demoAlways&&m.kind==="demolition");
 const waitApplies=pack.anyAmount||m.kind==="demolition"||overCuft||(+m.sqft>=(pack.fedSqft||pack.sqft))||(+m.linearFt>=(pack.fedLinearFt||pack.linearFt))||overLocal&&!pack.fedSqft;
 const deadline=m.startDate?(pack.timing==="calendar"?(()=>{const d=new Date(m.startDate+"T12:00:00Z");d.setUTCDate(d.getUTCDate()-pack.noticeWorkingDays);return d.toISOString().slice(0,10);})():workingDaysBefore(m.startDate,pack.noticeWorkingDays,pack.holidaysExcluded)):null;
 if(!m.startDate)blockers.push("No work start date set");
 if(applies&&waitApplies&&deadline){
   if(!m.noticeDate){ if(today>deadline)blockers.push("Notice deadline passed ("+deadline+") with no notice filed"); else warnings.push("Notice due by "+deadline+" ("+pack.code+")"); }
   else if(m.noticeDate>deadline)blockers.push("Notice filed "+m.noticeDate+", after "+pack.noticeWorkingDays+"-working-day deadline "+deadline+" ("+pack.citation+")");
 } else if(applies&&!m.noticeDate) warnings.push("Prior notice required in "+pack.code+" before work starts ("+pack.citation+")");
 if(!applies)warnings.push("Below "+pack.code+" notification thresholds on current quantities — recheck if scope grows");
 for(const [k,label] of CHECKLIST) if(!e.checklist?.[k]) (k==="survey"||k==="notice"?blockers:warnings).push("Missing: "+label);
 const fee=pack.fee(m);
 const origSq=+m.originalSqft||0,origLin=+m.originalLinearFt||0,origCu=+m.originalCuft||0;
 const rp=(pack.revisionPct??20)/100;const revSq=origSq>0&&+m.sqft>=origSq*(1+rp), revLin=origLin>0&&+m.linearFt>=origLin*(1+rp), revCu=origCu>0&&+m.cuft>=origCu*(1+rp);
 if(revSq||revLin||revCu)blockers.push("Quantity increased ≥"+(pack.revisionPct??20)+"% since original notice — revised notification required ("+pack.citation+")");
 const dateChanged=!!(m.originalStartDate&&m.startDate&&m.originalStartDate!==m.startDate);
 if(pack.electronicOnlyFrom&&applies&&!m.noticeDate&&(deadline||m.startDate||"")>=pack.electronicOnlyFrom)warnings.push("Electronic-only filing in "+pack.code+" from "+pack.electronicOnlyFrom+" — file via the online system, paper not accepted ("+pack.citation+")");
 if(dateChanged&&m.noticeDate)warnings.push("Start date changed since notice ("+m.originalStartDate+" → "+m.startDate+") — revised notice may be required ("+pack.citation+")");
 return finish(e,blockers,warnings,{"Jurisdiction":pack.name,"Citation":pack.citation,"Agency":pack.agency,
  "Notification required":applies?"yes":"no (below threshold)","Notice deadline":deadline||"—",
  "Work starts":m.startDate||"—","Notice filed":m.noticeDate||"not yet",
  "Est. filing fee":fee==null?"—":"$"+fee+" ("+pack.feeNote+")","Source":pack.url,"Rule notes":pack.notes,"Timing":pack.timing==="calendar"?pack.noticeWorkingDays+" calendar days":pack.noticeWorkingDays+" working days","Revision rules":pack.revisionNote||"Federal ≥20% update rule (61.145(b)(2))","Filing channel":pack.filingChannelNote||"See agency instructions ("+pack.agency+")","Revision required":(revSq||revLin||revCu)?"yes — quantity up ≥"+(pack.revisionPct??20)+"%":(dateChanged&&m.noticeDate?"check — start date changed":"no")});
}
export function finish(e,blockers,warnings,facts){
 const total=CHECKLIST.length,done=CHECKLIST.filter(([k])=>e.checklist?.[k]).length;
 const score=Math.round(100*done/total);
 const status=blockers.length?"blocked":(warnings.length?"at-risk":"ready");
 return {status,score,blockers,warnings,facts};
}
export function withReadiness(e,today){return {...e,readiness:readiness(e,today)};}
export function filterEntities(list,q,status,today){
 return list.map(e=>withReadiness(e,today)).filter(e=>
  (!q||e.name.toLowerCase().includes(q.toLowerCase()))&&
  (!status||e.readiness.status===status));
}
export function validate(input){
 const errors=[];
 if(!input||typeof input.name!=="string"||!input.name.trim())errors.push("name is required");
 if(input?.name&&input.name.length>200)errors.push("name must be 200 characters or fewer");
 if(input?.meta&&typeof input.meta!=="object")errors.push("meta must be an object");
 if(input?.meta){for(const [k,v] of Object.entries(input.meta)){
   if(typeof v==="string"&&v.length>500)errors.push(k+" is too long (500 max)");
   if(k.endsWith("Date")&&v&&!isRealDate(v))errors.push(k+" must be a real calendar date (YYYY-MM-DD)");
   if(["sqft","linearFt","cuft","originalSqft","originalLinearFt","originalCuft"].includes(k)&&v!=null&&(typeof v!=="number"||v<0||v>1e7))errors.push(k+" must be a non-negative number");
 }}
 return errors;
}
export function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
export function packet(e,today,format){
 if(format==="form")return formPacket(e,today);
 if(format==="form-html")return formPacketHtml(e,today);
 if(format==="revision")return revisionPacket(e,today,true);
 if(format==="revision-txt")return revisionPacket(e,today,false);
 const r=readiness(e,today);
 const facts=Object.entries(r.facts),checks=CHECKLIST.map(([k,l])=>[l,!!e.checklist?.[k]]);
 if(format==="md"||format==="txt"){
  const lines=[APP_NAME+" packet — "+e.name,"Status: "+r.status+" ("+r.score+"%)","",
   ...facts.map(([k,v])=>k+": "+v),"","Blockers:",...(r.blockers.length?r.blockers.map(b=>"- "+b):["- none"]),
   "","Warnings:",...(r.warnings.length?r.warnings.map(w=>"- "+w):["- none"]),
   "","Checklist:",...checks.map(([l,d])=>"- ["+(d?"x":" ")+"] "+l),
   "","Records:",...((e.records||[]).map(x=>"- "+x.title+": "+x.note)||[]),
   "",...SIGNATURE_LINES,"",LEGAL];
  return lines.join("\n");
 }
 return "<!doctype html><html><head><meta charset=utf-8><title>"+esc(APP_NAME)+" packet</title>"+
 "<style>body{font-family:system-ui;max-width:760px;margin:40px auto;padding:0 20px;color:#17202a}h1{font-size:24px}.badge{display:inline-block;padding:2px 10px;border-radius:99px;background:#e8eef5}table{border-collapse:collapse}td{padding:4px 16px 4px 0}small{color:#667}@media print{button{display:none}}</style></head><body>"+
 "<h1>"+esc(e.name)+"</h1><p><span class=badge>"+esc(r.status)+" · "+r.score+"%</span></p>"+
 "<table>"+facts.map(([k,v])=>"<tr><td><b>"+esc(k)+"</b></td><td>"+esc(v)+"</td></tr>").join("")+"</table>"+
 "<h2>Blockers</h2><ul>"+(r.blockers.length?r.blockers.map(b=>"<li>"+esc(b)+"</li>").join(""):"<li>none</li>")+"</ul>"+
 "<h2>Warnings</h2><ul>"+(r.warnings.length?r.warnings.map(w=>"<li>"+esc(w)+"</li>").join(""):"<li>none</li>")+"</ul>"+
 "<h2>Checklist</h2><ul>"+checks.map(([l,d])=>"<li>"+(d?"☑":"☐")+" "+esc(l)+"</li>").join("")+"</ul>"+
 "<h2>Records</h2><ul>"+((e.records||[]).map(x=>"<li><b>"+esc(x.title)+"</b>: "+esc(x.note)+"</li>").join("")||"<li>none</li>")+"</ul>"+
 signatureBlockHtml()+"<p><small>"+esc(LEGAL)+"</small></p><button onclick=window.print()>Print</button></body></html>";
}

export function reminders(entities,today){
 const out=[];
 for(const e of entities){const m=e.meta||{};if(!m.startDate||m.noticeDate)continue;
  const pack=packFor(m.state),cal=pack.timing==="calendar",unit=cal?"calendar":"working";
  // Anchor on the pack's own clock: calendar packs (VA 20d, CT/NJ/OR/NV/ME/NY 10d)
  // must not get working-day reminder dates that disagree with readiness/iCal.
  const before=n=>{if(!cal)return workingDaysBefore(m.startDate,n,pack.holidaysExcluded);
   const d=new Date(m.startDate+"T12:00:00Z");d.setUTCDate(d.getUTCDate()-n);return d.toISOString().slice(0,10);};
  const offsets=[...new Set([pack.noticeWorkingDays,Math.ceil(pack.noticeWorkingDays/2),1])];
  for(const n of offsets){
   const when=before(n);
   out.push({project:e.name,id:e.id,when,label:"T-"+n+" "+unit+" days",deadline:before(pack.noticeWorkingDays),startDate:m.startDate,state:m.state||"FED",overdue:when<today,dueToday:when===today});
  }}
 return out.sort((a,b)=>a.when.localeCompare(b.when));
}
export function revisionInfo(e){
 const m=e.meta||{};
 const pct=(cur,orig)=>orig>0?Math.round((cur-orig)/orig*1000)/10:null;
 const sqPct=pct(+m.sqft||0,+m.originalSqft||0),linPct=pct(+m.linearFt||0,+m.originalLinearFt||0),cuPct=pct(+m.cuft||0,+m.originalCuft||0);
 const rp=packFor(e.meta?.state).revisionPct??20;const quantityTrigger=(sqPct!=null&&sqPct>=rp)||(linPct!=null&&linPct>=rp)||(cuPct!=null&&cuPct>=rp);
 const dateChanged=!!(m.originalStartDate&&m.startDate&&m.originalStartDate!==m.startDate);
 return {sqPct,linPct,cuPct,quantityTrigger,dateChanged,required:quantityTrigger||(dateChanged&&!!m.noticeDate)};
}
export function revisionPacket(e,today,html){
 const pack=packFor(e.meta?.state),f=STATE_FORMS[pack.code]||STATE_FORMS.FED,r=readiness(e,today),info=revisionInfo(e),m=e.meta||{};
 const revFee=pack.code==="MA"?"$35 per revision (310 CMR 7.15(6))":"per "+pack.name+" schedule — verify before filing";
 const lines=["REVISED NOTIFICATION PACKET — "+f.form,"Project: "+e.name,
  "Jurisdiction: "+pack.name+" — "+pack.citation,"Agency: "+pack.agency,"Source: "+pack.url,"",
  "Revision required: "+(info.required?"YES":"no trigger detected"),
  "Quantity change: sq ft "+(m.originalSqft??"—")+" → "+(m.sqft??"—")+" ("+(info.sqPct==null?"n/a":info.sqPct+"%")+") · linear ft "+(m.originalLinearFt??"—")+" → "+(m.linearFt??"—")+" ("+(info.linPct==null?"n/a":info.linPct+"%")+") · cu ft "+(m.originalCuft??"—")+" → "+(m.cuft??"—")+" ("+(info.cuPct==null?"n/a":info.cuPct+"%")+")",
  "Start date: "+(m.originalStartDate||m.startDate||"—")+" → "+(m.startDate||"—")+(info.dateChanged?" (changed)":""),
  "Original notice filed: "+(m.noticeDate||"not yet"),"Notice deadline: "+r.facts["Notice deadline"],
  "Revision fee: "+revFee,"Est. filing fee: "+r.facts["Est. filing fee"],"",
  "Fields to complete on the official revised form:",...f.fields.map(x=>"- [ ] "+x),"",
  "Blockers:",...(r.blockers.length?r.blockers.map(b=>"- "+b):["- none"]),"",...SIGNATURE_LINES,"",LEGAL];
 if(!html)return lines.join("\n");
 return "<!doctype html><html><head><meta charset=utf-8><title>Revision packet</title><style>body{font-family:system-ui;max-width:760px;margin:40px auto;padding:0 20px}pre{white-space:pre-wrap;font:inherit}small{color:#667}@media print{button{display:none}}</style></head><body><pre>"+esc(lines.join("\n"))+"</pre><button onclick=window.print()>Print</button></body></html>";
}
export function formPacketHtml(e,today){
 const txt=formPacket(e,today);
 return "<!doctype html><html><head><meta charset=utf-8><title>State-form packet</title><style>body{font-family:system-ui;max-width:760px;margin:40px auto;padding:0 20px}pre{white-space:pre-wrap;font:inherit}@media print{button{display:none}}</style></head><body><pre>"+esc(txt)+"</pre><button onclick=window.print()>Print</button></body></html>";
}
export const STATE_FORMS={
 TX:{form:"DSHS Asbestos/Demolition Notification",fields:["Owner/operator","Facility address","Abatement/demolition dates","ACBM amounts (sq ft / linear ft)","Licensed contractor","Waste transporter + disposal site","Fee acknowledgment (min $55 + 3%)"]},
 WA:{form:"PSCAA Asbestos/Demolition Notification",fields:["Property owner","Site address","AHERA survey attached","Friable amounts","Start/end dates","Certified contractor","Fee tier"]},
 CO:{form:"CDPHE Asbestos Abatement Notification & Permit Application",fields:["General Abatement Contractor (certified)","Facility + building type","Trigger-level amounts","Permit duration (30/90/365)","Inspector (registered firm)","Fee"]},
 MA:{form:"ANF-001 / BWP AQ-04 via eDEP",fields:["Licensed asbestos contractor + license no.","Site address","ACM type/amounts","Start/completion dates","$100 fee (or exemption)","Revision fee $35 if dates change"]},
 FL:{form:"DEP Form 62-257.900(1) Notice of Demolition or Asbestos Renovation",fields:["Owner/operator","Facility address","Removal + demo/reno dates","RACM amounts","Work methods","Fee: $100 Pay Now / $200 otherwise"]},
 NY:{form:"SH 483 Asbestos Project Notification (NY DOL)",fields:["Licensed contractor + license no.","Project address","ACM amounts (sq ft + linear ft, fee bands)","Phase II A start date","Fee check/money order to Commissioner of Labor"]},
 CA:{form:"SCAQMD Rule 1403 Notification (web app)",fields:["Owner/operator + contractor","Facility address + size","Survey by Certified Asbestos Consultant","ACM amounts","Removal/demo dates","Fee by size category"]},
 IL:{form:"Combined Notification IL532-1296 (IEPA/IDPH/Chicago)",fields:["Owner/operator","Facility address","RACM amounts","Start/completion dates","$150 fee / e-payment proof","Original signature (mail)"]},
 PA:{form:"PA DEP Asbestos Abatement & Demolition/Renovation Notification (+ L&I 5-day)",fields:["Owner/operator + certified contractor","Facility address","RACM amounts","Dates","Disposal site","Fee — VERIFY current amount"]},
 OH:{form:"Ohio EPA Notification of Demolition and Renovation/Abatement",fields:["Owner/operator + licensed contractor","Facility address","RACM amounts (50-ft units)","Dates","Fee worksheet ($65/$75/$3-unit)"]},
 AZ:{form:"ADEQ Asbestos NESHAP Notification (county programs differ)",fields:["Owner/operator","Facility address","RACM amounts","Dates","Disposal site"]},
 GA:{form:"GA EPD Project Notification via GEOS",fields:["Licensed abatement contractor","Facility address","ACM amounts (≥10 sq/lin ft)","Dates","Fee $0.10/ft calculation","Completion notification"]},
 NJ:{form:"NJ Notification of Intent (DOL + DOH)",fields:["Licensee + license no.","Owner","Work description + amounts","Start/completion dates","Disposal site + hauler ID","$200 fee"]},
 VA:{form:"VA DOLI Permit Application & Notification",fields:["Contractor license","Facility","Amounts (fee tier)","20-calendar-day start","Fee $50/$160/$470"]},
 NC:{form:"NC DHHS 3768 Permit/Notification",fields:["Owner/operator + licensed contractor","Facility","RACM amounts","Dates","Fee calc (1% vs $0.10/ft)"]},
 MI:{form:"MI Notification of Intent to Renovate/Demolish (EGLE/LEO)",fields:["Owner/operator","Facility","RACM amounts","Dates","$100 fee + LEO 1%"]},
 MN:{form:"MPCA w-sw4-06 / w-sw4-21 + MDH notice",fields:["Owner/operator","Facility","RACM amounts","Dates","MDH fee — verify"]},
 WI:{form:"WI DNR Form 4500-113",fields:["Owner/operator","Facility","Combined feet (fee band)","Dates","Fee $135–1,325"]},
 MO:{form:"MO Asbestos Project Notification 780-1226",fields:["Registered contractor","Facility","Inspection report + labs","Dates","$200 fee"]},
 IN:{form:"IN State Form 44593",fields:["Owner/operator","Facility","RACM amounts","Dates","Fee invoiced quarterly"]},
 CT:{form:"CT DPH Asbestos Abatement Notification",fields:["Licensed contractor","Facility","ACM sq ft (fee tier)","Dates","Fee $100/$100+1%/$50"]},
 MD:{form:"MDE Project Notification (+ EPA Region III)",fields:["Licensed contractor","Facility","RACM amounts","Dates"]},
 SC:{form:"SCDES ePermitting Project License (DHEC 3430)",fields:["Licensed contractor","Facility","ACM amounts (tier)","Dates","Fee $0.10/ft"]},
 TN:{form:"TN Form CN-1055",fields:["Owner/operator","Facility","RACM amounts","Dates"]},
 DE:{form:"Digital DNREC Notification",fields:["Owner/operator","Facility","RACM amounts","Dates"]},
 OR:{form:"OR DEQ ASN-1 (friable) / ASN-6 (nonfriable)",fields:["Licensed contractor","Facility","ACM amounts (fee tier)","Dates","Fee"]},
 KS:{form:"KDHE Form ET-ASB8",fields:["Licensed contractor","Structure","ACM amounts","Contract price (fee %)","Dates"]},
 KY:{form:"KY eForms Form ID 70",fields:["Owner/operator","Facility","Survey result","Dates"]},
 AL:{form:"ADEM Form 496",fields:["Owner/operator","Facility","RACM amounts","Dates"]},
 OK:{form:"ODEQ Form 100-960 + ODOL work fee",fields:["Owner/operator","Facility","RACM amounts","Dates","Containment count"]},
 UT:{form:"UT DAQ Demolition / Renovation Notification",fields:["Certified company","Structure size (fee)","ACM amounts","Dates"]},
 NV:{form:"NV Enforcement Notification + Clark ASB_01",fields:["Licensed contractor","Facility","ACM amounts (fee tier)","Dates"]},
 NM:{form:"NMED NESHAP NOI (email PDF)",fields:["Owner/operator","Facility","Survey (3yr)","RACM amounts","Dates"]},
 IA:{form:"Iowa DNR Form 542-1476 / online system",fields:["Owner/operator","Facility","RACM amounts","Dates","$175 fee"]},
 AR:{form:"AR DEQ NOI via SEEK",fields:["Licensed contractor","Facility","ACM amounts (fee tier)","Dates"]},
 LA:{form:"LDEQ AAC-2(a) / AAC-2(b) negative declaration",fields:["Accredited inspector","Facility","RACM amounts","ADVF loads","Dates"]},
 MS:{form:"MDEQ Asbestos Project Notification",fields:["Certified inspector","Facility","RACM amounts","Dates"]},
 WV:{form:"WV DEP ESS Notification",fields:["Licensed inspector","Facility","ACM amounts (fee class)","Dates"]},
 NE:{form:"DWEE NESHAP + DHHS Project Notification",fields:["Licensed entity","Structure","ACM amounts","Dates","$200 fee if large"]},
 ID:{form:"EPA NESHAP 10-Day Form (Region 10 / ID DEQ Tier 1)",fields:["Owner/operator","Facility","RACM amounts","Dates"]},
 ME:{form:"ME DEP Form N",fields:["Project code","ACM amounts","Fee tier","Dates"]},
 NH:{form:"NHDES Demolition/Renovation Notification",fields:["Type A/B/C","RACM amounts","Fee","Dates"]},
 RI:{form:"RIDOH ASB-16 Plan + ASB-22 Start Work",fields:["Licensed contractor","NESHAP units","Plan fee","Dates"]},
 VT:{form:"VT DOH Notification + assessment report",fields:["Certified inspector","ACM amounts","Permit fee","Dates"]},
 HI:{form:"HI DOH Asbestos Notification of Demolition & Renovation",fields:["Facility","RACM quantity band","Fee","Dates"]},
 AK:{form:"EPA Notification of Demolition and Renovation (Region 10)",fields:["Survey","Facility","RACM amounts","Dates"]},
 MT:{form:"MT DEQ Asbestos Project Permit / Demolition Notification",fields:["Accredited inspector/contractor","AUM quantity","Fee tier","Dates"]},
 ND:{form:"ND SFN-17987 Asbestos Notification",fields:["Certified inspector","Facility","RACM amounts","Dates"]},
 SD:{form:"SD DANR Notification Form E0413V6",fields:["Certified inspector","Facility","RACM amounts","Dates"]},
 WY:{form:"WY DEQ asbestos notice (Word/Excel form optional)",fields:["Facility","RACM amounts","Dates","Disposal"]},
 DC:{form:"DOEE Notification of Demolition and Renovation + permit",fields:["DC-licensed contractor","RACM amounts","Permit fee tier","Occupant notice","Dates"]},
 PR:{form:"EPA Notification of Demolition and Renovation (Region 2)",fields:["Facility","RACM amounts","Dates","Disposal"]},
 GU:{form:"GEPA NESHAP Form 8.7-8",fields:["Facility","RACM amounts","Dates","Fee invoice"]},
 VI:{form:"DPNR demolition permit + EPA NESHAP notice",fields:["Licensed inspector","Abatement plan","RACM amounts","Dates"]},
 AS:{form:"EPA Notification of Demolition and Renovation (Region 9)",fields:["Facility","RACM amounts","Dates"]},
 MP:{form:"EPA Notification of Demolition and Renovation (Region 9)",fields:["Facility","RACM amounts","Dates"]},
 FED:{form:"Written notification to delegated authority (40 CFR 61.145(b))",fields:["Owner/operator","Facility description","RACM amounts","Start/completion dates","Work practices","Disposal site"]}
};
export function formPacket(e,today){
 const pack=packFor(e.meta?.state),f=STATE_FORMS[pack.code]||STATE_FORMS.FED,r=readiness(e,today);
 const lines=[f.form,"Project: "+e.name,"Jurisdiction: "+pack.name+" — "+pack.citation,"Source: "+pack.url,"",
  "Notice deadline: "+r.facts["Notice deadline"],"Est. fee: "+r.facts["Est. filing fee"],"Revision required: "+r.facts["Revision required"],"",
  "Fields to complete on the official form:",...f.fields.map(x=>"- [ ] "+x),"",
  "Blockers:",...(r.blockers.length?r.blockers.map(b=>"- "+b):["- none"]),"",...SIGNATURE_LINES,"",LEGAL];
 return lines.join("\n");
}
