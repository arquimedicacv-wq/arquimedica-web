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
        <p style="margin:0;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#356879;border-bottom:2px solid #2AC5CA;padding-bottom:6px">${esc(proj.name)}</p>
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
  return new Response("OK", { status: 200 });
};
