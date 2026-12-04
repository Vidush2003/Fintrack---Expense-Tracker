const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format integer paise to INR string, e.g. 25050 -> "₹250.50"
 */
export function formatINR(paise) {
  const safe = Number.isFinite(paise) ? paise : 0;
  return inrFormatter.format(safe / 100);
}

/**
 * Format integer paise to plain decimal string for form inputs, e.g. 25050 -> "250.50"
 */
export function paiseToInput(paise) {
  if (!Number.isFinite(paise)) return "";
  return (paise / 100).toFixed(2);
}

/**
 * Parse rupee input string/number into positive integer paise, or null if invalid.
 */
export function inputToPaise(value) {
  const str = String(value ?? "").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(str)) return null;
  const [rupees, dec = ""] = str.split(".");
  const paise = Number(rupees) * 100 + Number(dec.padEnd(2, "0"));
  return Number.isSafeInteger(paise) && paise > 0 ? paise : null;
}
