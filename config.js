/**
 * =====================================================================
 * PERSONALIZE YOUR NEW YEAR 2027 MYSTERY SURPRISE HERE!
 * Edit any names, clues, letters, keepsakes, or wish tickets below.
 * =====================================================================
 */
window.SURPRISE_CONFIG = {
  year: 2027,
  siteTitle: "Shivanshi's 2027 Vault",
  recipientName: "Shivanshi",        // Personalized for Shivanshi!
  senderName: "Yours Always",        // Change to your name!
  welcomeSubtitle:
    "Midnight has arrived, Shivanshi, and a secret vault is waiting just for you. Unlock four enchanted star keys to reveal your New Year surprise.",

  // CHAPTER I: Starlight Cipher (Caesar shift puzzle)
  cipher: {
    plaintext: "YOU ARE MY FAVORITE CHAPTER, SHIVANSHI",
    shift: 9, // Number of letters in "SHIVANSHI"
    riddle:
      'Turn the astrolabe dial to shift the stars forward by the number of letters in the prettiest name in the universe: "S-H-I-V-A-N-S-H-I".',
    hint: 'Count the letters in SHIVANSHI (S-H-I-V-A-N-S-H-I). Try setting the dial to 9!',
    unlockNote:
      "First Star Key claimed! Out of every story in the universe, yours is still my favorite, Shivanshi."
  },

  // CHAPTER II: Enchanted Tarot Memory Match (6 pairs -> reveals a 6-word secret message)
  memory: {
    cards: [
      { id: "moon", label: "Crescent Moon", word: "Every" },
      { id: "champagne", label: "Midnight Toast", word: "moment" },
      { id: "key", label: "Secret Key", word: "with" },
      { id: "rose", label: "Velvet Rose", word: "you" },
      { id: "star", label: "Shooting Star", word: "feels" },
      { id: "lantern", label: "Sky Lantern", word: "magical" }
    ],
    unlockNote:
      "Second Star Key claimed, Shivanshi! Every moment with you truly does feel magical — and 2027 is going to be our brightest yet."
  },

  // CHAPTER III: Moonlight Invisible Ink & 4-Digit Cryptex Lock
  uvLock: {
    code: "2714", // Must be 4 digits (0-9). Hidden clues automatically match these 4 digits!
    poem:
      "Beneath the ink of midnight blue,\nFour hidden numbers shine for you.\nSweep the moonlight gently near,\nAnd unlock the magic of our year.",
    unlockNote:
      "Third Star Key claimed! You saw right through the invisible ink — nothing can hide how much you're adored, Shivanshi."
  },

  // CHAPTER IV: Three Midnight Riddles
  riddles: [
    {
      type: "choice",
      question: "I have no wings yet I fly when we talk, no sparkle yet I glow when you smile. What happens to time whenever I'm with you?",
      options: [
        "It moves in slow motion during traffic",
        "It flies by too fast because I'm smiling",
        "It freezes like an old laptop",
        "It forgets to change the calendar"
      ],
      correctIndex: 1,
      hint: "Think about how quickly hours disappear when you're having the best time together.",
      wrongFeedback: "Close guess — but think sweeter! Hours with you never drag."
    },
    {
      type: "choice",
      question: "Which New Year resolution is already 100% guaranteed to happen in 2027?",
      options: [
        "Waking up at 5 AM every single Sunday",
        "Never eating dessert after dinner",
        "Me falling for your smile all over again",
        "Giving up midnight snacks forever"
      ],
      correctIndex: 2,
      hint: "Look for the promise that takes zero effort and happens every day.",
      wrongFeedback: "Haha, we both know that resolution wouldn't last past January 2nd!"
    },
    {
      type: "choice",
      question: "Complete the final secret vow to unlock the 2027 Midnight Vault: 'New year, new dreams, same...'",
      options: [
        "...alarm clock snoozes",
        "...favorite person by my side",
        "...endless email inbox",
        "...cold winter mornings"
      ],
      correctIndex: 1,
      hint: "Pick the warmest truth in the room.",
      wrongFeedback: "Not quite! Look for the one that belongs in a love letter."
    }
  ],
  riddlesUnlockNote:
    "Fourth & Final Star Key claimed! All four locks have yielded, Shivanshi — step forward and break the golden wax seal.",

  // CHAPTER V: Grand Finale Surprise
  finale: {
    titlePrefix: "Happy New Year 2027,",
    subtitle: "May this year wrap you in laughter, soft mornings, wild dreams, and endless reasons to smile.",
    letterHeading: "Dear Shivanshi,",
    letterParagraphs: [
      "As the clock turns to a brand-new year, Shivanshi, I wanted to give you something more playful than an ordinary text — a little mystery trail built just to see that pretty smile of yours.",
      "Thank you for making ordinary days feel warm, for every laugh we've shared, and for simply being your wonderful, radiant self. Everything feels brighter whenever you are near.",
      "Here is to 2027: more late-night talks, more spontaneous adventures, more cozy memories, and me cheering for you in every single chapter ahead."
    ],
    keepsakes: [
      {
        title: "Stargazing Nights",
        caption: "My favorite kind of quiet.",
        artType: "stars",
        imageUrl: "" // Optional: add a relative photo path like "photos/pic1.jpg"
      },
      {
        title: "Golden Coffee Dates",
        caption: "Better than any five-star cafe.",
        artType: "coffee",
        imageUrl: ""
      },
      {
        title: "Midnight Fireworks",
        caption: "Still nothing shines brighter than you.",
        artType: "fireworks",
        imageUrl: ""
      }
    ],
    tickets: [
      {
        id: "ticket-date",
        title: "Cozy Dessert & Movie Night",
        desc: "You pick the movie, I bring your favorite sweet treats & warm blankets."
      },
      {
        id: "ticket-walk",
        title: "Late-Night Ice Cream Run",
        desc: "Redeemable anytime a sudden craving strikes in 2027."
      },
      {
        id: "ticket-pamper",
        title: "VIP Spoil-You Day",
        desc: "No chores, endless compliments, and dinner of your choice."
      },
      {
        id: "ticket-wish",
        title: "One Secret Wildcard Wish",
        desc: "Good for one surprise adventure or wish of your choosing."
      }
    ]
  }
};
