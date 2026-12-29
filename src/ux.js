// UX helpers from fictional field-diary friction list.
export function dayTypeLabel(pack){return pack?.timing==="calendar"?"calendar days (weekends count)":"working days (Mon–Fri)";}
export function reminderAction(kind){return {"notice":"File the notice today","revision":"Send the revised notice","credential":"Book renewal / swap crew","manifest":"Chase hauler for signed copy","milestone":"Confirm milestone owner"}[kind]||"Review and assign an owner";}
export function sortByUrgency(items){const rank=s=>s==="overdue"?0:s==="due-soon"?1:2;
 return [...items].sort((a,b)=>rank(a.state)-rank(b.state)||String(a.due||"").localeCompare(String(b.due||"")));}
export function duplicateNameWarning(entities,name){
 const n=String(name||"").trim().toLowerCase();if(!n)return null;
 const hit=(entities||[]).find(e=>String(e.name||"").trim().toLowerCase()===n);
 return hit?`A project named "${hit.name}" already exists — check this isn't a duplicate.`:null;
}
export function reminderDigest(items,today){
 const overdue=[],todayList=[],upcoming=[];
 for(const r of items||[]){const when=String(r.when||r.due||"");if(when<today)overdue.push(r);else if(when===today)todayList.push(r);else upcoming.push(r);}
 return {today,counts:{overdue:overdue.length,today:todayList.length,upcoming:upcoming.length},overdue,todayList,upcoming};
}
