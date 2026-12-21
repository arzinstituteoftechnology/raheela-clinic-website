import { LOGO_DATA_URI } from "@/lib/logo";
export function GET() {
  const b64 = LOGO_DATA_URI.split(",")[1];
  return new Response(Buffer.from(b64, "base64"), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=86400" } });
}
