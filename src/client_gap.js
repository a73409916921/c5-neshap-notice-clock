// Client gaps (schedule protection / data seam): the client name lives in
// two fields — seed data and the spreadsheet export use meta.client, while
// CSV import/onboarding and the QuickBooks/Buildertrend integrations use
// meta.customer. A job with only one set exports blank in the other path,
// and a job with neither has no owner/operator name for the notice packet
// or billing. This report names upcoming/overdue starts that are missing
// both (sharp case: already filed) or split across one field only.
// Read-only; window is a hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";

const clean=v=>typeof v==="string"&&v.trim()?v.trim():null;

export function clientGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of db.entities||[]){const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const client=clean(m.client),customer=clean(m.customer);
  if(client&&customer)continue;
  const inDays=Math.round((Date.parse(m.startDate+"T12:00:00Z")-Date.parse(today+"T12:00:00Z"))/86400e3);
  if(inDays>win)continue;
  const filed=!!m.noticeDate,missing=!client&&!customer;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,inDays,
   owner:m.owner||null,client,customer,noticeFiled:filed,
   issue:missing?"missing":"split-field",
   blankIn:missing?["export.csv","integrations"]:client?["integrations"]:["export.csv"],
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:missing
    ?(filed?"Notice filed but no client/customer recorded — packet owner/operator and billing exports are blank; record who the job is for."
           :"No client/customer recorded — notice packet and billing exports will be blank; record who the job is for.")
    :`Client recorded only as meta.${client?"client":"customer"} — ${client?"QuickBooks/Buildertrend integrations":"spreadsheet export"} will show it blank; set both fields to the same name.`});}
 rows.sort((a,b)=>a.inDays-b.inDays
  ||((b.issue==="missing")-(a.issue==="missing"))
  ||(b.noticeFiled-a.noticeFiled)
  ||String(a.name).localeCompare(String(b.name)));
 const missing=rows.filter(r=>r.issue==="missing").length;
 const split=rows.length-missing;
 const filedMissing=rows.filter(r=>r.issue==="missing"&&r.noticeFiled).length;
 return {asOf:today,days:win,rows,flagged:rows.length,missing,splitField:split,filedMissing,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d with client gaps (${missing} missing${filedMissing?`, ${filedMissing} already filed`:""}; ${split} split-field) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d has client and customer recorded.`,
  note:"Read-only; window is a hypothesis. meta.client feeds export.csv, meta.customer feeds integrations/onboarding — both must be set until the fields are unified. No customer evidence."};}
