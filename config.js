/* ============================================================
   EDIT THIS FILE. It is the only file most people need to touch.
   Everything on the page comes from here.
   Rather not edit code? Open setup.html in your browser: it is a form
   with a live preview, and it writes this file for you.
   Pick a look with `theme` (a file in /themes, without .css).
   Preview any theme without editing: yourpage.com/?theme=terminal
   ============================================================ */
window.LINKTREE = {
  theme: "receipt",   // receipt · terminal · dark · library · starter
  themes: ["receipt", "terminal", "dark", "library", "starter"],   // used by the optional picker

  url: "https://stickmanke.github.io/Tawi/",   // your page's address: used by the QR code and saved contact

  /* title and description for Google and shared links. setup.html copies them into index.html */
  seo: { title: "Mark Mgharo | Developer & Builder", description: "Useful software, practical tools, and things I’m building from Mombasa, Kenya." },

  profile: {
    name: "Bunifulab",
    highlight: "Bunifu",               
    owner: "Mark Mgharo",
    avatar: "assets/avatar.svg",         // optional profile picture (square works best). "" = none
    tagline: "Independent builder · Mombasa, KE",
    intro: "I turn practical problems into useful software. Here’s what’s on your tab:",
    // available: "Available for new projects",                        // green badge
    // available: { label: "Booked until March", busy: true }          // amber badge
  },

  /* optional small text rows (themes may style or hide them) */
  meta: { ref: "RCPT", lines: ["Cashier: Mark Mgharo", "Till 001"] },

  /* YOUR WORK. A project with only a url opens that page. Add any of client, role, problem,
     approach, result or gallery and it opens as a case study instead:
       { title: "Project", type: "Branding", image: "assets/project.jpg", color: "#d65a52",
         desc: "One line about it.", client: "Who for", role: "What you did", year: "2026",
         problem: "What was wrong.", approach: "What you did.", result: "What changed.",
         gallery: ["assets/project-2.jpg"], url: "https://…", cta: "See it live" }
     With three or more projects, each different `type` becomes a filter button. */
  projects: [
    { title: "Mauzo", type: "Business", color: "#d65a52", tag: "LIVE", cta: "Open app ↗",
      // image: "assets/mauzo.png",      // optional project picture (16:9 works best)
      desc: "Sales and stock for everyday retail. One place for sales, inventory and workflows.",
      url: "https://bunifulab.pythonanywhere.com/accounts/login/" },
    { title: "UremboPro", type: "Business", color: "#5b8def", tag: "DEMO", cta: "Open demo ↗",
      desc: "Salon management demo: services, retail stock, clients and sales, on sample data.",
      url: "https://techiemak.pythonanywhere.com/" },
    { title: "Chakula Chetu", type: "Everyday tools", color: "#f2a93b", tag: "LIVE", cta: "Open web app ↗",
      desc: "Baby-weaning planner with local Kenyan foods, plus a sensory-friendly feeding guide.",
      url: "https://chakula-chetu.vercel.app/" },
    { title: "Toyota ERC Unlock", type: "Everyday tools", color: "#7ac143", tag: "LIVE", cta: "Open tool ↗",
      desc: "Unlock codes for compatible Toyota Japanese head units.",
      url: "https://erc-unlock.vercel.app/" }
  ],

  /* WHAT YOU OFFER. price is optional and is plain text. */
  services: [
    // { title: "Logo and brand kit", price: "from KSh 25,000", desc: "What the client gets." }
  ],

  /* REAL words from real clients. */
  testimonials: [
    // { quote: "What they said.", name: "Client name", role: "Business" }
  ],

  /* PLAIN LINKS: anything that isn't a project */
  links: [
    { title: "SlipDrop", color: "#a78bfa", tag: "SRC", cta: "VIEW CODE →",
      desc: "Smoother, nicer POS receipts. (Yes, you’re holding one.)",
      url: "https://github.com/stickmanKE/slipdrop" },
    { title: "Pi Media Server", color: "#2fb3a6", tag: "OSS", cta: "EXPLORE →",
      desc: "Self-hosted Jellyfin, Sonarr and Radarr on a Raspberry Pi.",
      url: "https://github.com/stickmanKE" }
  ],

  summary: [
    { label: "Items shipped", value: "6" },
    { label: "Bugs (claimed)", value: "0" },
    { label: "Chai", value: "∞" }
  ],
  total: { label: "TOTAL", value: "useful things" },

  connect: {
    intro: "Payment method: say hello. Collaborations, practical problems and feedback welcome.",
    socials: [
      { label: "GitHub ↗", url: "https://github.com/stickmanKE" },
      { label: "TikTok ↗", url: "https://www.tiktok.com/@bunifulab" }
    ]
  },

  /* contact form: WhatsApp number in international format, no "+" */
  contact: {
    recipient: "Mark",
    whatsapp: "254715197114",
    email: "",
    dm: { label: "DM on TikTok ↗", url: "https://www.tiktok.com/@bunifulab" },
    button: "Hire me",
    types: ["Web app", "Website", "Shop or stock system", "Something else"],   // choices in the form, [] = none
    budgets: [],                                                               // e.g. ["Under KSh 20,000", "KSh 20,000–50,000"]
    heading: "Say hello.",
    blurb: "Stub no. 001 · Tell me what you need built.",
    stub: "- - - KEEP THIS STUB - - -"
  },

  thanks: { title: "Asante, karibu tena.", text: "Keep this receipt. No refunds, only updates." },
  stamp: { top: "MOMBASA", main: "PAID", bottom: "KENYA" },   // themes decide whether to show it
  footer: "© 2026 Mark Mgharo / Bunifulab · Made with intent in Mombasa",

  /* optional: rename the section headings, or change the order they appear in */
  // headings: { projects: "Selected work", services: "What I do", testimonials: "What clients say", links: "Links" },
  // order: ["projects", "services", "testimonials", "links"],

  features: {
    hire: true,     // "Hire me" button at the top, and floating while people scroll
    save: true,     // "Save contact" adds you to their phone book
    share: true,    // "Share" shows your link and a QR code
    tear: true,     // false = contact form is simply open, no tear strip
    picker: true    // shows a theme switcher at the bottom: great for demos, turn off on your real page
  }
};
