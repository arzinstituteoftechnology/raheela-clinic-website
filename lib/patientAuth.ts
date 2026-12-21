import { createHash, randomBytes } from "crypto";
import { ensureTables, getPool } from "./db";
export const normPhone = (p: string) => p.replace(/[^0-9]/g, "").replace(/^92/, "0");
export const hashPin = (pin: string, salt: string) => createHash("sha256").update(salt + ":" + pin).digest("hex");
export const newSalt = () => randomBytes(16).toString("hex");
const secret = () => process.env.PATIENT_SECRET || process.env.ADMIN_PASSWORD_HASH || "raheela-clinic-patient-secret";
export const makeToken = (phone: string, pinHash: string) =>
  createHash("sha256").update(phone + ":" + pinHash + ":" + secret()).digest("hex");
export type PatientRow = { id: number; name: string; phone: string; pin_hash: string; salt: string };
export async function patientFromReq(req: Request): Promise<PatientRow | null> {
  const phone = normPhone(req.headers.get("x-patient-phone") || "");
  const token = req.headers.get("x-patient-token") || "";
  if (!phone || !token) return null;
  await ensureTables();
  const [rows] = await getPool().execute("SELECT * FROM patient_accounts WHERE phone=?", [phone]);
  const p = (rows as PatientRow[])[0];
  if (!p || makeToken(p.phone, p.pin_hash) !== token) return null;
  return p;
}
export function pkToday(): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const g = (t: string) => parts.find((x) => x.type === t)?.value || "00";
  return `${g("year")}-${g("month")}-${g("day")}`;
}
