// supabase/functions/gemini-proxy/index.ts
// Deploy: supabase functions deploy gemini-proxy --no-verify-jwt
// Secrets: GEMINI_API_KEY, ALLOWED_ORIGIN, (tùy chọn) ALLOWED_EMAILS, GEMINI_MODELS
// Chế độ MỞ cho mọi người (không cần đăng nhập): đặt OPEN_ACCESS=true, chỉnh DAILY_CAP (tổng lượt/ngày), IP_PER_MIN
import { createClient } from "npm:@supabase/supabase-js@2";

const ORIGIN = Deno.env.get("ALLOWED_ORIGIN") ?? "";
const EMAILS = (Deno.env.get("ALLOWED_EMAILS") ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
const MODELS = (Deno.env.get("GEMINI_MODELS") ??
  "gemini-3.8-flash,gemini-3.6-flash,gemini-3.5-flash-lite,gemini-3.1-flash-lite").split(",").map((s) => s.trim());
const MAX_BODY = 1_500_000;      // byte
const MAX_OUT_TOKENS = 4096;
const RATE_PER_MIN = 15;
const hits = new Map<string, number[]>();
const OPEN = Deno.env.get("OPEN_ACCESS") === "true";
const DAILY_CAP = Number(Deno.env.get("DAILY_CAP") ?? 300);   // tổng lượt AI/ngày cho khách không đăng nhập
const IP_PER_MIN = Number(Deno.env.get("IP_PER_MIN") ?? 6);   // lượt/phút cho mỗi IP khách
let day = ""; let dayCount = 0;

const cors = {
  "Access-Control-Allow-Origin": ORIGIN || "null",
  "Access-Control-Allow-Headers": "content-type, apikey, authorization",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const reply = (status: number, obj: unknown) =>
  new Response(JSON.stringify(obj), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: { message: "Method not allowed" } });
  if (!ORIGIN || req.headers.get("origin") !== ORIGIN) return reply(403, { error: { message: "Origin không hợp lệ" } });

  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  let who = "";
  let user: any = null;
  if (token) {
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
    const { data } = await sb.auth.getUser(token);
    user = data?.user ?? null;
  }
  if (user) {
    if (EMAILS.length && !EMAILS.includes((user.email ?? "").toLowerCase()))
      return reply(403, { error: { message: "Tài khoản không được phép" } });
    who = user.id;
  } else if (OPEN) {
    // Khách không đăng nhập: giới hạn theo IP và tổng theo ngày
    const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
    who = "ip:" + ip;
    const today = new Date().toISOString().slice(0, 10);
    if (today !== day) { day = today; dayCount = 0; }
    if (dayCount >= DAILY_CAP) return reply(429, { error: { message: "Hôm nay đã hết lượt AI miễn phí, mời quay lại ngày mai" } });
    dayCount++;
  } else {
    return reply(401, { error: { message: "Cần đăng nhập" } });
  }

  const now = Date.now();
  const limit = user ? RATE_PER_MIN : IP_PER_MIN;
  const arr = (hits.get(who) ?? []).filter((t) => now - t < 60_000);
  if (arr.length >= limit) return reply(429, { error: { message: "Quá nhiều yêu cầu, thử lại sau 1 phút" } });
  arr.push(now); hits.set(who, arr);

  const raw = await req.text();
  if (raw.length > MAX_BODY) return reply(413, { error: { message: "Yêu cầu quá lớn" } });
  let body: any;
  try { body = JSON.parse(raw); } catch { return reply(400, { error: { message: "JSON không hợp lệ" } }); }
  if (!MODELS.includes(body?.model)) return reply(400, { error: { message: "Model không được phép" } });
  const r = body?.request;
  if (!r || !Array.isArray(r.contents)) return reply(400, { error: { message: "Thiếu contents" } });
  const payload = {
    contents: r.contents,
    generationConfig: {
      ...(r.generationConfig ?? {}),
      maxOutputTokens: Math.min(Number(r.generationConfig?.maxOutputTokens) || 3000, MAX_OUT_TOKENS),
    },
  };

  const up = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(body.model)}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": Deno.env.get("GEMINI_API_KEY")! },
      body: JSON.stringify(payload),
    },
  );
  return new Response(await up.text(), { status: up.status, headers: { ...cors, "Content-Type": "application/json" } });
});
