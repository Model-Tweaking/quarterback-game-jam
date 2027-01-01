// Chaos events. One can fire after a round of calls resolves.
// effect keys: budget, days, scope, morale, build. Text shows verbatim in game.
window.QB_EVENTS = [
  { text: "2:04 AM. The Gremlin 'cleaned up' the finished module. It is cleaner now. It is also in a different language.", effect: { days: -1, scope: 5 } },
  { text: "The client 'just has one small change.' It is a second product wearing a trench coat.", effect: { scope: 10 } },
  { text: "A vendor deprecates your stack on a Friday. The migration guide is a 9-minute video with no transcript.", effect: { days: -1, budget: -200 } },
  { text: "The Free One returns from cooldown with 300 lines of code & total confidence. Half of it works. Nobody knows which half.", effect: { build: 2, scope: 5 } },
  { text: "Morale save: someone brought donuts to the standup. The Overbuilder ate four & scoped down voluntarily.", effect: { morale: 8, scope: -5 } },
  { text: "The Yes-Man agreed to a client request in a hallway. It is in the build now. It has its own loading screen.", effect: { scope: 8, days: -1 } },
  { text: "Quiet day. The Rookie read the brief again & fixed a typo in a button label. Shipshape.", effect: { morale: 4 } },
  { text: "Budget audit: finance found a 'strategic synergy surcharge' in a vendor invoice. Refunded, with an apology gift card.", effect: { budget: 300 } },
  { text: "An agent merged two branches by copy-pasting files in a chat window. It worked. Nobody will discuss it.", effect: { build: 1, morale: -4 } },
  { text: "The client sends a voice note: 'Love it. My nephew does websites too, he had some thoughts.' The thoughts are attached. There are 40 of them.", effect: { morale: -6, scope: 5 } }
];
