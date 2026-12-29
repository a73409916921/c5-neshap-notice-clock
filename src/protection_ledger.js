// Schedule-protection ledger: the proof pack for the deep-research ROI
// story ("a wrong/late filing idles a crew"). For every project with a
// computed notice deadline: filed on/before deadline = protected start;
// filed late or still unfiled past deadline = exposed slip days.
// Dollar figures use hypothesis crew rates — no customer evidence.
import {readiness} from "./logic.js";
import {isRealDate} from "./data_quality.js";
const daysBetween=(a,b)=>Math.round((Date.parse(b+"T12:00:00Z")-Date.parse(a+"T12:00:00Z"))/86400e3);
const addDays=(a,n)=>new Date(Date.parse(a+"T12:00:00Z")+n*86400e3).toISOString().slice(0,10);
export function protectionLedger(db={},today,opts={}){
 const crewSize=opts.crewSize??5, dayRate=opts.dayRate??650;
 const rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!isRealDate(m.startDate||""))continue;
  const deadline=readiness(e,today).facts["Notice deadline"];
  if(!isRealDate(deadline||""))continue;
  let band,slipDays=0;
  if(m.noticeDate&&isRealDate(m.noticeDate)){
   slipDays=Math.max(0,daysBetween(deadline,m.noticeDate));
   band=slipDays?"filed-late":"protected";
  }else{
   slipDays=Math.max(0,daysBetween(deadline,today));
   band=slipDays?"exposed-unfiled":"pending";
  }
  rows.push({id:e.id,name:e.name,state:m.state||"",plannedStart:m.startDate,
   noticeDeadline:deadline,noticeDate:m.noticeDate||null,band,slipDays,
   exposure:slipDays*crewSize*dayRate});
 }
 rows.sort((a,b)=>b.slipDays-a.slipDays||a.plannedStart.localeCompare(b.plannedStart));
 const counts={protected:0,pending:0,"filed-late":0,"exposed-unfiled":0};
 for(const r of rows)counts[r.band]++;
 const totalSlipDays=rows.reduce((s,r)=>s+r.slipDays,0);
 const totalExposure=rows.reduce((s,r)=>s+r.exposure,0);
 const decided=counts.protected+counts["filed-late"];
 const byState={};
 for(const r of rows){const st=r.state||"??";
  byState[st]??={state:st,total:0,protected:0,exposed:0,pending:0,slipDays:0,exposure:0};
  const b=byState[st];b.total++;b.slipDays+=r.slipDays;b.exposure+=r.exposure;
  if(r.band==="protected")b.protected++;
  else if(r.band==="pending")b.pending++;else b.exposed++;}
 return {asOf:today,rows,counts,totalSlipDays,totalExposure,
  byState:Object.values(byState).sort((a,b)=>b.slipDays-a.slipDays||a.state.localeCompare(b.state)),
  byMonth:(()=>{const m={};
   for(const r of rows){const k=r.plannedStart.slice(0,7);
    m[k]??={month:k,total:0,protected:0,exposed:0,pending:0,slipDays:0};
    const b=m[k];b.total++;b.slipDays+=r.slipDays;
    if(r.band==="protected")b.protected++;
    else if(r.band==="pending")b.pending++;else b.exposed++;}
   return Object.values(m).sort((a,b)=>a.month.localeCompare(b.month));})(),
  health:(()=>{const decidedH=counts.protected+counts["filed-late"];
    if(!rows.length)return {score:null,band:"no-data",drivers:[],topFix:null,fixPlan:[],projectedScore:null,doNothing7d:{days:7,score:null,band:"no-data",newlyExposed:[],atRiskCount:0,exposedCount:0},bandCrossing:{next:null,critical:null},nextDrop:null,recovery:{toWatch:null,toHealthy:null,maxScore:null},recoveryWindow:null,floor:null,trajectory:[],bandExposure30d:null,scoreExposure30d:null,halfLife:null,decayRate30d:null,stabilityDays:null,steepestDrop:null,dropCount30d:null,avgDrop30d:null,totalDrop30d:null,minDrop30d:null,medianDrop30d:null,spreadDrop30d:null,longestQuietStretch30d:null,longestQuietWindow30d:null,quietDayCount30d:null,worstDropWeek30d:null};
    const rate=decidedH?counts.protected/decidedH:1;
    const riskRows=rows.filter(r=>r.band==="pending"&&daysBetween(today,r.noticeDeadline)<=3)
     .sort((a,b)=>a.noticeDeadline.localeCompare(b.noticeDeadline));
    const exposedRows=rows.filter(r=>r.band==="exposed-unfiled");
    // Exposed penalty equals at-risk: a lower exposed penalty would
    // make health improve by missing a deadline.
    const score=Math.max(0,Math.min(100,Math.round(rate*100-riskRows.length*10-exposedRows.length*10)));
    const drivers=[
     {factor:"protection-rate",points:Math.round(rate*100),
      detail:decidedH?`${counts.protected}/${decidedH} decided filings protected`:"no decided filings yet (assumed 100)",
      action:counts["filed-late"]?"File before the deadline; late filings cannot be un-late.":null},
     ...(riskRows.length?[{factor:"at-risk-pending",points:-10*riskRows.length,
      detail:`${riskRows.length} pending deadline(s) within 3 days: ${riskRows.map(r=>r.name).join(", ")}`,
      action:`File ${riskRows[0].name} by ${riskRows[0].noticeDeadline} first.`}]:[]),
     ...(exposedRows.length?[{factor:"exposed-unfiled",points:-10*exposedRows.length,
      detail:`${exposedRows.length} unfiled past deadline: ${exposedRows.map(r=>r.name).join(", ")}`,
      action:`File ${exposedRows[0].name} now; slip grows day-for-day.`}]:[])];
    const topFix=riskRows.length?drivers.find(d=>d.factor==="at-risk-pending").action
     :exposedRows.length?drivers.find(d=>d.factor==="exposed-unfiled").action:null;
    // Sequenced fix plan: file at-risk pending on time first (deadline
    // order), then exposed-unfiled (worst slip first). Each step's
    // projectedScore re-runs the same hypothesis formula assuming that
    // filing and all prior steps are done; exposed filings land as
    // filed-late, so they stop the penalty but not the rate hit.
    const sim={protected:counts.protected,decided:decidedH,
     risk:riskRows.length,exposed:exposedRows.length};
    const simScore=()=>Math.max(0,Math.min(100,Math.round(
     (sim.decided?sim.protected/sim.decided:1)*100-sim.risk*10-sim.exposed*10)));
    let prev=score;
    const fixPlan=[
     ...riskRows.map(r=>({id:r.id,name:r.name,kind:"at-risk-pending",
      action:`File ${r.name} by ${r.noticeDeadline}.`,
      apply:()=>{sim.protected++;sim.decided++;sim.risk--;}})),
     ...exposedRows.map(r=>({id:r.id,name:r.name,kind:"exposed-unfiled",
      action:`File ${r.name} now (${r.slipDays} slip day(s) and growing).`,
      apply:()=>{sim.decided++;sim.exposed--;}})),
    ].map(({apply,...step})=>{apply();const projectedScore=simScore();
     const out={...step,projectedScore,gain:projectedScore-prev};
     prev=projectedScore;return out;});
    // Do-nothing decay: same hypothesis formula 7 days out if nobody
    // files. Pending deadlines before then become exposed-unfiled;
    // deadlines 7-10 days out become at-risk. Rate is unchanged
    // (no new decided filings), so decay is purely penalty growth.
    const pendingRows=rows.filter(r=>r.band==="pending");
    const newlyExposed=pendingRows.filter(r=>daysBetween(today,r.noticeDeadline)<7);
    const atRisk7=pendingRows.filter(r=>{const d=daysBetween(today,r.noticeDeadline);return d>=7&&d<=10;});
    const exposed7=exposedRows.length+newlyExposed.length;
    const doNothingScore=Math.max(0,Math.min(100,Math.round(rate*100-atRisk7.length*10-exposed7*10)));
    const doNothing7d={days:7,score:doNothingScore,
     band:doNothingScore>=80?"healthy":doNothingScore>=50?"watch":"critical",
     newlyExposed:newlyExposed.map(r=>r.name),atRiskCount:atRisk7.length,exposedCount:exposed7};
    // Band-crossing forecast: if nobody files, a pending project's
    // -10 penalty starts the day its deadline enters the 3-day
    // at-risk window and never lifts (at-risk and exposed cost the
    // same), so do-nothing health is a step function dropping only
    // on those start days. Evaluate exactly those days to name the
    // first future drop into watch (<80) and into critical (<50),
    // with the project(s) whose penalty starts that day. A crossing
    // already passed today is not re-reported; null means health
    // never drops that far even after every pending deadline passes.
    const penaltyStarts=pendingRows
     .map(r=>({name:r.name,inDays:daysBetween(today,r.noticeDeadline)-3}))
     .filter(s=>s.inDays>=1)
     .sort((a,b)=>a.inDays-b.inDays);
    const scoreAt=d=>Math.max(0,Math.min(100,Math.round(rate*100
     -10*(exposedRows.length+pendingRows.filter(r=>daysBetween(today,r.noticeDeadline)-d<=3).length))));
    const crossingBelow=threshold=>{
     if(score<threshold)return null;
     for(const d of [...new Set(penaltyStarts.map(s=>s.inDays))]){
      const s=scoreAt(d);
      if(s<threshold)return {toBand:threshold===80?"watch":"critical",inDays:d,
       date:addDays(today,d),score:s,
       causedBy:penaltyStarts.filter(x=>x.inDays===d).map(x=>x.name)};
     }
     return null;};
    const watchCrossing=crossingBelow(80),criticalCrossing=crossingBelow(50);
    const bandCrossing={next:watchCrossing||criticalCrossing,critical:criticalCrossing};
    // Next drop: first future penalty-start day health actually falls,
    // even when no band is crossed (bandCrossing stays silent then).
    // Null when no pending penalty remains, or the score is already
    // clamped at 0 so further penalties cannot lower it.
    let nextDrop=null;
    for(const d of [...new Set(penaltyStarts.map(x=>x.inDays))]){
     const s2=scoreAt(d);
     if(s2<score){nextDrop={inDays:d,date:addDays(today,d),score:s2,drop:score-s2,
      causedBy:penaltyStarts.filter(x=>x.inDays===d).map(x=>x.name)};break;}}
    // Minimum recovery: fewest filings that lift health back to
    // watch (>=50) / healthy (>=80). Score depends only on counts,
    // and an at-risk filing (protected+1, penalty-1) always beats an
    // exposed filing (filed-late, penalty-1) at the same filing
    // count, so the optimal set of size k is at-risk first (deadline
    // order), then exposed. Search k ascending; first hit is the
    // minimum. byDate = today if an exposed filing is included
    // (file now), else the last chosen at-risk deadline, else null
    // (already in band). Null target = filing alone cannot reach it
    // (e.g. rate already sunk by filed-late); maxScore is the best
    // score any filing subset reaches under the hypothesis formula.
    const recoveryFor=threshold=>{
     for(let k=0;k<=riskRows.length+exposedRows.length;k++){
      const a=Math.min(k,riskRows.length),e=k-a;
      const decidedK=decidedH+k,protectedK=counts.protected+a;
      const s=Math.max(0,Math.min(100,Math.round(
       (decidedK?protectedK/decidedK:1)*100-(riskRows.length-a)*10-(exposedRows.length-e)*10)));
      if(s>=threshold)return {filings:k,score:s,
       names:[...riskRows.slice(0,a),...exposedRows.slice(0,e)].map(r=>r.name),
       byDate:e?today:a?riskRows[a-1].noticeDeadline:null};
     }
     return null;};
    let maxScore=score;
    for(let k=1;k<=riskRows.length+exposedRows.length;k++){
     const a=Math.min(k,riskRows.length),e=k-a,decidedK=decidedH+k;
     maxScore=Math.max(maxScore,Math.max(0,Math.min(100,Math.round(
      (decidedK?(counts.protected+a)/decidedK:1)*100-(riskRows.length-a)*10-(exposedRows.length-e)*10))));}
    const recovery={toWatch:recoveryFor(50),toHealthy:recoveryFor(80),maxScore};
    // Recovery window: recovery.byDate is the LAST chosen deadline,
    // but the earliest chosen at-risk filing expires first — miss it
    // and that filing lands filed-late instead of protected, so the
    // minimum-filing path to healthy gets more expensive (or
    // unreachable). Name the closing date, the filing(s) expiring
    // that day, and the recomputed minimum/max if the first expiry
    // is missed (risk-1, exposed+1, same decided/protected counts).
    // Null when healthy is already reached, unreachable by filing,
    // or the recovery set holds no at-risk filing (exposed filings
    // do not decay further under the hypothesis formula).
    const recalc=(rc,ec)=>{let best=0;
     for(let k=0;k<=rc+ec;k++){const a=Math.min(k,rc),e=k-a,dk=decidedH+k;
      const sc=Math.max(0,Math.min(100,Math.round((dk?(counts.protected+a)/dk:1)*100-(rc-a)*10-(ec-e)*10)));
      best=Math.max(best,sc);
      if(sc>=80)return {filings:k,score:sc,maxScore:Math.max(best,sc)};}
     return {filings:null,score:null,maxScore:best};};
    const chosenAtRisk=recovery.toHealthy?Math.min(recovery.toHealthy.filings,riskRows.length):0;
    let recoveryWindow=null;
    if(chosenAtRisk>0){const first=riskRows[0];
     const after=recalc(riskRows.length-1,exposedRows.length+1);
     recoveryWindow={closes:first.noticeDeadline,
      inDays:daysBetween(today,first.noticeDeadline),
      criticalNames:riskRows.slice(0,chosenAtRisk)
       .filter(r=>r.noticeDeadline===first.noticeDeadline).map(r=>r.name),
      filingsNow:recovery.toHealthy.filings,
      filingsAfter:after.filings,scoreAfter:after.score,maxScoreAfter:after.maxScore};}
    // Floor: terminal do-nothing health once every pending penalty
    // has started (rate never moves without filings, penalties never
    // lift), and the earliest day that floor is reached — earlier
    // than the last penalty start when the score clamps at 0. Null
    // when no future penalty remains or the floor is not below today
    // (already clamped), so it never restates the current score.
    let floor=null;
    if(penaltyStarts.length){
     const terminal=scoreAt(Math.max(...penaltyStarts.map(x=>x.inDays)));
     if(terminal<score){
      const d=[...new Set(penaltyStarts.map(x=>x.inDays))].sort((a,b)=>a-b)
       .find(x=>scoreAt(x)===terminal);
      floor={score:terminal,band:terminal>=80?"healthy":terminal>=50?"watch":"critical",
       inDays:d,date:addDays(today,d),drop:score-terminal,
       pendingPenalties:penaltyStarts.length};}}
    // Trajectory: every future day do-nothing health actually falls
    // (nextDrop is step 1, floor is the last step), clamp-aware so
    // penalty starts after the score hits 0 are omitted, not shown
    // as zero drops. Empty when no future penalty can lower health.
    const trajectory=[];let trajPrev=score;
    for(const d of [...new Set(penaltyStarts.map(x=>x.inDays))].sort((a,b)=>a-b)){
     const s3=scoreAt(d);
     if(s3<trajPrev){trajectory.push({inDays:d,date:addDays(today,d),score:s3,
      band:s3>=80?"healthy":s3>=50?"watch":"critical",
      stepDrop:trajPrev-s3,dropFromToday:score-s3,
      causedBy:penaltyStarts.filter(x=>x.inDays===d).map(x=>x.name)});trajPrev=s3;}}
    // Band exposure (30d): how many of the next 30 days (today +
    // 29) do-nothing health spends in each band — trajectory says
    // when it falls, this says how long it stays down, the number
    // a crew planner feels. firstWatch/firstCritical are the first
    // offset in the window at/below that band (0 = already there).
    const bandExposure30d={days:30,healthy:0,watch:0,critical:0,worstBand:"healthy",firstWatch:null,firstCritical:null};
    for(let d=0;d<30;d++){const s4=scoreAt(d);
     const b=s4>=80?"healthy":s4>=50?"watch":"critical";
     bandExposure30d[b]++;
     if(b!=="healthy"&&!bandExposure30d.firstWatch)bandExposure30d.firstWatch={inDays:d,date:addDays(today,d)};
     if(b==="critical"&&!bandExposure30d.firstCritical)bandExposure30d.firstCritical={inDays:d,date:addDays(today,d)};}
    bandExposure30d.worstBand=bandExposure30d.critical?"critical":bandExposure30d.watch?"watch":"healthy";
    // Score exposure (30d): area under the do-nothing health curve —
    // bandExposure counts days per band, this weights depth: average
    // score, minimum, and point-days lost vs holding today's score
    // (a shallow watch dip and a deep critical plunge can share the
    // same band days). Null with no data, like bandExposure30d.
    let seSum=0,seMin=score,seLost=0,seBelow=0;
    for(let d=0;d<30;d++){const s5=scoreAt(d);seSum+=s5;seMin=Math.min(seMin,s5);
     seLost+=Math.max(0,score-s5);if(s5<score)seBelow++;}
    const scoreExposure30d={days:30,avgScore:Math.round(seSum/30*10)/10,
     minScore:seMin,pointDaysLost:seLost,daysBelowToday:seBelow};
    // Half-life: days until do-nothing health first falls to half of
    // today's score (null if it never does within 180d or score is 0).
    let halfLife=null;
    if(score>0)for(let d=0;d<=180;d++){if(scoreAt(d)<=score/2){
     halfLife={inDays:d,date:addDays(today,d),score:scoreAt(d),target:score/2};break;}}
    const decayRate30d={days:30,pointsPerWeek:Math.round((score-scoreAt(30))/30*7*10)/10,
     score30d:scoreAt(30)};
    let stabilityDays=0;
    while(stabilityDays<180&&scoreAt(stabilityDays+1)===score)stabilityDays++;
    let steepestDrop=null,sdPrev=score;
    for(const t of trajectory){const drop=sdPrev-t.score;
     if(drop>0&&(!steepestDrop||drop>steepestDrop.drop))
      steepestDrop={inDays:t.inDays,date:t.date,from:sdPrev,to:t.score,drop};
     sdPrev=t.score;}
    const dropCount30d=trajectory.filter(t=>t.inDays<=30).length;
    const drops30=trajectory.filter(t=>t.inDays<=30);
    const avgDrop30d=drops30.length?Math.round(drops30.reduce((n,t)=>n+(t.stepDrop||0),0)/drops30.length*10)/10:0;
    const totalDrop30d=drops30.reduce((n,t)=>n+(t.stepDrop||0),0);
    const minDrop30d=drops30.length?Math.min(...drops30.map(t=>t.stepDrop||0)):0;
    const sortedDrops=drops30.map(t=>t.stepDrop||0).sort((a,b)=>a-b);
    const medianDrop30d=sortedDrops.length?sortedDrops[Math.floor((sortedDrops.length-1)/2)]:0;
    const spreadDrop30d=sortedDrops.length?sortedDrops[sortedDrops.length-1]-sortedDrops[0]:0;
    // Longest quiet stretch (30d): longest run of consecutive days in
    // the today+29 window with no do-nothing health drop — the
    // planner's breathing room between penalty starts. Distinct from
    // stabilityDays (only the run starting today) and dropCount30d
    // (how many drops, not how they cluster). 30 = no drop in window.
    const dropDays30=new Set(trajectory.filter(t=>t.inDays<30).map(t=>t.inDays));
    let longestQuietStretch30d=0,quietRun=0,quietStart=0,quietBestStart=0;
    for(let d=0;d<30;d++){if(dropDays30.has(d)){quietRun=0;quietStart=d+1;}
     else{quietRun++;if(quietRun>longestQuietStretch30d){longestQuietStretch30d=quietRun;quietBestStart=quietStart;}}}
    // Window form of the stretch: length alone doesn't tell a planner
    // WHEN the breathing room falls. First longest run wins ties;
    // endDate is inclusive (start+days-1), null fields when days=0.
    const longestQuietWindow30d=longestQuietStretch30d?{days:longestQuietStretch30d,
     startInDays:quietBestStart,startDate:addDays(today,quietBestStart),
     endDate:addDays(today,quietBestStart+longestQuietStretch30d-1)}
     :{days:0,startInDays:null,startDate:null,endDate:null};
    // Total quiet days (30d): drop-free days in the today+29 window,
    // however scattered — longestQuietStretch30d is the longest run,
    // this is the total breathing room (30 = no drop day in window).
    const quietDayCount30d=30-dropDays30.size;
    // Worst drop week (30d): largest total health points lost in any
    // rolling 7-day window inside today+29, and when it falls — the
    // crunch week a planner must staff/file around. Distinct from
    // steepestDrop (one day) and totalDrop30d (whole window, no
    // clustering). Earliest window wins ties; null dates if no drop.
    let worstDropWeek30d={points:0,drops:0,startInDays:null,startDate:null,endDate:null};
    for(let s=0;s<=23;s++){
     const inWeek=trajectory.filter(t=>t.inDays>=s&&t.inDays<s+7);
     const pts=inWeek.reduce((n,t)=>n+(t.stepDrop||0),0);
     if(pts>worstDropWeek30d.points)worstDropWeek30d={points:pts,
      drops:inWeek.length,startInDays:s,startDate:addDays(today,s),
      endDate:addDays(today,s+6)};}
    return {score,band:score>=80?"healthy":score>=50?"watch":"critical",drivers,topFix,
     fixPlan,projectedScore:fixPlan.length?fixPlan[fixPlan.length-1].projectedScore:score,doNothing7d,bandCrossing,nextDrop,recovery,recoveryWindow,floor,trajectory,bandExposure30d,scoreExposure30d,halfLife,decayRate30d,stabilityDays,steepestDrop,dropCount30d,avgDrop30d,totalDrop30d,minDrop30d,medianDrop30d,spreadDrop30d,longestQuietStretch30d,longestQuietWindow30d,quietDayCount30d,worstDropWeek30d,
     note:"Composite hypothesis: protection rate minus at-risk/exposed penalties; driver points sum to the unclamped score."};})(),
  atRisk:rows.filter(r=>r.band==="pending")
   .map(r=>({...r,daysToDeadline:daysBetween(today,r.noticeDeadline)}))
   .filter(r=>r.daysToDeadline<=3)
   .sort((a,b)=>a.daysToDeadline-b.daysToDeadline),
  filingLead:(()=>{const filed=rows.filter(r=>r.noticeDate)
     .map(r=>daysBetween(r.noticeDate,r.noticeDeadline));
    return {filed:filed.length,
     avgLeadDays:filed.length?Math.round(filed.reduce((a,b)=>a+b,0)/filed.length*10)/10:null,
     early:filed.filter(d=>d>0).length,onDeadline:filed.filter(d=>d===0).length,
     late:filed.filter(d=>d<0).length};})(),
  streak:(()=>{const decidedRows=[...rows]
     .filter(r=>r.band==="protected"||r.band==="filed-late")
     .sort((a,b)=>a.plannedStart.localeCompare(b.plannedStart));
    let cur=0,best=0;
    for(const r of decidedRows){cur=r.band==="protected"?cur+1:0;best=Math.max(best,cur);}
    return {current:cur,best,decided:decidedRows.length};})(),
  worst:rows.find(r=>r.slipDays>0)||null,
  nextPending:rows.filter(r=>r.band==="pending")
   .sort((a,b)=>a.noticeDeadline.localeCompare(b.noticeDeadline))[0]||null,
  protectionRatePct:decided?Math.round(counts.protected/decided*100):null,
  assumptions:{crewSize,dayRate,
   note:"Hypothesis rates — replace with the firm's real crew cost. No customer evidence."},
  verdict:rows.length
   ?`${counts.protected} protected start(s), ${counts["filed-late"]+counts["exposed-unfiled"]} exposed (${totalSlipDays} slip day(s), $${totalExposure.toLocaleString()} hypothesis exposure), ${counts.pending} pending.`
   :"No projects with a computable notice deadline yet.",
  note:"Protected = notice filed on/before the computed deadline. Guidance only, not legal advice — verify notice period and waiver/emergency rules with the delegated authority."};
}
export function protectionLedgerCsv(db={},today,opts={}){
 const esc=v=>`"${String(v??"").replaceAll('"','""')}"`;
 const r=protectionLedger(db,today,opts);
 return ["name,state,plannedStart,noticeDeadline,noticeDate,band,slipDays,exposureHypothesis",
  ...r.rows.map(x=>[x.name,x.state,x.plannedStart,x.noticeDeadline,x.noticeDate||"",x.band,x.slipDays,x.exposure].map(esc).join(","))].join("\n");
}
