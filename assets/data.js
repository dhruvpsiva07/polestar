/* ------------------------------------------------------------------
   POLESTAR — site content
   This is the only file you need to edit to add episodes or seasons.

   Structure:
     seasons[] -> arcs[] -> subArcs[] -> episodes[]

   Episode numbering is automatic and continuous across the whole
   season: arc 1 ending on ep 101 means arc 2 starts on ep 102.
   Just list the titles in order.

   An episode is either a plain string, or an object when it needs
   more than a title:

     "Tampala"
     { t: "HackATL Day 0", d: "What the day was about", m: "hackatl" }

       t  title
       d  description, shown when the title is tapped.
          Falls back to "Description" while unwritten.
       m  mini-arc id. Episodes that sit next to each other and share
          an id get a dashed neon outline inside the sub-arc. The id
          is never shown, it only groups them.
       date  shown as a pill at the bottom of the popover.
          Falls back to "DATE" while unwritten.
       top   true marks a top-5-of-the-season episode: a star after
          the title, number and title in deep blue.
       collab  a name. Adds a collaborator icon, puts "Collab W/ that
          name" above a rule in the popover, and turns the number and
          title orange.
       lost  true means the footage is lost: its own icon, a LOST
          VIDEO line in the popover, and its own colour. Can be set
          alongside collab.
       nv    true means it is not a vlog: an icon after the title, a
          NOT A VLOG line above the description, brown number and
          title, and it is skipped by the episode numbering.
       num   true forces a number onto an nv episode anyway, for the
          days a vlog was meant to exist and does not.

   status: "live"   -> card opens the arc view
           "soon"   -> card opens a COMING SOON panel

   cover:  a path to an image, or null. Left null, the cover shows
           the p-star mark on the coverColor plate instead. Works
           the same for a season and for an arc, so an announced
           season with no footage yet, or an arc you have not
           planned out, both look deliberate rather than broken.

   rankings.categories: the pool the daily Top 3 draws from. Each
           category lists episode titles, exactly as spelled above.
           Give a category more than three and it will show a
           different three on different days. One category, three
           episodes and an order are picked per day from the date
           itself, so everyone sees the same ranking all day and a
           new one at midnight.
   ------------------------------------------------------------------ */

const POLESTAR = {
  site: {
    instagram: "https://www.instagram.com/polestar.vlogs/",
    instagramHandle: "@polestar.vlogs",
    lastUpdated: "Dec. 2026",
    /* bumped with every deploy; shown in the info modal so you can
       tell at a glance whether a phone is on the latest copy */
    build: 37,
    /* set to an image path once the Polestar title art exists */
    titleImage: null
  },

  rankings: {
    /* footnote lines under the ranking; the last-updated line is
       added after these automatically */
    notes: [
      "Rankings are Shiro's Opinions",
      "Check my IG reels tab for old vlogs"
    ],
    /* EXAMPLES — replace with your own categories */
    categories: [
      {
        title: "Best Cameos",
        episodes: [
          "DAY 87",
          "DAY 54",
          "Tampala",
          "Welcome Week",
          "HackATL Day 1"
        ]
      },
      {
        title: "Best Summer Moments",
        episodes: [
          "Beginning of Summer",
          "Summer in Athens",
          "A Dusty Summer",
          "gp.k22",
          "Tampala"
        ]
      },
      {
        title: "Best Georgia Tech Moments",
        episodes: [
          "Welcome Week",
          "FWOC",
          "SWOC",
          "DITL of a MetU Student",
          "Pre-Finals"
        ]
      }
    ]
  },

  seasons: [
    {
      id: "s1",
      number: 1,
      title: "Season One",
      years: "2026",
      blurb: "The graduation countdown and the summer that followed.",
      status: "live",
      cover: "assets/s1-cover.webp",
      coverColor: "#2B3A63",
      arcs: [
        {
          id: "s1a1",
          title: "100 Days to Graduation",
          cover: "assets/arc-s1a1.webp",
          subArcs: [
            {
              title: "Intro",
              episodes: [
                { t: "DAY 100", nv: true, num: true, date: "FEB 18, 2026",
                  d: "I forgot to record this one." },
                { t: "DAY 99", nv: true, num: true, date: "FEB 19, 2026",
                  d: "I forgot to record this one." },
                { t: "DAY 98", date: "FEB 20, 2026", top: true },
                { t: "DAY 97", date: "FEB 21, 2026" }
              ]
            },
            {
              title: "February Fun",
              episodes: [
                { t: "DAY 96", date: "FEB 22, 2026" },
                { t: "DAY 95", date: "FEB 23, 2026" },
                { t: "DAY 94", date: "FEB 24, 2026" },
                { t: "DAY 93", date: "FEB 25, 2026", top: true },
                { t: "DAY 92", date: "FEB 26, 2026" },
                { t: "DAY 91", date: "FEB 27, 2026" },
                { t: "DAY 90", date: "FEB 28, 2026", collab: "Nevan" }
              ]
            },
            {
              title: "Project K",
              episodes: [
                { t: "DAY 89", date: "MAR 1, 2026", m: "projectk", collab: "Nithin" },
                { t: "DAY 88", date: "MAR 2, 2026", m: "projectk", collab: "Nithin" },
                { t: "DAY 87", date: "MAR 3, 2026", m: "projectk" },
                { t: "DAY 86", date: "MAR 4, 2026", m: "projectk" },
                { t: "DAY 85", date: "MAR 5, 2026", m: "projectk" },
                { t: "DAY 84", date: "MAR 6, 2026", top: true },
                { t: "DAY 83", date: "MAR 7, 2026" },
                { t: "DAY 82", date: "MAR 8, 2026" }
              ]
            },
            {
              title: "Week of Loss",
              episodes: [
                { t: "DAY 81", date: "MAR 9, 2026" },
                { t: "DAY 80", date: "MAR 10, 2026" },
                { t: "DAY 79", date: "MAR 11, 2026" },
                { t: "DAY 78", date: "MAR 12, 2026" },
                { t: "DAY 77", date: "MAR 13, 2026", collab: "Nevan", top: true }
              ]
            },
            {
              title: "Morocco",
              episodes: [
                { t: "DAY 76", date: "MAR 14, 2026" },
                { t: "DAY 75", date: "MAR 15, 2026" },
                { t: "DAY 74", date: "MAR 16, 2026" },
                { t: "DAY 73", date: "MAR 17, 2026" },
                { t: "DAY 72", date: "MAR 18, 2026" },
                { t: "DAY 71", date: "MAR 19, 2026", top: true },
                { t: "DAY 70", date: "MAR 20, 2026" },
                { t: "DAY 69", date: "MAR 21, 2026" },
                { t: "DAY 68", date: "MAR 22, 2026" },
                { t: "DAY 67", date: "MAR 23, 2026", collab: "Dust" }
              ]
            },
            {
              title: "Ides of March",
              episodes: [
                { t: "DAY 66", date: "MAR 24, 2026" },
                { t: "DAY 65", date: "MAR 25, 2026" },
                { t: "DAY 64", date: "MAR 26, 2026" },
                { t: "DAY 63", date: "MAR 27, 2026", top: true },
                { t: "DAY 62", date: "MAR 28, 2026" },
                { t: "DAY 61", date: "MAR 29, 2026" },
                { t: "DAY 60", date: "MAR 30, 2026", top: true },
                { t: "DAY 59", date: "MAR 31, 2026" }
              ]
            },
            {
              title: "April Filler Arc",
              episodes: [
                { t: "DAY 58", date: "APR 1, 2026", top: true },
                { t: "DAY 57", date: "APR 2, 2026" },
                { t: "DAY 56", date: "APR 3, 2026" },
                { t: "DAY 55", date: "APR 4, 2026" },
                { t: "DAY 54", date: "APR 5, 2026" },
                { t: "DAY 53", date: "APR 6, 2026" },
                { t: "DAY 52", date: "APR 7, 2026" },
                { t: "DAY 51", date: "APR 8, 2026" },
                { t: "DAY 50", date: "APR 9, 2026" },
                { t: "DAY 49", date: "APR 10, 2026" },
                { t: "DAY 48", date: "APR 11, 2026", collab: "Dust", top: true },
                { t: "DAY 47", date: "APR 12, 2026" },
                { t: "DAY 46", date: "APR 13, 2026" },
                { t: "DAY 45", date: "APR 14, 2026" },
                { t: "DAY 44", date: "APR 15, 2026" },
                { t: "DAY 43", date: "APR 16, 2026" },
                { t: "DAY 42", date: "APR 17, 2026" },
                { t: "DAY 41", date: "APR 18, 2026", top: true },
                { t: "DAY 40", date: "APR 19, 2026" },
                { t: "DAY 39", date: "APR 20, 2026", m: "aprilfiller" },
                { t: "DAY 38", date: "APR 21, 2026", m: "aprilfiller", top: true },
                { t: "DAY 37", date: "APR 22, 2026", m: "aprilfiller" },
                { t: "DAY 36", date: "APR 23, 2026", m: "aprilfiller" },
                { t: "DAY 35", date: "APR 24, 2026", m: "aprilfiller" },
                { t: "DAY 34", date: "APR 25, 2026" },
                { t: "DAY 33", date: "APR 26, 2026" },
                { t: "DAY 32", date: "APR 27, 2026" },
                { t: "DAY 31", date: "APR 28, 2026" },
                { t: "DAY 30", date: "APR 29, 2026" },
                { t: "DAY 29", date: "APR 30, 2026" }
              ]
            },
            {
              title: "Final School Weeks",
              episodes: [
                { t: "DAY 28", date: "MAY 1, 2026" },
                { t: "DAY 27", date: "MAY 2, 2026" },
                { t: "DAY 26", date: "MAY 3, 2026" },
                { t: "DAY 25", date: "MAY 4, 2026" },
                { t: "DAY 24", date: "MAY 5, 2026" },
                { t: "DAY 23", date: "MAY 6, 2026" },
                { t: "DAY 22", date: "MAY 7, 2026" },
                { t: "DAY 21", date: "MAY 8, 2026", top: true },
                { t: "DAY 20", date: "MAY 9, 2026" },
                { t: "DAY 19", date: "MAY 10, 2026" },
                { t: "DAY 18", date: "MAY 11, 2026" },
                { t: "DAY 17", date: "MAY 12, 2026" },
                { t: "DAY 16", date: "MAY 13, 2026" },
                { t: "DAY 15", date: "MAY 14, 2026" },
                { t: "DAY 14", date: "MAY 15, 2026" }
              ]
            },
            {
              title: "Days Before Grad",
              episodes: [
                { t: "DAY 13", date: "MAY 16, 2026" },
                { t: "DAY 12", date: "MAY 17, 2026" },
                { t: "DAY 11", date: "MAY 18, 2026" },
                { t: "DAY 10", date: "MAY 19, 2026" },
                { t: "DAY 9", date: "MAY 20, 2026", collab: "Nevan" },
                { t: "DAY 8", date: "MAY 21, 2026" },
                { t: "DAY 7", date: "MAY 22, 2026" },
                { t: "DAY 6", date: "MAY 23, 2026", m: "dbg", collab: "Parnraj", lost: true },
                { t: "DAY 5", date: "MAY 24, 2026", m: "dbg", collab: "Parnraj" },
                { t: "DAY 4", date: "MAY 25, 2026" },
                { t: "DAY 3", date: "MAY 26, 2026" },
                { t: "DAY 2", date: "MAY 27, 2026" },
                { t: "DAY 1", date: "MAY 28, 2026" },
                { t: "GRADUATION", top: true, date: "MAY 29, 2026" }
              ]
            }
          ]
        },
        {
          id: "s1a2",
          title: "Arc 2",
          cover: "assets/arc-s1a2.webp",
          subArcs: [
            {
              title: "Summer",
              episodes: [
                { t: "Beginning of Summer", m: "summer",
                  d: "Enjoyment after Graduation with movies, sleepovers, and fun!" },
                { t: "Summer in Athens", m: "summer",
                  d: "Greece Trip" },
                { t: "A Dusty Summer", m: "summer", collab: "Dust", top: true,
                  d: "A showcase of all of the Dust Members' Summer Plans." },
                { t: "gp.k22", nv: true,
                  d: "A private collection of clips, photos and files. The fall, and the attempted climb back, of a Dust member who stopped turning up after The Worst Day. If you know, you know." },
                { t: "Tampala", collab: "Santi",
                  d: "Tame Impala Concert" }
              ]
            },
            {
              title: "Fall",
              episodes: [
                { t: "Welcome Week",
                  d: "Georgia Tech Week of Welcome" },
                { t: "FWOC",
                  d: "First Week of College" },
                { t: "SWOC",
                  d: "Second Week of College" },
                { t: "DITL of a MetU Student", top: true,
                  d: "A horrible attempt at larping DC Studios filming \"The People vs. Gorilla Grodd\" on campus" },
                { t: "HackATL Day 0", m: "hackatl", collab: "Arnav",
                  d: "Arnav, Varad, and Josh drive to Atlanta for HackATL." },
                { t: "HackATL Day 1", m: "hackatl", collab: "Apollo Omenka",
                  d: "Dust Meets Apollo Omenka, an up-and-coming rapper from Atlanta." },
                { t: "Pre-Finals", collab: "Rishab",
                  d: "We dont talk about this one." }
              ]
            }
          ]
        }
      ]
    },

    {
      id: "s2",
      number: 2,
      title: "Season Two",
      years: "2027",
      blurb: "Daily vlogs. A solo arc.",
      status: "soon",
      soonNote: "JANUARY 2027",
      cover: null,
      coverColor: "#3E2B4F",
      arcs: []
    }
  ]
};
