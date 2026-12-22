const $ = (id) => document.getElementById(id);
const SAVE_KEY = "roadToTheOche_v02";
const OLD_SAVE_KEY = "roadToTheOche_v01";
let state = null;
let selectedGender = "m";
let toastTimer;

function freshState(name, gender) {
  return {
    name, gender, day: 1, money: GAME_DATA.startingMoney, stress: GAME_DATA.startingStress,
    points: 0, average: GAME_DATA.startingAverage, scoring: 35, checkout: 25, consistency: 30,
    levels: { scoring: 1, checkout: 1, consistency: 1 }, hoursUsed: 0, activities: [],
    tournaments: 0, wins: 0, prizeMoney: 0, workDays: 0, rank: "Hobbyspieler",
    rankingPoints: 0, tier: 0, sponsor: null, qualificationWins: 0
  };
}
function saveGame(silent=false) {
  if (!state) return;
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  if (!silent) toast("Spielstand gespeichert.");
}
function loadGame() {
  try {
    let raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      const old = localStorage.getItem(OLD_SAVE_KEY);
      if (old) {
        const previous = JSON.parse(old);
        previous.rankingPoints = previous.rankingPoints || previous.wins * 3;
        previous.tier = previous.tier || 0;
        previous.sponsor = previous.sponsor || null;
        previous.qualificationWins = previous.qualificationWins || 0;
        raw = JSON.stringify(previous);
      }
    }
    if (!raw) return null;
    const s = JSON.parse(raw);
    s.rankingPoints ??= 0; s.tier ??= 0; s.sponsor ??= null; s.qualificationWins ??= 0;
    s.levels ??= {scoring:1,checkout:1,consistency:1};
    return s;
  } catch(e) { return null; }
}
function toast(message) {
  const el = $("toast"); if (!el) return;
  el.textContent = message; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2500);
}
function showModal(title, text, icon="🎯") {
  $("modalTitle").textContent = title; $("modalText").textContent = text; $("modalIcon").textContent = icon;
  $("resultModal").classList.remove("hidden");
}
function closeModal() { $("resultModal").classList.add("hidden"); }
function showSetup() { $("setupScreen").classList.remove("hidden"); $("gameContent").classList.add("hidden"); }
function startGame() {
  const name = $("playerName").value.trim() || "Alex";
  state = freshState(name, selectedGender);
  $("setupScreen").classList.add("hidden"); $("gameContent").classList.remove("hidden");
  saveGame(true); render(); toast("Deine Karriere hat begonnen!");
}
function setTab(tab) {
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === tab));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  const titles = {dashboard:"Karriereübersicht",training:"Training",tournaments:"Turniere",life:"Privatleben & Beruf",skills:"Skilltree",career:"Karriere"};
  $("pageTitle").textContent = titles[tab] || "Road to the Oche";
}
function averageStressPenalty() { return Math.max(0, state.stress - 30) * 0.12; }
function updateRank() {
  if (state.tier >= 3) state.rank = "Profi";
  else if (state.tier === 2) state.rank = "Nationaler Spieler";
  else if (state.tier === 1) state.rank = "Regionaler Spieler";
  else if (state.average >= 50) state.rank = "Lokaler Spieler";
  else state.rank = "Hobbyspieler";
}
function addActivity(key) {
  if (!state) return;
  const act = GAME_DATA.activities[key];
  if (!act) return;
  if (state.hoursUsed + act.hours > GAME_DATA.hoursPerDay) {
    toast("Dafür hast du heute nicht mehr genug Zeit."); return;
  }
  state.hoursUsed += act.hours;
  if (key === "train") {
    const gain = Math.max(0.5, (state.scoring * 0.025) + (Math.random() * 0.6));
    state.average = Math.min(120, state.average + gain);
    state.scoring = Math.min(100, state.scoring + 1);
    state.stress = Math.min(100, state.stress + 7);
    let extra = "";
    if (Math.random() < 0.65) { state.points += 1; extra = " Du hast 1 Skillpunkt erhalten."; }
    showModal("Training abgeschlossen", `Dein Training war erfolgreich. Dein Average steigt um ${gain.toFixed(2)} Punkte.${extra} Dein Stress steigt etwas.`, "🎯");
  } else if (key === "work") {
    state.money += GAME_DATA.workPay; state.workDays++;
    state.stress = Math.min(100, state.stress + 9);
    showModal("Arbeitstag geschafft", `Du hast 8 Stunden gearbeitet und € ${GAME_DATA.workPay} verdient.`, "💼");
  } else if (key === "relax") {
    state.stress = Math.max(0, state.stress - 15);
    showModal("Zeit für dich", "Du hast dir eine Pause gegönnt. Dein Stress sinkt um 15 Punkte.", "🛋️");
  } else if (key === "tournament") playTournament();
  state.activities.push({name:act.name, hours:act.hours, icon:act.icon});
  updateRank(); saveGame(true); render();
}
function playTournament() {
  state.tournaments++;
  const effective = state.average + state.checkout * .12 + state.consistency * .08 - averageStressPenalty();
  const chance = Math.max(8, Math.min(90, 30 + effective * .48));
  const won = Math.random() * 100 < chance;
  if (won) {
    const prize = Math.random() < .35 ? 35 : GAME_DATA.localPrize;
    state.money += prize; state.prizeMoney += prize; state.wins++; state.points += 2;
    state.rankingPoints += 5;
    let sponsorBonus = 0;
    if (state.sponsor) {
      const offer = GAME_DATA.sponsors.find(s => s.name === state.sponsor);
      if (offer) { sponsorBonus = offer.bonus; state.money += sponsorBonus; state.prizeMoney += sponsorBonus; }
    }
    showModal("Turniersieg! 🏆", `Starke Leistung, ${state.name}! Du erhältst € ${prize} Preisgeld und 5 Ranglistenpunkte.${sponsorBonus ? ` Dein Sponsor zahlt zusätzlich € ${sponsorBonus}.` : ""} Dazu bekommst du 2 Skillpunkte.`, "🏆");
  } else {
    state.points += 1; state.rankingPoints += 1;
    showModal("Turnier beendet", "Diesmal hat es noch nicht für den Sieg gereicht. Du erhältst 1 Skillpunkt und 1 Ranglistenpunkt.", "🎯");
  }
  state.stress = Math.min(100, state.stress + 13);
  checkSponsorOffer();
}
function qualificationRequirements() {
  if (state.tier === 0) return {average:50, points:10, label:"Regionaltour-Qualifikation"};
  if (state.tier === 1) return {average:65, points:30, label:"Nationaltour-Qualifikation"};
  return {average:80, points:60, label:"Pro-Tour-Qualifikation"};
}
function playQualification() {
  if (state.tier >= 3) { toast("Du bist bereits Profi!"); return; }
  const req = qualificationRequirements();
  if (state.average < req.average || state.rankingPoints < req.points) { toast("Die Voraussetzungen sind noch nicht erfüllt."); return; }
  if (state.hoursUsed + 6 > GAME_DATA.hoursPerDay) { toast("Du hast heute nicht mehr genug Zeit."); return; }
  state.hoursUsed += 6;
  const strength = state.average + state.checkout*.10 + state.consistency*.08 - averageStressPenalty();
  const threshold = [58,72,86][state.tier];
  const chance = Math.max(15,Math.min(90, 35 + (strength-threshold)*2.1));
  if (Math.random()*100 < chance) {
    state.tier++;
    state.rankingPoints = Math.max(0, state.rankingPoints - req.points);
    state.money += [150,400,1000][state.tier-1];
    updateRank();
    showModal("Qualifikation geschafft! 🏆", `Glückwunsch! Du steigst auf: ${GAME_DATA.tiers[state.tier].name}. Du erhältst ein Aufstiegsbonus von € ${[150,400,1000][state.tier-1]}.`, "🚀");
  } else {
    state.rankingPoints += 2;
    showModal("Knapp gescheitert", "Diesmal hat es noch nicht gereicht. Du sammelst trotzdem 2 Ranglistenpunkte. Trainiere weiter und versuche es erneut.", "🎯");
  }
  state.stress = Math.min(100,state.stress+18);
  state.activities.push({name:req.label, hours:6, icon:"📈"});
  updateRank(); saveGame(true); render();
}
function checkSponsorOffer() {
  if (state.sponsor) return;
  const eligible = GAME_DATA.sponsors.filter(s => state.average >= s.average && state.wins >= s.wins);
  if (eligible.length) {
    const offer = eligible[eligible.length-1];
    $("sponsorText").textContent = `Du hast ein Angebot von ${offer.name} erhalten.`;
    $("sponsorOffer").innerHTML = `<div class="sponsor-contract"><b>${offer.name}</b><small>${offer.description}</small><button class="secondary-btn" id="acceptSponsor">Vertrag annehmen</button></div>`;
    $("acceptSponsor").addEventListener("click", () => {
      state.sponsor = offer.name; saveGame(true); render(); toast(`Sponsor ${offer.name} verpflichtet!`);
    });
  }
}
function endDay() {
  if (!state) return;
  if (state.hoursUsed === 0) { toast("Mach erst mindestens eine Aktivität, bevor du den Tag beendest."); return; }
  state.money -= GAME_DATA.dailyCost;
  const used = state.hoursUsed;
  state.day++; state.hoursUsed = 0; state.activities = [];
  state.stress = Math.max(0, state.stress - 8);
  if (state.money < 0) state.stress = Math.min(100, state.stress + 5);
  saveGame(true); render();
  showModal("Ein neuer Tag beginnt", `Du hast ${used} Stunden genutzt. € ${GAME_DATA.dailyCost} Lebenshaltungskosten wurden abgezogen.`, "🌅");
}
function buySkill(skill) {
  if (state.points < 2) { toast("Du brauchst 2 Skillpunkte für ein Upgrade."); return; }
  if (state.levels[skill] >= 10) { toast("Dieses Talent ist bereits auf dem höchsten Level."); return; }
  state.points -= 2; state.levels[skill]++;
  if (skill === "scoring") { state.scoring = Math.min(100,state.scoring+5); state.average += 1.5; }
  if (skill === "checkout") state.checkout = Math.min(100,state.checkout+7);
  if (skill === "consistency") { state.consistency = Math.min(100,state.consistency+7); state.stress = Math.max(0,state.stress-2); }
  updateRank(); saveGame(true); render(); toast("Skill verbessert!");
}
function renderCareer() {
  const tier = GAME_DATA.tiers[state.tier];
  $("careerTier").textContent = tier.name;
  $("careerDescription").textContent = state.tier === 3 ? "Du hast den Sprung in den Profibereich geschafft!" : "Dein nächstes Ziel: " + tier.next + ".";
  $("rankingPoints").textContent = state.rankingPoints;
  $("rankingPlace").textContent = state.rankingPoints >= 60 ? "#12" : state.rankingPoints >= 30 ? "#48" : state.rankingPoints >= 10 ? "#126" : "Noch ohne Platz";
  if (state.tier >= 3) {
    $("nextTierTitle").textContent = "Profi-Karriere erreicht";
    $("qualificationStatus").textContent = "Geschafft";
    $("qualificationRequirements").textContent = "Du bist auf der Pro Tour. Jetzt beginnt der Kampf um Titel und Preisgeld.";
    $("qualificationBar").style.width = "100%"; $("qualifyBtn").disabled = true; $("qualifyBtn").textContent = "Du bist Profi!";
  } else {
    const req = qualificationRequirements();
    $("nextTierTitle").textContent = req.label;
    const avgPct = Math.min(100,state.average/req.average*100);
    const pointsPct = Math.min(100,state.rankingPoints/req.points*100);
    $("qualificationBar").style.width = `${Math.min(avgPct,pointsPct)}%`;
    const ready = state.average >= req.average && state.rankingPoints >= req.points;
    $("qualificationStatus").textContent = ready ? "Bereit" : "Noch nicht bereit";
    $("qualificationRequirements").textContent = `Benötigt: Average ${req.average} und ${req.points} Ranglistenpunkte. Aktuell: ${state.average.toFixed(1)} Average und ${state.rankingPoints} Punkte.`;
    $("qualifyBtn").disabled = !ready || state.hoursUsed + 6 > GAME_DATA.hoursPerDay;
    $("qualifyBtn").textContent = ready ? "Qualifikation spielen · 6 Std." : "Voraussetzungen erfüllen";
  }
  const sponsor = GAME_DATA.sponsors.find(s => s.name === state.sponsor);
  $("sponsorText").textContent = sponsor ? `Aktiver Sponsor: ${sponsor.name}. ${sponsor.description}.` : "Noch kein Sponsor. Erreiche die Voraussetzungen, um ein Angebot zu erhalten.";
  if (!sponsor && $("sponsorOffer").innerHTML.includes("acceptSponsor") === false) $("sponsorOffer").innerHTML = "";
  if (sponsor) $("sponsorOffer").innerHTML = `<div class="sponsor-contract"><b>Vertrag aktiv: ${sponsor.name}</b><small>${sponsor.description}</small></div>`;
}
function render() {
  if (!state) return;
  const dayNames = ["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"];
  $("dateLabel").textContent = `${dayNames[(state.day-1)%7].toUpperCase()} · TAG ${state.day}`;
  $("dayTop").textContent = `Tag ${state.day}`;
  $("moneyTop").textContent = `€ ${state.money}`;
  $("lifeMoney").textContent = `€ ${state.money}`;
  $("sideName").textContent = state.name;
  $("sideRank").textContent = state.rank;
  $("sideAvatar").textContent = state.gender === "f" ? "👩" : "👨";
  $("welcomeTitle").textContent = `Willkommen, ${state.name}!`;
  $("avgValue").textContent = state.average.toFixed(2);
  $("pointsValue").textContent = state.points;
  $("skillPointsBanner").textContent = `${state.points} Skillpunkte`;
  $("stressValue").textContent = state.stress;
  $("stressBar").style.width = `${state.stress}%`;
  $("stressBar").style.background = state.stress > 70 ? "linear-gradient(90deg,#e5a34d,#ff7777)" : "linear-gradient(90deg,#5b8cff,#51d5d0)";
  $("formValue").textContent = state.stress > 70 ? "Angespannt" : state.stress > 40 ? "Belastet" : "Solide";
  $("hoursLeft").textContent = GAME_DATA.hoursPerDay - state.hoursUsed;
  $("hoursTag").textContent = `${GAME_DATA.hoursPerDay-state.hoursUsed} Std. frei`;
  $("timeBar").style.width = `${state.hoursUsed/GAME_DATA.hoursPerDay*100}%`;
  $("activityList").innerHTML = state.activities.length ? state.activities.map(a=>`<div class="activity-row"><span>${a.icon} ${a.name}</span><span>${a.hours} Std.</span></div>`).join("") : `<div class="empty-state">Noch keine Aktivitäten geplant. Starte deinen Tag!</div>`;
  $("scoringVal").textContent = Math.round(state.scoring); $("scoringBar").style.width = `${state.scoring}%`;
  $("checkoutVal").textContent = Math.round(state.checkout); $("checkoutBar").style.width = `${state.checkout}%`;
  $("consistencyVal").textContent = Math.round(state.consistency); $("consistencyBar").style.width = `${state.consistency}%`;
  $("levelScoring").textContent = state.levels.scoring; $("levelCheckout").textContent = state.levels.checkout; $("levelConsistency").textContent = state.levels.consistency;
  $("playedTournaments").textContent = state.tournaments; $("tournamentWins").textContent = state.wins; $("prizeMoney").textContent = `€ ${state.prizeMoney}`;
  $("jobTitle").textContent = state.rank === "Profi" ? "Aushilfe (weiterhin beschäftigt)" : "Aushilfe";
  document.querySelectorAll(".skill-up").forEach(b=>b.disabled=state.points<2 || state.levels[b.dataset.skill]>=10);
  renderCareer();
}
document.addEventListener("click", e => {
  const nav = e.target.closest(".nav-btn");
  if (nav) setTab(nav.dataset.tab);
  const action = e.target.closest("[data-action]");
  if (action) addActivity(action.dataset.action);
  const skill = e.target.closest("[data-skill]");
  if (skill) buySkill(skill.dataset.skill);
});
document.querySelectorAll(".gender").forEach(btn => btn.addEventListener("click",()=>{
  selectedGender=btn.dataset.gender;
  document.querySelectorAll(".gender").forEach(b=>b.classList.toggle("selected",b===btn));
}));
$("startGame").addEventListener("click",startGame);
$("nextDayBtn").addEventListener("click",endDay);
$("saveBtn").addEventListener("click",()=>saveGame());
$("resetBtn").addEventListener("click",()=>{
  if(confirm("Möchtest du wirklich eine neue Karriere starten? Dein aktueller Spielstand wird überschrieben.")){
    localStorage.removeItem(SAVE_KEY); localStorage.removeItem(OLD_SAVE_KEY); state=null; $("gameContent").classList.remove("hidden"); showSetup();
  }
});
$("closeModal").addEventListener("click",closeModal);
$("modalOk").addEventListener("click",closeModal);
$("qualifyBtn").addEventListener("click",playQualification);
window.addEventListener("beforeunload",()=>saveGame(true));

const existing = loadGame();
if (existing) { state=existing; $("setupScreen").classList.add("hidden"); $("gameContent").classList.remove("hidden"); render(); }
else showSetup();
