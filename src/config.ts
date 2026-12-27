// ✏️ Edit everything here — no other file needs to change.
export const CONFIG = {
  name: "Cyril Lina Bandelaria",
  firstName: "Cyril",
  eventStartISO: "2027-01-25T17:00:00+08:00", // ISO with timezone
  durationHours: 5,
  dateLabel: "January 25, 2027",
  timeLabel: "5:00 in the evening",
  celebration: "Cyril's 18th Birthday",
  venue: "The Garden Pavilion",
  address: "123 Sunset Avenue, Tagaytay City, Cavite",
  dressCode: "Formal — champagne, gold & warm neutrals",
  motif: "Golden Hour",
  music: "/audio/golden-hour.mp3", // add your own licensed file here
  heroPhoto: "/photos/hero.jpg",
  portraitPhoto: "/photos/portrait.jpg",
  venuePhoto: "/photos/venue.jpg",
  note: "Eighteen years of memories, dreams, laughter, and countless blessings. As I step into a new chapter of my life, I would love to celebrate this special milestone surrounded by the people who have made my journey meaningful.",
  quote: "Some of the best things happen in the last light of the day.",
};

export type Photo = { src: string; caption: string; category: string };
export const PHOTOS: Photo[] = [
  { src: "/photos/g1.jpg", caption: "", category: "Portrait" },
  { src: "/photos/g2.jpg", caption: "", category: "Portrait" },
  { src: "/photos/g3.jpg", caption: "", category: "Portrait" },
  { src: "/photos/g4.jpg", caption: "", category: "Portrait" },
  { src: "/photos/g5.jpg", caption: "", category: "Portrait" },
  { src: "/photos/g6.jpg", caption: "", category: "Landscape" },
  { src: "/photos/g7.jpg", caption: "", category: "Landscape" },
  { src: "/photos/g8.jpg", caption: "", category: "Portrait" },
  { src: "/photos/g9.jpg", caption: "", category: "Portrait" },
  { src: "/photos/g10.jpg", caption: "", category: "Landscape" },
  { src: "/photos/g11.jpg", caption: "", category: "Landscape" },
  { src: "/photos/g12.jpg", caption: "", category: "Portrait" },
  { src: "/photos/g13.jpg", caption: "", category: "Portrait" },
  { src: "/photos/g14.jpg", caption: "", category: "Portrait" },
  { src: "/photos/g15.jpg", caption: "", category: "Portrait" },
  { src: "/photos/g16.jpg", caption: "", category: "Portrait" },
];

export const PROGRAM = [
  ["5:00 PM", "Guest Arrival & Registration"], ["5:30 PM", "Opening Prayer"],
  ["5:35 PM", "Welcome Remarks"], ["5:45 PM", "Grand Entrance of the Debutant"],
  ["6:15 PM", "Dinner"], ["7:15 PM", "18 Roses"], ["7:45 PM", "18 Candles"],
  ["8:15 PM", "18 Bills"], ["8:30 PM", "Special Performances"],
  ["9:00 PM", "Birthday Celebration"], ["9:45 PM", "Closing Remarks"],
];

// 👑 The Eighteen — replace the dummy names with your real guests (keep 18 each, in order).
export const EIGHTEEN = {
  roses: {
    label: "18 Roses",
    blurb: "Eighteen people who have shaped her journey, each offering a rose and a wish.",
    names: ["Maria Santos", "Jose Santos", "Ana Reyes", "Miguel Reyes", "Lola Carmen", "Lolo Ben", "Tita Grace", "Tito Ramon", "Sofia Cruz", "Gabriel Cruz", "Clara Mendoza", "Rafael Mendoza", "Bianca Lim", "Daniel Lim", "Katrina Tan", "Paolo Tan", "Elena Garcia", "Marco Garcia"],
  },
  candles: {
    label: "18 Candles",
    blurb: "Eighteen friends who light a candle for the years behind and the ones ahead.",
    names: ["Angela Ramos", "Patricia Dizon", "Nicole Bautista", "Jasmine Flores", "Carlo Aquino", "Andrea Villanueva", "Mika Navarro", "Trisha Castillo", "Joshua Pascual", "Samantha Ocampo", "Lance Domingo", "Hannah Salazar", "Vince Mercado", "Isabel Aguilar", "Kyle Soriano", "Danica Robles", "Ethan Valdez", "Chloe Manalo"],
  },
  bills: {
    label: "18 Bills",
    blurb: "Eighteen special guests who share a gift of blessing and good fortune.",
    names: ["Tita Rosario", "Tito Alfredo", "Ninang Lorna", "Ninong Eduardo", "Tita Beth", "Tito Manny", "Ninang Cecile", "Ninong Arnold", "Tita Joy", "Tito Nestor", "Ninang Myrna", "Ninong Cesar", "Tita Linda", "Tito Romeo", "Ninang Flor", "Ninong Dante", "Tita Marites", "Tito Gerry"],
  },
};

// ✉️ RSVP — guests reply through the form; the endpoint (see api/rsvp.ts) sends the email + text.
export const RSVP = {
  endpoint: "/api/rsvp",
  maxGuests: 5, // most people one reply can cover
  deadline: "January 10, 2027",
};