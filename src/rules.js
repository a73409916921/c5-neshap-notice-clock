// Jurisdiction rule packs. Snapshot checked 2026-12-21, expanded 2026-12-22. Verify before filing; not legal advice.
export const RULE_PACKS = {
  FED: {
    code: "FED", name: "Federal NESHAP baseline", agency: "EPA / delegated authority",
    citation: "40 CFR 61.145", url: "https://www.govinfo.gov/content/pkg/CFR-2025-title40-vol10/xhtml/CFR-2025-title40-vol10-sec61-145.html",
    noticeWorkingDays: 10, holidaysExcluded: false, sqft: 160, linearFt: 260,
    demoAlways: true, anyAmount: false, fee: () => null,
    feeNote: "No federal fee; delegated programs may charge",
    notes: "Primary govinfo CFR (2025-07-01) verified 2026-12-28: 10 working days (61.145(b)(3)(i)); sub-threshold/no-asbestos demolition still notifies 10 working days before demolition (a)(2); update notice when quantity changes ≥20% (b)(2); ordered demolition/emergency renovation notice as early as possible, no later than following working day (b)(3)(iii); delivery by U.S. Postal Service, commercial delivery, or hand delivery (b)(1). 35 cu ft off-component threshold (a)(1)(ii)/(a)(4)(ii) not modeled as sq/lin."
  },
  TX: {
    code: "TX", name: "Texas DSHS", agency: "Texas Dept. of State Health Services, Asbestos Program",
    citation: "25 TAC §296.251 (TAHPR)", url: "https://www.dshs.texas.gov/asbestos-program/frequently-asked-questions-faqs/frequently-asked-questions-about-asbestos-abatement-demolition-notifications",
    noticeWorkingDays: 10, holidaysExcluded: false, sqft: 160, linearFt: 260,
    demoAlways: true, anyAmount: false,
    fee: (m) => Math.max(55, Math.round(55 * 1.03)),
    feeNote: "Min $55 + 3% Texas.gov subscription; amount-based above minimum, invoiced after project",
    notes: "Public buildings: notice for any ACBM disturbance. Demolition notice required even with no asbestos. Working day = Mon–Fri incl. holidays."
  },
  WA: {
    code: "WA", name: "Washington — Puget Sound Clean Air Agency", agency: "PSCAA (King/Kitsap/Pierce/Snohomish); other WA counties: local clean air agency / Ecology",
    citation: "PSCAA Regulation III, §4.03", url: "http://lawfilesext.leg.wa.gov/law/wsr/2005/01/05-01-141.htm",
    noticeWorkingDays: 10, holidaysExcluded: false, sqft: 48, linearFt: 10,
    fedSqft: 160, fedLinearFt: 260, demoAlways: true, anyAmount: false,
    fee: (m) => (+m.sqft >= 5000 || +m.linearFt >= 1000) ? 600 : (+m.sqft >= 160 || +m.linearFt >= 260) ? 200 : 100,
    feeNote: "PSCAA tiered fee by size (snapshot; confirm current schedule); demolition surcharge may apply",
    notes: "Notice required at lower thresholds (≥10 linear ft / ≥48 sq ft friable); 10-day wait at federal thresholds and for demolitions >120 sq ft roof area, even with no asbestos."
  },
  CO: {
    code: "CO", name: "Colorado CDPHE", agency: "CDPHE Air Pollution Control Division",
    citation: "5 CCR 1001-10, Regulation No. 8, Part B", url: "https://cdphe.colorado.gov/apcd-asbestos-support",
    noticeWorkingDays: 10, holidaysExcluded: false, sqft: 160, linearFt: 260,
    sfSqft: 32, sfLinearFt: 50, demoAlways: true, anyAmount: false,
    fee: (m) => m.kind === "demolition" ? 50 : 400,
    feeNote: "Commercial 30-day permit $400 (90-day $800, 1-yr $1,200); demolition notice $50 + $5/1,000 sq ft; single-family tiers lower",
    notes: "Permit (not just notice) above trigger levels, by Colorado-certified General Abatement Contractor. Single-family triggers: >50 linear ft / >32 sq ft. Demolition notice even if no asbestos found."
  },
  MA: {
    code: "MA", name: "Massachusetts MassDEP + DLS", agency: "MassDEP (eDEP) and Dept. of Labor Standards",
    citation: "310 CMR 7.15(6); form ANF-001 / BWP AQ-04", url: "https://www.mass.gov/doc/bwp-aq-04-anf-001-asbestos-removal-notification-instructions/download",
    noticeWorkingDays: 10, holidaysExcluded: true, sqft: 0, linearFt: 0,
    demoAlways: true, anyAmount: true,
    fee: () => 100,
    feeNote: "$100 per notification; $35 per revision; owner-occupied ≤4 units and listed public bodies exempt from fee",
    notes: "Any asbestos abatement project notified via eDEP ANF-001; working days exclude Saturdays, Sundays AND holidays. Date changes require a paid revision."
  },
  FL: {
    code: "FL", name: "Florida DEP", agency: "Florida DEP Division of Air Resource Management / delegated local air program",
    citation: "Fla. Admin. Code R. 62-257.301; DEP Form 62-257.900(1)", url: "https://floridadep.gov/sites/default/files/dep62_257_900%281%29_0.pdf",
    noticeWorkingDays: 10, holidaysExcluded: false, sqft: 160, linearFt: 260,
    demoAlways: true, anyAmount: false,
    fee: () => 100,
    feeNote: "$100 electronic Pay Now in DEP Business Portal; $200 hard copy / Pay Later (from 2025-03-23)",
    notes: "Notice to district/local program for all demolitions and renovations above NESHAP thresholds; revised notice if ≥20% more material."
  },
  NY: {
    code: "NY", name: "New York DOL Asbestos Control Bureau", agency: "NY Dept. of Labor, Division of Safety and Health",
    citation: "12 NYCRR Part 56 (Code Rule 56) §56-3.4; Labor Law §904; form SH 483", url: "https://www.washingtoncountyny.gov/DocumentCenter/View/1799",
    noticeWorkingDays: 10, timing: "calendar", holidaysExcluded: false, sqft: 160, linearFt: 260,
    demoAlways: false, anyAmount: false,
    fee: (m) => { const band=(v,a,b,c)=> v>=c[0]?2000 : v>=b[0]?1000 : v>=a[0]?400 : v>=a[1]?200 : 0;
      return band(+m.linearFt||0,[430,260],[825],[1650]) + band(+m.sqft||0,[260,160],[500],[1000]); },
    feeNote: "Nonrefundable, sq ft + linear ft bands added ($200/$400/$1,000/$2,000 each); notice incomplete until fee received",
    revisionNote: "Amendment/cancellation ≥1 calendar day before notified start; added quantity = added fee; renewal if project >12 months",
    notes: "Large project (≥160 sq ft or ≥260 linear ft): written notice RECEIVED ≥10 CALENDAR days before Phase II A. NYC has separate DEP rules — verify."
  },
  CA: {
    code: "CA", name: "California — South Coast AQMD", agency: "South Coast AQMD (LA/Orange/Riverside/San Bernardino urban); other CA districts vary",
    citation: "SCAQMD Rule 1403; fees Rule 301", url: "https://www.aqmd.gov/docs/default-source/compliance/Asbestos-Demolition-/r1403-instructions.pdf?sfvrsn=29",
    noticeWorkingDays: 10, holidaysExcluded: false, sqft: 100, linearFt: 260,
    demoAlways: true, anyAmount: false,
    fee: (m) => { const v=+m.sqft||0; return v>100000?2213 : v>50000?1328 : v>10000?916 : v>5000?584 : v>1000?250 : 82; },
    feeNote: "By footprint/amount removed, ~$82–$2,213 (2025-07-01 schedule, rounded); revision ~$30, late special handling ~$82 — verify current schedule",
    revisionNote: "Revision fee applies; size-category increase pays difference",
    notes: "Notice ≥10 working days (14 calendar) for any demolition and renovation removing >100 sq ft ACM; survey by Certified Asbestos Consultant. Working days Mon–Fri incl. holidays."
  },
  IL: {
    code: "IL", name: "Illinois EPA Asbestos Unit", agency: "Illinois EPA (NESHAP-delegated); IDPH for small abatement; Cook County/Chicago separate",
    citation: "40 CFR 61 Subpart M via IEPA delegation; Combined Notification Form IL532-1296", url: "https://epa.illinois.gov/topics/air-quality/asbestos.html",
    noticeWorkingDays: 10, holidaysExcluded: false, sqft: 160, linearFt: 260,
    demoAlways: true, anyAmount: false, fee: () => 150,
    feeNote: "$150 per 10-day notification (+$6 e-payment convenience fee); IDPH small-project copy no fee",
    revisionNote: "Earlier start = new notice resetting 10-working-day clock",
    notes: "Mail signed form + fee (no e-submission of form). Small abatement >3 sq/lin ft to IDPH. Cook County online system separate."
  },
  PA: {
    code: "PA", name: "Pennsylvania DEP + L&I", agency: "PA DEP Air Quality (NESHAP); PA L&I certification/5-day notice; Philadelphia/Allegheny own programs",
    citation: "40 CFR 61 Subpart M adopted by DEP; Acts 194/161 (L&I)", url: "https://greenport.pa.gov/elibrary/PDFProvider.ashx?action=PDFStream&docID=1418836&chksum=&revision=5&docName=ASBESTOS+PROGRAM+FOR+CONTRACTORS+WORKING+IN+PENNSYLVANIA&nativeExt=pdf&PromptToSave=False&Size=274361&ViewerMode=2&overlay=0",
    noticeWorkingDays: 10, holidaysExcluded: false, sqft: 160, linearFt: 260,
    demoAlways: true, anyAmount: false, fee: () => 400,
    feeNote: "$400 from Jan 2026 (PA DEP asbestos page), excl. Philadelphia/Allegheny own programs",
    revisionNote: "Revise notification if schedule changes",
    notes: "DEP 10-working-day NESHAP notice (all regulated demolitions); PLUS L&I 5-day notice for >3 sq/lin ft friable indoor work."
  },
  OH: {
    code: "OH", name: "Ohio EPA DAPC Asbestos Program", agency: "Ohio EPA Division of Air Pollution Control",
    citation: "OAC 3745-20 (emission) + 3745-22 (licensing); ORC 3745.11(G), 3710.07", url: "https://dam.assets.ohio.gov/image/upload/epa.ohio.gov/Portals/27/atu/asbestos/2022AsbestosNotificationFAQ.pdf",
    noticeWorkingDays: 10, holidaysExcluded: false, sqft: 50, linearFt: 50,
    fedSqft: 160, fedLinearFt: 260, demoAlways: true, anyAmount: false,
    fee: (m) => 65 + (((+m.sqft>=160||+m.linearFt>=260)||m.kind==="demolition") ? 75 + 3*Math.ceil(((+m.sqft||0)+(+m.linearFt||0))/50) : 0),
    feeNote: "$65 licensing (>50 sq/lin ft) + $75 NESHAP + $3 per 50-ft unit (+$4/cu yd cleanup) at federal thresholds/demolition",
    revisionNote: "Fees paid with initial notification; verify revision fee with DAPC",
    notes: "Notification at >50 sq ft / >50 linear ft (below federal); all facility demolitions notified. eBusiness Center filing encouraged."
  },
  AZ: {
    code: "AZ", name: "Arizona DEQ (12 jurisdictional counties)", agency: "ADEQ Asbestos NESHAP Program, Air Quality Compliance Section, 1110 West Washington Street, Phoenix, AZ 85007 (12 jurisdictional counties); Maricopa/Pima/Pinal counties delegated with own programs+fees; EPA Region 9 sole jurisdiction on tribal lands",
    citation: "40 CFR 61 Subpart M, 61.145(b); A.R.S. § 49-421 et seq., § 49-471 et seq.; A.A.C. R18-2-1101(A)(8)", url: "https://air.azdeq.gov/asbestos",
    noticeWorkingDays: 10, holidaysExcluded: false, sqft: 160, linearFt: 260,
    demoAlways: true, anyAmount: false, fee: () => 0,
    feeNote: "No state notification/permit fee in ADEQ's 12 jurisdictional counties (and none from EPA Region 9 on tribal lands); Maricopa/Pima/Pinal counties charge notification fees — amounts not stated on ADEQ pages, verify with county (earlier Pinal $100 figure unverified, removed)",
    revisionNote: "Update notice when RACM amount changes by at least 20% (ADEQ form; federal 61.145(b)(2))",
    notes: "All demolitions (even no asbestos) + renovations at >=160 sq/260 lin/35 cu ft RACM, notice postmarked/delivered at least 10 working days before activity; thorough inspection by AHERA-certified building inspector first; residential buildings with <=4 dwelling units excluded from facility definition. ADEQ has no requirements beyond federal standard; ADEQ/Pima/Pinal default to federal standards, Maricopa adds Rule 370 work practices. Check county/tribal jurisdiction first. Sources: air.azdeq.gov/asbestos (revised 2025-05-20; its '35 cubic meters'/'greater than' wording conflicts with legacy.azdeq.gov/environ/air/asbestos thresholds — federal 35 cubic feet or more modeled) + legacy page for fees/address/citations (verified 2026-12-29)."
  },
  GA: {
    code: "GA", name: "Georgia EPD Lead-Based Paint & Asbestos Program", agency: "GA EPD (GEOS online system)",
    citation: "Ga. Comp. R. 391-3-14", url: "https://epd.georgia.gov/document/document/how-submit-project-notification/download",
    noticeWorkingDays: 10, holidaysExcluded: false, sqft: 10, linearFt: 10,
    fedSqft: 160, fedLinearFt: 260, demoAlways: true, anyAmount: false,
    fee: (m) => m.kind==="demolition" ? 0 : Math.min(1000, Math.max(25, Math.round(0.10*((+m.sqft||0)+(+m.linearFt||0))))),
    feeNote: "$0.10/sq ft + $0.10/linear ft, $25 min, $50 cap residential/small, $1,000 cap other; demolition notice no fee",
    revisionNote: "Separate abatement + demolition notifications when both occur; completion notification required",
    notes: "Notification at ≥10 sq ft or ≥10 linear ft (far below federal); 10 working days, postmark = day one."
  },
  NJ: {
    code: "NJ", name: "New Jersey DOL + DOH", agency: "NJ Dept. of Labor & Workforce Development + Dept. of Health; NESHAP to EPA Region 2",
    citation: "N.J.A.C. 12:120-7.2 / 8:60-7.2; form ASB-41", url: "https://www.nj.gov/labor/safetyandhealth/assets/PDFs/Asbestos%20Control/asblicrenew.pdf",
    noticeWorkingDays: 10, timing: "calendar", holidaysExcluded: false, sqft: 3, linearFt: 3,
    fedSqft: 160, fedLinearFt: 260, demoAlways: true, anyAmount: false, fee: () => 200,
    feeNote: "$200 nonrefundable per notification, certified check/money order payable to Commissioner of Labor and Workforce Development (12:120-7.2(b)9)",
    revisionNote: "Amended written notification to BOTH commissioners when scope/dates change; emergency <10-day waiver needs owner/third-party engineer written explanation to both, request by fax or express delivery, work only after authorization",
    notes: "State notice >3 sq/lin ft (>1% asbestos, all private/public work), 10 CALENDAR days to BOTH DOL Asbestos Control & Licensing and DOH on ASB-41, PLUS federal NESHAP 10 working days at >160 sq/>260 lin ft to EPA Region 2 — two clocks. DCA Subchapter 8 also notified for educational/public buildings (>25 sq/>10 lin ft); DEP Notification of Intent To Dispose 10 days before waste movement. Rules readopted eff. 2025-02-03, exp. 2032-02-03 (nj.gov)."
  },
  VA: {
    code: "VA", name: "Virginia DOLI", agency: "VA Dept. of Labor & Industry, Asbestos & Lead Program",
    citation: "16VAC25-20-30", url: "https://doli.virginia.gov/programs/asbestos-lead-demolition-notification-requirements",
    noticeWorkingDays: 20, timing: "calendar", holidaysExcluded: false, sqft: 10, linearFt: 10,
    fedSqft: 160, fedLinearFt: 260, demoAlways: true, anyAmount: false,
    fee: (m) => m.kind==="demolition" ? 0 : ((+m.sqft>1600||+m.linearFt>2600) ? 470 : (+m.sqft>160||+m.linearFt>260) ? 160 : 50),
    feeNote: "$50/$160/$470 by size (non-residential); amendment $15; demolition-only no fee",
    revisionNote: "Amended notification $15",
    notes: "Asbestos project ≥10 sq/lin ft: 20 CALENDAR days (longest clock encoded); demolition 10 working days. Start includes containment set-up."
  },
  NC: {
    code: "NC", name: "North Carolina DHHS HHCU", agency: "NC DHHS Health Hazards Control Unit; Buncombe/Forsyth/Mecklenburg own programs",
    citation: "10A NCAC 41C .0600; G.S. 130A-444–451; form DHHS 3768", url: "https://www.dph.ncdhhs.gov/programs/environmental-health/health-hazards-control-unit/asbestos/frequently-asked-questions/roofing",
    noticeWorkingDays: 10, holidaysExcluded: false, sqft: 160, linearFt: 260,
    demoAlways: true, anyAmount: false,
    fee: (m) => Math.round(0.10*((+m.sqft||0)+(+m.linearFt||0))),
    feeNote: "Greater of 1% contract price or $0.10/sq-or-linear ft (encoded per-foot; verify contract %); demolition cap $1,500",
    revisionNote: "Earlier start revision ≥10 working days before new start; waste record within 45 days",
    notes: "Postmark/hand-delivery = day one; work may start 10th working day. Additive calendar-year totals count toward thresholds."
  },
  MI: {code:"MI",name:"Michigan EGLE + LEO/MIOSHA",agency:"EGLE Air Quality (NESHAP) + LEO Asbestos Program",
    citation:"MCL 324.5519; P.A. 135 of 1986",url:"https://mienviro.michigan.gov/ncore/downloadpdf/5276910279712220333",
    noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>100,
    feeNote:"$100 original / $10 modification (EGLE, from Apr 2025); LEO project fee 1% of project cost",
    revisionNote:"Revised notice at ≥20% quantity change; $10 modification fee",
    notes:"EGLE 10 working days at federal thresholds + all demolitions; LEO 10 calendar days >10 lin ft/15 sq ft — two clocks. Unpaid fee = not submitted. Primary nj.gov DOL notifications guide + ASB-41 verified 2026-12-28."},
  MN: {code:"MN",name:"Minnesota PCA + Dept. of Health",agency:"MPCA (NESHAP) + MDH (abatement licensing)",
    citation:"Minn. R. 7011.9920; 7035.0805",url:"https://www.pca.state.mn.us/sites/default/files/w-sw4-07.pdf",
    noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>null,
    feeNote:"MDH: 3% of project cost (Minn. Stat. 326.75 subd.3); $35 small residential; MDH notice 5 calendar days",
    revisionNote:"Amend dates in writing as they change",
    notes:"MPCA NESHAP 10 working days; MDH notification+fee ≥5 calendar days before abatement; residential thresholds lower (10 lin/6 sq ft)."},
  WI: {code:"WI",name:"Wisconsin DNR + DHS",agency:"WI DNR (NR 447 NESHAP) + DHS (small residential)",
    citation:"Wis. Adm. Code NR 447; DHS 159.20; form 4500-113",url:"https://dnr.wisconsin.gov/topic/Demo/AsbestosFAQ.html",
    noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,
    fee:(m)=>{const t=(+m.sqft||0)+(+m.linearFt||0);return t>=5000?1325:t>=1000?700:(+m.sqft>=160||+m.linearFt>=260)?400:135;},
    feeNote:"$135/$400/$700/$1,325 by combined feet; DHS small-residential $50–100",
    revisionNote:"$100 revision at ≥20% amount increase",
    notes:"DNR 10 working days, all demolitions; expired notification = new notice + wait + fees."},
  MO: {code:"MO",name:"Missouri DNR Air Pollution Control",agency:"MO DNR APCP; Kansas City/St. Louis local air agencies may process",
    citation:"10 CSR 10-6.241; forms MO 780-1226 / 780-1923 / 780-1556",url:"https://dnrservices.mo.gov/env/apcp/asbestos/index.htm",
    noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>m.kind==="demolition"?100:((+m.sqft>=160||+m.linearFt>=260||+m.cuft>=35)?200:0),
    feeNote:"$200 abatement review fee at >=160 sq/260 lin/35 cu ft (MO 780-1226); courtesy notification below threshold, no fee; $100 demolition review fee (MO 780-1923); state fee exempt if local agency fee paid; fee-increase rulemaking proposed, verify current form",
    revisionNote:"Minor changes via Asbestos Notification Amendment MO 780-1556, emailed to asbestosnotifications@dnr.mo.gov",
    notes:"Primary dnrservices.mo.gov APCP asbestos page + dnr.mo.gov forms verified 2026-12-28: demolitions and abatement projects on regulated structures notified >=10 working days before work; demolition notice required even if no asbestos; abatement form 780-1226 does not satisfy demolition notification 780-1923; signed forms to asbestosnotifications@dnr.mo.gov with certified-inspector inspection report + lab results."},
  IN: {code:"IN",name:"Indiana IDEM",agency:"IDEM Office of Air Quality",
    citation:"326 IAC 14-10; State Form 44593",url:"https://www.in.gov/idem/asbestos/notification-requirements",
    noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,
    fee:(m)=>m.kind==="demolition"?50:((+m.sqft>1600||+m.linearFt>2600)?150:50),
    feeNote:"$50 / $150 large / $50 per demolition structure; invoiced quarterly, not sent with notice",
    revisionNote:"New form at ≥20% RACM change",
    notes:"All demolitions + threshold renovations, 10 working days from postmark/delivery."},
  CT: {code:"CT",name:"Connecticut DPH",agency:"CT Dept. of Public Health; federal notice also to EPA",citation:"RCSA 19a-332a-3",url:"https://portal.ct.gov/DPH/Asbestos-Program/Asbestos-Program/Asbestos-Related-Notification-Fees",noticeWorkingDays:10,timing:"calendar",holidaysExcluded:false,sqft:25,linearFt:10,fedSqft:160,fedLinearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>m.kind==="demolition"?50:100,feeNote:"$100 <160 sq ft; $100+1% cost cap $5,000 >=160; demolition $50",revisionNote:"Blanket annual + quarterly updates",notes:"State 10 CALENDAR days + federal 10 working days."},
  MD: {code:"MD",name:"Maryland MDE",agency:"MD Dept. of Environment; also EPA Region III",citation:"COMAR 26.11.21.03",url:"https://mde.maryland.gov/programs/air/asbestos/pages/contractor.aspx",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>0,feeNote:"No notification fee in COMAR",revisionNote:"Federal revision rules",notes:"Any licensed project notified (O&M exempt); dual MDE+EPA."},
  SC: {code:"SC",name:"South Carolina DES",agency:"SC Dept. of Environmental Services",citation:"SC Reg. 61-86.1",url:"https://des.sc.gov/programs/bureau-air-quality/asbestos/renovations-and-demolitions",noticeWorkingDays:10,holidaysExcluded:false,sqft:25,linearFt:25,fedSqft:160,fedLinearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>m.kind==="demolition"?50:Math.min(1000,Math.max(25,Math.round(0.10*((+m.sqft||0)+(+m.linearFt||0))))),feeNote:"$0.10/ft $25 min $1,000 max; demolition $50",revisionPct:5,revisionNote:"Revision if amount changes >5%",notes:"Tiered: minor 2, small 4, NESHAP 10 working days."},
  TN: {code:"TN",name:"Tennessee TDEC",agency:"TDEC APC; 4 counties local",citation:"APC 0400-30-38; CN-1055",url:"https://www.tn.gov/environment/air/asbestos.html",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>0,feeNote:"No state fee; local $100-130",revisionNote:"Federal revision rules",notes:"All demolitions incl. burning."},
  DE: {code:"DE",name:"Delaware DNREC",agency:"DNREC Air Quality, Digital DNREC",citation:"7 DE Admin. Code 1121",url:"https://dnrec.delaware.gov/air/asbestos/renovation-demolition/",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>0,feeNote:"No notification fee stated on DNREC page",revisionNote:"Federal revision rules",notes:"Electronic notification only."},
  OR: {code:"OR",name:"Oregon DEQ",agency:"OR DEQ Asbestos Program; LRAPA in Lane County",citation:"OAR 340-248-0260",url:"https://www.oregon.gov/deq/hazards-and-cleanup/pages/asbestos-forms.aspx",noticeWorkingDays:10,timing:"calendar",holidaysExcluded:false,sqft:80,linearFt:40,fedSqft:160,fedLinearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>{const s=+m.sqft||0,l=+m.linearFt||0;if(s>=160||l>=260)return 550;if(s>=80||l>=40)return 275;return 136;},feeNote:"Tiered $136/$275/$550+ by size (2025 +3%); nonfriable 5 days",revisionNote:"Revision per OAR 340-248-0260(10)",notes:"Friable 10 days (ASN-1), nonfriable 5 days (ASN-6); notifications and fees submitted electronically via Your DEQ Online per oregon.gov DEQ asbestos forms page (verified 2026-12-28); fee schedule in OAR 340-248-0260, amounts not stated on forms page; LRAPA separate in Lane County."},
  KS: {code:"KS",name:"Kansas KDHE",agency:"KDHE Bureau of Air",citation:"K.A.R. 28-50-8; form ET-ASB8",url:"https://www.kdhe.ks.gov/DocumentCenter/View/473/Asbestos-Notification-Form-PDF",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>50,feeNote:"$50 baseline + 0.5% contract (cap $2,500) at/above thresholds; waiver doubles fee",revisionNote:"Federal revision rules",notes:"Separate notice per building."},
  KY: {code:"KY",name:"Kentucky Division for Air Quality",agency:"KY Energy & Environment Cabinet, eForms Form ID 70",citation:"401 KAR 58:025",url:"https://Eec.ky.gov/Environmental-Protection/Air/asbestos/Pages/Asbestos-Notifications.aspx",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>0,feeNote:"No notification fee stated on DAQ page",revisionNote:"Federal revision rules",notes:"Every demolition notified regardless of survey."},
  AL: {code:"AL",name:"Alabama ADEM",agency:"ADEM Air Division; Jefferson Co./Huntsville local",citation:"ADEM Form 496 (rev. 1/19/18, reference only; file via AEPACS)",url:"https://adem.alabama.gov/air/forms",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>0,feeNote:"No fee stated for Form 496/AEPACS notice (AEPACS instructions show a fee step for Form 497 certification, none for 496); Jefferson County collects job fees; air-forms page $150 air-permitting application fee eff. 2026-10-15 not stated to apply to 496 — verify before filing",revisionNote:"Revision via AEPACS Revision Notification Form (Form 496) after approval for date/info changes",notes:"Notification 10 weekdays before disturbing RACM or beginning demolition: renovation >=260 lin / 160 sq / 35 cu ft RACM, demolition with or without ACM, fire-training burn needs Departmental approval and all ACM removed first; survey by Alabama licensed inspector before renovation/demolition/burning; privately owned residential <=4 units that remain residential exempt (disposal rules still apply); file Form 496 via AEPACS (paper form reference only), Jefferson County / City of Huntsville sites contact local agency instead (adem.alabama.gov air forms + Form 496 + AEPACS asbestos instructions, verified 2026-12-29)."},
  OK: {code:"OK",name:"Oklahoma DEQ + Dept. of Labor",agency:"ODEQ Air Quality (NESHAP); ODOL licenses",citation:"40 CFR 61.145 via ODEQ; OAC 380:50",url:"https://oklahoma.gov/content/dam/ok/en/deq/documents/2021/06/AsbestosNESHAP.pdf",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>600,feeNote:"ODOL work fee $600/containment ($200+$5/glovebag mini); DEQ notice Form 100-960",revisionNote:"Federal revision rules",notes:"Two-agency split: DEQ notice, Labor license+fee."},
  UT: {code:"UT",name:"Utah DAQ",agency:"UT DEQ Division of Air Quality",citation:"UAC R307-801-11",url:"https://deq.utah.gov/daq/asbestos",noticeWorkingDays:10,holidaysExcluded:false,sqft:3,linearFt:3,fedSqft:160,fedLinearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>m.kind==="demolition"?50+75*Math.max(1,Math.ceil((+m.structureSqft||5000)/5000)):((+m.sqft>=160||+m.linearFt>=260||+m.cuft>=35)?165:0),feeNote:"Demo $50+$75 per 5,000 sq ft of structure (structureSqft; default 1 unit = $125); NESHAP-size renovation $165; >SSSD <NESHAP 1-working-day notice, no fee (R307-801-11)",revisionNote:"Revised form + added fee if amount/area increases (R307-801-12)",notes:"Accepted form required before demo start. Dec 2025 rule: <=4-unit homes built >=1992-01-01 need no asbestos inspection (non-NESHAP), but demolition notification still required. Primary deq.utah.gov R307-801-11 verified 2026-12-28 (fee-schedule PDF not text-extractable; verify fees before filing)."},
  NV: {code:"NV",name:"Nevada OSHA Enforcement + Clark/Washoe",agency:"NV DIR Enforcement Section; Clark Co DAQ / Washoe local NESHAP separate",citation:"NAC 618.954; 618.955 emergency; 618.958 spot repairs; 618.960 demolition",url:"https://dir.nv.gov/uploadedFiles/dirnvgov/content/OSHA/Legislative_Matters/2024-02-26%20(NAC%20Chapter%20618%20Unofficial%20Compiled).pdf",noticeWorkingDays:10,timing:"calendar",holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>{if(m.spotRepair)return 0;const s=+m.sqft||0,l=+m.linearFt||0;let f=100;if(s>1600||l>2600)f=1000;else if(s>160||l>260)f=400;const paid=+m.ownerFeesPaidYtd;if(Number.isFinite(paid)&&paid>0)f=Math.min(f,Math.max(0,2000-paid));return f;},feeNote:"$100 (>spot repairs, <160 sq/<260 lin), $400 (>160/>260, <1,600/<2,600), $1,000 (>1,600/>2,600); spotRepair $0; $2,000/calendar-year owner cap (ownerFeesPaidYtd caps fee at remainder)",revisionNote:"Emergency (618.955): phone Enforcement within 24h of start (702-486-9020 S / 775-688-3700 N), written notice postmarked <=48h; revise at 20% RACM change (Clark)",notes:"Primary dir.nv.gov NAC ch.618 unofficial compilation (thru R027-23 filed 2024-02-27; 618.954 amended R069-20 eff. 2022-04-11) verified 2026-12-28: completed form RECEIVED >=10 CALENDAR days before on-site work; form not complete until fee received; exact 160/260 and 1,600/2,600 boundaries not stated in tier text (modeled at lower tier, verify); spot repairs per 29 CFR 1926.1101 (618.958); demolition: friable ACM removed first + licensed inspector visual proof (618.960); local Clark/Washoe NESHAP clock separate. Was law.cornell.edu NAC 618.954."},
  NM: {code:"NM",name:"New Mexico Environment Dept.",agency:"NMED Air Quality Bureau; Bernalillo Co separate",citation:"20.2.78 NMAC",url:"https://www.env.nm.gov/air-quality/asbestos/",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>0,feeNote:"No fee in 20.2.78 NMAC",revisionNote:"Federal revision rules",notes:"Survey within 3 years for demolitions."},
  IA: {code:"IA",name:"Iowa DNR Air Quality",agency:"Iowa DNR; online Asbestos Notification System",citation:"567 IAC 23.1(3), 30.3(1); Form 542-1476",url:"https://www.iowadnr.gov/media/9631/download?inline",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>175,feeNote:"$175 original/annual, $100 revised (from Jul 2026)",revisionNote:"$100 revised notification fee",electronicOnlyFrom:"2027-02-01",filingChannelNote:"Electronic-only via Iowa DNR online Asbestos Notification System from 2027-02-01 (moved from 2027-01-01 in final EPC rulemaking); paper not accepted on/after that date",notes:"Fee with each original/revised/annual. Electronic-only filing from 2027-02-01."},
  AR: {code:"AR",name:"Arkansas DEQ Asbestos Section",agency:"AR DEQ Office of Air Quality, Asbestos Section; SEEK system",citation:"Arkansas Rule 21 Ch. 6 (Reg. 21.601-21.610); 40 CFR 61.145",url:"https://adeq.state.ar.us/air/asbestos/",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>{const s=+m.sqft||0,l=+m.linearFt||0,t=Math.max(s,l);if(m.annual)return 1125;if(m.emergency)return 225;if(m.kind==="demolition")return (s>=160||l>=260)?375:t>1?75:0;return t>10000?750:t>5000?375:225;},feeNote:"Demo NOI: <=1 sq/lin ft ACM no fee, >1 $75, >=160 sq/260 lin ft RACM $375; renovation NOI $225 (160/260-5,000), $375 (5,001-10,000), $750 (>10,000); emergency renovation $225 (emergency), annual NOI $1,125 (annual), revision $50; fees via SEEK before application received",revisionNote:"NOI Revision per Reg. 21.608, $50; operator change NOI per Reg. 21.610",notes:"All demolitions require NOI whether asbestos or not (21.601); renovation NOI at >=80 linear m pipes / >=15 sq m components / >=1 cu m unmeasurable (21.603(A), ~260 lin/160 sq/35 cu ft), resilient floor/mastic >=15 sq m (21.603(B)), emergency renovation (21.605); pre-renovation/demolition inspection by Arkansas-certified inspector (certain residential excluded); timely SEEK submission deemed written delivery compliant with 40 CFR 61.145 + Rule 21 Ch. 6; 10-working-day clock is federal — timing not stated on adeq.state.ar.us asbestos page, verify in Rule 21/NOI form (verified 2026-12-29)."},
  LA: {code:"LA",name:"Louisiana DEQ",agency:"LDEQ Office of Environmental Services, Notifications and Accreditations Section",citation:"LAC 33:III.5151.F.1/F.2.c; forms AAC-2(a) form_7077_r10 (2024-04-02), AAC-2(b) form_7369_r04",url:"https://www.deq.louisiana.gov/assets/AAC-2a_form_7077_r10.pdf",noticeWorkingDays:10,holidaysExcluded:false,sqft:64,linearFt:60,fedSqft:160,fedLinearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>{const s=+m.sqft||0,l=+m.linearFt||0,c=+m.cuft||0;if((s||l||c)&&s<64&&l<60&&c<27)return 0;if(m.unlimitedAdvf)return 5000;return (m.emergency?109:73)*Math.max(1,+m.advfLoads||1);},feeNote:"ADVF $73/load non-emergency, $109/load emergency (AAC-2(a) r10); $5,000 unlimited non-emergency ADVFs per site per fiscal year (LAC 33:III.223.B, unlimitedAdvf); below 64 sq/60 lin/1 cu yd negative declaration AAC-2(b) no fee",revisionNote:"Revisions/cancellations no fee; emergency follow-up form+fee within 5 working days (5151.F.2.e.ii)",notes:"Lower thresholds 64 sq/60 lin/1 cu yd (5151.F.1); AAC-2(a) >=10 working days, ADVF on site during RACM work, one ADVF per waste load (advfLoads); negative declaration AAC-2(b) >=5 working days before demolition, no fee; non-emergency may not be faxed (email DEQ.ASBESTOSNOTIFICATIONS@LA.GOV + original signature); inspection + accredited-lab attachments required. Primary-verified 2026-12-28 vs deq.louisiana.gov AAC-2(a) r10 / AAC-2(b) r04."},
  MS: {code:"MS",name:"Mississippi DEQ",agency:"MDEQ Asbestos & Lead Branch",citation:"11 Miss. Admin. Code Pt.2 Ch.1 Rule 1.8",url:"https://www.mdeq.ms.gov/air/asbestos/demolition-and-renovation-operations/",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>0,feeNote:"No notification fee stated",revisionNote:"Federal revision rules",notes:"All demolitions 10 working days."},
  WV: {code:"WV",name:"West Virginia DEP + Health",agency:"WV DEP DAQ ESS + Bureau for Public Health",citation:"W.Va. Code 16-32-11; 64CSR63; fees 64CSR51",url:"https://code.wvlegislature.gov/16-32-11/",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>{const s=+m.sqft||0,l=+m.linearFt||0;if(s>2000||l>1000)return 700;if(s>200||l>100)return 300;return 100;},feeNote:"$100/$300/$700 classes; $2,000 annual industrial",revisionNote:"Weekly summary option <160/260 non-school",notes:"Inspection required incl. homes."},
  NE: {code:"NE",name:"Nebraska DWEE + DHHS",agency:"DWEE NESHAP + DHHS Asbestos Control Title 178",citation:"Title 129; 178 NAC 22",url:"https://dee.nebraska.gov/sites/default/files/publications/00-073%20Demolition%20Renovation%20and%20Asbestos%20(1).pdf",noticeWorkingDays:10,holidaysExcluded:false,sqft:3,linearFt:3,fedSqft:160,fedLinearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>(+m.sqft>=160||+m.linearFt>=260)?200:0,feeNote:"DHHS $200 at/above 160/260; state triggers at 3 ft",revisionNote:"Update within 24h of change",notes:"Dual DWEE + DHHS; Lancaster Co extra."},
  ID: {code:"ID",name:"Idaho DEQ / EPA Region 10",agency:"ID DEQ Tier 1 major; EPA Region 10 nonmajor",citation:"40 CFR 61 Subpart M via ID DEQ guidance",url:"https://www.deq.idaho.gov/air-quality/compliance-assistance/",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>0,feeNote:"No state fee stated",revisionNote:"Federal revision rules",notes:"Working day incl. Mon-Fri holidays; split jurisdiction."},
  ME: {code:"ME",name:"Maine DEP",agency:"ME DEP Lead & Asbestos Hazard Prevention",citation:"38 MRSA 1273/1278/352; 06-096 CMR 425",url:"https://www.maine.gov/dep/waste/asbestos/forms.html",noticeWorkingDays:10,timing:"calendar",noticeCalendarDays:10,holidaysExcluded:false,sqft:3,linearFt:3,fedSqft:160,fedLinearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>{const s=+m.sqft||0,l=+m.linearFt||0;if(s>=1000||l>=5000)return 300;if(s>=500||l>=2500)return 150;if(s>100||l>100)return 100;return 0;},feeNote:"38 MRSA 352 Table II G: $100 (>100 sq/lin), $150 (>=500 sq/2500 lin), $300 (>=1000 sq/5000 lin); <=100 no fee; single-unit residential exempt (1278(2)); late notice fee doubled (352(2)(G)) not modeled",revisionNote:"Waiver request >=24h prior",notes:"Primary maine.gov/dep asbestos forms + legislature.maine.gov 38 MRSA 1273/1278/352 verified 2026-12-28: notify >3 sq or >3 lin ft, postmarked >=10 calendar days or delivered >=5 working days before on-site work (1273(2)); demolition notify >=5 working days even if no asbestos, other than single-family (DEP inspection/demo page); Forms A/N/R + Building Demolition Notification Form on DEP forms page."},
  NH: {code:"NH",name:"New Hampshire DES",agency:"NHDES Asbestos Mgmt & Control",citation:"Env-A 1802.53-.55, 1806.08 (#14467, eff 2026-01-01); RSA 141-E",url:"https://gc.nh.gov/rules/state_agencies/env-a1800.html",noticeWorkingDays:10,holidaysExcluded:false,sqft:25,linearFt:10,fedSqft:160,fedLinearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>{const s=+m.sqft||0,l=+m.linearFt||0,c=+m.cuft||0;if(!s&&!l&&!c)return m.kind==="demolition"?0:100;if(s<=25&&l<=10&&c<=3)return 0;const y=+(String(m.noticeDate||m.startDate||"").slice(0,4))||new Date().getUTCFullYear();const t=(s>=1000||l>=500||c>=100)?[575,725]:(s>=160||l>=260||c>=35)?[450,600]:[100,125];return y>=2027?t[1]:t[0];},feeNote:"Env-A 1806.08 from 2026-01-01: Type A (>=1000 sq/500 lin/100 cu) $575 in 2026, $725 2027+; Type B (>=160/260/35) $450/$600; Type C (major, below B) $100/$125; minor + initial demolition no fee; revision $40 in 2026, $60 2027+",revisionNote:"Revision >=20% amount change; $40 in 2026, $60 2027+ (Env-A 1806.08(b)(5))",notes:"Minor <=10 lin/25 sq/3 cu no fee. Primary-verified 2026-12-28 vs gc.nh.gov Env-A 1800 text; NHDES FAQ still shows pre-2026 $300/$25 - rule text governs."},
  RI: {code:"RI",name:"Rhode Island DOH",agency:"RIDOH Asbestos Program",citation:"216-RICR-50-15-1; RIGL 23-24.5",url:"https://health.ri.gov/applications/AsbestosAbatementPlan.pdf",noticeWorkingDays:10,holidaysExcluded:false,sqft:10,linearFt:25,fedSqft:160,fedLinearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>{const u=Math.max((+m.sqft||0)/160,(+m.linearFt||0)/260);if(u>50)return 900;if(u>10)return 600;if(u>1)return 300;return 75;},feeNote:"Plan fee $75/$300/$600/$900 by NESHAP units; amendment $150",revisionNote:"Amendment $150; plan expires 12mo, start <6mo",notes:"Plan approval required before work; ASB-22 start notice 10 business days."},
  VT: {code:"VT",name:"Vermont DOH",agency:"VT DOH Asbestos & Lead Regulatory Program",citation:"18 VSA 1333-1334; VRAC 9.1",url:"https://legislature.vermont.gov/statutes/fullchapter/18/026",noticeWorkingDays:10,holidaysExcluded:false,sqft:10,linearFt:10,fedSqft:160,fedLinearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>{const s=+m.sqft||0,l=+m.linearFt||0;if(s>1000||l>1000)return 300;if(s>100||l>100)return 150;if(s>10||l>10)return 75;return 0;},feeNote:"Permit $75/$150/$300 by size; revision $50",revisionNote:"Permit revision $50",notes:"All demolitions notified even if no ACM; assessment attached."},
  HI: {code:"HI",name:"Hawaii DOH",agency:"HI DOH Indoor & Radiological Health, Asbestos Section",citation:"HAR 11-501 to 11-504; fees 11-503-3",url:"https://health.hawaii.gov/irhb/asbforms/",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>{const q=Math.max(+m.sqft||0,+m.linearFt||0);if(!q)return 50;if(q<500)return 100;if(q<1000)return 225;if(q<2500)return 300;if(q<5000)return 375;if(q<10000)return 450;return 525;},feeNote:"$50 demo no asbestos; $100-$525 by quantity; revision $10",revisionNote:"Revision/cancellation $10",notes:"Postmarked 10 working days."},
  AK: {code:"AK",name:"Alaska / EPA Region 10",agency:"EPA Region 10 Seattle (AK DEC guidance)",citation:"40 CFR 61 Subpart M direct",url:"https://dec.alaska.gov/eh/solid-waste/how-do-i-dispose-of/construction-and-demolition/",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>0,feeNote:"No notification fee stated; federal form to EPA",revisionNote:"Federal revision rules",notes:"No state delegation; building survey by trained person required before demolition/renovation; NESHAP applies to commercial/institutional and residential >4 units; demolition notification to EPA at least 10 days before demolition regardless of ACM (pack clock uses federal 10 working days), mailed to US EPA Region 10 (20-C04), 12000 6th Ave Suite 155, Seattle, WA 98191; >1% asbestos sampled/categorized RACM vs Cat I/II nonfriable (dec.alaska.gov C&D page, verified 2026-12-29). No notification fee stated on that page."},
  MT: {code:"MT",name:"Montana DEQ",agency:"MT DEQ Asbestos Control Program",citation:"ARM 17.74.301-406; MCA 75-2-501-519; form MTACP03-R8 (rev. 2020-07-01)",url:"https://deq.mt.gov/files/Public/Asbestos/Documents/Forms/PDF%20Forms%202020%20new/Project%20Permit.pdf",noticeWorkingDays:10,holidaysExcluded:false,sqft:10,linearFt:3,fedSqft:160,fedLinearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>{if(m.transportDisposalOnly)return 100;const q=(+m.sqft||0)+(+m.linearFt||0)+(+m.cuft||0);if(m.kind==="demolition"&&!q)return 100;if(q<=100)return 100;if(q<=300)return 150;if(q<=500)return 200;if(q<=750)return 300;if(q<=1500)return 600;if(q<=3000)return 1000;if(q<=5000)return 2000;if(q<=10000)return 3000;if(q<=25000)return 4000;if(q<=50000)return 6000;if(q<=100000)return 8000;return 16000;},feeNote:"AUM fees $100 (<=100 AUM) to $16,000 cap (>100,000 AUM), AUM = sq+lin+cu ft combined; demolition notice $100; transportation/disposal only $100; emergency renovation $300 + AUM and ordered demolition $300 noted, not modeled",revisionNote:"Revision required ASAP for owner/operator, contractor/transporter/disposal change, >=20% RACM amount change, or significant scope change (ARM 17.74.355(7)); demolition revision $100",notes:"Asbestos project permit application MTACP03-R8 submitted >=10 working days before work (online app.mt.gov/AsbestosPermits or mail to Helena); permit required >10 sq / 3 lin / 3 cu ft RACM; accredited inspection always required before renovation/demolition; separate demolition notification required regardless of asbestos presence/absence; emergency/ordered demolition cannot use online service, contact DEQ ACP first (deq.mt.gov + app.mt.gov, verified 2026-12-28)."},
  ND: {code:"ND",name:"North Dakota DEQ",agency:"ND DEQ Division of Waste Management",citation:"NDAC 33.1-15-13-02; SFN 17987 (2/2023)",url:"https://deq.nd.gov/Forms/WM/Asbestos/SFN17987.pdf",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>0,feeNote:"No fee stated on SFN 17987 (2/2023)",revisionNote:"Revised/cancelled/courtesy types on form; revision >=20% amount change (federal)",notes:"Postmarked/delivered >=10 working days before asbestos removal or demolition, whichever applies; complete forms only; fax requires mailed signed original; facility excludes single-family homes and <=4-unit apartments; ND-licensed contractor/inspector numbers required; emergency: contact Dept immediately; burning needs SFN 8509, non-approved disposal SFN 50278; 45-day notice to excavate buried asbestos waste. Primary deq.nd.gov SFN 17987 (2/2023) verified 2026-12-28."},
  SD: {code:"SD",name:"South Dakota DANR",agency:"SD DANR Waste Management, Asbestos Section",citation:"ARSD 74:36:08; SDCL 34-44",url:"https://danr.sd.gov/Environment/WasteManagement/Asbestos/DemoRenoMaterials.aspx",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>0,feeNote:"No notification fee stated",revisionNote:"Federal revision rules",notes:"Bid docs must state asbestos presence (34-44-8)."},
  WY: {code:"WY",name:"Wyoming DEQ",agency:"WY DEQ Air Quality, Asbestos Program",citation:"WAQSR Ch.3 Sec.8",url:"https://deq.wyoming.gov/aqd/compliance/asbestos/",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:true,fee:()=>0,feeNote:"No notification fee stated on WY DEQ asbestos page",revisionNote:"Federal revision rules",notes:"Form provided >=10 working days before any renovation creating/disturbing RACM and before any facility demolition; email asbestos.notice@wyo.gov or fax 307-777-6937, then hard copy by mail; facility excludes residential buildings with <=4 dwelling units. Primary deq.wyoming.gov asbestos page verified 2026-12-28."},
  DC: {code:"DC",name:"District of Columbia DOEE",agency:"DC DOEE Air Quality Division",citation:"20 DCMR 800; DC Law 8-116",url:"https://doee.dc.gov/service/asbestos-permitting",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:(m)=>((+m.sqft>1600||+m.linearFt>2600||m.blanket)?1122:(+m.sqft>160||+m.linearFt>260)?641:0),feeNote:"Permit $641 (161-1600 sq/261-2600 lin), $1,122 above or 1-yr blanket; non-refundable, eff. 2009-01-01, payable DC Treasurer; no fee tier at/below 160 sq/260 lin",revisionNote:"Revised notice + added fee if quantity up; occupant notice >=30 days; 3-day project notice posting",notes:"Electronic notification >=10 working days before abatement; permit date/site-specific, printable after approval+fee; survey required residential 5+ units & commercial built before 2000; <=4-unit residential excluded; emergency waiver needs owner/rep letter; >18 sq ft resilient floor notice. Primary doee.dc.gov asbestos-permitting verified 2026-12-28."},
  PR: {code:"PR",name:"Puerto Rico / EPA Region 2",agency:"EPA Region 2 Caribbean Division; PR EQB/DNER",citation:"40 CFR 61 Subpart M",url:"https://yosemite.epa.gov/oa/rhc/epaadmin.nsf/Filings/A043DC1582CD4D428525765000402CBB/$File/Commonwealth.CAFO.pdf",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>0,feeNote:"No notification fee stated; federal form to EPA",revisionNote:"Federal revision rules",notes:"EPA enforces NESHAP in PR."},
  GU: {code:"GU",name:"Guam EPA",agency:"Guam Environmental Protection Agency",citation:"40 CFR 61 Subpart M via GEPA",url:"https://epa.guam.gov/apc/",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>null,feeNote:"No notification fee stated on Guam EPA Air Pollution Control page; verify with program before relying",revisionNote:"Federal revision rules (40 CFR 61 Subpart M)",notes:"Guam EPA Air Pollution Control Program oversees asbestos demolition, renovation and disposal under 40 CFR Part 61, Subpart M and AHERA; contact the program with asbestos-removal questions (epa.guam.gov/apc, verified 2026-12-28). Delivery method not stated on that page."},
  VI: {code:"VI",name:"US Virgin Islands DPNR / EPA Region 2",agency:"VI DPNR Division of Environmental Protection (Air Pollution Control Program); EPA Region 2",citation:"40 CFR 61 Subpart M; 12 V.I.C. ch. 9 (VI Air Pollution Control Act)",url:"https://dpnr.vi.gov/environmental-protection/air-pollution-control-program/",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>null,feeNote:"No notification fee stated on DPNR Air Pollution Control page; verify with DPNR/EPA Region 2 before relying",revisionNote:"Federal revision rules (40 CFR 61 Subpart M)",notes:"DPNR Division of Environmental Protection / Air Pollution Control Program implements and enforces air requirements in the USVI, incl. Clean Air Act Title V and the VI Air Pollution Control Act (12 V.I.C. ch. 9) (dpnr.vi.gov, verified 2026-12-28); EPA lists Region 2 as the asbestos NESHAP contact. Delivery method not stated on the DPNR page."},
  AS: {code:"AS",name:"American Samoa / EPA Region 9",agency:"U.S. EPA Region IX, Enforcement and Compliance Assurance Division (ENF 2-1), 75 Hawthorne St, San Francisco, CA 94105; American Samoa EPA, P.O. Box PPA, Pago Pago, AS 96799 (40 CFR 61.04(b)(56))",citation:"40 CFR 61 Subpart M (61.145); 40 CFR 61.04(a),(b)(56),(c)(9)",url:"https://www.epa.gov/stationary-sources-air-pollution/asbestos-national-emission-standards-hazardous-air-pollutants",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>null,feeNote:"No federal notification fee stated in 40 CFR 61 Subpart M / 61.04; fee modeled unknown (null), verify with EPA Region IX / AS-EPA before filing",revisionNote:"Federal revision rules (40 CFR 61.145(b)(2))",notes:"Region IX covers American Samoa (61.04(a)); submittals in duplicate to Region IX Director, Enforcement and Compliance Assurance Division (ENF 2-1), 75 Hawthorne St, San Francisco, CA 94105. AS-EPA Pago Pago address listed at 61.04(b)(56), but the (c)(9) Region IX delegation tables cover only AZ/CA/HI/NV agencies — no Subpart M delegation table for AS, so federal filing modeled; verify whether an AS-EPA copy is also required before filing. Federal clock/thresholds: 10 working days, demo always, renovation >=160 sq/260 lin/35 cu ft; <=4-unit residential excluded. Was 19january2021snapshot.epa.gov URL (verified 2026-12-29)."},
  MP: {code:"MP",name:"Northern Mariana Islands / EPA Region 9",agency:"EPA Region 9 Pacific Islands; CNMI BECQ",citation:"40 CFR 61 Subpart M",url:"https://www.epa.gov/compliance/regional-contacts-questions-concerning-notices-arrival-epa-form-3540-1",noticeWorkingDays:10,holidaysExcluded:false,sqft:160,linearFt:260,demoAlways:true,anyAmount:false,fee:()=>0,feeNote:"No notification fee stated; federal form to EPA Region 9",revisionNote:"Federal revision rules",notes:"Region 9 covers AS/GU/MP."}
};








export function packFor(state) { return RULE_PACKS[state] || RULE_PACKS.FED; }
// US federal holidays (observed dates) for holiday-excluded working-day counts
// (e.g. MA). Computed from the OPM rules for any year — the previous hardcoded
// 2026-2027 set silently produced wrong deadlines from 2028 on. Fixed-date
// holidays falling on Saturday are observed the Friday before, on Sunday the
// Monday after; a Jan 1 Saturday is observed Dec 31 of the prior year.
const iso=(y,m,d)=>`${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
const dow=(y,m,d)=>new Date(Date.UTC(y,m-1,d,12)).getUTCDay();
function observed(y,m,d){
  const w=dow(y,m,d);
  if(w===6){const p=new Date(Date.UTC(y,m-1,d-1,12));return iso(p.getUTCFullYear(),p.getUTCMonth()+1,p.getUTCDate());}
  if(w===0)return iso(y,m,d+1);
  return iso(y,m,d);
}
const nthWeekday=(y,m,weekday,n)=>{const first=1+((weekday-dow(y,m,1)+7)%7);return iso(y,m,first+(n-1)*7);};
const lastWeekday=(y,m,weekday)=>{const last=new Date(Date.UTC(y,m,0,12)).getUTCDate();
  return iso(y,m,last-((dow(y,m,last)-weekday+7)%7));};
// Observed federal holidays whose observed date falls in `year` (10-12: a
// Saturday Jan 1 shifts its observance into the prior December).
export function federalHolidays(year){
  return new Set([
    observed(year,1,1),                 // New Year's Day
    nthWeekday(year,1,1,3),             // MLK Day: 3rd Mon Jan
    nthWeekday(year,2,1,3),             // Presidents Day: 3rd Mon Feb
    lastWeekday(year,5,1),              // Memorial Day: last Mon May
    observed(year,6,19),                // Juneteenth
    observed(year,7,4),                 // Independence Day
    nthWeekday(year,9,1,1),             // Labor Day: 1st Mon Sep
    nthWeekday(year,10,1,2),            // Columbus Day: 2nd Mon Oct
    observed(year,11,11),               // Veterans Day
    nthWeekday(year,11,4,4),            // Thanksgiving: 4th Thu Nov
    observed(year,12,25),               // Christmas
    // Next Jan 1 on a Saturday is observed this Dec 31.
    ...(dow(year+1,1,1)===6?[iso(year,12,31)]:[]),
  ].filter(s=>s.startsWith(`${year}-`)));
}
const holidayCache=new Map();
export function isFederalHoliday(dateStr){
  const year=Number(String(dateStr).slice(0,4));
  if(!Number.isInteger(year))return false;
  if(!holidayCache.has(year))holidayCache.set(year,federalHolidays(year));
  return holidayCache.get(year).has(dateStr);
}
// Back-compat set for existing callers: 2026-2035 precomputed. Prefer
// isFederalHoliday(), which has no year horizon.
export const HOLIDAYS=new Set(
  Array.from({length:10},(_,i)=>2026+i).flatMap(y=>[...federalHolidays(y)]));