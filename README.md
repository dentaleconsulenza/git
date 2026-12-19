# Consulenza Dentale Albania (demo landing page)

React + Vite + Tailwind v4, one page, trilingual (IT default, SQ, EN).

```
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

## Where to change things

| What | File |
|---|---|
| All page copy (per language) | `src/i18n/it.json`, `sq.json`, `en.json` |
| Phone numbers, email, images, clinics, reviews, video testimonials, phone prefixes | `src/data/site.js` |
| Colours and fonts | `src/index.css` (`@theme` block) |
| Default SEO / Open Graph tags | `index.html` (updated live per language by `src/i18n/index.jsx`) |

- In copy, `*text*` renders as the teal highlight in headings.
- WhatsApp links always go to the Albanian number (`contacts.whatsapp.waId`) with the active language's message.
- Reviews and video testimonials are marked as demo on the page. Replace the arrays in `site.js`.
- Images are Unsplash IDs: swap an ID in `images` or `clinics` to change a picture.
- The form is sent by `src/data/sendLead.js`: for now through Netlify Forms (enable form detection and add an email notification in Netlify). On localhost nothing is sent. On Vercel, replace it with Resend and remove the hidden form in `index.html`.
- It also saves the request into the CRM demo below, in the visitor's own browser.
- Before going live: Open Graph URL and image, privacy and cookie pages.

## CRM panel (demo) at /admin/

- Open http://localhost:5173/admin/ (Albanian and Italian, switch in the top bar).
- DEMO: contacts live only in the browser's localStorage, with sample contacts. No login yet.
- All reads and writes go through `src/admin/store.js`: swap those functions for the real backend (e.g. Supabase) later.
- Texts: `src/admin/i18n.js`. Screens: `src/admin/AdminApp.jsx` (menu), `src/admin/pages.jsx` (today, all contacts) and `src/admin/ContactPanel.jsx` (one contact, new contact), `src/admin/Journey.jsx` (the five steps), `src/admin/messages.js` (ready-made WhatsApp messages).
- The status is calculated from the information entered (`deriveStatus` in `store.js`), never set by hand.
- Designed for a tablet first (also phone and laptop), for an older user: clear text, large touch targets.
