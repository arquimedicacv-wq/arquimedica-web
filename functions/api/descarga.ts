import { hmacHex, safeEqual } from "../_lib/crypto";
import { PLANOS_FILES } from "../_lib/planos";

interface R2Body {
  body: ReadableStream;
  size: number;
}
interface Env {
  PLANOS: { get(key: string): Promise<R2Body | null> };
  DOWNLOAD_SECRET: string;
}

export const onRequestGet = async ({ request, env }: { request: Request; env: Env }) => {
  const url = new URL(request.url);
  const id = url.searchParams.get("f") ?? "";
  const exp = url.searchParams.get("exp") ?? "";
  const sig = url.searchParams.get("sig") ?? "";

  const file = PLANOS_FILES.find((f) => f.id === id);
  if (!file || !/^\d+$/.test(exp) || Number(exp) < Date.now() / 1000) {
    return new Response("Enlace inválido o expirado", { status: 403 });
  }
  const expected = await hmacHex(env.DOWNLOAD_SECRET, `${id}.${exp}`);
  if (!safeEqual(sig, expected)) return new Response("Enlace inválido", { status: 403 });

  const obj = await env.PLANOS.get(file.key);
  if (!obj) return new Response("Archivo no encontrado", { status: 404 });

  return new Response(obj.body, {
    headers: {
      "Content-Type": file.type,
      "Content-Length": String(obj.size),
      "Content-Disposition": `attachment; filename="${file.filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
};
