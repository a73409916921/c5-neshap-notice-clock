// Audit trail: who did what, when — evidence for regulator visits and pilot trust.
export function recordEvent(list,{type,entityId="",detail="",actor="local-user",at}={}){
 const entry={id:"a"+((list?.length||0)+1)+"-"+Date.now(),type,entityId,detail,actor,at:at||new Date().toISOString()};
 return {list:[...(list||[]),entry],entry};
}
export function auditReport(list,{entityId="",type=""}={}){
 return (list||[]).filter(e=>(!entityId||e.entityId===entityId)&&(!type||e.type===type))
  .sort((a,b)=>String(b.at).localeCompare(String(a.at)));
}
export function auditCsv(list){
 const esc=v=>`"${String(v??"").replaceAll('"','""')}"`;
 return ["at,type,entityId,actor,detail",...auditReport(list).map(e=>[e.at,e.type,e.entityId,e.actor,e.detail].map(esc).join(","))].join("\n");
}
