export function resizeScreenshot(file: File, cb: (dataUrl: string) => void) {
  const img = new Image();
  img.onload = () => {
    const scale = Math.min(1, 900 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    cb(c.toDataURL("image/jpeg", 0.8));
    URL.revokeObjectURL(img.src);
  };
  img.src = URL.createObjectURL(file);
}
export const payLabel = (s: string) =>
  s === "verified" ? "✅ Verified" : s === "pending_verification" ? "⏳ Verification pending"
  : s === "counter_unpaid" ? "🏥 Counter par fee deni hai" : s === "rejected" ? "❌ Payment reject" : s;
