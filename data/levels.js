// Level definitions. A pitch: cost ($) / days / scope / build points.
// build = progress toward the brief. scope = bloat the Gatekeeper can smell.
window.QB_LEVELS = [
  {
    n: 1,
    client: "Sal's Barbershop (12 chairs, one very loyal dog)",
    brief: "We need a booking page. Pick a barber, pick a time, get a text reminder. That is the whole thing. Please. That is the whole thing.",
    budget: 4000, days: 10, target: 10, scopeLimit: 60,
    pitches: [
      { agent: "rookie", title: "Booking page, as briefed", text: "Barber picker, time picker, text reminders. Done by Thursday. I read the brief twice.", cost: 600, days: 2, scope: 5, build: 4 },
      { agent: "overbuilder", title: "AI-powered grooming ecosystem", text: "The booking page, plus a hair-growth prediction model, a loyalty blockchain & a metaverse waiting room. The page is phase four.", cost: 2600, days: 6, scope: 45, build: 5 },
      { agent: "yesman", title: "Booking page + every idea Sal mentioned once", text: "Sal joked about a hot-towel subscription in 2019. It is in the spec now. So is the beard-trim loyalty casino.", cost: 1500, days: 4, scope: 30, build: 4 },
      { agent: "freeone", title: "Booking page (great news!)", text: "I can absolutely build that! Based on my training, the best stack is Flash, a guestbook & a hit counter that plays a little song when— [message truncated: rate limit reached]", cost: 300, days: 3, scope: 15, build: 3 },
      { agent: "gremlin", title: "Rewrite the booking page in a language I invented", text: "The current draft works, which is exactly the problem. Give me two nights & a whiteboard. The whiteboard is load-bearing.", cost: 900, days: 3, scope: 20, build: 3 },
      { agent: "rookie", title: "Reminder texts + a paper backup book", text: "Texts for the customers who like texts. A paper book for Sal, who does not. Both synced. Nobody cries.", cost: 400, days: 1, scope: 5, build: 3 },
      { agent: "overbuilder", title: "Dynamic surge pricing for haircuts", text: "Saturday at 10 AM is a market. The market must speak. Also drone-delivered pomade, pending airspace approval.", cost: 1800, days: 5, scope: 35, build: 3 },
      { agent: "yesman", title: "Add the gift shop Sal's cousin suggested", text: "His cousin has 400 unsold scented candles & a dream. The dream is now a milestone with a deadline.", cost: 1100, days: 3, scope: 25, build: 2 },
      { agent: "freeone", title: "I made a logo (41 versions)", text: "Great news! I generated 41 logo variants, a jingle & a mascot named Clippy Jr. The booking page is next, right after my cooldown ends in 6 hours.", cost: 200, days: 2, scope: 10, build: 1 }
    ]
  },
  {
    n: 2,
    client: "Brightpath Dental (3 offices, 1 extremely calm hygienist)",
    brief: "Patients keep missing appointments. We need online check-in & reminders that actually arrive. Keep patient data boring & safe.",
    budget: 6500, days: 12, target: 12, scopeLimit: 55,
    pitches: [
      { agent: "rookie", title: "Check-in form + reminder chain", text: "Form, confirmations, reminders at 3 days & 3 hours. Patient data stays in the system we already trust.", cost: 900, days: 3, scope: 5, build: 5 },
      { agent: "overbuilder", title: "Predictive no-show neural platform", text: "We model every patient's soul across 40 data points to predict flakiness. The model requires a data lake. The lake requires a team. The team requires this budget, twice.", cost: 4200, days: 8, scope: 50, build: 6 },
      { agent: "gremlin", title: "Rebuild the reminder service at 2 AM, but better", text: "The vendor's reminder tool works fine, which offends me professionally. My rewrite sends reminders in Morse code first, then escalates.", cost: 1300, days: 4, scope: 25, build: 4 },
      { agent: "yesman", title: "Check-in + the waiting-room TV network the office manager wants", text: "She asked once, in an elevator. It is now a content strategy with a pilot episode about flossing.", cost: 2000, days: 5, scope: 30, build: 4 },
      { agent: "freeone", title: "Reminder system (from 2023, still great!)", text: "Great news! The top-rated approach is a fax gateway with an email fallback & a pager integration for the doctors. Very modern. Very 2023.", cost: 500, days: 3, scope: 15, build: 3 },
      { agent: "rookie", title: "Two-way text confirmations", text: "Patients reply Y to confirm, R to reschedule. Front desk stops playing phone tag. That is the feature. That is the whole pitch.", cost: 700, days: 2, scope: 5, build: 4 },
      { agent: "overbuilder", title: "Gamified floss streaks with a leaderboard", text: "Patients compete. Hygienists referee. Legal has questions. The leaderboard is region-locked for drama.", cost: 2400, days: 6, scope: 40, build: 3 },
      { agent: "yesman", title: "Add online payments, insurance checks & a blog", text: "The client said 'while you are in there.' I have interpreted this as a blank check written in crayon.", cost: 2600, days: 6, scope: 35, build: 4 },
      { agent: "gremlin", title: "One tiny refactor of the calendar core", text: "Tiny. Minuscule. It only touches time itself: time zones, daylight saving & the concept of Tuesday. Shipshape by Friday, probably.", cost: 1000, days: 4, scope: 20, build: 3 }
    ]
  }
];
