
import http from "node:http";import fs from "node:fs";import path from "node:path";
import {fileURLToPath} from "node:url";
import {filterEntities,withReadiness,validate,packet,reminders,APP_NAME} from "./logic.js";
import {seed} from "./seed.js";
import {duplicateNameWarning,reminderDigest} from "./ux.js";
import {recordEvent,auditReport,auditCsv} from "./audit.js";
import {validateWaitlist,addWaitlist,waitlistCsv} from "./site.js";
import {previewImport,sampleWorkspace,clearSamples,CSV_TEMPLATE} from "./onboarding.js";
import {validateCredential,credentialReport,seedCredentials,credentialReminders} from "./credentials.js";
import {validateManifest,manifestReport,seedManifests,manifestReminders} from "./manifests.js";
import {validateCloseout,closeoutReport,seedCloseouts,closeoutReminders} from "./closeout.js";
import {validateSample,airReport,seedSamples,airReminders} from "./air.js";
import {validatePermit,permitReport,seedPermits,permitReminders} from "./permits.js";
import {validateMilestone,milestoneReport,seedMilestones,milestoneReminders} from "./milestones.js";
import {readinessReport,readinessReminders} from "./inspection_readiness.js";
import {complianceReport,complianceReportCsv} from "./compliance_report.js";
import {compliancePortfolio} from "./compliance_portfolio.js";
import {buildCalendar} from "./ical.js";
import {capacityForecast} from "./capacity.js";
import {slackReport} from "./slack.js";
import {riskReport} from "./risk.js";
import {escalationReport} from "./escalation.js";
import {webhookPreview} from "./webhook_preview.js";
import {dailyBrief} from "./daily_brief.js";
import {delaySimulation} from "./whatif.js";
import {entitiesCsv} from "./export_csv.js";
import {dataQualityReport} from "./data_quality.js";
import {planRestore} from "./backup.js";
import {timelineReport} from "./timeline.js";
import {searchAll} from "./search.js";
import {feeForecast} from "./fee_forecast.js";
import {ownerReport} from "./owners.js";
import {coverageReport} from "./coverage.js";
import {closeoutCheck} from "./closeout_check.js";
import {startGate,startGateCsv} from "./start_gate.js";
import {gateActions} from "./gate_actions.js";
import {idleExposure} from "./idle_exposure.js";
import {protectionLedger,protectionLedgerCsv} from "./protection_ledger.js";
import {gateSnapshot} from "./gate_trend.js";
import {mobilizationPack,mobilizationText} from "./mobilization.js";
import {permitCoverageReport} from "./permit_coverage.js";
import {revisionWatchlist} from "./revisions.js";
import {filingWindowReport} from "./filing_window.js";
import {deadlineCrunch} from "./deadline_crunch.js";
import {renewalStartReport} from "./renewal_start.js";
import {earliestStartReport} from "./earliest_start.js";
import {filingBatchReport} from "./filing_batch.js";
import {noticeAgingReport} from "./notice_aging.js";
import {crewConflictReport} from "./crew_conflict.js";
import {crewUtilizationReport} from "./crew_utilization.js";
import {crewTravelReport} from "./crew_travel.js";
import {confirmationGapReport} from "./confirmation_gap.js";
import {surveyAgeReport} from "./survey_age.js";
import {weekAheadReport} from "./week_ahead.js";
import {noticeRevisionReport} from "./notice_revision.js";
import {midjobCoverageReport} from "./midjob_coverage.js";
import {ownerGapReport} from "./owner_gap.js";
import {quantityGapReport} from "./quantity_gap.js";
import {addressGapReport} from "./address_gap.js";
import {stateGapReport} from "./state_gap.js";
import {kindGapReport} from "./kind_gap.js";
import {noticeGapReport} from "./notice_gap.js";
import {surveyGapReport} from "./survey_gap.js";
import {quantitiesGapReport} from "./quantities_gap.js";
import {noticeCheckGapReport} from "./notice_check_gap.js";
import {checklistBoardReport} from "./checklist_board.js";
import {startMonthReport} from "./start_month.js";
import {startWeekdayReport} from "./start_weekday.js";
import {startKindReport} from "./start_kind.js";
import {startOwnerReport} from "./start_owner.js";
import {startCrewReport} from "./start_crew.js";
import {startLeadReport} from "./start_lead.js";
import {startWorkloadReport} from "./start_workload.js";
import {startDurationReport} from "./start_duration.js";
import {startQuarterReport} from "./start_quarter.js";
import {startDecadeReport} from "./start_decade.js";
import {startHalfReport} from "./start_half.js";
import {startCenturyReport} from "./start_century.js";
import {startMillenniumReport} from "./start_millennium.js";
import {startEonReport} from "./start_eon.js";
import {startEraReport} from "./start_era.js";
import {startYearReport} from "./start_year.js";
import {siteCollisionReport} from "./site_collision.js";
import {startStateReport} from "./start_state.js";
import {crewGapReport} from "./crew_gap.js";
import {weekendStartReport} from "./weekend_start.js";
import {noticeDriftReport} from "./notice_drift.js";
import {disposalGapReport} from "./disposal_gap.js";
import {workplanGapReport} from "./workplan_gap.js";
import {durationGapReport} from "./duration_gap.js";
import {clientGapReport} from "./client_gap.js";
import {evidenceGapReport} from "./evidence_gap.js";
import {untickedEvidenceReport} from "./unticked_evidence.js";
import {futureDatedReport} from "./future_dated.js";
import {sequenceGapReport} from "./sequence_gap.js";
import {recordSequenceGapReport} from "./record_sequence_gap.js";
import {recordQuantityMismatchReport} from "./record_quantity_mismatch.js";
import {recordDateMismatchReport} from "./record_date_mismatch.js";
import {undatedEvidenceReport} from "./undated_evidence.js";
import {sharedEvidenceReport} from "./shared_evidence.js";
import {stateMismatchReport} from "./state_mismatch.js";
import {zipMismatchReport} from "./zip_mismatch.js";
import {zipGapReport} from "./zip_gap.js";
import {poboxGapReport} from "./pobox_gap.js";
import {streetNumberGapReport} from "./street_number_gap.js";
import {cityGapReport} from "./city_gap.js";
import {streetNameGapReport} from "./street_name_gap.js";
import {placeholderGapReport} from "./placeholder_gap.js";
import {humanConfirmGapReport} from "./human_confirm_gap.js";
import {unitGapReport} from "./unit_gap.js";
import {packFreshnessReport} from "./pack_freshness.js";
import {packProvenanceReport} from "./pack_provenance.js";
import {packVerificationReport,packVerificationCsv} from "./pack_verification.js";
import {suffixGapReport} from "./suffix_gap.js";
import {disclaimerGapReport} from "./disclaimer_gap.js";
import {directionGapReport} from "./direction_gap.js";
import {packPinGapReport} from "./pack_pin_gap.js";
import {citationGapReport} from "./citation_gap.js";
import {feePinGapReport} from "./fee_pin_gap.js";
import {contactGapReport} from "./contact_gap.js";
import {countyGapReport} from "./county_gap.js";
import {permitPinGapReport} from "./permit_pin_gap.js";
import {manifestPinGapReport} from "./manifest_pin_gap.js";
import {credentialPinGapReport} from "./credential_pin_gap.js";
import {airPinGapReport} from "./air_pin_gap.js";
import {closeoutPinGapReport} from "./closeout_pin_gap.js";
import {surveyPinGapReport} from "./survey_pin_gap.js";
import {transporterPinGapReport} from "./transporter_pin_gap.js";
import {disposalSitePinGapReport} from "./disposal_site_pin_gap.js";
import {labPinGapReport} from "./lab_pin_gap.js";
import {inspectorPinGapReport} from "./inspector_pin_gap.js";
import {generatorPinGapReport} from "./generator_pin_gap.js";
import {wasteProfilePinGapReport} from "./waste_profile_pin_gap.js";
import {custodyPinGapReport} from "./custody_pin_gap.js";
import {clearancePinGapReport} from "./clearance_pin_gap.js";
import {containmentPinGapReport} from "./containment_pin_gap.js";
import {supervisorPinGapReport} from "./supervisor_pin_gap.js";
import {insurancePinGapReport} from "./insurance_pin_gap.js";
import {bondPinGapReport} from "./bond_pin_gap.js";
import {facilityPinGapReport} from "./facility_pin_gap.js";
import {pinGapSummaryReport,pinGapSummaryCsv,pinGapSummaryByOwner,pinGapSummaryByState,pinGapSummaryByWeek,pinGapSummaryByUrgency,pinGapSummaryByPin,pinGapSummaryByPair,pinGapSummaryByDepth,pinGapSummaryConcentration,pinGapSummaryFixQueue,pinGapSummaryByOwnerState,pinGapSummaryByStateWeek,pinGapSummaryByOwnerWeek,pinGapSummaryByOwnerUrgency,pinGapSummaryByStateUrgency} from "./pin_gap_summary.js";
const root=path.dirname(fileURLToPath(import.meta.url))+"/..";
const PORT=process.env.PORT||8000;
const DATA=process.env.DATA_FILE||path.join(root,"data","db.json");
function load(){try{return JSON.parse(fs.readFileSync(DATA,"utf8"));}catch{const db={entities:seed()};save(db);return db;}}
function save(db){fs.mkdirSync(path.dirname(DATA),{recursive:true});fs.writeFileSync(DATA,JSON.stringify(db,null,2));}
// Every compliance-OS collection must exist before any route touches it.
// Startup and /api/reset share this so reset can't drop collections and
// leave credential/manifest/etc. routes 500ing until the next restart.
function ensureCollections(d,date){
 if(!Array.isArray(d.milestones))d.milestones=seedMilestones(date);
 if(!Array.isArray(d.permits))d.permits=seedPermits(date);
 if(!Array.isArray(d.air))d.air=seedSamples();
 if(!Array.isArray(d.closeouts))d.closeouts=seedCloseouts();
 if(!Array.isArray(d.manifests))d.manifests=seedManifests(date);
 if(!Array.isArray(d.credentials))d.credentials=seedCredentials(date);
 return d;}
let db=ensureCollections(load(),new Date().toISOString().slice(0,10));save(db);
const WL=process.env.WAITLIST_FILE||path.join(root,"data","waitlist.json");
function loadWl(){try{return JSON.parse(fs.readFileSync(WL,"utf8"));}catch{return [];}}
function saveWl(l){fs.mkdirSync(path.dirname(WL),{recursive:true});fs.writeFileSync(WL,JSON.stringify(l,null,2));}
const today=()=>new Date().toISOString().slice(0,10);
const audit=(type,entityId="",detail="")=>{db.audit=recordEvent(db.audit,{type,entityId,detail:String(detail).slice(0,200)}).list;};
const SEC={"x-content-type-options":"nosniff","x-frame-options":"DENY","referrer-policy":"no-referrer","content-security-policy":"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'"};
function send(res,code,body,type="application/json",extra={}){res.writeHead(code,{"content-type":type,...SEC,...extra});res.end(typeof body==="string"?body:JSON.stringify(body));}
const hits=new Map();
function rateLimited(ip){const now=Date.now(),win=60000,max=300;const a=(hits.get(ip)||[]).filter(t=>now-t<win);a.push(now);hits.set(ip,a);return a.length>max;}
function body(req,limit=65536){return new Promise((r,rej)=>{let s="",n=0;req.on("data",c=>{n+=c.length;if(n<=limit)s+=c;});req.on("end",()=>{if(n>limit)return rej(new Error("body too large"));try{r(JSON.parse(s||"{}"));}catch{r({});}});});}
const server=http.createServer(async(req,res)=>{
 const u=new URL(req.url,"http://x"),p=u.pathname;
 try{
  if(rateLimited(req.socket.remoteAddress||"?"))return send(res,429,{error:"rate limit exceeded, slow down"});
  if(p==="/api/export.csv"&&req.method==="GET")return send(res,200,entitiesCsv(db,today()),"text/csv; charset=utf-8",{"content-disposition":"attachment; filename=neshap-projects.csv"});
  if(p==="/api/export"&&req.method==="GET")return send(res,200,db,"application/json",{"content-disposition":"attachment; filename=neshap-backup.json"});
  if(p==="/api/import"&&req.method==="POST"){const b=await body(req,5000000);
   const plan=planRestore(db,b,today());
   if(plan.errs.length)return send(res,400,{error:plan.errs[0],errors:plan.errs});
   db=plan.db;audit("workspace.imported","",Object.entries(plan.counts).map(([k,v])=>k+"="+v).join(" ")+(plan.preserved.length?" preserved:"+plan.preserved.join(","):""));
   save(db);return send(res,200,{ok:true,count:db.entities.length,counts:plan.counts,restored:plan.restored,preserved:plan.preserved});}
  if(p==="/api/what-if"&&req.method==="GET")return send(res,200,delaySimulation(db,today(),{days:u.searchParams.get("days")??3}));
  if(p==="/api/daily-brief"&&req.method==="GET")return send(res,200,dailyBrief(db,today(),{crews:u.searchParams.get("crews")}));
  if(p==="/api/webhook-preview"&&req.method==="GET")return send(res,200,webhookPreview(db,today(),{minLevel:u.searchParams.get("minLevel")}));
  if(p==="/api/escalations"&&req.method==="GET")return send(res,200,escalationReport(db,today()));
  if(p==="/api/risk"&&req.method==="GET")return send(res,200,riskReport(db,today()));
  if(p==="/api/data-quality"&&req.method==="GET")return send(res,200,dataQualityReport(db,today()));
  if(p==="/api/revisions"&&req.method==="GET")return send(res,200,revisionWatchlist(db,today()));
  if(p==="/api/filing-window"&&req.method==="GET")return send(res,200,filingWindowReport(db,today()));
  if(p==="/api/start-gate"&&req.method==="GET")return send(res,200,startGate(db,today()));
  if(p==="/api/mobilization"&&req.method==="GET")return send(res,200,mobilizationPack(db,today()));
  if(p==="/api/mobilization.txt"&&req.method==="GET")return send(res,200,mobilizationText(db,today()),"text/plain; charset=utf-8");
  if(p==="/api/gate-snapshot"&&req.method==="GET")return send(res,200,gateSnapshot(db,today()));
  if(p==="/api/idle-exposure"&&req.method==="GET")return send(res,200,idleExposure(db,today()));
  if(p==="/api/protection-ledger"&&req.method==="GET")return send(res,200,protectionLedger(db,today()));
  if(p==="/api/protection-ledger.csv"&&req.method==="GET")return send(res,200,protectionLedgerCsv(db,today()),"text/csv; charset=utf-8",{"content-disposition":"attachment; filename=protection-ledger.csv"});
  if(p==="/api/deadline-crunch"&&req.method==="GET")return send(res,200,deadlineCrunch(db,today(),{days:u.searchParams.get("days"),capacityPerDay:u.searchParams.get("capacityPerDay")}));
  if(p==="/api/renewal-start"&&req.method==="GET")return send(res,200,renewalStartReport(db,today(),{leadDays:u.searchParams.get("leadDays"),windowDays:u.searchParams.get("windowDays")}));
  if(p==="/api/earliest-start"&&req.method==="GET")return send(res,200,earliestStartReport(db,today()));
  if(p==="/api/filing-batch"&&req.method==="GET")return send(res,200,filingBatchReport(db,today()));
  if(p==="/api/notice-aging"&&req.method==="GET")return send(res,200,noticeAgingReport(db,today()));
  if(p==="/api/crew-conflicts"&&req.method==="GET")return send(res,200,crewConflictReport(db,today()));
  if(p==="/api/crew-utilization"&&req.method==="GET")return send(res,200,crewUtilizationReport(db,today(),{days:u.searchParams.get("days")}));
  if(p==="/api/crew-travel"&&req.method==="GET")return send(res,200,crewTravelReport(db,today(),{travelDays:u.searchParams.get("travelDays")}));
  if(p==="/api/confirmation-gaps"&&req.method==="GET")return send(res,200,confirmationGapReport(db,today()));
  if(p==="/api/survey-age"&&req.method==="GET")return send(res,200,surveyAgeReport(db,today(),{maxAgeDays:u.searchParams.get("maxAgeDays")||undefined}));
  if(p==="/api/week-ahead"&&req.method==="GET")return send(res,200,weekAheadReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/notice-revisions"&&req.method==="GET")return send(res,200,noticeRevisionReport(db));
  if(p==="/api/midjob-coverage"&&req.method==="GET")return send(res,200,midjobCoverageReport(db,today()));
  if(p==="/api/owner-gaps"&&req.method==="GET")return send(res,200,ownerGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/quantity-gaps"&&req.method==="GET")return send(res,200,quantityGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/address-gaps"&&req.method==="GET")return send(res,200,addressGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/kind-gaps"&&req.method==="GET")return send(res,200,kindGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/state-gaps"&&req.method==="GET")return send(res,200,stateGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/notice-gaps"&&req.method==="GET")return send(res,200,noticeGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/survey-gaps"&&req.method==="GET")return send(res,200,surveyGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/quantities-gaps"&&req.method==="GET")return send(res,200,quantitiesGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/notice-check-gaps"&&req.method==="GET")return send(res,200,noticeCheckGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/checklist-board"&&req.method==="GET")return send(res,200,checklistBoardReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/start-months"&&req.method==="GET")return send(res,200,startMonthReport(db,today()));
  if(p==="/api/start-weekdays"&&req.method==="GET")return send(res,200,startWeekdayReport(db,today()));
  if(p==="/api/start-kinds"&&req.method==="GET")return send(res,200,startKindReport(db,today()));
  if(p==="/api/start-owners"&&req.method==="GET")return send(res,200,startOwnerReport(db,today()));
  if(p==="/api/start-crews"&&req.method==="GET")return send(res,200,startCrewReport(db,today()));
  if(p==="/api/start-halves"&&req.method==="GET")return send(res,200,startHalfReport(db,today()));
  if(p==="/api/start-centuries"&&req.method==="GET")return send(res,200,startCenturyReport(db,today()));
  if(p==="/api/start-millennia"&&req.method==="GET")return send(res,200,startMillenniumReport(db,today()));
  if(p==="/api/start-eons"&&req.method==="GET")return send(res,200,startEonReport(db,today()));
  if(p==="/api/start-eras"&&req.method==="GET")return send(res,200,startEraReport(db,today()));
  if(p==="/api/start-decades"&&req.method==="GET")return send(res,200,startDecadeReport(db,today()));
  if(p==="/api/start-quarters"&&req.method==="GET")return send(res,200,startQuarterReport(db,today()));
  if(p==="/api/start-years"&&req.method==="GET")return send(res,200,startYearReport(db,today()));
  if(p==="/api/start-durations"&&req.method==="GET")return send(res,200,startDurationReport(db,today()));
  if(p==="/api/start-workloads"&&req.method==="GET")return send(res,200,startWorkloadReport(db,today()));
  if(p==="/api/start-leads"&&req.method==="GET")return send(res,200,startLeadReport(db,today()));
  if(p==="/api/site-collisions"&&req.method==="GET")return send(res,200,siteCollisionReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/start-states"&&req.method==="GET")return send(res,200,startStateReport(db,today()));
  if(p==="/api/disposal-gaps"&&req.method==="GET")return send(res,200,disposalGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/weekend-starts"&&req.method==="GET")return send(res,200,weekendStartReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/notice-drift"&&req.method==="GET")return send(res,200,noticeDriftReport(db,today(),{maxLeadDays:u.searchParams.get("maxLeadDays")||undefined,zombieGraceDays:u.searchParams.get("zombieGraceDays")||undefined}));
  if(p==="/api/evidence-gaps"&&req.method==="GET")return send(res,200,evidenceGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/unticked-evidence"&&req.method==="GET")return send(res,200,untickedEvidenceReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/future-dated"&&req.method==="GET")return send(res,200,futureDatedReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/record-date-mismatches"&&req.method==="GET")return send(res,200,recordDateMismatchReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/record-quantity-mismatches"&&req.method==="GET")return send(res,200,recordQuantityMismatchReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/record-sequence-gaps"&&req.method==="GET")return send(res,200,recordSequenceGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/undated-evidence"&&req.method==="GET")return send(res,200,undatedEvidenceReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/lab-pin-gaps"&&req.method==="GET")return send(res,200,labPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/inspector-pin-gaps"&&req.method==="GET")return send(res,200,inspectorPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/waste-profile-pin-gaps"&&req.method==="GET")return send(res,200,wasteProfilePinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/custody-pin-gaps"&&req.method==="GET")return send(res,200,custodyPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/containment-pin-gaps"&&req.method==="GET")return send(res,200,containmentPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/supervisor-pin-gaps"&&req.method==="GET")return send(res,200,supervisorPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/insurance-pin-gaps"&&req.method==="GET")return send(res,200,insurancePinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pin-gap-summary"&&req.method==="GET")return send(res,200,pinGapSummaryReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pin-gap-summary.csv"&&req.method==="GET")return send(res,200,pinGapSummaryCsv(db,today(),{days:u.searchParams.get("days")||undefined}),"text/csv; charset=utf-8",{"content-disposition":"attachment; filename=pin-gap-summary.csv"});
  if(p==="/api/pin-gap-summary/by-state"&&req.method==="GET")return send(res,200,pinGapSummaryByState(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pin-gap-summary/by-week"&&req.method==="GET")return send(res,200,pinGapSummaryByWeek(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pin-gap-summary/by-urgency"&&req.method==="GET")return send(res,200,pinGapSummaryByUrgency(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pin-gap-summary/by-pin"&&req.method==="GET")return send(res,200,pinGapSummaryByPin(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pin-gap-summary/by-pair"&&req.method==="GET")return send(res,200,pinGapSummaryByPair(db,today(),{days:u.searchParams.get("days")||undefined,limit:u.searchParams.get("limit")||undefined}));
  if(p==="/api/pin-gap-summary/by-depth"&&req.method==="GET")return send(res,200,pinGapSummaryByDepth(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pin-gap-summary/concentration"&&req.method==="GET")return send(res,200,pinGapSummaryConcentration(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pin-gap-summary/fix-queue"&&req.method==="GET")return send(res,200,pinGapSummaryFixQueue(db,today(),{days:u.searchParams.get("days")||undefined,limit:u.searchParams.get("limit")||undefined}));
  if(p==="/api/pin-gap-summary/by-owner"&&req.method==="GET")return send(res,200,pinGapSummaryByOwner(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pin-gap-summary/by-owner-state"&&req.method==="GET")return send(res,200,pinGapSummaryByOwnerState(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pin-gap-summary/by-state-week"&&req.method==="GET")return send(res,200,pinGapSummaryByStateWeek(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pin-gap-summary/by-owner-week"&&req.method==="GET")return send(res,200,pinGapSummaryByOwnerWeek(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pin-gap-summary/by-owner-urgency"&&req.method==="GET")return send(res,200,pinGapSummaryByOwnerUrgency(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pin-gap-summary/by-state-urgency"&&req.method==="GET")return send(res,200,pinGapSummaryByStateUrgency(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/facility-pin-gaps"&&req.method==="GET")return send(res,200,facilityPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/bond-pin-gaps"&&req.method==="GET")return send(res,200,bondPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/clearance-pin-gaps"&&req.method==="GET")return send(res,200,clearancePinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/generator-pin-gaps"&&req.method==="GET")return send(res,200,generatorPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/disposal-site-pin-gaps"&&req.method==="GET")return send(res,200,disposalSitePinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/transporter-pin-gaps"&&req.method==="GET")return send(res,200,transporterPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/survey-pin-gaps"&&req.method==="GET")return send(res,200,surveyPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/closeout-pin-gaps"&&req.method==="GET")return send(res,200,closeoutPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/air-pin-gaps"&&req.method==="GET")return send(res,200,airPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/credential-pin-gaps"&&req.method==="GET")return send(res,200,credentialPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/manifest-pin-gaps"&&req.method==="GET")return send(res,200,manifestPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/permit-pin-gaps"&&req.method==="GET")return send(res,200,permitPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/county-gaps"&&req.method==="GET")return send(res,200,countyGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/contact-gaps"&&req.method==="GET")return send(res,200,contactGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/fee-pin-gaps"&&req.method==="GET")return send(res,200,feePinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/citation-gaps"&&req.method==="GET")return send(res,200,citationGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pack-pin-gaps"&&req.method==="GET")return send(res,200,packPinGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/direction-gaps"&&req.method==="GET")return send(res,200,directionGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/disclaimer-gaps"&&req.method==="GET")return send(res,200,disclaimerGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/suffix-gaps"&&req.method==="GET")return send(res,200,suffixGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pack-freshness"&&req.method==="GET")return send(res,200,packFreshnessReport(today(),{staleDays:Number(u.searchParams.get("staleDays"))||undefined}));
  if(p==="/api/pack-provenance"&&req.method==="GET")return send(res,200,packProvenanceReport());
  if(p==="/api/pack-verification"&&req.method==="GET")return send(res,200,packVerificationReport(today(),{staleDays:Number(u.searchParams.get("staleDays"))||undefined}));
  if(p==="/api/pack-verification.csv"&&req.method==="GET")return send(res,200,packVerificationCsv(today(),{staleDays:Number(u.searchParams.get("staleDays"))||undefined}),"text/csv; charset=utf-8",{"content-disposition":"attachment; filename=pack-verification.csv"});
  if(p==="/api/unit-gaps"&&req.method==="GET")return send(res,200,unitGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/human-confirm-gaps"&&req.method==="GET")return send(res,200,humanConfirmGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/street-name-gaps"&&req.method==="GET")return send(res,200,streetNameGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/city-gaps"&&req.method==="GET")return send(res,200,cityGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/placeholder-gaps"&&req.method==="GET")return send(res,200,placeholderGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/street-number-gaps"&&req.method==="GET")return send(res,200,streetNumberGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/pobox-gaps"&&req.method==="GET")return send(res,200,poboxGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/zip-gaps"&&req.method==="GET")return send(res,200,zipGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/state-mismatches"&&req.method==="GET")return send(res,200,stateMismatchReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/zip-mismatches"&&req.method==="GET")return send(res,200,zipMismatchReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/shared-evidence"&&req.method==="GET")return send(res,200,sharedEvidenceReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/sequence-gaps"&&req.method==="GET")return send(res,200,sequenceGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/client-gaps"&&req.method==="GET")return send(res,200,clientGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/duration-gaps"&&req.method==="GET")return send(res,200,durationGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/workplan-gaps"&&req.method==="GET")return send(res,200,workplanGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/crew-gaps"&&req.method==="GET")return send(res,200,crewGapReport(db,today(),{days:u.searchParams.get("days")||undefined}));
  if(p==="/api/gate-actions"&&req.method==="GET")return send(res,200,gateActions(db,today()));
  if(p==="/api/start-gate.csv"&&req.method==="GET")return send(res,200,startGateCsv(db,today()),"text/csv; charset=utf-8",{"content-disposition":"attachment; filename=start-gate.csv"});
  if(p==="/api/closeout-check"&&req.method==="GET")return send(res,200,closeoutCheck(db,today()));
  if(p==="/api/coverage"&&req.method==="GET")return send(res,200,coverageReport(db,today()));
  if(p==="/api/permit-coverage"&&req.method==="GET")return send(res,200,permitCoverageReport(db,today()));
  if(p==="/api/owners"&&req.method==="GET")return send(res,200,ownerReport(db,today(),{windowDays:u.searchParams.get("days")?+u.searchParams.get("days"):90}));
  if(p==="/api/fee-forecast"&&req.method==="GET")return send(res,200,feeForecast(db,today()));
  if(p==="/api/search"&&req.method==="GET")return send(res,200,searchAll(db,u.searchParams.get("q")||"",{limit:u.searchParams.get("limit")}));
  if(p==="/api/timeline"&&req.method==="GET")return send(res,200,timelineReport(db,today(),{days:u.searchParams.get("days")}));
  if(p==="/api/slack"&&req.method==="GET")return send(res,200,slackReport(db,today()));
  if(p==="/api/capacity"&&req.method==="GET")return send(res,200,capacityForecast(db,today(),{crews:u.searchParams.get("crews"),days:u.searchParams.get("days")}));
  if(p==="/api/calendar.ics"&&req.method==="GET")return send(res,200,buildCalendar(db,today()),"text/calendar; charset=utf-8",{"content-disposition":"attachment; filename=neshap-deadlines.ics"});
  if(p==="/api/reminders"&&req.method==="GET"){const all=[...reminders(db.entities,today()),...credentialReminders(db.credentials||[],today()),...manifestReminders(db.manifests||[],today()),...closeoutReminders(db.closeouts||[],today()),...airReminders(db.air||[],today()),...permitReminders(db.permits||[],today()),...milestoneReminders(db.milestones||[],today()),...readinessReminders(db.milestones||[],today())].sort((a,b)=>a.when.localeCompare(b.when));return send(res,200,u.searchParams.get("format")==="digest"?reminderDigest(all,today()):all);}
  if(p==="/api/waitlist"&&req.method==="POST"){const b=await body(req),{errs,entry}=validateWaitlist(b);if(errs.length)return send(res,400,{errors:errs});const r=addWaitlist(loadWl(),entry,today());saveWl(r.list);return send(res,r.added?201:200,{ok:true,added:r.added,count:r.list.length});}
  if(p==="/api/waitlist.csv"&&req.method==="GET")return send(res,200,waitlistCsv(loadWl()),"text/csv",{"content-disposition":"attachment; filename=waitlist.csv"});
  if(p==="/api/import-template.csv"&&req.method==="GET")return send(res,200,CSV_TEMPLATE,"text/csv",{"content-disposition":"attachment; filename=projects-template.csv"});
  if(p==="/api/import-csv"&&req.method==="POST"){const b=await body(req);const prev=previewImport(b.csv||"",db.entities);
   if(b.commit&&prev.rows.length){for(const r of prev.rows)db.entities.push({id:"e"+Date.now()+Math.random().toString(36).slice(2,6),name:r.name,meta:r.meta,checklist:{},records:[],createdAt:today()});audit("workspace.csv_imported","",prev.rows.length+" entities");save(db);}
   return send(res,200,{preview:prev.rows,errors:prev.errors,duplicates:prev.duplicates,committed:!!b.commit});}
  if(p==="/api/sample"&&req.method==="POST"){db.entities=[...clearSamples(db.entities),...sampleWorkspace(today())];audit("workspace.sample_loaded");save(db);return send(res,200,{ok:true,count:db.entities.length});}
  if(p==="/api/sample"&&req.method==="DELETE"){db.entities=clearSamples(db.entities);audit("workspace.sample_cleared");save(db);return send(res,200,{ok:true,count:db.entities.length});}
  if(p==="/api/credentials"&&req.method==="GET")return send(res,200,credentialReport(db.credentials,today()));
  if(p==="/api/credentials"&&req.method==="POST"){const b=await body(req),{errs,entry}=validateCredential(b);if(errs.length)return send(res,400,{errors:errs});
   const c={id:"cred"+Date.now(),...entry};db.credentials.push(c);db.audit=recordEvent(db.audit,{type:"credential.created",entityId:c.id,detail:c.name||c.kind||""}).list;save(db);return send(res,201,credentialReport([c],today())[0]);}
  const cm=p.match(/^\/api\/credentials\/([^/]+)$/);
  if(cm&&req.method==="DELETE"){const had=db.credentials.some(c=>c.id===cm[1]);db.credentials=db.credentials.filter(c=>c.id!==cm[1]);if(had)audit("credential.deleted",cm[1]);save(db);return send(res,200,{ok:true,count:db.credentials.length});}
  if(p==="/api/manifests"&&req.method==="GET")return send(res,200,manifestReport(db.manifests,today()));
  if(p==="/api/manifests"&&req.method==="POST"){const b=await body(req),{errs,entry}=validateManifest(b);if(errs.length)return send(res,400,{errors:errs});
   const m={id:"man"+Date.now(),...entry};db.manifests.push(m);audit("manifest.created",m.id,m.project||m.facilityId||"");save(db);return send(res,201,manifestReport([m],today())[0]);}
  if(p==="/api/closeouts"&&req.method==="GET")return send(res,200,closeoutReport(db.closeouts));
  if(p==="/api/closeouts"&&req.method==="POST"){const b=await body(req),{errs,entry}=validateCloseout(b);if(errs.length)return send(res,400,{errors:errs});
   const c={id:"close"+Date.now(),...entry};db.closeouts.push(c);audit("closeout.created",c.id,c.project||"");save(db);return send(res,201,closeoutReport([c])[0]);}
  if(p==="/api/air"&&req.method==="GET")return send(res,200,airReport(db.air));
  if(p==="/api/air"&&req.method==="POST"){const b=await body(req),{errs,entry}=validateSample(b);if(errs.length)return send(res,400,{errors:errs});
   const a={id:"air"+Date.now(),...entry};db.air.push(a);audit("air_sample.created",a.id,a.project||a.location||"");save(db);return send(res,201,airReport([a])[0]);}
  if(p==="/api/permits"&&req.method==="GET")return send(res,200,permitReport(db.permits,today()));
  if(p==="/api/permits"&&req.method==="POST"){const b=await body(req),{errs,entry}=validatePermit(b);if(errs.length)return send(res,400,{errors:errs});
   const a={id:"per"+Date.now(),...entry};db.permits.push(a);audit("permit.created",a.id,a.project||a.kind||"");save(db);return send(res,201,permitReport([a],today())[0]);}
  if(p==="/api/milestones"&&req.method==="GET")return send(res,200,milestoneReport(db.milestones,today()));
  if(p==="/api/milestones"&&req.method==="POST"){const b=await body(req),{errs,entry}=validateMilestone(b);if(errs.length)return send(res,400,{errors:errs});
   const a={id:"ms"+Date.now(),...entry};db.milestones.push(a);db.audit=recordEvent(db.audit,{type:"milestone.created",entityId:a.facilityId||a.id,detail:a.kind||""}).list;save(db);return send(res,201,milestoneReport([a],today())[0]);}
  const mm=p.match(/^\/api\/milestones\/([^/]+)$/);
  if(mm&&req.method==="DELETE"){const had=db.milestones.some(x=>x.id===mm[1]);db.milestones=db.milestones.filter(x=>x.id!==mm[1]);if(had)audit("milestone.deleted",mm[1]);save(db);return send(res,200,{ok:true,count:db.milestones.length});}
  if(p==="/api/inspection-readiness"&&req.method==="GET")return send(res,200,readinessReport(db.milestones||[],today()));
  if(p==="/api/compliance-report"&&req.method==="GET"){const r=complianceReport(db,today(),u.searchParams.get("facilityId")||null);
   if(u.searchParams.get("format")==="csv")return send(res,200,complianceReportCsv(r),"text/csv",{"content-disposition":"attachment; filename=compliance-report.csv"});
   return send(res,200,r);}
  if(p==="/api/compliance-portfolio"&&req.method==="GET")return send(res,200,compliancePortfolio(db,today()));
  if(p==="/api/audit"&&req.method==="GET"){const list=auditReport(db.audit||[],{entityId:u.searchParams.get("entityId")||"",type:u.searchParams.get("type")||""});
   if(u.searchParams.get("format")==="csv"){res.writeHead(200,{"content-type":"text/csv"});return res.end(auditCsv(list));}
   return send(res,200,list);}
  if(p==="/api/dashboard"&&req.method==="GET"){const t=today();
   return send(res,200,{projects:db.entities.length,
    credentials:credentialReport(db.credentials||[],t).filter(c=>c.status!=="ok").length,
    manifests:manifestReport(db.manifests||[],t).filter(m=>m.status==="overdue").length,
    closeouts:closeoutReport(db.closeouts||[]).filter(c=>c.status!=="closed").length,
    air:airReport(db.air||[]).filter(a=>a.status!=="clear").length,
    permits:permitReport(db.permits||[],t).filter(x=>x.status!=="ok").length,
    milestones:milestoneReport(db.milestones||[],t).filter(x=>x.status==="overdue"||x.status==="due-soon").length,
    inspectionReadiness:readinessReport(db.milestones||[],t).filter(x=>x.alerts.length).length});}
  if(p==="/api/health")return send(res,200,{ok:true,app:APP_NAME});
  if(p==="/api/entities"&&req.method==="GET")return send(res,200,filterEntities(db.entities,u.searchParams.get("q")||"",u.searchParams.get("status")||"",today()));
  if(p==="/api/entities"&&req.method==="POST"){const b=await body(req),errs=validate(b);if(errs.length)return send(res,400,{errors:errs});
   const warning=duplicateNameWarning(db.entities,b.name);const e={id:"e"+Date.now(),name:b.name.trim(),meta:b.meta||{},checklist:{},records:[],createdAt:today()};db.entities.push(e);db.audit=recordEvent(db.audit,{type:"entity.created",entityId:e.id,detail:e.name}).list;save(db);return send(res,201,{...withReadiness(e,today()),...(warning?{warning}:{})});}
  if(p==="/api/reset"&&req.method==="POST"){const priorAudit=db.audit;db=ensureCollections({entities:seed(),audit:priorAudit},today());audit("workspace.reset");save(db);return send(res,200,{ok:true,count:db.entities.length});}
  const m=p.match(/^\/api\/entities\/([^/]+)(\/(readiness|checklist|records|packet|meta))?$/);
  if(m){const e=db.entities.find(x=>x.id===m[1]);if(!e)return send(res,404,{error:"not found"});
   if(!m[2]&&req.method==="GET")return send(res,200,withReadiness(e,today()));
   if(!m[2]&&req.method==="DELETE"){db.entities=db.entities.filter(x=>x.id!==e.id);audit("entity.deleted",e.id,e.name);save(db);return send(res,200,{ok:true});}
   if(m[3]==="readiness")return send(res,200,withReadiness(e,today()).readiness);
   if(m[3]==="checklist"&&req.method==="PATCH"){const b=await body(req);for(const k in b)e.checklist[k]=!!b[k];audit("entity.checklist_updated",e.id,Object.keys(b).join(","));save(db);return send(res,200,withReadiness(e,today()));}
   if(m[3]==="records"&&req.method==="POST"){const b=await body(req);if(!b.title)return send(res,400,{errors:["title required"]});
    e.records.push({title:String(b.title),note:String(b.note||""),date:today()});audit("entity.record_added",e.id,b.title);save(db);return send(res,201,withReadiness(e,today()));}
   if(m[3]==="meta"&&req.method==="PATCH"){const b=await body(req);
    const errs=validate({name:e.name,meta:b});if(errs.length)return send(res,400,{errors:errs});
    if(e.meta.noticeDate&&e.meta.originalSqft==null&&b.sqft!=null)e.meta.originalSqft=e.meta.sqft;
    if(e.meta.noticeDate&&e.meta.originalLinearFt==null&&b.linearFt!=null)e.meta.originalLinearFt=e.meta.linearFt;
    if(e.meta.noticeDate&&e.meta.originalCuft==null&&b.cuft!=null)e.meta.originalCuft=e.meta.cuft;
    Object.assign(e.meta,b);audit("entity.meta_updated",e.id,Object.keys(b).join(","));save(db);return send(res,200,withReadiness(e,today()));}
   if(m[3]==="packet"){const f=u.searchParams.get("format")||"html";
    return send(res,200,packet(e,today(),f),["html","revision","form-html"].includes(f)?"text/html":"text/plain");}
  }
  if(p.startsWith("/api/"))return send(res,404,{error:"not found"});
  const file=p==="/"?"index.html":(p==="/site"||p==="/site/")?"site/index.html":p.slice(1);
  const ALLOW=new Set(["index.html","styles.css","src/app.js","demo.html","site/index.html","site/sitemap.xml","site/robots.txt"]);
  const sitePage=/^site\/[a-z0-9-]+\.html$/.test(file);
  if(!ALLOW.has(file)&&!sitePage)return send(res,403,"forbidden","text/plain");
  const fp=path.join(root,file);
  if(!fs.existsSync(fp)||fs.statSync(fp).isDirectory())return send(res,404,"not found","text/plain");
  const types={".html":"text/html",".css":"text/css",".js":"text/javascript",".xml":"application/xml",".txt":"text/plain"};
  return send(res,200,fs.readFileSync(fp,"utf8"),types[path.extname(fp)]||"text/plain",{"cache-control":"public, max-age=3600"});
 }catch(err){const msg=String(err&&err.message||err);return send(res,msg.includes("too large")?413:500,{error:msg.includes("too large")?"Request body too large":"Server error"});}
});
server.listen(PORT,()=>console.log(APP_NAME+" on http://localhost:"+PORT));
