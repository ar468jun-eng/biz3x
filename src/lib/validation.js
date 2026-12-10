export function validatePasswordReset(password, confirmation) {
  if (typeof password !== "string" || password.length < 8) {
    return "Your new password must contain at least 8 characters.";
  }
  if (password !== confirmation) {
    return "The passwords do not match. Please check both fields.";
  }
  return "";
}

export function validateEnquiry(form) {
  if (!String(form?.name || "").trim()) return "Please enter your name.";
  if (!String(form?.email || "").trim()) return "Please enter your email address.";
  const email = String(form.email).trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address.";
  if (!String(form?.service || "").trim()) return "Please select the service you need.";
  return "";
}

export function buildEnquiryPayload(form, clientId = null) {
  return {
    client_id: clientId || null,
    contact_name: String(form.name || "").trim(),
    business_name: String(form.business || "").trim() || null,
    email: String(form.email || "").trim(),
    phone: String(form.phone || "").trim() || null,
    interested_services: [String(form.service || "").trim()],
    message: String(form.message || "").trim() || null
  };
}
