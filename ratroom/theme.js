// RAT ROOM TYCOON — theme pack.
// Everything brand-specific lives here: the streamer, the clips, the chat, the endings.
// The engine (engine.js) reads only this file's data. A re-skin for a new brand
// replaces this file: new streamer, new room, new clip deck, same judgment loop.
window.QB_THEME_RR = {
  title: "RAT ROOM TYCOON",
  heroName: "Big Dale",
  heroTitle: "long-haired professional neckbeard",
  tagline: "The stream never ends. The room keeps getting worse. Judge well.",
  startLabel: "Start the week",

  goal: 2500,
  startAudience: 412,
  clipsPerStream: 12,
  streamsPerWeek: 3,
  streamMultipliers: [1, 1.3, 1.6],
  patienceCaps: [100, 85, 70],

  endings: {
    win: { title: "CERTIFIED BANGER OF A WEEK", text: "The goal is cleared. The chat is feral in the good way. The rat has been promoted to moderator." },
    short: { title: "THE WEEK ENDS. THE GOAL DOES NOT.", text: "Three streams, no glory. The audience drifts off to watch a man read patch notes." },
    audience: { title: "THE CHAT HAS LEFT THE BUILDING", text: "The calls were too bad for too long. The stream continues for an audience of one rat." },
    room: { title: "CONDEMNED — THE RAT TESTIFIED", text: "The mess hit critical mass. The health inspector watched the VOD. The rat cooperated fully." }
  },

  chat: {
    good: [
      ["clipper99", "HE CALLED IT"], ["mod_mara", "correct take, rare"], ["lurker_prime", "W streamer"],
      ["donofan", "clip it. CLIP IT."], ["xXraiderXx", "this is why we watch"], ["sleepy_vod", "even I woke up for that"]
    ],
    bad: [
      ["backseater", "??? this take is cooked"], ["mod_mara", "chat is turning on you"], ["xXraiderXx", "he praised the horse one. unbelievable"],
      ["lurker_prime", "L take"], ["donofan", "I was never here"], ["sleepy_vod", "going back to sleep"]
    ],
    rant: [
      ["clipper99", "he paused. IT IS HAPPENING"], ["backseater", "3 minute video btw"], ["donofan", "let him cook"],
      ["mod_mara", "unpause. UNPAUSE."], ["lurker_prime", "the pause is longer than the video now"]
    ],
    idle: [
      ["lurker_prime", "day 412 of asking about the rat"], ["xXraiderXx", "the room is a health code violation"],
      ["donofan", "clean the room challenge when"], ["clipper99", "that plate stack is load-bearing"],
      ["mod_mara", "the laundry chair has lore now"], ["sleepy_vod", "is the rat a mod yet"]
    ],
    mess: [
      ["backseater", "something moved behind him"], ["donofan", "the cans are forming a skyline"],
      ["xXraiderXx", "bro is speedrunning a biohazard"], ["clipper99", "CLEAN. THE. ROOM."]
    ],
    rat: [
      ["mod_mara", "THE RAT IS HERE"], ["clipper99", "rat cam when"], ["donofan", "he pays no rent & all the attention"],
      ["lurker_prime", "the rat is the real streamer now"]
    ],
    clean: [
      ["mod_mara", "he is cleaning. history."], ["backseater", "dead air but make it hygiene"],
      ["donofan", "the clip ended 4 minutes ago btw"], ["clipper99", "a clean desk? in this economy of filth?"]
    ]
  },

  // quality: slop = call it garbage · banger = hype it · mid = rant bait, risky to praise or bury.
  clips: [
    { kind: "GAME PITCH", title: "Open World Tower Climber IX: Deluxe Battle Pass Edition", quality: "slop",
      flags: ["40 GB day-one patch", "$20 horse, sold separately", "Three pre-order tiers, none explained"], note: "The trailer is 90% logo." },
    { kind: "GAME PITCH", title: "Crypto Kartz Nitro: Wallet Required", quality: "slop",
      flags: ["Every kart is an NFT", "You do not own the kart", "The kart owns you"], note: "The whitepaper is longer than the game." },
    { kind: "GAME PITCH", title: "Tower Defense: Season Pass Royale", quality: "slop",
      flags: ["Ads inside a paid game", "Towers level up slower than last season"], note: "The pass has a pass." },
    { kind: "TRAILER", title: "Mecha League: Genesis — cinematic only, no gameplay", quality: "slop",
      flags: ["Pre-rendered everything", "The release date is a shrug"], note: "Four minutes of a robot looking at a sunset." },
    { kind: "GAME PITCH", title: "Ultimate Card Empire 27", quality: "slop",
      flags: ["Same game as 26, new number", "Your old cards expired"], note: "The cards expire. Like milk." },
    { kind: "CLIP", title: "A sponsored energy drink ad read, six minutes long", quality: "slop",
      flags: ["The ad is the content", "He forgot the game title twice"], note: "Somewhere in hour two, the game is still paused." },
    { kind: "GAME PITCH", title: "Battle Royale But It's Chess But It's Cars", quality: "slop",
      flags: ["Three genres, zero testing", "The cars cannot turn left"], note: "Every pitch meeting said yes." },
    { kind: "TRAILER", title: "Grimdark Souls-like #441", quality: "slop",
      flags: ["A knight. A swamp. A whispered voiceover", "The swamp has a battle pass"], note: "You died. To a loading screen." },
    { kind: "GAME PITCH", title: "Idle Clicker Tycoon: Premium Idle Pack", quality: "slop",
      flags: ["Pay to idle faster", "The free version idles at you"], note: "Finally, a game that plays itself, for money." },
    { kind: "PATCH NOTES", title: "Your favorite shooter nerfed everything you own", quality: "slop",
      flags: ["214 bullet points", "Fun detected, fun removed"], note: "The patch notes have patch notes." },
    { kind: "GAME PITCH", title: "Horse Armor: The Game", quality: "slop",
      flags: ["It is one horse", "The armor costs more than the horse"], note: "Gaming's oldest joke, now a product." },
    { kind: "GAME PITCH", title: "A beloved PC classic, now on mobile with timers", quality: "slop",
      flags: ["Every action has a timer", "The timers have timers"], note: "Wait 6 hours to remember why you loved it." },

    { kind: "TRAILER", title: "A lighthouse keeper & his dog, alone with the fog", quality: "banger",
      good: ["Made by four people", "No store tricks, just the game"], note: "Chat went quiet. The good kind." },
    { kind: "CLIP", title: "A farming sim where the crops file taxes", quality: "banger",
      good: ["The turnips have an accountant", "Cozy, weird, honest about it"], note: "Nobody expected the turnips to go this hard." },
    { kind: "GAME PITCH", title: "Grand Theft Slop", quality: "banger",
      good: ["Rats are friends", "The coupe has seen things"], note: "Wait. This one is ours." },
    { kind: "CLIP", title: "A dev plays his own game & cries at the ending", quality: "banger",
      good: ["Ten years of work", "He still missed a collectible"], note: "Chat is donating. Nobody is joking for once." },
    { kind: "TRAILER", title: "A tiny robot delivers soup across a ruined city", quality: "banger",
      good: ["No combat, just soup", "The soup physics took two years"], note: "Every frame looks like a poster." },
    { kind: "GAME PITCH", title: "Dad Simulator: Mow Lawns, Save the Neighborhood", quality: "banger",
      good: ["Lawns have skill trees", "The final boss is the homeowners association"], note: "He mows at dawn. The neighborhood is safe by lunch." },
    { kind: "CLIP", title: "A speedrunner beats the final boss with a dance pad", quality: "banger",
      good: ["On a dance pad", "First try, somehow"], note: "His feet have done this 10,000 times." },
    { kind: "FAN GAME", title: "A love letter to a dead MMO, rebuilt by its players", quality: "banger",
      good: ["Free forever", "The original devs showed up to help"], note: "Eight years of weekends in this." },
    { kind: "TRAILER", title: "An ocean game with no map & no HUD", quality: "banger",
      good: ["You navigate by stars", "The whales are procedurally polite"], note: "Trust as a game mechanic." },

    { kind: "MMO NEWS", title: "Starfall Kingdoms Online: Echoes of the Grind", quality: "mid",
      flags: ["Level cap up by 5", "The big raid is last year's raid, recolored"], note: "A made-up MMO, so the jokes are safe." },
    { kind: "PATCH NOTES", title: "Patch notes read aloud for 3 minutes", quality: "mid",
      flags: ["It is just a man reading patch notes"], note: "A 3-minute video. Plenty of room to make it 40." },
    { kind: "CLIP", title: "A guy ranks every controller he has ever owned", quality: "mid",
      flags: ["47 controllers", "The ranking takes two hours"], note: "The middle of the list is where friendships end." },
    { kind: "TRAILER", title: "Cozy fishing game #88", quality: "mid",
      flags: ["It has a dock", "It has vibes"], note: "Perfectly fine. Dangerously fine." },
    { kind: "GAME PITCH", title: "A battle royale, but everyone is a goose", quality: "mid",
      flags: ["Honking is the only weapon", "Geese have no mercy"], note: "Stupid? Yes. Bad? Unclear." },
    { kind: "CLIP", title: "A pro explains a frame-perfect trick for 22 minutes", quality: "mid",
      flags: ["The trick saves 0.4 seconds"], note: "Worth it. Probably." },
    { kind: "TRAILER", title: "Space trucker sim: mostly driving, some space", quality: "mid",
      flags: ["The radio stations are excellent", "Nothing explodes"], note: "Chat is split. Half asleep, half home." },
    { kind: "GAME PITCH", title: "A roguelike where you play the dungeon's janitor", quality: "mid",
      flags: ["The heroes keep making messes", "Brooms have rarity tiers"], note: "Somebody had to clean up after the chosen ones." },
    { kind: "CLIP", title: "A chat-built character wins a tournament by accident", quality: "mid",
      flags: ["Nobody remembers voting for this build"], note: "Democracy's finest hour." },
    { kind: "SPEEDRUN", title: "Any% world record attempt, reset #312", quality: "mid",
      flags: ["The first jump is his nemesis"], note: "He has reset this run since before the rat moved in." }
  ]
};
