// Mid-job coverage gaps: coverage.js / permit_coverage.js check validity at
// project START (plus a 30-day "thin" heuristic). A 60-day job whose only
// in-state credential or permit expires on day 45 passes both as covered,
// then lapses mid-job with the crew already mobilized. This checks the full
// span [startDate, startDate+durationDays-1]: valid-at-start coverage that
// does not reach the end date is a gap, with the uncovered tail in days.
// Projects with no valid-at-start coverage are reported separately (that is
// coverage.js territory) so they never read as ok. Permit matching reuses
// the permit_coverage heuristic (explicit state, else state code as a word
// in name/agency). Read-only; demo model, not legal advice.
import {isRealDate} from "./data_quality.js";
const DAY=86400000;
const addDays=(d,n)=>new Date(Date.parse(d+"T12:00:00Z")+n*DAY).toISOString().slice(0,10);
const diffDays=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/DAY);
function permitMatches(p,state){
 if(p.state)return String(p.state).toUpperCase()===state;
 const text=`${p.name||""} ${p.agency||""}`.toUpperCase();
 return new RegExp(`(^|[^A-Z])${state}([^A-Z]|$)`).test(text);
}
// items: [{name,expires,...}] already matched to the project.
// Returns null when nothing is valid at start, else gap detail or {fullSpan:true}.
function spanCheck(items,startDate,endDate){
 const valid=items.filter(i=>isRealDate(i.expires)&&i.expires>=startDate);
 if(!valid.length)return null;
 const latest=valid.reduce((a,b)=>b.expires>a.expires?b:a);
 if(latest.expires>=endDate)return {fullSpan:true,latestExpiry:latest.expires,covering:valid.length};
 return {fullSpan:false,latestExpiry:latest.expires,covering:valid.length,
  gapStart:addDays(latest.expires,1),uncoveredDays:diffDays(endDate,latest.expires),
  expiring:valid.filter(i=>i.expires<endDate)
   .map(i=>({name:i.name,expires:i.expires}))};
}
export function midjobCoverageReport(db={},today){
 const creds=db.credentials||[],permits=db.permits||[],rows=[];
 for(const e of db.entities||[]){
  const m=e.meta||{};
  if(!isRealDate(m.startDate))continue;
  const durationDays=Math.max(1,Math.trunc(+m.durationDays)||1);
  const endDate=addDays(m.startDate,durationDays-1);
  if(endDate<today)continue; // finished jobs can't lapse mid-job anymore
  const state=String(m.state||"FED").toUpperCase();
  const cred=spanCheck(creds.filter(c=>String(c.state||"").toUpperCase()===state),
   m.startDate,endDate);
  const perm=spanCheck(permits.filter(p=>permitMatches(p,state)),m.startDate,endDate);
  const credGap=cred&&!cred.fullSpan,permGap=perm&&!perm.fullSpan;
  const status=credGap&&permGap?"both-gap"
   :credGap?"credential-gap":permGap?"permit-gap"
   :(!cred||!perm)?"uncovered-at-start":"covered-full-span";
  rows.push({id:e.id,project:e.name,state,startDate:m.startDate,endDate,
   durationDays,durationAssumed:!m.durationDays,status,
   credential:cred,permit:perm});
 }
 rows.sort((a,b)=>a.startDate.localeCompare(b.startDate));
 const gaps=rows.filter(r=>r.status.endsWith("-gap"));
 const uncovered=rows.filter(r=>r.status==="uncovered-at-start");
 const worst=gaps.reduce((a,r)=>{
  const d=Math.max(r.credential?.uncoveredDays||0,r.permit?.uncoveredDays||0);
  return !a||d>a.days?{project:r.project,days:d}:a;},null);
 return {asOf:today,projects:rows,gapCount:gaps.length,
  uncoveredAtStart:uncovered.length,
  verdict:gaps.length?`${gaps.length} job(s) lose credential/permit coverage mid-job — worst ${worst.project} uncovered for its last ${worst.days}d. Renew before the gap, not at expiry.`
   :uncovered.length?`No mid-job lapses, but ${uncovered.length} job(s) have no credential/permit valid at start — see coverage reports.`
   :"Every active/upcoming job keeps credential + permit coverage through its end date.",
  note:"Span = startDate..startDate+durationDays-1 (duration defaults to 1d when unset, flagged durationAssumed). Permit match is heuristic. Verify; not legal advice. Read-only, nothing sent."};
}
