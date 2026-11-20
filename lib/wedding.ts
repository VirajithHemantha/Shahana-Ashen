// All invitation content lives here: edit this file to customise the site.

export const wedding = {
  partner1: "Dilini",
  partner2: "Chamara",
  monogram: ["D", "C"] as const,

  // Public address of the site, used for guest links and link previews.
  // Leave empty to use whatever domain the admin page is opened on.
  baseUrl: "",

  eventName: "Engagement Ceremony",
  dateShort: "11 . 12 . 26",
  dateLong: "11 December 2026",
  start: "2026-12-11T09:00:00+05:30",
  end: "2026-12-11T14:00:00+05:30",

  parents: [
    // Entries left empty are hidden on the site
    { label: "Parents of the bride", names: "Mr. & Mrs. Nimal Jayasinghe" },
    { label: "Parents of the groom", names: "Mr. & Mrs. Ananda Wickramasinghe" },
  ],

  venue: {
    name: "Green Court",
    area: "Homagama",
    address: "Homagama, Sri Lanka",
    mapQuery: "Green Court, Homagama, Sri Lanka",
  },

  // Written on the letter that rises out of the envelope
  letter:
    "With joyful hearts we are taking the next step of our story, and we would love to share it with the people we hold closest. Please join us for a morning of blessings, rings and celebration.",

  // Shown under the flip calendar
  dateDay: "Friday, 11 December 2026",
  dateNote: "we welcome you from nine in the morning",

  // Order of the day, shown as a timeline. Leave time empty for "to follow".
  events: [
    { time: "9:00", period: "AM", title: "Welcome", note: "Arrival and greetings at Green Court" },
    { time: "", period: "", title: "Ceremony", note: "The exchange of rings" },
    { time: "", period: "", title: "Celebration", note: "Lunch, laughter and photographs together" },
  ],

  // Add phone numbers like { label: "Zeinab · 07X XXX XXXX", href: "tel:07XXXXXXXX", whatsapp: false }
  contacts: [] as { label: string; href: string; whatsapp: boolean }[],

  // Dress code shown under the Details cards
  dressCode: {
    title: "Our theme colours",
    note: "We'd love to see you in soft lavender, mauve, plum, blush, taupe or white.",
    colors: [
      { name: "Lavender", hex: "#CFC5D8" },
      { name: "Mauve", hex: "#A497B0" },
      { name: "Plum", hex: "#6E5684" },
      { name: "Blush", hex: "#E8D9CF" },
      { name: "Taupe", hex: "#C8AA98" },
      { name: "White", hex: "#FFFFFF" },
    ],
  },

  // Short notes shown as paper cards. Remove an entry to hide it.
  wishes: [
    { title: "Be on time", text: "The ceremony begins in the morning, so please arrive a little early and settle in." },
  ],

  // Questions & answers. Remove an entry to hide it.
  faq: [
    { q: "What time should I arrive?", a: "We welcome guests from 9:00 AM, and the ceremony follows shortly after." },
    { q: "Where is the venue?", a: "Green Court, Homagama. Use the Get directions button above to open it in Maps." },
    { q: "Can I bring someone with me?", a: "Please include everyone coming with you in the guest count when you reply." },
  ],

  maxGuests: 6,

  // Google Apps Script web app that saves RSVPs to the sheet (google-apps-script/Code.gs).
  // The RSVP_SCRIPT_URL environment variable overrides this.
  rsvpScriptUrl: "https://script.google.com/macros/s/AKfycbzvHSXCh9NvnbWSJI6D8TTP366a4CVwVPmWbF1u5M0gEC-Y2ZHy6PdPqCUy46K5S8FBYA/exec",
};

export const coupleNames = `${wedding.partner1} & ${wedding.partner2}`;

// Link-preview image for WhatsApp, Facebook, etc.
export const ogImage = { url: "/assets/og-image.jpg", width: 1200, height: 1200, alt: `${coupleNames} · ${wedding.eventName}` };

export const mapsLink =
  "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(wedding.venue.mapQuery);

export const mapsEmbed =
  "https://maps.google.com/maps?q=" + encodeURIComponent(wedding.venue.mapQuery) + "&z=14&output=embed";
