/* ------------------------------------------------------------------
   POLESTAR — site content
   This is the only file you need to edit to add episodes or seasons.

   Structure:
     seasons[]  -> arcs[]  -> subArcs[]  -> episodes[]

   Episode numbering is automatic and continuous across the whole
   season: arc 1 ending on ep 10 means arc 2 starts on ep 11.
   Just list the titles in order.

   status: "live"   -> card opens the arc view
           "soon"   -> card opens a COMING SOON panel

   cover:  a path to an image, or null. Left null, the cover shows
           the p-star mark on the coverColor plate instead. Works
           the same for a season and for an arc, so an announced
           season with no footage yet, or an arc you have not
           planned out, both look deliberate rather than broken.
   ------------------------------------------------------------------ */

const POLESTAR = {
  site: {
    tagline: "A vlog series about building a life worth filming.",
    instagram: "https://www.instagram.com/polestar.vlogs/",
    instagramHandle: "@polestar.vlogs",
    lastUpdated: "December 2026"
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
                "Day 100",
                "Day 92 — Nothing Happens",
                "Day 85 — The Long Way Home",
                "Day 74 — Rooftop",
                "Day 61 — Everyone Is Busy",
                "Day 50 — Halfway"
              ]
            },
            {
              title: "Final Days",
              episodes: [
                "Day 30 — Last Normal Week",
                "Day 14 — Packing Up",
                "Day 3 — Rehearsal",
                "Day 0 — Graduation"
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
                "First Week Home",
                "Shiro Gets a Camera Day",
                "Nothing To Do in July",
                "Last Night Before Atlanta"
              ]
            },
            {
              title: "Fall",
              episodes: [
                "Move-In",
                "Midterms Hit",
                "The Rapper on the Side of the Road",
                "Thanksgiving Break"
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
      /* the line under COMING SOON in the season 2 modal */
      soonNote: "JANUARY 2027",
      cover: null,
      coverColor: "#3E2B4F",
      arcs: []
    }
  ]
};
