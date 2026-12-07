// All invitation content lives here: edit this file to customise the site.

export const wedding = {
  partner1: "Shahana",
  partner2: "Ashen",
  monogram: ["S", "A"] as const,

  // Public address of the site, used for guest links and link previews.
  // Leave empty to use whatever domain the admin page is opened on.
  baseUrl: "",

  eventName: "Wedding Celebration",
  dateShort: "18 . 02 . 27",
  dateLong: "18 February 2027",
  start: "2027-02-18T18:20:00+05:30",
  end: "2027-02-18T23:00:00+05:30",

  parents: [
    // Entries left empty are hidden on the site
    { label: "Parents of the bride", names: "Mr. Mohomad Nazar & Mrs. Geethani Warnakulasooriya" },
    { label: "Parents of the groom", names: "Mr. Palitha Yasaratne & Mrs. Nayana de Silva" },
  ],

  venue: {
    name: "ITC Ratnadipa",
    area: "Colombo",
    address: "21 Galle Face Centre Road, Colombo 01, Sri Lanka",
    mapQuery: "ITC Ratnadipa, Galle Face Centre Road, Colombo, Sri Lanka",
  },

  // Written on the letter that rises out of the envelope
  letter:
    "Together with our families, we joyfully invite you to celebrate our marriage. Please join us for the Poruwa ceremony and an evening of dinner, music and celebration by the sea in Colombo.",

  // Shown under the flip calendar
  dateDay: "Thursday, 18 February 2027",
  dateNote: "the Poruwa ceremony begins at 6.20 in the evening",

  // Our love story, told in chapters with a photo each (pictures live in public/media).
  // pos moves the crop of a photo inside its frame (CSS object-position).
  story: [
    { title: "The Beginning", photo: "/media/story-1.webp", pos: "center 30%", text: "We met as classmates… but destiny had a different plan for us." },
    { title: "Our First Outing", photo: "/media/story-2.webp", pos: "62% center", text: "Our first little adventure, a memory forever treasured." },
    { title: "The Proposal", photo: "/media/story-3.webp", pos: "center 78%", text: "What seemed like an ordinary dinner date became an unforgettable night, when we chose forever. 💍" },
    { title: "Our Engagement", photo: "/media/story-4.webp", pos: "center 30%", text: "Two hearts, one promise, and a beautiful future waiting to unfold. ❤️" },
  ],

  // Add phone numbers like { label: "Zeinab · 07X XXX XXXX", href: "tel:07XXXXXXXX", whatsapp: false }
  contacts: [] as { label: string; href: string; whatsapp: boolean }[],

  // Questions & answers. Remove an entry to hide it.
  faq: [
    { q: "What time should I arrive?", a: "The Poruwa ceremony begins at 6:20 PM, so please arrive a little earlier to be seated in time." },
    { q: "Where is the venue?", a: "ITC Ratnadipa, 21 Galle Face Centre Road, Colombo 01. Use the Get directions button above to open it in Maps." },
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
