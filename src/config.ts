// ✏️ Edit everything here — no other file needs to change.
export const CONFIG = {
  name: "Cyril Lina Bandelaria",
  firstName: "Cyril",
  eventStartISO: "2027-01-30T16:30:00+08:00", // ISO with timezone
  durationHours: 5,
  dateLabel: "January 30, 2027",
  timeLabel: "4:30 in the afternoon",
  celebration: "Cyril's 18th Birthday",
  venue: "La Isobel Venue and Resort",
  address: "Santa Cruz, Santo Tomas, Batangas",
  dressCode: "Semi-Formal — Formal - Pastel Elegance (any pastel shade except yellow)",
  motif: "Pastel Elegance",
  music: "/audio/golden-hour.mp3", // add your own licensed file here
  heroPhoto: "/photos/hero.jpg",
  portraitPhoto: "/photos/portrait.jpg",
  venuePhoto: "/photos/venue.jpg",
  note: "Eighteen years of memories, dreams, laughter, and countless blessings. As I step into a new chapter of my life, I would love to celebrate this special milestone surrounded by the people who have made my journey meaningful.",
  quote: "Some of the best things happen in the last light of the day.",
  theme: "Golden Hour"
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
  ["4:30 PM", "Guest Arrival & Registration"],
  ["5:00 PM", "Opening Prayer"],
  ["5:05 PM", "Welcome Remarks"],
  ["5:15 PM", "Grand Entrance of the Debutant"],
  ["5:30 PM", "Dinner"],
  ["7:00 PM", "18 Blue Bills"], 
  ["7:25 PM", "18 Gifts/Treasures"],
  ["8:00 PM", "18 Bible Verses/Blessings"],
  ["8:25 PM", "18 Sunflower"],
  ["9:00 PM", "Birthday Celebration & Cake Ceremony"],
  ["9:30 PM", "Photo Opportunity & Social Time"],
  ["9:45 PM", "Closing Remarks"],
];

// 👑 The Eighteen — replace the dummy names with your real guests (keep 18 each, in order).

export const EIGHTEEN = {
  roses: {
    label: "18 Sunflowers",
    blurb: "Eighteen special people sharing their love, wishes, and blessings as she welcomes a beautiful new chapter.",
    names: [
      "Skylar Borja",
      "Joshua Oba",
      "Kuya Moises Blanca",
      "Kuya Jared Macabale",
      "Nathan Silva",
      "Jhayden Rosita",
      "Carl Lumanglas",
      "Aldreigh Perez",
      "Russel Mercado",
      "Clark Alvares",
      "Chase Osorio",
      "Moxie Lina",
      "Jedidiah Razo",
      "Sean Bandelaria",
      "Emman Bandelaria",
      "Ninong Melvin Lina",
      "Papa Jojo Mercado",
      "Tatay Senen Bandelaria",
    ],
  },

  candles: {
    label: "18 Gifts / Treasures",
    blurb: "Eighteen treasured friends and loved ones sharing meaningful gifts and heartfelt wishes.",
    names: [
      "Czanica Mendoza",
      "Sofia Erielle Torino",
      "Jianna Zoey Villena",
      "Princess Dela Vega",
      "Jazmyne Zamora",
      "Maria Angelica Morcilla",
      "Nikaelah Bunsol",
      "Alexxandra Delante",
      "Loraine Mendoza & Ashley Cedillo",
      "Ronielle Aguila",
      "Alexynne Inandan",
      "Denisse De las alas",
      "Glen Tan",
      "Genefhel Panaligan",
      "Jamaica & Sica De Castro",
      "Ate Chelzea Suarez & Krysia De Torres",
      "Shirynne Manalo",
      "Ate Wotie & Prikhiya Mercado",
    ],
  },

  blessings: {
    label: "18 Bible Verses / Blessings",
    blurb: "Eighteen heartfelt prayers, Bible verses, and words of wisdom to guide her through life's journey.",
    names: [
      "Ate Ever Suarez",
      "Ate Noemi De Torres",
      "Ate Joy Olan",
      "Ate Abe De Castro",
      "Ate Lorna Silva",
      "Ate Aurea Andrade",
      "Ate Lovely Zara",
      "Kuya Kris Suarez",
      "Ate Jehovah Botardo",
      "Ate Liezl De Torres",
      "Ate Daisy Cañares",
      "Ate Belen De Silva",
      "Ate Irma Macabale",
      "Ate Ronita Fabrero",
      "Pastor Dan Guzman",
      "Pastor Milbert Dimaano",
      "Pastor Jun Catindig",
      "Inay Yollie Lina",
    ],
  },

  bills: {
    label: "18 Blue Bills",
    blurb: "Eighteen special people sharing their blessings and well wishes for her future.",
    names: [
      "Daddy Marlon Lina",
      "Tita Arnie Osorio",
      "Tito Bayron Osorio",
      "Ninang Analen Lina",
      "Ninong Michael Lina",
      "Ninang Rina Lina",
      "Ninang Melgie Mercado",
      "Inay Yollie Lina",
      "Tita Cora Bandelaria",
      "Tita Melba Bandelaria",
      "Tita Ellen Razo",
      "Tito Mario Bandelaria",
      "Tita Junna Bandelaria",
      "Ninong Noel Bandelaria",
      "Lola Sonia De Torres",
      "Ate Juvy Mayo",
      "Krystel Anne Borja",
      "Mely Osorio",
    ],
  },
};

// ✉️ RSVP — guests reply through the form; the endpoint (see api/rsvp.ts) sends the email + text.
export const RSVP = {
  endpoint: "/api/rsvp",
  maxGuests: 2, // most people one reply can cover
  deadline: "January 15, 2027",
};