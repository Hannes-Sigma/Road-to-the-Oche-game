// Zentrale Spieldaten für Road to the Oche – Version 0.2
const GAME_DATA = {
  startingMoney: 250,
  dailyCost: 25,
  workPay: 90,
  localPrize: 80,
  startingAverage: 35,
  startingStress: 15,
  hoursPerDay: 16,
  activities: {
    train: { name: "Darttraining", hours: 2, icon: "🎯" },
    work: { name: "Arbeit", hours: 8, icon: "💼" },
    relax: { name: "Entspannung", hours: 2, icon: "🛋️" },
    tournament: { name: "Lokales Turnier", hours: 4, icon: "🏆" }
  },
  tiers: [
    { name: "Lokale Turniere", average: 0, points: 0, next: "Regionaltour-Qualifikation" },
    { name: "Regionaltour", average: 50, points: 10, next: "Nationaltour-Qualifikation" },
    { name: "Nationaltour", average: 65, points: 30, next: "Pro-Tour-Qualifikation" },
    { name: "Pro Tour", average: 80, points: 60, next: "Du bist Profi!" }
  ],
  sponsors: [
    { name: "OcheStart", average: 50, wins: 1, bonus: 40, description: "Lokaler Ausrüster · €40 je Turniersieg" },
    { name: "DartPro", average: 65, wins: 3, bonus: 100, description: "Ausrüster · €100 je Turniersieg" },
    { name: "FlightX", average: 80, wins: 6, bonus: 200, description: "Premium-Sponsor · €200 je Turniersieg" }
  ]
};
