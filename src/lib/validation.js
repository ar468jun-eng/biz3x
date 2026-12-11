import { countries } from "../data/countries.js";

export function validatePasswordReset(password, confirmation) {
  if (typeof password !== "string" || password.length < 8) return "Your new password must contain at least 8 characters.";
  if (password !== confirmation) return "The passwords do not match. Please check both fields.";
  return "";
}

export function validateEnquiry(form) {
  if (!String(form?.name || "").trim()) return "Please enter your name.";

  const email = String(form?.email || "").trim();
  if (!email) return "Please enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return "Please enter a valid email address.";

  const countryCode = String(form?.phoneCountryCode || "").trim();
  const country = countries.find(item => item.code === countryCode || item.callingCode === countryCode);
  if (!country) return "Please select a valid country and calling code.";

  const phone = String(form?.phone || "").trim();
  if (!phone) return "Please enter your phone number.";
  const phoneDigits = phone.replace(/\D/g, "");
  if (phoneDigits.length < 6 || phoneDigits.length > 15) return "Please enter a valid phone number (6–15 digits).";

  if (["quote", "consultation"].includes(form?.requestType) && !String(form.projectDetails || "").trim()) {
    return "Please describe your project requirements.";
  }
  if (!String(form?.service || "").trim()) return "Please select the service you need.";
  return "";
}

export function buildEnquiryPayload(form, clientId = null) {
  const selectedCountry = countries.find(country =>
    country.code === String(form.phoneCountryCode || "") ||
    country.callingCode === String(form.phoneCountryCode || "")
  );
  const callingCode = selectedCountry?.callingCode || String(form.phoneCountryCode || "+91").trim();
  const phoneDigits = String(form.phone || "").replace(/\D/g, "");

  return {
    client_id: clientId || null,
    contact_name: String(form.name || "").trim(),
    business_name: String(form.business || "").trim() || null,
    email: String(form.email || "").trim(),
    phone: `${callingCode} ${phoneDigits}`,
    interested_services: [String(form.service || "").trim()],
    message: String(form.message || "").trim() || null,
    request_type: String(form.requestType || "general"),
    expected_start_date: form.startDate || null,
    consultation_or_target_date: form.consultationDate || null,
    estimated_budget: String(form.budget || "").trim() || null,
    source_url: "https://biz3x.pages.dev/#contact"
  };
}
