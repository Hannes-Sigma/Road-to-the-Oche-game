// Zentrale Spieldaten – hier können später Verbände, Turniere und Berufe ergänzt werden.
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
  }
};