/**
 * Sends a request from the website form.
 * Temporary: Netlify Forms, which forwards it by email (set up in the Netlify dashboard).
 * Later, on Vercel: replace the fetch below with the Resend function.
 */
const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

export async function sendLead({ name, phone, treatment, language }) {
  if (isLocal) {
    // Local preview: nothing is sent.
    await new Promise((resolve) => setTimeout(resolve, 700));
    return;
  }
  const res = await fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      'form-name': 'consulenza',
      subject: `Kërkesë e re nga faqja: ${name}`,
      Emri: name,
      Telefoni: phone,
      Trajtimi: treatment,
      Gjuha: language,
    }).toString(),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Form not accepted: ${res.status}`);
}
