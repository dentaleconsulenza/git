/**
 * SITE CONFIG: every placeholder (brand, contacts, clinics, images, reviews) lives here.
 * Texts shown on the page live in src/i18n/{it,sq,en}.json.
 */

export const brand = {
  name: 'Consulenza Dentale Albania',
  email: 'dentaleconsulenza@gmail.com',
};

export const contacts = {
  // WhatsApp + calls. The ONLY number linked to WhatsApp.
  whatsapp: {
    display: '+355 69 486 6287',
    waId: '355694866287',
    tel: '+355694866287',
  },
  // Calls only. Never show a WhatsApp icon next to this number.
  italy: {
    display: '+39 377 347 9572',
    tel: '+393773479572',
  },
};

/** Builds an Unsplash URL at a given width. */
export const unsplash = (id, w = 1200, h) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=75`;

// HERO VIDEO: files in public/video, silent and cut to loop without a jump.
// 'wide' (1920x1080) sits right of the text on laptops; 'phone' is the banner above it on smaller screens.
// #t=7 starts it on the smile shown by the poster. Supplied by the client's side (Pexels 3761533).
// The clip of Italy (public/video/italy.mp4) is Pexels 36484574, free to use, also commercially.
export const heroVideo = {
  src: (size) => `/video/smile-${size}.mp4#t=7`,
  poster: (size) => `/video/smile-${size}.jpg`,
};

// IMAGES (Unsplash IDs). Swap an ID to change a picture.
export const images = {
  how: '1629909613654-28e377c37b09', // bright modern clinic interior
  includedChair: '1598256989800-fe5f95da9787', // dental chair
  includedModel: '1593022356769-11f762e25ed9', // implant / dental model
  includedSmile: '1609840114035-3c981b782dfe', // smile close-up
};

// PARTNER CLINICS (placeholders: replace names, image, bullets when ready).
export const clinics = [
  { id: 'a', name: 'Clinica Partner A', city: 'Tirana', image: '1598256989800-fe5f95da9787' },
  { id: 'b', name: 'Clinica Partner B', city: 'Tirana', image: '1642844613096-7b743b7d9915' },
];

// The made-up reviews below carry no "sample" tag while shown on this computer or through a
// temporary link, but the tag comes back by itself if the site is published with them.
export const showDemoTags = !/^(localhost|127\.0\.0\.1|\[::1\])$|\.(pinggy-free\.link|pinggy\.net|lhr\.life)$/.test(window.location.hostname);

// REVIEWS: DEMO PLACEHOLDERS. Replace with real reviews and drop `demo: true` (keep the same shape).
export const reviews = [
  {
    name: 'Giulia', city: 'Bologna', rating: 5, demo: true,
    text: {
      it: 'Mi hanno ascoltata con pazienza e spiegato ogni passaggio. Parlare con il chirurgo prima di partire mi ha tolto ogni dubbio.',
      sq: 'Më dëgjuan me durim dhe më shpjeguan çdo hap. Biseda me kirurgun para nisjes m\'i hoqi të gjitha dyshimet.',
      en: 'They listened patiently and explained every step. Talking to the surgeon before leaving cleared up all my doubts.',
    },
  },
  {
    name: 'Marco', city: 'Verona', rating: 5, demo: true,
    text: {
      it: 'Organizzazione precisa: transfer, hotel e appuntamenti. Mi sono sentito seguito dall\'inizio alla fine.',
      sq: 'Organizim i saktë: transferta, hotel dhe takime. U ndjeva i ndjekur nga fillimi deri në fund.',
      en: 'Precise organisation: transfers, hotel and appointments. I felt looked after from start to finish.',
    },
  },
  {
    name: 'Anna', city: 'Torino', rating: 5, demo: true,
    text: {
      it: 'Ci siamo incontrati di persona vicino a casa mia. Preventivo scritto chiaro, nessuna sorpresa.',
      sq: 'U takuam personalisht pranë shtëpisë sime. Preventiv i qartë me shkrim, asnjë surprizë.',
      en: 'We met in person near my home. Clear written quote, no surprises.',
    },
  },
  {
    name: 'Roberto', city: 'Milano', rating: 5, demo: true,
    text: {
      it: 'Avevo paura di andare all\'estero. Il consulente era sempre raggiungibile e traduceva tutto in clinica.',
      sq: 'Kisha frikë të shkoja jashtë. Konsulenti ishte gjithmonë i arritshëm dhe përkthente gjithçka në klinikë.',
      en: 'I was nervous about going abroad. The consultant was always reachable and translated everything at the clinic.',
    },
  },
  {
    name: 'Lucia', city: 'Bari', rating: 5, demo: true,
    text: {
      it: 'Mi hanno consigliato la clinica più adatta al mio caso, senza pressioni. Rifarei tutto.',
      sq: 'Më këshilluan klinikën më të përshtatshme për rastin tim, pa presion. Do ta bëja sërish.',
      en: 'They recommended the clinic best suited to my case, with no pressure. I would do it all again.',
    },
  },
  {
    name: 'Paolo', city: 'Firenze', rating: 5, demo: true,
    text: {
      it: 'Anche dopo il rientro mi hanno chiamato per sapere come stavo. Servizio serio e umano.',
      sq: 'Edhe pas kthimit më telefonuan për të pyetur si isha. Shërbim serioz dhe njerëzor.',
      en: 'Even after I got home they called to check how I was. A serious, caring service.',
    },
  },
];

// VIDEO TESTIMONIALS: DEMO PLACEHOLDERS. Add `src` (mp4 or YouTube URL) and `poster` when ready.
export const videoTestimonials = [
  { name: 'Nome', city: 'Città', src: null, poster: null },
  { name: 'Nome', city: 'Città', src: null, poster: null },
  { name: 'Nome', city: 'Città', src: null, poster: null },
  { name: 'Nome', city: 'Città', src: null, poster: null },
];

export const phonePrefixes = ['+39', '+355', '+41', '+49', '+33', '+44', '+43', '+32', '+1'];
