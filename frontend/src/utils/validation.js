const GMAIL_TYPO_DOMAINS = new Set([
  "gmial.com",
  "gmal.com",
  "gamil.com",
  "gnail.com",
  "gmai.com",
  "gmail.con",
  "gmail.co",
  "gmail.cm",
  "gmail.om",
  "gmail.cpm",
  "googlemail.con",
]);

/**
 * Validate email format and enforce proper Gmail address rules.
 * Returns an error string if invalid, or null if valid.
 */
export function validateEmail(rawEmail) {
  const email = String(rawEmail ?? "").trim().toLowerCase();
  if (!email) return "Email is required";

  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) {
    return "Enter a valid email address (e.g. name@gmail.com)";
  }

  const [localPart, domain] = email.split("@");

  if (GMAIL_TYPO_DOMAINS.has(domain)) {
    return "Did you mean @gmail.com? Please check your Gmail address.";
  }

  if (domain === "gmail.com") {
    const baseLocal = localPart.split("+")[0];
    if (baseLocal.startsWith(".") || baseLocal.endsWith(".") || baseLocal.includes("..")) {
      return "Gmail username cannot start/end with a dot or contain consecutive dots";
    }
      if (!/^[a-z0-9.]{1,30}$/.test(baseLocal)) {
        return "Gmail username must be 1–30 characters (letters, numbers, or dots)";
      }
    }

    return null;
  }
