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
          "DAY 87 -",
          "DAY 54 -",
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
          "Pre-Finals Happiness"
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
              title: "The Countdown",
              episodes: [
                { t: "DAY 100 -", nv: true, num: true,
                  d: "I forgot to record this one." },
                { t: "DAY 99 -", nv: true, num: true,
                  d: "I forgot to record this one." },
                "DAY 98 -",
                "DAY 97 -",
                "DAY 96 -",
                "DAY 95 -",
                "DAY 94 -",
                "DAY 93 -",
                "DAY 92 -",
                "DAY 91 -",
                "DAY 90 -",
                "DAY 89 -",
                "DAY 88 -",
                "DAY 87 -",
                "DAY 86 -",
                "DAY 85 -",
                "DAY 84 -",
                "DAY 83 -",
                "DAY 82 -",
                "DAY 81 -",
                "DAY 80 -",
                "DAY 79 -",
                "DAY 78 -",
                "DAY 77 -",
                "DAY 76 -",
                "DAY 75 -",
                "DAY 74 -",
                "DAY 73 -",
                "DAY 72 -",
                "DAY 71 -",
                "DAY 70 -",
                "DAY 69 -",
                "DAY 68 -",
                "DAY 67 -",
                "DAY 66 -",
                "DAY 65 -",
                "DAY 64 -",
                "DAY 63 -",
                "DAY 62 -",
                "DAY 61 -",
                "DAY 60 -",
                "DAY 59 -",
                "DAY 58 -",
                "DAY 57 -",
                "DAY 56 -",
                "DAY 55 -",
                "DAY 54 -",
                "DAY 53 -",
                "DAY 52 -",
                "DAY 51 -",
                "DAY 50 -",
                "DAY 49 -",
                "DAY 48 -",
                "DAY 47 -",
                "DAY 46 -",
                "DAY 45 -",
                "DAY 44 -",
                "DAY 43 -",
                "DAY 42 -",
                "DAY 41 -",
                "DAY 40 -",
                "DAY 39 -",
                "DAY 38 -",
                "DAY 37 -",
                "DAY 36 -",
                "DAY 35 -",
                "DAY 34 -",
                "DAY 33 -",
                "DAY 32 -",
                "DAY 31 -",
                "DAY 30 -",
                "DAY 29 -",
                "DAY 28 -",
                "DAY 27 -",
                "DAY 26 -",
                "DAY 25 -",
                "DAY 24 -",
                "DAY 23 -",
                "DAY 22 -",
                "DAY 21 -",
                "DAY 20 -",
                "DAY 19 -",
                "DAY 18 -",
                "DAY 17 -",
                "DAY 16 -",
                "DAY 15 -",
                "DAY 14 -",
                "DAY 13 -",
                "DAY 12 -",
                "DAY 11 -",
                "DAY 10 -",
                "DAY 9 -",
                "DAY 8 -",
                "DAY 7 -",
                "DAY 6 -",
                "DAY 5 -",
                "DAY 4 -",
                "DAY 3 -",
                "DAY 2 -",
                "DAY 1 -"
              ]
            },
            {
              title: "Graduation",
              episodes: [
                "GRADUATION"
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
                { t: "A Dusty Summer", m: "summer",
                  d: "A showcase of all of the Dust Members' Summer Plans." },
                { t: "gp.k22", nv: true,
                  d: "A private collection of clips, photos and files. The fall, and the attempted climb back, of a Dust member who stopped turning up after The Worst Day. If you know, you know." },
                { t: "Tampala", top: true,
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
                { t: "DITL of a MetU Student",
                  d: "A horrible attempt at larping DC Studios filming \"The People vs. Gorilla Grodd\" on campus" },
                { t: "HackATL Day 0", m: "hackatl", collab: "Arnav",
                  d: "Arnav, Varad, and Josh drive to Atlanta for HackATL." },
                { t: "HackATL Day 1", m: "hackatl",
                  d: "Dust Meets Apollo Omenka, an up-and-coming rapper from Atlanta." },
                { t: "Pre-Finals Happiness",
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
