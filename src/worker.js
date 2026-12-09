// Havron Technology website Worker.
// Everything under public/ is served as static assets. The Worker only runs first
// for /api/* (see "run_worker_first" in wrangler.jsonc), which handles the contact form.
//
// The form posts to /api/contact. The message is emailed to CONTACT_TO with the
// Cloudflare Email Service "send_email" binding (EMAIL). The visitor is redirected to
// /contact/thanks/ on success or /contact/error/ (which offers a mailto fallback) if
// sending fails, for example before the sending domain is onboarded in Cloudflare.

const REASONS = {
  assessment: "Free IT assessment",
  newbusiness: "New business setup",
  quote: "Quote request",
  consultation: "Consultation or question",
  support: "Support (existing client)",
  other: "General inquiry",
};

const LIMITS = { name: 100, company: 150, email: 254, phone: 40, message: 5000 };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact" || url.pathname === "/api/contact/") {
      if (request.method !== "POST") {
        return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
      }
      return handleContact(request, env, url);
    }
    // Any other /api/* path: hand back to static assets (serves the 404 page).
    return env.ASSETS.fetch(request);
  },
};

async function handleContact(request, env, url) {
  const redirect = (path) => Response.redirect(new URL(path, url.origin).toString(), 303);

  // Only accept posts from our own pages.
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return new Response("Forbidden", { status: 403 });

  // Basic per-IP rate limit (if the binding is configured).
  if (env.CONTACT_LIMITER) {
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const { success } = await env.CONTACT_LIMITER.limit({ key: ip });
    if (!success) return new Response("Too many messages. Please try again in a minute.", { status: 429 });
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return redirect("/contact/error/");
  }
  const get = (key) => String(form.get(key) ?? "").trim();

  // Honeypot: real visitors never see or fill this field. Pretend it worked.
  if (get("website")) return redirect("/contact/thanks/");

  const oneLine = (s) => s.replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ");
  const data = {
    reason: REASONS[get("reason")] ? get("reason") : "other",
    name: oneLine(get("name")).slice(0, LIMITS.name),
    company: oneLine(get("company")).slice(0, LIMITS.company),
    email: oneLine(get("email")).slice(0, LIMITS.email),
    phone: oneLine(get("phone")).slice(0, LIMITS.phone),
    message: get("message").replace(/\r\n/g, "\n").slice(0, LIMITS.message),
  };

  const validEmail = /^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[A-Za-z]{2,}$/.test(data.email);
  const linkCount = (data.message.match(/https?:\/\//gi) || []).length;
  if (!data.name || !validEmail || data.message.length < 10 || linkCount > 3) {
    return redirect("/contact/error/");
  }

  const to = env.CONTACT_TO;
  const from = env.CONTACT_FROM;
  if (!env.EMAIL || !to || !from) {
    console.error("contact form: email sending is not configured");
    return redirect("/contact/error/");
  }

  const reasonLabel = REASONS[data.reason];
  const who = data.company ? `${data.name} (${data.company})` : data.name;
  const subject = `Website: ${reasonLabel} from ${who}`.slice(0, 200);
  const rows = [
    ["Reason", reasonLabel],
    ["Name", data.name],
    ["Company", data.company || "-"],
    ["Email", data.email],
    ["Phone", data.phone || "-"],
  ];
  const text =
    rows.map(([k, v]) => `${k}: ${v}`).join("\n") +
    `\n\nMessage:\n${data.message}\n\n` +
    `Sent from the contact form on ${url.hostname}. Reply to this email to answer ${data.name}.`;
  const html =
    `<table cellpadding="4" style="font-family:Arial,sans-serif;font-size:14px">` +
    rows.map(([k, v]) => `<tr><th align="left">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("") +
    `</table><p style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap">${esc(data.message)}</p>` +
    `<p style="font-family:Arial,sans-serif;font-size:12px;color:#666">Sent from the contact form on ${esc(url.hostname)}. Reply to this email to answer ${esc(data.name)}.</p>`;

  try {
    await env.EMAIL.send({
      from: { email: from, name: "Havron website" },
      to,
      replyTo: data.email,
      subject,
      text,
      html,
    });
  } catch (err) {
    console.error("contact form: send failed", err && (err.code || err.message));
    return redirect("/contact/error/");
  }
  return redirect("/contact/thanks/");
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
