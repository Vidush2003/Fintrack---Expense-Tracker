/**
 * Extract a user-friendly error message from an Axios error or generic Error.
 */
export function getErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  const data = err?.response?.data;
  if (data?.errors && typeof data.errors === "object") {
    const firstField = Object.entries(data.errors).find(
      ([, msgs]) => Array.isArray(msgs) && msgs.length > 0,
    );
    if (firstField) {
      return `${firstField[0]}: ${firstField[1][0]}`;
    }
  }
  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message;
  }
  if (err?.message === "Network Error") {
    return "Cannot reach the server. Check that the backend is running.";
  }
  return err?.message || fallback;
}
