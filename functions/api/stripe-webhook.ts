import { hmacHex, verifyStripeSignature } from "../_lib/crypto";
import { PLANOS_FILES, LINK_TTL_DAYS } from "../_lib/planos";

interface Env {
  STRIPE_WEBHOOK_SECRET: string;
  RESEND_API_KEY: string;
  DOWNLOAD_SECRET: string;
  SITE_URL?: string;
}

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

export const onRequestPost = async ({
  request,
  env,
}: {
  request: Request;
  env: Env;
}) => {
  const payload = await request.text();
  const ok = await verifyStripeSignature(
    payload,
    request.headers.get("stripe-signature"),
    env.STRIPE_WEBHOOK_SECRET,
  );
  if (!ok) return new Response("Firma inválida", { status: 400 });

  const event = JSON.parse(payload);
  if (event.type !== "checkout.session.completed") {
    return new Response("Evento ignorado", { status: 200 });
  }

  const session = event.data.object;
  if (session.payment_status !== "paid") {
    return new Response("Pago aún no confirmado", { status: 200 });
  }

  const email: string | undefined = session.customer_details?.email;
  if (!email) return new Response("Sin correo del cliente", { status: 200 });

  const name: string = session.customer_details?.name ?? "";
  const site = env.SITE_URL ?? "https://www.arquimedica.com.mx";
  const exp = Math.floor(Date.now() / 1000) + LINK_TTL_DAYS * 86400;

  const links = await Promise.all(
    PLANOS_FILES.map(async (f) => {
      const sig = await hmacHex(env.DOWNLOAD_SECRET, `${f.id}.${exp}`);
      return {
        label: f.label,
        url: `${site}/api/descarga?f=${f.id}&exp=${exp}&sig=${sig}`,
      };
    }),
  );

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#2F3D43">
    <h2 style="color:#356879">¡Gracias por tu compra${name ? ", " + esc(name) : ""}!</h2>
    <p>Aquí están los planos arquitectónicos de la clínica de hemodiálisis. Descarga cada archivo con su enlace:</p>
    <ul>${links.map((l) => `<li style="margin:8px 0"><a href="${l.url}">${esc(l.label)}</a></li>`).join("")}</ul>
    <p style="font-size:13px;color:#64748B">Los enlaces expiran en ${LINK_TTL_DAYS} días. Si necesitas uno nuevo, responde a este correo.</p>
    <hr style="border:none;border-top:1px solid #E2E8ED;margin:20px 0" />
    <p style="font-size:13px;color:#64748B">Los planos son de referencia, para adaptarse e implementarse por el Responsable Sanitario / personal competente de cada establecimiento, de acuerdo con sus espacios. El archivo DWG se entrega sin calidad de línea.</p>
    <p style="font-size:13px;color:#64748B">Arqui-Médica · www.arquimedica.com.mx</p>
  </div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `planos-${session.id}`,
    },
    body: JSON.stringify({
      from: "Arqui-Médica <ventas@arquimedica.com.mx>",
      to: [email],
      reply_to: "ventas@arquimedica.com.mx",
      subject: "Tus planos para clínica de hemodiálisis — Arqui-Médica",
      html,
    }),
  });

  if (!res.ok) {
    console.error("Resend error", res.status, await res.text());
    return new Response("Error al enviar correo", { status: 500 });
  }
  return new Response("OK", { status: 200 });
};
