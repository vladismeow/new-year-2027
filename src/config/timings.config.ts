/** All durations in milliseconds. */
export const timings = {
  preloaderMin: 900,
  welcome: {
    garlandOnDelay: 300,
    garlandBulbStagger: 55,
    textDelay: 500,
    caseDelay: 900,
    buttonDelay: 1900,
  },
  opening: {
    /** Case rattles before the lid pops. */
    shake: 900,
    /** Lid flies off, flash rises. */
    flashIn: 260,
    /** Flash fades over the roulette. */
    flashOut: 650,
  },
  spin: {
    /** Pause after the roulette appears before it starts moving. */
    startDelay: 500,
    windUp: 350,
    /** Whole spin including the wind-up; keep within 8000–12000. */
    total: 10000,
    /** Stillness after the stop, to take in how close the knife was. */
    landingPause: 1200,
    /** Other cards dim, then the prize leaves its card. */
    dimToFlight: 750,
    /** Minimum gap between two roulette ticks. */
    tickMinInterval: 28,
  },
  reward: {
    /** Card → screen center → final slot. */
    heroFlight: 2600,
    /** Prize reaches the center: flash, glow, particles, sound. */
    flashAt: 700,
    sweepAt: 1000,
    /** First info line; the rest follow with `infoStagger`. */
    infoStart: 2300,
    infoStagger: 420,
    congratsAt: 5000,
    congratsStagger: 600,
    /** Reading time before the claim button appears. */
    claimDelay: 5500,
  },
  delivery: {
    total: 15000,
  },
};
