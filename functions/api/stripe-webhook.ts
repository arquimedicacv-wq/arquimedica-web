import { hmacHex, verifyStripeSignature } from "../_lib/crypto";
import { PLANOS_FILES, PROYECTOS, LINK_TTL_DAYS } from "../_lib/planos";
import {
  planosAlcance,
  planosNotaDwg,
} from "../../src/data/planosHemodialisis";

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
        filename: f.filename,
        project: f.project,
        url: `${site}/api/descarga?f=${f.id}&exp=${exp}&sig=${sig}`,
      };
    }),
  );

  const fileRow = (l: (typeof links)[number]) => {
    const ext = l.filename.split(".").pop()!.toUpperCase();
    const badgeBg = ext === "DWG" ? "#FFF4CC" : "#E6FCFC";
    const badgeFg = ext === "DWG" ? "#8A6A00" : "#356879";
    return `
      <tr><td style="padding:5px 0">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E2E8ED;border-radius:10px;background:#F7F9FA">
          <tr>
            <td style="padding:12px 16px">
              <span style="display:inline-block;background:${badgeBg};color:${badgeFg};font-size:11px;font-weight:700;padding:3px 8px;border-radius:6px;letter-spacing:.5px">${ext}</span>
              <span style="font-size:14px;font-weight:600;color:#2F3D43;margin-left:8px">${esc(l.label)}</span>
            </td>
            <td align="right" style="padding:12px 16px">
              <a href="${l.url}" style="display:inline-block;background:#356879;color:#ffffff;text-decoration:none;font-size:13px;font-weight:700;padding:9px 16px;border-radius:8px">Descargar</a>
            </td>
          </tr>
        </table>
      </td></tr>`;
  };

  const rows = PROYECTOS.map(
    (proj) => `
      <tr><td style="padding:${proj.id === 1 ? "0" : "18px"} 0 6px">
        <p style="margin:0;font-size:15px;font-weight:700;color:#356879;border-bottom:2px solid #2AC5CA;padding-bottom:6px">${esc(proj.name)}</p>
      </td></tr>
      ${links
        .filter((l) => l.project === proj.id)
        .map(fileRow)
        .join("")}`,
  ).join("");

  const html = `<!doctype html>
<html lang="es"><body style="margin:0;padding:0;background:#EEF2F4">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF2F4;padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#2F3D43">
        <tr><td style="height:6px;background:#2AC5CA;font-size:0;line-height:0">&nbsp;</td></tr>
        <tr><td align="center" style="padding:28px 32px 8px">
          <img src="${site}/images/Logo.png" alt="Arqui-Médica" width="180" style="display:block;border:0;height:auto;max-width:180px" />
        </td></tr>
        <tr><td style="padding:16px 32px 0">
          <h1 style="margin:0 0 8px;font-size:24px;line-height:1.3;color:#2F3D43">¡Gracias por tu compra${name ? ", " + esc(name) : ""}!</h1>
          <p style="margin:0;font-size:15px;line-height:1.6;color:#64748B">Tu pago fue confirmado. Aquí están los planos arquitectónicos de la clínica de hemodiálisis, organizados en <strong>2 proyectos</strong>. Descarga los archivos de cada uno:</p>
        </td></tr>
        <tr><td style="padding:20px 32px 4px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
        </td></tr>
        <tr><td style="padding:8px 32px 0">
          <p style="margin:0;font-size:13px;line-height:1.5;color:#64748B"> Los enlaces expiran en ${LINK_TTL_DAYS} días. Si necesitas uno nuevo, responde a este correo.</p>
        </td></tr>
        <tr><td style="padding:20px 32px 0">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFF9E5;border-left:4px solid #FFD245;border-radius:6px">
            <tr><td style="padding:14px 16px;font-size:13px;line-height:1.6;color:#5C4A00">
              <strong>Alcance de la compra</strong><br />
              ${planosAlcance.map((p) => `<span style="display:block;margin-top:6px">${p}</span>`).join("")}
              <span style="display:block;margin-top:6px">${planosNotaDwg}</span>
              </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:28px 32px">
          <p style="margin:0;font-size:14px;color:#2F3D43">¿Dudas? Responde a este correo o escríbenos a <a href="mailto:ventas@arquimedica.com.mx" style="color:#356879">ventas@arquimedica.com.mx</a>.</p>
        </td></tr>
        <tr><td align="center" style="background:#2F3D43;padding:18px 32px">
          <p style="margin:0;font-size:12px;color:#ffffffb3">Arqui-Médica · <a href="${site}" style="color:#2AC5CA;text-decoration:none">www.arquimedica.com.mx</a></p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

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
  try {
    const cd = session.customer_details ?? {};
    const amount =
      typeof session.amount_total === "number"
        ? (session.amount_total / 100).toLocaleString("en-US", {
            minimumFractionDigits: 2,
          }) +
          " " +
          String(session.currency ?? "").toUpperCase()
        : "—";
    const country: string = cd.address?.country ?? "—";
    const dashboard = session.payment_intent
      ? `https://dashboard.stripe.com/${session.livemode ? "" : "test/"}payments/${session.payment_intent}`
      : null;
    const fecha = new Date(
      (session.created ?? Date.now() / 1000) * 1000,
    ).toLocaleString("es-MX", { timeZone: "America/Mexico_City" });

    const row = (k: string, v: string) =>
      `<tr>
        <td style="padding:11px 0;border-bottom:1px solid #E2E8ED;color:#64748B;font-size:13px;width:120px;vertical-align:top">${k}</td>
        <td style="padding:11px 0;border-bottom:1px solid #E2E8ED;font-size:14px;font-weight:600;color:#2F3D43;vertical-align:top;word-break:break-word">${v}</td>
      </tr>`;

    const btn = (
      href: string,
      label: string,
      bg: string,
      fg: string,
      border = bg,
    ) =>
      `<a href="${href}" style="display:inline-block;background:${bg};color:${fg};border:1px solid ${border};text-decoration:none;font-size:14px;font-weight:700;padding:12px 22px;border-radius:10px;margin:0 6px 8px 0">${label}</a>`;

    const initial = esc(String((cd.name ?? email)[0] ?? "?").toUpperCase());
    const chipBg = session.livemode ? "#DCFCE7" : "#FEF3C7";
    const chipFg = session.livemode ? "#166534" : "#92400E";
    const chipText = session.livemode ? "Pago real" : "Pago de prueba";
    const [amountValue, amountCur] = amount.split(" ");

    const notifHtml = `<!doctype html>
<html lang="es"><body style="margin:0;padding:0;background:#EEF2F4">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF2F4;padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#2F3D43">
        <tr><td style="height:6px;background:#2AC5CA;font-size:0;line-height:0">&nbsp;</td></tr>

        <!-- Encabezado con logo -->
        <tr><td style="padding:22px 32px 0">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            <td><img src="${site}/images/Logo.png" alt="Arqui-Médica" width="140" style="display:block;border:0;height:auto;max-width:140px" /></td>
            <td align="right"><span style="display:inline-block;background:${chipBg};color:${chipFg};font-size:12px;font-weight:700;padding:5px 12px;border-radius:999px">${chipText}</span></td>
          </tr></table>
        </td></tr>

        <!-- Banner del monto -->
        <tr><td style="padding:20px 32px 0">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#2F3D43;border-radius:12px">
            <tr><td style="padding:22px 24px">
              <p style="margin:0 0 4px;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#2AC5CA;font-weight:700">Nueva venta</p>
              <p style="margin:0 0 10px;font-size:15px;color:#ffffffcc">Planos arquitectónicos para clínica de hemodiálisis</p>
              <p style="margin:0;font-size:38px;line-height:1.1;font-weight:800;color:#FFD245">${esc(amountValue ?? amount)} <span style="font-size:16px;font-weight:700;color:#ffffffb3">${esc(amountCur ?? "")}</span></p>
            </td></tr>
          </table>
        </td></tr>

        <!-- Comprador -->
        <tr><td style="padding:24px 32px 0">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td style="width:44px;height:44px;border-radius:22px;background:#356879;color:#ffffff;font-size:18px;font-weight:700;text-align:center;vertical-align:middle">${initial}</td>
            <td style="padding-left:12px">
              <p style="margin:0;font-size:16px;font-weight:700;color:#2F3D43">${esc(cd.name ?? "Sin nombre")}</p>
              <p style="margin:2px 0 0;font-size:13px;color:#64748B">${esc(email)}</p>
            </td>
          </tr></table>
        </td></tr>

        <!-- Detalle -->
        <tr><td style="padding:12px 32px 0">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${row("Correo", `<a href="mailto:${esc(email)}" style="color:#356879;text-decoration:none">${esc(email)}</a>`)}
            ${row("Teléfono", esc(cd.phone ?? "No proporcionado"))}
            ${row("País", esc(country))}
            ${row("Fecha", esc(fecha))}
            ${row("ID de sesión", `<span style="font-family:Consolas,monospace;font-size:12px;font-weight:400;color:#64748B">${esc(String(session.id))}</span>`)}
          </table>
        </td></tr>

        <!-- Acciones -->
        <tr><td style="padding:22px 32px 0">
          ${btn(`mailto:${esc(email)}`, "Responder al cliente", "#356879", "#ffffff")}
          ${dashboard ? btn(dashboard, "Ver pago en Stripe", "#ffffff", "#356879", "#356879") : ""}
        </td></tr>

        <tr><td style="padding:8px 32px 26px">
          <p style="margin:0;font-size:12px;line-height:1.6;color:#64748B">✅ Al cliente ya se le enviaron los enlaces de descarga automáticamente (2 proyectos, 5 archivos).</p>
        </td></tr>

        <tr><td align="center" style="background:#2F3D43;padding:16px 32px">
          <p style="margin:0;font-size:12px;color:#ffffffb3">Aviso interno · Arqui-Médica · <a href="${site}" style="color:#2AC5CA;text-decoration:none">www.arquimedica.com.mx</a></p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

    const notif = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `notif-${session.id}`,
      },
      body: JSON.stringify({
        from: "Arqui-Médica Ventas <ventas@arquimedica.com.mx>",
        to: ["ventas@arquimedica.com.mx"],
        reply_to: email,
        subject: `Nueva venta de planos: ${cd.name ?? email} — ${amount}`,
        html: notifHtml,
      }),
    });
    if (!notif.ok) {
      console.error(
        "Resend (aviso a ventas) error",
        notif.status,
        await notif.text(),
      );
    }
  } catch (err) {
    console.error("Error al enviar aviso a ventas", err);
  }

  return new Response("OK", { status: 200 });
};
