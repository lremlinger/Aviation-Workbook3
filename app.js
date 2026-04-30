const $ = id => document.getElementById(id);
const today = new Date().toISOString().slice(0,10);
let deferredPrompt;

const defaultData = {
  preflights: [], imsafe: [], nwkraft: [], logbook: [], approaches: [], navlog: [], mission: [], weather: [], hardStops: []
};
let data = JSON.parse(localStorage.getItem("aviationPreflightProRemake") || JSON.stringify(defaultData));

const AIRPORTS = ["Custom/Other", "KATL", "KLAX", "KORD", "KDFW", "KDEN", "KJFK", "KSFO", "KSEA", "KLAS", "KMCO", "KEWR", "KCLT", "KPHX", "KMIA", "KIAH", "KBOS", "KMSP", "KFLL", "KDTW", "KPHL", "KLGA", "KBWI", "KSLC", "KDCA", "KIAD", "KSAN", "KTPA", "KHOU", "KAUS", "KSAT", "KDAL", "KAFW", "KFTW", "KADS", "KTKI", "KGKY", "KDTO", "KACT", "KCNW", "KILE", "KGRK", "KCRP", "KLRD", "KELP", "KMAF", "KABI", "KSJT", "KAMA", "KLBB", "KGGG", "KTYR", "KLFK", "KCLL", "KSGR", "KBPT", "KGLS", "KEFD", "KTME", "KAXH", "KCXO", "KGTU", "KHLR", "KPWG", "KSEP", "KBRO", "KHRL", "KMFE", "KDRT", "KERV", "KSSF", "KBAZ", "KHYI", "KRBD", "KTRL", "KPRX", "KTXK", "KOKC", "KTUL", "KOUN", "KPWA", "KSWO", "KLAW", "KPNC", "KMLC", "KADM", "KNYC", "KHPN", "KISP", "KALB", "KBUF", "KROC", "KSYR", "KBTV", "KPWM", "KBGR", "KBDL", "KPVD", "KORH", "KMHT", "KACY", "KMMU", "KTEB", "KABE", "KMDT", "KPIT", "KERI", "KCLE", "KCMH", "KDAY", "KTOL", "KCVG", "KIND", "KFWA", "KSBN", "KEVV", "KMDW", "KPIA", "KSPI", "KRFD", "KMKE", "KMSN", "KGRB", "KCID", "KDSM", "KOMA", "KLNK", "KMCI", "KSTL", "KSGF", "KCOU", "KLIT", "KFSM", "KXNA", "KMEM", "KBNA", "KTYS", "KCHA", "KATL", "KPDK", "KSAV", "KAGS", "KCHS", "KGSP", "KCAE", "KMYR", "KRDU", "KGSO", "KAVL", "KILM", "KORF", "KRIC", "KROA", "KCHO", "KCRW", "KHTS", "KLEX", "KSDF", "KBHM", "KMOB", "KMGM", "KHSV", "KJAN", "KGPT", "KMSY", "KBTR", "KLFT", "KSHV", "KMSO", "KBZN", "KGTF", "KHLN", "KBIL", "KFCA", "KBOI", "KGEG", "KPDX", "KEUG", "KMFR", "KRNO", "KLMT", "KSMF", "KOAK", "KSJC", "KSNA", "KONT", "KBUR", "KLGB", "KPSP", "KFAT", "KSBA", "KSBP", "KMRY", "KSMX", "KACV", "KRDD", "KMOD", "KCCR", "KLVK", "KWVI", "KSQL", "KPAO", "KAPC", "KCCR", "KHND", "KRAL", "KTRM", "KSDL", "KDVT", "KIWA", "KTUS", "KFLG", "KABQ", "KSAF", "KROW", "KELP", "KCOS", "KPUB", "KGJT", "KASE", "KEGE", "KAPA", "KBJC", "KFNL", "KCYS", "KJAC", "KIDA", "KSUN", "KPIH", "KSLC", "KPVU", "KOGD", "KCDC", "KSGU", "KLAS", "KRNO", "KANC", "KFAI", "KJNU", "PHNL", "PHOG", "PHKO", "PHTO"];

function save(){ localStorage.setItem("aviationPreflightProRemake", JSON.stringify(data)); renderAll();
setupSunAngleControls(); }
function num(v){ const n = Number(v); return isNaN(n) ? 0 : n; }
function fmt(v,d=1){ return isFinite(v) ? Number(v).toFixed(d) : "—"; }
function setOut(id, value){ const el=$(id); if(!el) return; if("value" in el) el.value = value; else el.textContent = value; }
function degToRad(d){ return d * Math.PI / 180; }
function radToDeg(r){ return r * 180 / Math.PI; }
function norm360(d){ return ((d % 360) + 360) % 360; }
function minutesToHM(m){ if(!isFinite(m)||m<=0) return "—"; return `${Math.floor(m/60)}h ${Math.round(m%60)}m`; }
function statusClass(s){ return s==="GO"||s==="CURRENT"||s==="OK" ? "go" : s==="CAUTION"||s==="EXPIRING" ? "caution" : s==="NO-GO"||s==="NOT CURRENT"||s==="LOW FUEL" ? "nogo" : ""; }

["pfDate","logDate","approachDate"].forEach(id => { if($(id)) $(id).value = today; });

function setupScoreSelects(){
  const opts = `<option value="">Select</option><option value="5">5 - Excellent</option><option value="4">4 - Good</option><option value="3">3 - Caution</option><option value="2">2 - No-Go</option><option value="1">1 - No-Go</option>`;
  document.querySelectorAll(".imsafe-score").forEach(s => s.innerHTML = opts);
}
setupScoreSelects();

function setupAirports(){
  const list = $("airportOptions");
  if(list) list.innerHTML = AIRPORTS.map(a=>`<option value="${a}"></option>`).join("");
}
setupAirports();

document.querySelectorAll(".tab").forEach(btn=>{
  btn.addEventListener("click",()=>{
    document.querySelectorAll(".tab,.page").forEach(x=>x.classList.remove("active"));
    btn.classList.add("active");
    $(btn.dataset.tab).classList.add("active");
  });
});

function setBox(id, label, status){
  const el = $(id); if(!el) return;
  el.textContent = label;
  el.className = "status " + statusClass(status);
}

function evaluateScore(score){
  if(!score) return "NOT SET";
  if(score <= 2) return "NO-GO";
  if(score === 3) return "CAUTION";
  return "GO";
}

function evaluateIMSAFE(){
  const illnessDays = num($("illnessDays").value);
  let illnessStatus = "NOT SET";
  if(illnessDays > 0){
    illnessStatus = illnessDays <= 2 ? "CAUTION" : "GO";
    setBox("illnessBox", `Illness: ${illnessStatus} (${illnessDays} day(s) from being sick)`, illnessStatus);
  } else {
    setBox("illnessBox", "Illness: NOT SET", "");
  }

  const items = [
    ["Medication", num($("medicationScore").value), "medicationBox"],
    ["Stress", num($("stressScore").value), "stressBox"],
    ["Alcohol", num($("alcoholScore").value), "alcoholBox"],
    ["Fatigue", num($("fatigueScore").value), "fatigueBox"],
    ["Eating", num($("eatingScore").value), "eatingBox"]
  ];
  let statuses = [];
  if(illnessStatus !== "NOT SET") statuses.push(illnessStatus);
  for(const [name, score, box] of items){
    let st = evaluateScore(score);
    setBox(box, score ? `${name}: ${st} (${score})` : `${name}: NOT SET`, st);
    statuses.push(st);
  }
  const alcoholHours = num($("alcoholHours").value);
  if(alcoholHours > 0 && alcoholHours <= 8){
    setBox("alcoholBox", `Alcohol: NO-GO (${alcoholHours} hrs ≤ 8)`, "NO-GO");
    statuses.push("NO-GO");
  }

  const eatingHours = num($("eatingHours").value);
  if(eatingHours > 6){
    setBox("eatingBox", `Eating: NO-GO (${eatingHours} hrs) — go get a snack`, "NO-GO");
    statuses.push("NO-GO");
  } else if(eatingHours > 4){
    setBox("eatingBox", `Eating: CAUTION (${eatingHours} hrs) — consider a snack`, "CAUTION");
    statuses.push("CAUTION");
  }

  const sleeps = [num($("sleep1").value), num($("sleep2").value), num($("sleep3").value)];
  const enteredSleep = sleeps.filter(x=>x>0);
  let sleepDebt = 0;
  if(enteredSleep.length){
    sleepDebt = sleeps.reduce((a,h)=> a + Math.max(0, 8-h), 0);
  }
  let sleepStatus = "NOT SET";
  if(enteredSleep.length){
    sleepStatus = sleepDebt >= 15 ? "NO-GO" : sleepDebt >= 10 ? "CAUTION" : "GO";
    setBox("sleepDebtBox", `Sleep Debt: ${fmt(sleepDebt,1)} hrs • ${sleepStatus}`, sleepStatus);
    statuses.push(sleepStatus);
  } else setBox("sleepDebtBox","Sleep Debt: NOT SET","");

  let overall = "NOT COMPLETE";
  if(statuses.includes("NO-GO")) overall = "NO-GO";
  else if(statuses.includes("CAUTION")) overall = "CAUTION";
  else if(statuses.every(s=>s==="GO" || s==="NOT SET") && items.some(x=>x[1]>0)) overall = "GO";

  setBox("imsafeOverall", overall, overall);
  return {overall, sleepDebt, alcoholHours};
}

function masterDecision(){
  const imsafe = evaluateIMSAFE().overall;
  const currency = getCurrencyStatus().status;
  let status = "READY", reason = "Complete preflight, IMSAFE, and risk sections before flight.";
  const stopsNow = (typeof hardStops === "function") ? hardStops() : [];
  if(stopsNow.length){ status = "NO-GO"; reason = "Hard stop detected: " + stopsNow[0]; }
  else if(imsafe === "NO-GO") { status = "NO-GO"; reason = "IMSAFE or sleep/alcohol hard stop triggered."; }
  else if(imsafe === "CAUTION") { status = "CAUTION"; reason = "IMSAFE contains caution items. Mitigate before flight."; }
  else if(currency === "NOT CURRENT") { status = "CAUTION"; reason = "Instrument currency shows not current. Verify if IFR is planned."; }
  else if(imsafe === "GO") { status = "GO"; reason = "No IMSAFE hard stop detected. Continue weather/aircraft/mission review."; }

  $("masterStatus").textContent = status === "GO" ? "✅ GO" : status === "CAUTION" ? "⚠️ CAUTION" : status === "NO-GO" ? "❌ NO-GO" : "READY";
  $("masterStatus").className = "status big " + statusClass(status);
  $("masterReason").textContent = reason;
}

document.addEventListener("input", e=>{
  if(e.target.closest("#imsafe") || e.target.closest("#navlog") || e.target.closest("#e6b") || e.target.closest("#nwkraft")) { evaluateIMSAFE(); calcNav(); calcE6B(); calcPerformanceWarnings(); masterDecision(); }
});
document.addEventListener("change", e=>{
  if(e.target.closest("#imsafe") || e.target.closest("#currency") || e.target.closest("#navlog") || e.target.closest("#e6b") || e.target.closest("#nwkraft")) { evaluateIMSAFE(); renderCurrency(); calcNav(); calcE6B(); calcPerformanceWarnings(); masterDecision(); }
});

$("savePreflight").onclick = () => {
  data.preflights.push({date:$("pfDate").value, aircraft:$("pfAircraft").value, type:$("pfType").value, depart:$("pfDepart").value, dest:$("pfDest").value, alt:$("pfAlt").value, notes:$("pfNotes").value});
  save();
};
$("saveImsafe").onclick = () => {
  const ev = evaluateIMSAFE();
  data.imsafe.push({
    date: today, status: ev.overall, sleepDebt: ev.sleepDebt, alcoholHours: ev.alcoholHours,
    illnessDays:num($("illnessDays").value), illnessNotes:$("illnessNotes").value,
    medicationScore:num($("medicationScore").value), medicationNotes:$("medicationNotes").value,
    stressScore:num($("stressScore").value), stressHours:num($("stressHours").value), stressNotes:$("stressNotes").value,
    alcoholScore:num($("alcoholScore").value), alcoholNotes:$("alcoholNotes").value,
    fatigueScore:num($("fatigueScore").value), fatigueNotes:$("fatigueNotes").value,
    eatingScore:num($("eatingScore").value), eatingHours:num($("eatingHours").value), eatingNotes:$("eatingNotes").value,
    sleep1:num($("sleep1").value), sleep2:num($("sleep2").value), sleep3:num($("sleep3").value), sleepNotes:$("sleepNotes").value
  });
  save();
};
$("saveNwkraft").onclick = () => {
  data.nwkraft.push({
    date: today, notams:$("nwk_notams").value, weather:$("nwk_weather").value, atcDelaysChecked: $("atc_delays_checked")?.checked || false,
    atcGroundStopsChecked: $("atc_ground_stops_checked")?.checked || false,
    atcTfrChecked: $("atc_tfr_checked")?.checked || false,
    atcUtcTime: $("atc_utc_time")?.value || "",
    runway:$("nwk_runway").value, alternates:$("nwk_alternates").value, fuel:$("nwk_fuel").value, takeoff:$("nwk_takeoff").value,
    runwayAvailable:num($("runway_available").value), performanceBuffer:num($("performance_buffer").value),
    normalTakeoffDistance:num($("to_normal_dist").value), normalTakeoffRoll:num($("to_normal_roll").value),
    shortTakeoffDistance:num($("to_short_dist").value), shortTakeoffRoll:num($("to_short_roll").value),
    normalLandingDistance:num($("ldg_normal_dist").value), normalLandingRoll:num($("ldg_normal_roll").value),
    shortLandingDistance:num($("ldg_short_dist").value), shortLandingRoll:num($("ldg_short_roll").value),
    performanceStatus: calcPerformanceWarnings()
  });
  save();
};
$("saveLog").onclick = () => {
  data.logbook.push(readLogForm());
  save();
};

function readLogForm(){
  return {
    date:$("logDate").value, aircraft:$("logAircraft").value, route:$("logRoute").value,
    total:num($("logTotal").value), single:num($("logSingle").value), multi:num($("logMulti").value), turbine:num($("logTurbine").value),
    pic:num($("logPIC").value), solo:num($("logSolo").value), sic:num($("logSIC").value), xc:num($("logXC").value),
    instrument:num($("logInstrument").value), simInstrument:num($("logSimInst").value), simulator:num($("logSimulator").value), night:num($("logNight").value),
    dualReceived:num($("logDualReceived").value), dualGiven:num($("logDualGiven").value), landDay:num($("logLandDay").value), landNight:num($("logLandNight").value),
    notes:$("logNotes").value
  };
}

$("addApproach").onclick = () => {
  const count = Math.max(1, num($("approachCount").value));
  data.approaches.push({
    date:$("approachDate").value || today, airport:$("approachAirport").value, type:$("approachType").value, count,
    holding:$("holdingDone").value==="yes", tracking:$("trackingDone").value==="yes", notes:$("currencyNotes").value
  });
  save();
};

function addMonths(date, months){
  const d = new Date(date + "T00:00:00");
  if(isNaN(d)) return null;
  d.setMonth(d.getMonth() + months);
  return d;
}
function getCurrencyStatus(){
  if(!data.approaches.length) return {status:"NOT CURRENT", approaches:0};
  const cutoff = new Date(today + "T00:00:00");
  cutoff.setMonth(cutoff.getMonth() - 6);
  const recent = data.approaches.filter(a => new Date(a.date + "T00:00:00") >= cutoff);
  const approaches = recent.reduce((s,a)=>s+num(a.count),0);
  const hasHolding = recent.some(a=>a.holding);
  const hasTracking = recent.some(a=>a.tracking);
  const lastDate = data.approaches.map(a=>a.date).sort().slice(-1)[0];
  const exp = addMonths(lastDate, 6);
  let status = (approaches >= 6 && hasHolding && hasTracking) ? "CURRENT" : "NOT CURRENT";
  if(status==="CURRENT" && exp){
    const daysLeft = Math.round((exp - new Date(today+"T00:00:00"))/86400000);
    if(daysLeft <= 30) status = "EXPIRING";
    return {status, approaches, hasHolding, hasTracking, expires: exp.toISOString().slice(0,10), daysLeft};
  }
  return {status, approaches, hasHolding, hasTracking, expires: exp ? exp.toISOString().slice(0,10) : ""};
}
function renderCurrency(){
  const cur = getCurrencyStatus();
  $("currencyStatus").textContent = `${cur.status} • ${cur.approaches} approaches in 6 months${cur.expires ? " • Expires " + cur.expires : ""}`;
  $("currencyStatus").className = "status big " + statusClass(cur.status);
  $("approachList").innerHTML = data.approaches.slice().reverse().map(a=>`<div class="row"><strong>${a.date} • ${a.airport} • ${a.type}</strong><br>${a.count} approach(es) • Holding: ${a.holding?"Yes":"No"} • Tracking: ${a.tracking?"Yes":"No"}<br>${a.notes||""}</div>`).join("") || "<p>No approaches saved yet.</p>";
}

function windTriangle(course, tas, windDir, windSpeed){
  if(!course || !tas) return {heading:0, gs:0};
  const angle = degToRad(windDir - course);
  const cross = windSpeed * Math.sin(angle);
  const head = windSpeed * Math.cos(angle);
  const wca = radToDeg(Math.asin(Math.max(-1, Math.min(1, cross / tas))));
  const heading = norm360(course + wca);
  const gs = tas - head;
  return {heading, gs, wca, cross, head};
}

function calcNav(){
  const mc=num($("navMC").value), ws=num($("navWindSpeed").value), wd=num($("navWindDir").value), mhManual=num($("navMH").value), tas=num($("navTAS").value);
  const dist=num($("navLegDistance").value), gsManual=num($("navGS").value), fuelRate=num($("navFuelRate").value), fuelOn=num($("navFuelOnboard").value);
  const tri = windTriangle(mc,tas,wd,ws);
  const gs = gsManual || tri.gs;
  const mh = mhManual || tri.heading;
  const legMin = gs > 0 ? dist / gs * 60 : 0;
  const fuelLeg = legMin > 0 ? fuelRate * legMin / 60 : 0;
  const fuelRemain = fuelOn ? fuelOn - fuelLeg : 0;
  $("calcHeading").textContent = mh ? `${Math.round(mh)}°` : "—";
  $("calcGroundspeed").textContent = gs ? `${fmt(gs,0)} kt` : "—";
  $("calcLegTime").textContent = minutesToHM(legMin);
  $("calcFuelLeg").textContent = fuelLeg ? `${fmt(fuelLeg,1)} gal` : "—";
  $("calcFuelRemaining").textContent = fuelOn ? `${fmt(fuelRemain,1)} gal` : "—";
  const fuelStatus = fuelOn ? (fuelRemain >= Math.max(5, fuelOn*.15) ? "OK" : "LOW FUEL") : "—";
  $("calcFuelStatus").textContent = fuelStatus;
  $("calcFuelStatus").className = "pill " + statusClass(fuelStatus);
  return {legTitle:$("navLegTitle").value, mc, ws, wd, mh, tas, gs, dist, legRemaining:num($("navLegRemaining").value)||dist, fuelRate, fuelLeg, fuelRemaining:fuelRemain, notes:$("navNotes").value};
}
$("saveNav").onclick = () => { data.navlog.push({date:today, ...calcNav()}); save(); };

function calcE6B(){
  // Weather
  let pa=num($("wxPA").value), oat=num($("wxOAT").value);
  const fieldElev = num($("wxFieldElev")?.value);
  const altimeter = num($("wxAltimeter")?.value) || 29.92;
  if(!pa && fieldElev){ pa = fieldElev + (29.92 - altimeter) * 1000; if($("wxPA")) $("wxPA").value = fmt(pa,0); }
  const isa = 15 - (2 * pa/1000);
  const da = pa + 120*(oat-isa);
  setOut("wxDA", pa||oat ? `${fmt(da,0)} ft` : "—");

  const rw=num($("wxRunway").value), wd=num($("wxWindDir").value), ws=num($("wxWindSpeed").value);
  const angle = degToRad(wd-rw);
  const cross = Math.abs(ws*Math.sin(angle));
  const head = ws*Math.cos(angle);
  setOut("wxCrosswind", ws ? `${fmt(cross,0)} kt` : "—");
  setOut("wxHeadTail", ws ? (head>=0 ? `${fmt(head,0)} kt headwind` : `${fmt(Math.abs(head),0)} kt tailwind`) : "—");

  const spread=num($("wxSpread").value);
  setOut("wxCloudBase", spread ? `${fmt(spread*400,0)} ft AGL` : "—");
  const temp=num($("wxFreezingTemp").value);
  setOut("wxFreezing", temp ? `${fmt(temp/2*1000,0)} ft above reporting level` : "—");
  const psi=num($("wxTirePsi").value);
  setOut("wxHydroplane", psi ? `${fmt(9*Math.sqrt(psi),0)} kt` : "—");

  // Preflight
  const tas=num($("pfTAS").value), course=num($("pfCourse").value), pWindDir=num($("pfWindDir").value), pWindSpeed=num($("pfWindSpeed").value);
  const tri = windTriangle(course,tas,pWindDir,pWindSpeed);
  const gs = num($("pfGSManual").value) || tri.gs;
  const compass = norm360((tri.heading||0) - num($("pfVariation").value) - num($("pfDeviation").value));
  const dist=num($("pfDistance").value), burn=num($("pfFuelBurn").value), fuel=num($("pfFuelBoard").value);
  const legMin = gs>0 ? dist/gs*60 : 0;
  const fuelReq = legMin>0 ? burn*legMin/60 : 0;
  const enduranceMin = burn>0 ? fuel/burn*60 : 0;
  const pivotal = gs>0 ? (gs*gs)/11.3 : 0;
  setOut("pfHeadingGS", tri.heading ? `${fmt(tri.heading,0)}° / ${fmt(gs,0)} kt` : "—");
  setOut("pfCompass", compass ? `${fmt(compass,0)}°` : "—");
  setOut("pfLegTime", minutesToHM(legMin));
  setOut("pfFuelReq", fuelReq ? `${fmt(fuelReq,1)} gal` : "—");
  setOut("pfEndurance", minutesToHM(enduranceMin));
  setOut("pfPivotal", pivotal ? `${fmt(pivotal,0)} ft AGL` : "—");

  // In-flight
  const ifTas=num($("ifTAS").value), ifHeading=num($("ifHeading").value), ifTrack=num($("ifTrack").value), ifGS=num($("ifGS").value);
  setOut("ifActualTAS", ifTas ? `${fmt(ifTas,0)} kt` : "—");
  if(ifTas && ifGS && ifHeading && ifTrack){
    // Rough wind estimate from air vector minus ground vector
    const airX = ifTas*Math.sin(degToRad(ifHeading)), airY = ifTas*Math.cos(degToRad(ifHeading));
    const gX = ifGS*Math.sin(degToRad(ifTrack)), gY = ifGS*Math.cos(degToRad(ifTrack));
    const wX = gX-airX, wY = gY-airY;
    const wSp = Math.sqrt(wX*wX+wY*wY);
    const wTo = norm360(radToDeg(Math.atan2(wX,wY)));
    const wFrom = norm360(wTo+180);
    setOut("ifWind", `${fmt(wSp,0)} kt from ${fmt(wFrom,0)}°`);
  } else setOut("ifWind", "—");
  setOut("ifGroundspeed", ifGS ? `${fmt(ifGS,0)} kt` : "—");
  const fph = num($("ifFuelUsed").value) && num($("ifTimeHours").value) ? num($("ifFuelUsed").value)/num($("ifTimeHours").value) : 0;
  setOut("ifFuelPH", fph ? `${fmt(fph,1)} gph` : "—");
  setOut("ifDistanceOut", num($("ifDistance").value) ? `${fmt(num($("ifDistance").value),1)} NM` : "—");
  const trueAlt = num($("ifIndAlt").value) + (num($("ifOAT").value) - (15 - 2*num($("ifPA").value)/1000)) * 4 * (num($("ifIndAlt").value)/1000);
  setOut("ifTrueAlt", num($("ifIndAlt").value) ? `${fmt(trueAlt,0)} ft` : "—");
  const altLose=num($("ifAltLose").value), descGS=num($("ifDescGS").value);
  const tod = altLose ? altLose/1000*3 : 0;
  const rod = descGS ? descGS*5 : 0;
  setOut("ifTOD", tod ? `${fmt(tod,1)} NM` : "—");
  setOut("ifROD", rod ? `${fmt(rod,0)} fpm` : "—");
  const glide = num($("ifAGL").value) && num($("ifGlideRatio").value) ? (num($("ifAGL").value)*num($("ifGlideRatio").value))/6076 : 0;
  setOut("ifGlide", glide ? `${fmt(glide,1)} NM` : "—");
}

function parseCsv(text){
  const rows=[]; let row=[], cell="", q=false;
  for(let i=0;i<text.length;i++){ const ch=text[i], nx=text[i+1];
    if(ch=='"' && q && nx=='"'){cell+='"'; i++;}
    else if(ch=='"') q=!q;
    else if(ch=="," && !q){row.push(cell); cell="";}
    else if((ch=="\n"||ch=="\r")&&!q){ if(ch=="\r"&&nx=="\n") i++; row.push(cell); if(row.some(x=>x.trim()!="")) rows.push(row); row=[]; cell="";}
    else cell+=ch;
  }
  row.push(cell); if(row.some(x=>x.trim()!="")) rows.push(row); return rows;
}
function clean(h){ return String(h||"").toLowerCase().replace(/[^a-z0-9]/g,""); }
function pick(row,map,names){ for(const n of names){ const i=map[clean(n)]; if(i!==undefined) return row[i]||""; } return ""; }
function parseNum(v){ const n=Number(String(v||"").replace(/[^0-9.-]/g,"")); return isNaN(n)?0:n; }
function importLogCsvText(text, source="CSV"){
  const rows=parseCsv(text); if(rows.length<2){ alert("CSV needs a header row and at least one row."); return; }
  const map={}; rows[0].forEach((h,i)=>map[clean(h)]=i);
  const imported=[];
  for(const row of rows.slice(1)){
    const entry={
      date: pick(row,map,["Date","Flight Date","DateUTC","Start Date"]),
      aircraft: pick(row,map,["Aircraft","Aircraft ID","Tail Number","Tail","Registration"]),
      route: pick(row,map,["Route","FromTo","From/To","Leg","Departure/Destination"]) || `${pick(row,map,["From","Departure","Origin"])}-${pick(row,map,["To","Destination","Arrival"])}`,
      total: parseNum(pick(row,map,["Total Time","Total","Duration","Flight Time","Hobbs"])),
      single: parseNum(pick(row,map,["Single Engine","ASEL","Single"])),
      multi: parseNum(pick(row,map,["Multi Engine","AMEL","Multi"])),
      turbine: parseNum(pick(row,map,["Turbine Time","Turbine"])),
      pic: parseNum(pick(row,map,["PIC","Pilot In Command"])),
      solo: parseNum(pick(row,map,["Solo"])),
      sic: parseNum(pick(row,map,["SIC","Second In Command"])),
      xc: parseNum(pick(row,map,["XC","Cross Country","Cross-Country"])),
      instrument: parseNum(pick(row,map,["Instrument","Actual Instrument","IMC"])),
      simInstrument: parseNum(pick(row,map,["Simulated Instrument","Hood","Sim Instrument"])),
      simulator: parseNum(pick(row,map,["Simulator","Flight Simulator","FTD","ATD"])),
      night: parseNum(pick(row,map,["Night","Night Time"])),
      dualReceived: parseNum(pick(row,map,["Dual Received","Dual Recieved","Dual"])),
      dualGiven: parseNum(pick(row,map,["Dual Given","Instruction Given","CFI"])),
      landDay: parseNum(pick(row,map,["Landings Day","Day Landings","Day Ldg"])),
      landNight: parseNum(pick(row,map,["Landings Night","Night Landings","Night Ldg"])),
      notes: pick(row,map,["Notes","Remarks","Comments"])
    };
    if(entry.date || entry.aircraft || entry.route || entry.total) imported.push(entry);
  }
  data.logbook.push(...imported); save();
  const msg=`Imported ${imported.length} logbook row(s) from ${source}.`;
  if($("foreflightResult")) $("foreflightResult").textContent = msg;
  alert(msg);
}
function setupCsvInput(id, source){
  const el=$(id); if(!el) return;
  el.onchange=e=>{ const file=e.target.files[0]; if(!file) return; const r=new FileReader(); r.onload=()=>importLogCsvText(r.result,source); r.readAsText(file); el.value=""; };
}
setupCsvInput("foreflightImport","ForeFlight");
setupCsvInput("importLogCsv","CSV");

function exportCsv(name, rows){
  const csv=rows.map(r=>r.map(x=>`"${String(x??"").replaceAll('"','""')}"`).join(",")).join("\n");
  download(name,csv,"text/csv");
}
function download(name, content, type){
  const blob=new Blob([content],{type}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name; a.click(); URL.revokeObjectURL(a.href);
}
$("exportJson").onclick=()=>download(`aviation-preflight-backup-${today}.json`,JSON.stringify(data,null,2),"application/json");
$("exportLogCsv").onclick=()=>exportCsv(`logbook-${today}.csv`, [
  ["Date","Aircraft","Route","Total Time","Single Engine","Multi Engine","Turbine Time","PIC","Solo","SIC","XC","Instrument","Simulated Instrument","Simulator","Night","Dual Received","Dual Given","Landings Day","Landings Night","Notes"],
  ...data.logbook.map(l=>[l.date,l.aircraft,l.route,l.total,l.single,l.multi,l.turbine,l.pic,l.solo,l.sic,l.xc,l.instrument,l.simInstrument,l.simulator,l.night,l.dualReceived,l.dualGiven,l.landDay,l.landNight,l.notes])
]);
$("exportApproachCsv").onclick=()=>exportCsv(`approaches-${today}.csv`, [
  ["Date","Airport","Type","Count","Holding","Tracking","Notes"],
  ...data.approaches.map(a=>[a.date,a.airport,a.type,a.count,a.holding,a.tracking,a.notes])
]);
$("importJson").onchange=e=>{ const file=e.target.files[0]; if(!file) return; const r=new FileReader(); r.onload=()=>{data=JSON.parse(r.result); save(); alert("Backup imported.");}; r.readAsText(file); };
$("clearData").onclick=()=>{ if(confirm("Clear all saved app data on this device?")){ data=JSON.parse(JSON.stringify(defaultData)); save(); } };


function setPerfWarning(id, required, runway, bufferPct){
  const el = $(id);
  if(!el) return "UNKNOWN";
  if(!required || !runway){
    el.textContent = "—";
    el.className = "pill";
    return "UNKNOWN";
  }

  const buffered = required * (1 + bufferPct / 100);
  const margin = runway - buffered;
  let status, text;

  if(margin < 0){
    status = "NO-GO";
    text = `NO-GO • Needs ${Math.ceil(buffered)} ft • Short ${Math.ceil(Math.abs(margin))} ft`;
  } else if(margin < runway * 0.10){
    status = "CAUTION";
    text = `CAUTION • Needs ${Math.ceil(buffered)} ft • Margin ${Math.ceil(margin)} ft`;
  } else {
    status = "OK";
    text = `OK • Needs ${Math.ceil(buffered)} ft • Margin ${Math.ceil(margin)} ft`;
  }

  el.textContent = text;
  el.className = "pill " + statusClass(status);
  return status;
}

function calcPerformanceWarnings(){
  const runway = num($("runway_available")?.value);
  const buffer = num($("performance_buffer")?.value);

  const statuses = [
    setPerfWarning("warn_to_normal", num($("to_normal_dist")?.value), runway, buffer),
    setPerfWarning("warn_to_short", num($("to_short_dist")?.value), runway, buffer),
    setPerfWarning("warn_ldg_normal", num($("ldg_normal_dist")?.value), runway, buffer),
    setPerfWarning("warn_ldg_short", num($("ldg_short_dist")?.value), runway, buffer)
  ];

  const overall = $("warn_performance_overall");
  if(!overall) return "UNKNOWN";

  let finalStatus = "UNKNOWN";
  if(statuses.includes("NO-GO")) finalStatus = "NO-GO";
  else if(statuses.includes("CAUTION")) finalStatus = "CAUTION";
  else if(statuses.includes("OK")) finalStatus = "OK";

  overall.textContent = finalStatus === "UNKNOWN" ? "Enter runway and POH performance data" : finalStatus;
  overall.className = "pill " + statusClass(finalStatus);
  return finalStatus;
}


function renderLogbook(){
  $("logList").innerHTML = data.logbook.slice().reverse().slice(0,12).map(l=>`<div class="row"><strong>${l.date} • ${l.aircraft} • ${l.route}</strong><br>TT ${l.total||0} • SEL ${l.single||0} • MEL ${l.multi||0} • PIC ${l.pic||0} • XC ${l.xc||0} • Inst ${l.instrument||0}<br>${l.notes||""}</div>`).join("") || "<p>No logbook entries yet.</p>";
}
function renderNav(){
  $("navList").innerHTML = data.navlog.slice().reverse().slice(0,10).map(n=>`<div class="row"><strong>${n.date} • ${n.legTitle||"Nav Leg"}</strong><br>MC ${n.mc||0}° • MH ${fmt(n.mh||0,0)}° • GS ${fmt(n.gs||0,0)}kt • Fuel Leg ${fmt(n.fuelLeg||0,1)}gal<br>${n.notes||""}</div>`).join("") || "<p>No nav legs saved yet.</p>";
}
function renderDashboard(){
  const sum=(key)=>data.logbook.reduce((a,l)=>a+num(l[key]),0);
  const cur=getCurrencyStatus();
  const imLast=data.imsafe.slice(-1)[0];
  $("dashboardSummary").innerHTML = [
    ["Total Time", fmt(sum("total"),1)],
    ["PIC", fmt(sum("pic"),1)],
    ["Dual Given", fmt(sum("dualGiven"),1)],
    ["XC", fmt(sum("xc"),1)],
    ["Instrument", fmt(sum("instrument"),1)],
    ["Night", fmt(sum("night"),1)],
    ["Currency", cur.status],
    ["Last IMSAFE", imLast ? imLast.status : "None"]
  ].map(([k,v])=>`<div class="summary-box"><span>${k}</span><strong>${v}</strong></div>`).join("");
}


// --- PATCH: guided preflight, weather, location nearest METAR, fuel, trends, and mission helpers ---
function on(id, event, handler){
  const el = $(id);
  if(el) el.addEventListener(event, handler);
}

let guidedStep = 0;
const guidedSteps = [
  ["Step 1 — IMSAFE", "Complete IMSAFE. Alcohol ≤ 8 hours, sleep debt ≥ 15 hours, eating > 6 hours, or any score 1–2 creates a hard stop."],
  ["Step 2 — Weather / NWKRAFT", "Fetch weather, review AviationWeather.gov, and complete NOTAMs, weather, alternates, fuel, and performance notes."],
  ["Step 3 — Performance", "Enter runway available and POH takeoff/landing numbers. Red means runway performance does not support launch."],
  ["Step 4 — Fuel Reality Check", "Enter fuel onboard, taxi, climb, cruise, burn rate, and VFR/IFR reserve."],
  ["Step 5 — Final Decision", "Review the master decision. If red, do not go until mitigated."]
];

function showGuidedStep(){
  const box = $("guidedPreflight");
  if(!box) return;
  box.classList.remove("hidden");
  if($("guidedTitle")) $("guidedTitle").textContent = guidedSteps[guidedStep][0];
  if($("guidedBody")) $("guidedBody").textContent = guidedSteps[guidedStep][1];
}

function calcFuelReality(){
  const type = $("fuelFlightType")?.value || "VFR";
  const fuel = num($("fuelOnBoard")?.value);
  const taxi = num($("taxiFuel")?.value);
  const climb = num($("climbFuel")?.value);
  const cruise = num($("cruiseFuel")?.value);
  const burn = num($("fuelBurnGPH")?.value);
  const reserve = burn ? (type === "IFR" ? burn * 0.75 : burn * 0.5) : 0;
  const remaining = fuel - taxi - climb - cruise - reserve;
  let status = "NOT CHECKED";
  if(fuel || burn) status = remaining < 0 ? "NO-GO" : remaining < Math.max(2, reserve * 0.25) ? "CAUTION" : "GO";

  const box = $("fuelRealityBox");
  if(box){
    box.textContent = status === "NOT CHECKED" ? "NOT CHECKED" : `${status} • Landing fuel after reserve: ${fmt(remaining,1)} gal • Reserve planned: ${fmt(reserve,1)} gal`;
    box.className = "status " + statusClass(status);
  }
  return {status, remaining, reserve};
}

function hardStops(){
  const stops = [];
  const im = evaluateIMSAFE();
  if(im.overall === "NO-GO") stops.push("IMSAFE hard stop detected.");
  if(num($("alcoholHours")?.value) > 0 && num($("alcoholHours")?.value) <= 8) stops.push("Alcohol is 8 hours or less.");
  if(im.sleepDebt >= 15) stops.push("Sleep debt is 15+ hours.");
  if(num($("eatingHours")?.value) > 6) stops.push("More than 6 hours since eating — go get a snack.");
  if(typeof calcPerformanceWarnings === "function" && calcPerformanceWarnings() === "NO-GO") stops.push("Runway/performance NO-GO.");
  const fuel = calcFuelReality();
  if(fuel.status === "NO-GO") stops.push("Fuel reality check NO-GO.");
  const cur = getCurrencyStatus();
  if(($("pfType")?.value === "IFR" || $("fuelFlightType")?.value === "IFR") && cur.status === "NOT CURRENT") stops.push("IFR selected but instrument currency is NOT CURRENT.");
  return stops;
}

function renderHardStops(){
  const out = $("hardStopList"), ack = $("ackRiskBtn");
  if(!out) return;
  const stops = hardStops();
  if(!stops.length){
    out.innerHTML = "<strong>✅ No hard stops detected.</strong>";
    if(ack) ack.classList.add("hidden");
  } else {
    out.innerHTML = "<strong>❌ FLIGHT BLOCKED</strong><ul>" + stops.map(s=>`<li>${s}</li>`).join("") + "</ul>";
    if(ack) ack.classList.remove("hidden");
  }
}

async function fetchWeatherByStation(stationId){
  const id = stationId.trim().toUpperCase();
  const latestUrl = `https://api.weather.gov/stations/${encodeURIComponent(id)}/observations/latest`;
  const res = await fetch(latestUrl, {headers: {"Accept":"application/geo+json"}, cache:"no-store"});
  if(!res.ok) throw new Error(`NWS latest observation failed (${res.status})`);
  const obs = await res.json();
  const p = obs?.properties || {};
  return {
    stationId: id,
    raw: p.rawMessage || "Raw METAR unavailable from this station.",
    text: p.textDescription || "",
    tempC: p.temperature?.value,
    windDir: p.windDirection?.value,
    windSpeedMS: p.windSpeed?.value,
    visibilityM: p.visibility?.value
  };
}

function renderWeatherObservation(obs, out){
  const metarLink = `https://aviationweather.gov/data/metar/?id=${encodeURIComponent(obs.stationId)}`;
  out.innerHTML = `
    <p><strong>Station:</strong> ${obs.stationId}</p>
    <p><strong>METAR / Raw Observation:</strong><br>${obs.raw}</p>
    <p><strong>Decoded quick look:</strong><br>
      ${obs.text ? `Conditions: ${obs.text}<br>` : ""}
      ${obs.tempC !== null && obs.tempC !== undefined ? `Temp: ${Number(obs.tempC).toFixed(1)} °C<br>` : ""}
      ${obs.windDir !== null && obs.windDir !== undefined ? `Wind Direction: ${Math.round(obs.windDir)}°<br>` : ""}
      ${obs.windSpeedMS !== null && obs.windSpeedMS !== undefined ? `Wind Speed: ${Math.round(obs.windSpeedMS * 1.94384)} kt<br>` : ""}
      ${obs.visibilityM !== null && obs.visibilityM !== undefined ? `Visibility: ${(obs.visibilityM / 1609.34).toFixed(1)} SM` : ""}
    </p>
    <p><a href="${metarLink}" target="_blank" rel="noopener">Open ${obs.stationId} on AviationWeather.gov</a></p>
  `;
}

async function fetchAviationWeather(){
  const airport = ($("weatherAirport")?.value || $("pfDepart")?.value || "").trim().toUpperCase();
  const out = $("weatherOutput");
  if(!airport){ alert("Enter an airport/station ID first, like KAFW."); return; }
  if(out) out.innerHTML = `<p>Fetching latest observation for ${airport}...</p>`;

  try{
    const obs = await fetchWeatherByStation(airport);
    if(out) renderWeatherObservation(obs, out);
    data.weather = data.weather || [];
    data.weather.push({date: today, airport: obs.stationId, metar: obs.raw, source:"NWS station latest"});
    pilotRecommendations(obs.raw, "");
    save();
  } catch(err){
    const link = `https://aviationweather.gov/data/metar/?id=${encodeURIComponent(airport)}`;
    if(out){
      out.innerHTML = `<p><strong>Weather fetch failed:</strong> ${err.message}</p>
      <p><a href="${link}" target="_blank" rel="noopener">Open ${airport} on AviationWeather.gov</a></p>
      <p class="hint">Try hosting the app on Netlify/HTTPS if running from a local file.</p>`;
    }
  }
}

function pilotRecommendations(metar="", taf=""){
  const recs = [];
  const text = `${metar} ${taf}`;
  const xwindLimit = num($("personalXwindLimit")?.value) || 15;
  const ceilMin = num($("personalCeilingMin")?.value) || 2000;
  const wind = text.match(/\b(\d{3}|VRB)(\d{2,3})G?(\d{2,3})?KT\b/);
  if(wind){
    const speed = num(wind[2]), gust = num(wind[3]);
    if(gust >= xwindLimit) recs.push(`Gusts near/above personal wind limit (${gust} kt vs ${xwindLimit} kt).`);
    else if(speed >= xwindLimit) recs.push(`Wind speed near/above personal limit (${speed} kt vs ${xwindLimit} kt).`);
  }
  const ceilings = [...text.matchAll(/\b(BKN|OVC)(\d{3})\b/g)].map(m=>num(m[2])*100);
  if(ceilings.length && Math.min(...ceilings) < ceilMin) recs.push(`Ceiling below your personal minimum (${Math.min(...ceilings)} ft vs ${ceilMin} ft).`);
  if(/TS|CB|GR|FZ|SN|PL/.test(text)) recs.push("Convective/freezing/winter weather indicator found. Review full briefing.");
  if(typeof calcPerformanceWarnings === "function" && calcPerformanceWarnings() === "NO-GO") recs.push("Performance warning is red. Reduce weight, wait for cooler temps, change runway, or do not go.");
  if(calcFuelReality().status !== "GO") recs.push("Fuel planning is not green. Add fuel, add stop, or reduce mission.");
  if(!recs.length) recs.push("No obvious automated flags found. Still complete a full official briefing.");
  const out = $("pilotRecommendations");
  if(out) out.innerHTML = "<strong>Pilot Brain Recommendations</strong><ul>" + recs.map(r=>`<li>${r}</li>`).join("") + "</ul>";
}

async function fetchNearestObservation(lat, lon){
  const stationUrl = `https://api.weather.gov/points/${lat.toFixed(4)},${lon.toFixed(4)}/stations`;
  const stationRes = await fetch(stationUrl, {headers: {"Accept":"application/geo+json"}, cache:"no-store"});
  if(!stationRes.ok) throw new Error(`Nearest station request failed (${stationRes.status})`);
  const stationData = await stationRes.json();
  const stations = stationData?.features || [];
  if(!stations.length) throw new Error("No nearby weather observation stations found.");
  const station = stations[0];
  const stationId = station?.properties?.stationIdentifier || station?.properties?.stationId;
  const stationName = station?.properties?.name || "Nearest station";
  if(!stationId) throw new Error("Nearest station did not include an ID.");

  const obs = await fetchWeatherByStation(stationId);
  return {...obs, stationName};
}

function useLocation(){
  const out = $("locationOutput");
  if(!out) return;
  if(!navigator.geolocation){
    out.innerHTML = "Geolocation is not supported by this browser.";
    return;
  }

  out.innerHTML = `<p>Requesting location permission...</p>
  <p class="hint">GPS usually requires HTTPS. If this fails locally, host it on Netlify and try again.</p>`;

  navigator.geolocation.getCurrentPosition(async pos => {
    const {latitude, longitude} = pos.coords;
    if($("sunLat")) $("sunLat").value = latitude.toFixed(5);
    if($("sunLon")) $("sunLon").value = longitude.toFixed(5);
    if($("sunDate") && !$("sunDate").value) $("sunDate").value = today;
    if($("sunHour")) $("sunHour").value = new Date().getUTCHours();
    calcSunAngle();
    out.innerHTML = `<p><strong>Location captured:</strong><br>Lat ${latitude.toFixed(5)}, Lon ${longitude.toFixed(5)}</p><p>Finding nearest METAR...</p>`;
    try{
      const obs = await fetchNearestObservation(latitude, longitude);
      out.innerHTML = `<p><strong>Location captured:</strong><br>Lat ${latitude.toFixed(5)}, Lon ${longitude.toFixed(5)}</p>
        <p><strong>Nearest station:</strong> ${obs.stationId} — ${obs.stationName || ""}</p>`;
      renderWeatherObservation(obs, out);
      data.weather = data.weather || [];
      data.weather.push({date: today, airport: obs.stationId, metar: obs.raw, source:"Nearest by GPS"});
      save();
    } catch(err){
      out.innerHTML = `<p><strong>Location captured:</strong><br>Lat ${latitude.toFixed(5)}, Lon ${longitude.toFixed(5)}</p>
      <p><strong>Nearest METAR lookup failed:</strong> ${err.message}</p>
      <p class="hint">Use Auto Weather Pull with an airport/station ID as backup.</p>`;
    }
  }, err => {
    let reason = err.message || "Location unavailable.";
    if(location.protocol === "file:") reason += " GPS is often blocked from local files. Host it on Netlify/HTTPS.";
    out.innerHTML = `<strong>Location unavailable:</strong> ${reason}`;
  }, {enableHighAccuracy:true, timeout:15000, maximumAge:60000});
}

function renderTrends(){
  const out = $("trendOutput"); if(!out) return;
  const recent = (data.imsafe || []).slice(-7);
  if(!recent.length){ out.textContent = "No trend data yet."; return; }
  const caution = recent.filter(x=>x.status==="CAUTION").length;
  const nogo = recent.filter(x=>x.status==="NO-GO").length;
  const avgSleepDebt = recent.reduce((a,x)=>a+num(x.sleepDebt),0)/recent.length;
  out.innerHTML = `<p><strong>Last ${recent.length} IMSAFE checks:</strong> ${caution} caution, ${nogo} no-go.</p>
  <p><strong>Average sleep debt:</strong> ${fmt(avgSleepDebt,1)} hrs</p>`;
}

function logThisFlightFromNav(){
  const n = calcNav();
  const hours = n.gs > 0 && n.dist > 0 ? n.dist/n.gs : 0;
  data.logbook.push({
    date: today, aircraft: $("pfAircraft")?.value || "",
    route: n.legTitle || `${$("pfDepart")?.value || ""}-${$("pfDest")?.value || ""}`,
    total: Number(hours.toFixed(1)), single: Number(hours.toFixed(1)), multi: 0, turbine: 0,
    pic: Number(hours.toFixed(1)), solo: 0, sic: 0, xc: n.dist >= 50 ? Number(hours.toFixed(1)) : 0,
    instrument: 0, simInstrument: 0, simulator: 0, night: 0, dualReceived: 0, dualGiven: 0, landDay: 1, landNight: 0,
    notes: `Auto-created from Nav Log. Fuel leg ${fmt(n.fuelLeg,1)} gal.`
  });
  save();
  alert("Flight logged from Nav Log.");
}

function calcMission(){
  const start = $("missionStart")?.value;
  let text = "Set rotation start date.", cls = "";
  if(start){
    const day = Math.floor((new Date(today+"T00:00:00") - new Date(start+"T00:00:00"))/86400000)+1;
    const len = num($("missionLength")?.value) || 30;
    if(day >= 1 && day <= len){ text = `Day ${day} of ${len} on rotation.`; cls = day > len*0.75 ? "caution" : "go"; }
    else if(day > len){ text = `Rotation work block complete. ${day-len} day(s) past rotation.`; cls = "caution"; }
    else text = `Rotation starts in ${Math.abs(day-1)} day(s).`;
  }
  const box = $("missionStatus");
  if(box){ box.textContent = text; box.className = "status " + cls; }
  return text;
}

function renderMission(){
  const list = $("missionList");
  if(list) list.innerHTML = (data.mission || []).slice().reverse().slice(0,10).map(m=>`<div class="row"><strong>${m.date} • ${m.status}</strong><br>Duty: ${m.dutyStart||"—"}-${m.dutyEnd||"—"} • Wake: ${m.wake||"—"}<br>${m.notes||""}</div>`).join("") || "<p>No mission days saved yet.</p>";
  calcMission();
}


function perfAdjusted(required){
  if(!required) return 0;
  let adjusted = required;
  const fieldElev = num($("perf_field_elevation")?.value);
  const temp = num($("perf_temperature")?.value);
  const altimeter = num($("perf_altimeter")?.value) || 29.92;
  const weight = num($("perf_aircraft_weight")?.value);
  const max = num($("perf_max_gross")?.value);
  const wind = num($("perf_wind_component")?.value);
  const cond = $("perf_runway_condition")?.value || "dry";
  const pressureAlt = fieldElev + (29.92 - altimeter) * 1000;
  const isa = 15 - (2 * pressureAlt/1000);
  const densityAlt = pressureAlt + 120 * (temp - isa);

  if(densityAlt > 3000) adjusted *= 1 + Math.min(0.30, (densityAlt - 3000)/10000);
  if(weight && max && weight > max*0.9) adjusted *= 1.05;
  if(wind < 0) adjusted *= 1 + Math.min(0.30, Math.abs(wind)*0.03);
  if(wind > 0) adjusted *= Math.max(0.80, 1 - wind*0.01);
  if(cond === "wet") adjusted *= 1.15;
  if(cond === "soft") adjusted *= 1.25;
  return adjusted;
}

function perfWarn(id, required){
  const el=$(id), runway=num($("perf_runway_available")?.value), buffer=num($("perf_buffer")?.value);
  if(!el) return "UNKNOWN";
  if(!required || !runway){ el.textContent="—"; el.className="pill"; return "UNKNOWN"; }
  const needed = required * (1 + buffer/100);
  const margin = runway - needed;
  let status = margin < 0 ? "NO-GO" : margin < runway*0.10 ? "CAUTION" : "OK";
  el.textContent = `${status} • Needs ${Math.ceil(needed)} ft • Margin ${Math.ceil(margin)} ft`;
  el.className = "pill " + statusClass(status);
  return status;
}

function calcPerformancePage(){
  const fieldElev = num($("perf_field_elevation")?.value);
  const altimeter = num($("perf_altimeter")?.value) || 29.92;
  const temp = num($("perf_temperature")?.value);
  const pa = fieldElev + (29.92 - altimeter) * 1000;
  const isa = 15 - (2*pa/1000);
  const da = pa + 120*(temp - isa);
  if($("perf_pressure_altitude")) $("perf_pressure_altitude").textContent = (fieldElev || altimeter) ? `${fmt(pa,0)} ft` : "—";
  if($("perf_density_altitude")) $("perf_density_altitude").textContent = (fieldElev || temp) ? `${fmt(da,0)} ft` : "—";

  const adjToNorm = perfAdjusted(num($("perf_to_normal_dist")?.value));
  const adjToShort = perfAdjusted(num($("perf_to_short_dist")?.value));
  const adjLdgNorm = perfAdjusted(num($("perf_ldg_normal_dist")?.value));
  const adjLdgShort = perfAdjusted(num($("perf_ldg_short_dist")?.value));

  setOut("perf_adj_to_normal", adjToNorm ? `${fmt(adjToNorm,0)} ft` : "");
  setOut("perf_adj_to_short", adjToShort ? `${fmt(adjToShort,0)} ft` : "");
  setOut("perf_adj_ldg_normal", adjLdgNorm ? `${fmt(adjLdgNorm,0)} ft` : "");
  setOut("perf_adj_ldg_short", adjLdgShort ? `${fmt(adjLdgShort,0)} ft` : "");

  const statuses = [
    perfWarn("perf_warn_to_normal", adjToNorm),
    perfWarn("perf_warn_to_short", adjToShort),
    perfWarn("perf_warn_ldg_normal", adjLdgNorm),
    perfWarn("perf_warn_ldg_short", adjLdgShort)
  ];
  const overall = $("perf_warn_overall");
  if(overall){
    let final = statuses.includes("NO-GO") ? "NO-GO" : statuses.includes("CAUTION") ? "CAUTION" : statuses.includes("OK") ? "OK" : "UNKNOWN";
    overall.textContent = final === "UNKNOWN" ? "Enter runway and performance data" : final;
    overall.className = "pill " + statusClass(final);
  }
}


// SunCalc-style solar position math based on the public SunCalc library approach.
function sunCalcPosition(date, lat, lng){
  const rad = Math.PI / 180;
  const dayMs = 1000 * 60 * 60 * 24;
  const J1970 = 2440588;
  const J2000 = 2451545;
  const toJulian = d => d.valueOf() / dayMs - 0.5 + J1970;
  const toDays = d => toJulian(d) - J2000;
  const rightAscension = (l, b) => Math.atan2(Math.sin(l) * Math.cos(rad * 23.4397) - Math.tan(b) * Math.sin(rad * 23.4397), Math.cos(l));
  const declination = (l, b) => Math.asin(Math.sin(b) * Math.cos(rad * 23.4397) + Math.cos(b) * Math.sin(rad * 23.4397) * Math.sin(l));
  const azimuth = (H, phi, dec) => Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi));
  const altitude = (H, phi, dec) => Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
  const siderealTime = (d, lw) => rad * (280.16 + 360.9856235 * d) - lw;
  const solarMeanAnomaly = d => rad * (357.5291 + 0.98560028 * d);
  const eclipticLongitude = M => {
    const C = rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
    const P = rad * 102.9372;
    return M + C + P + Math.PI;
  };
  const sunCoords = d => {
    const M = solarMeanAnomaly(d);
    const L = eclipticLongitude(M);
    return {dec: declination(L, 0), ra: rightAscension(L, 0)};
  };

  const lw = rad * -lng;
  const phi = rad * lat;
  const d = toDays(date);
  const c = sunCoords(d);
  const H = siderealTime(d, lw) - c.ra;

  // SunCalc azimuth is measured from south westward. Convert to compass bearing from north clockwise.
  const altitudeRad = altitude(H, phi, c.dec);
  const sunCalcAzRad = azimuth(H, phi, c.dec);
  const compassAz = ((sunCalcAzRad / rad + 180) + 180) % 360;

  return {
    altitude: altitudeRad / rad,
    azimuth: compassAz
  };
}

function calcSunAngle(){
  const lat = num($("sunLat")?.value);
  const lon = num($("sunLon")?.value);
  const dateStr = $("sunDate")?.value || today;
  let hour = num($("sunHour")?.value);
  if($("sunHour") && $("sunHour").value === "") { hour = new Date().getUTCHours(); $("sunHour").value = hour; }

  setOut("sunHourOut", `${String(hour).padStart(2,"0")}:00 UTC`);

  if(!lat && !lon){
    setOut("sunAngleOut", "Enter or capture lat/lon");
    setOut("sunAzimuthOut", "—");
    setOut("sunCurrentOut", "—");
    setOut("sunStatusOut", "Location needed");
    return;
  }

  const selectedDate = new Date(`${dateStr}T${String(hour).padStart(2,"0")}:00:00Z`);
  const selected = sunCalcPosition(selectedDate, lat, lon);
  const current = sunCalcPosition(new Date(), lat, lon);

  setOut("sunAngleOut", `${fmt(selected.altitude,1)}°`);
  setOut("sunAzimuthOut", `${fmt(selected.azimuth,0)}°`);
  setOut("sunCurrentOut", `${fmt(current.altitude,1)}° alt / ${fmt(current.azimuth,0)}° az`);
  setOut("sunStatusOut", selected.altitude > 10 ? "Sun above horizon" : selected.altitude > 0 ? "Low sun angle" : "Sun below horizon");
}


function setupSunAngleControls(){
  const ids = ["sunHour","sunDate","sunLat","sunLon"];
  ids.forEach(id => {
    const el = $(id);
    if(!el || el.dataset.sunBound) return;
    el.dataset.sunBound = "true";
    ["input","change","keyup","mouseup","touchend"].forEach(evt => {
      el.addEventListener(evt, () => {
        calcSunAngle();
        if(id === "sunHour"){
          const out = $("sunHourOut");
          if(out) out.value = `${String(num(el.value)).padStart(2,"0")}:00 UTC`;
        }
      });
    });
  });

  const btn = $("recalcSunAngle");
  if(btn && !btn.dataset.sunBound){
    btn.dataset.sunBound = "true";
    btn.addEventListener("click", () => {
      calcSunAngle();
      const target = $("sunAngleOut");
      if(target) target.scrollIntoView({behavior:"smooth", block:"center"});
    });
  }

  // Force an initial visible update after the DOM is ready.
  setTimeout(calcSunAngle, 250);
}

function buildPrintSheet(){
  const cur = getCurrencyStatus();
  const im = evaluateIMSAFE();
  const perf = $("perf_warn_overall")?.textContent || "Not checked";
  const fuel = $("fuelRealityBox")?.textContent || "Not checked";
  const weather = $("weatherOutput")?.innerText || "No weather loaded";
  const nwk = {
    notams: $("nwk_notams")?.value || "",
    weather: $("nwk_weather")?.value || "",
    atc: $("atc_utc_time")?.value || "",
    alt: $("nwk_alternates")?.value || "",
    fuel: $("nwk_fuel")?.value || "",
    perf: $("performanceNotes")?.value || $("nwk_takeoff")?.value || ""
  };
  const html = `
    <h2>Operations Preflight Sheet</h2>
    <p><strong>Date:</strong> ${$("pfDate")?.value || today}</p>
    <p><strong>Aircraft:</strong> ${$("pfAircraft")?.value || ""}</p>
    <p><strong>Route:</strong> ${$("pfDepart")?.value || ""} → ${$("pfDest")?.value || ""}</p>
    <hr>
    <h3>Master Decision</h3><p>${$("masterStatus")?.textContent || ""} — ${$("masterReason")?.textContent || ""}</p>
    <h3>IMSAFE</h3><p>${im.overall}</p>
    <h3>Weather</h3><pre>${weather}</pre>
    <h3>NWKRAFT</h3>
    <p><strong>NOTAMs:</strong> ${nwk.notams}</p>
    <p><strong>Weather:</strong> ${nwk.weather}</p>
    <p><strong>ATC UTC checked:</strong> ${nwk.atc}</p>
    <p><strong>Alternate/Airspace:</strong> ${nwk.alt}</p>
    <p><strong>Fuel:</strong> ${nwk.fuel}</p>
    <h3>Performance</h3><p>${perf}</p>
    <h3>Fuel Reality</h3><p>${fuel}</p>
    <h3>Currency</h3><p>${cur.status} • ${cur.approaches} approaches • Expires ${cur.expires || "N/A"}</p>
    <h3>Mission / Sun</h3><p>${$("missionStatus")?.textContent || ""} • Sun altitude: ${$("sunAngleOut")?.value || ""} • Sun azimuth: ${$("sunAzimuthOut")?.value || ""} • Current: ${$("sunCurrentOut")?.value || ""}</p>
  `;
  const out = $("printSheet");
  if(out){ out.innerHTML = html; out.scrollIntoView({behavior:"smooth"}); }
}

function navigateSection(current, dir){
  const order = ["dashboard","imsafe","nwkraft","performance","logbook","currency","navlog","e6b","mission","data"];
  let i = order.indexOf(current);
  if(i < 0) return;
  i = Math.max(0, Math.min(order.length-1, i + dir));
  const next = order[i];
  document.querySelectorAll(".tab,.page").forEach(x=>x.classList.remove("active"));
  document.querySelector(`.tab[data-tab="${next}"]`)?.classList.add("active");
  $(next)?.classList.add("active");
  window.scrollTo({top:0, behavior:"smooth"});
}

function renderAll(){
  evaluateIMSAFE(); renderCurrency(); renderLogbook(); renderNav(); renderMission(); renderDashboard(); renderTrends(); calcNav(); calcE6B(); calcPerformanceWarnings(); calcPerformancePage(); calcFuelReality(); calcSunAngle(); renderHardStops(); calcMission(); masterDecision();
}

window.addEventListener("beforeinstallprompt", (e)=>{ e.preventDefault(); deferredPrompt=e; $("installBtn").classList.remove("hidden"); });
$("installBtn").onclick=async()=>{ if(deferredPrompt){ deferredPrompt.prompt(); deferredPrompt=null; } };
if("serviceWorker" in navigator){ navigator.serviceWorker.register("sw.js").catch(()=>{}); }


on("startPreflightMode", "click", () => { guidedStep = 0; showGuidedStep(); $("guidedPreflight")?.scrollIntoView({behavior:"smooth", block:"start"}); });
on("guidedNext", "click", () => { guidedStep = Math.min(guidedSteps.length-1, guidedStep+1); showGuidedStep(); });
on("guidedPrev", "click", () => { guidedStep = Math.max(0, guidedStep-1); showGuidedStep(); });
on("ackRiskBtn", "click", () => { data.hardStops = []; save(); alert("Risk acknowledged. Recheck and mitigate before flight."); });
on("fetchWeather", "click", fetchAviationWeather);
on("useLocation", "click", useLocation);
on("logThisFlight", "click", logThisFlightFromNav);
on("saveMission", "click", () => {
  const status = calcMission();
  data.mission = data.mission || [];
  data.mission.push({date:today, start:$("missionStart")?.value, length:num($("missionLength")?.value), daysOff:num($("missionDaysOff")?.value), wake:$("missionWake")?.value, dutyStart:$("missionDutyStart")?.value, dutyEnd:$("missionDutyEnd")?.value, notes:$("missionNotes")?.value, status});
  save();
});


on("stampAtcUtc", "click", () => { if($("atc_utc_time")) $("atc_utc_time").value = new Date().toISOString().slice(0,16).replace("T"," ") + " UTC"; });
on("buildPrintSheet", "click", buildPrintSheet);
document.querySelectorAll(".next-section").forEach(b=>b.addEventListener("click",()=>navigateSection(b.dataset.current,1)));
document.querySelectorAll(".prev-section").forEach(b=>b.addEventListener("click",()=>navigateSection(b.dataset.current,-1)));
if($("sunDate")) $("sunDate").value = today;

renderAll();
setupSunAngleControls();
