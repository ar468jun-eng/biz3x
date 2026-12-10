import test from "node:test";
import assert from "node:assert/strict";
import { buildEnquiryPayload, validateEnquiry, validatePasswordReset } from "../src/lib/validation.js";

test("password reset rejects passwords shorter than eight characters", () => {
  assert.match(validatePasswordReset("short", "short"), /at least 8 characters/);
});

test("password reset rejects mismatched confirmation", () => {
  assert.match(validatePasswordReset("long-enough-password", "different-password"), /do not match/);
});

test("password reset accepts matching passwords of sufficient length", () => {
  assert.equal(validatePasswordReset("long-enough-password", "long-enough-password"), "");
});

test("enquiry validation requires a contact name and valid email", () => {
  assert.match(validateEnquiry({ name: "", email: "person@example.com", service: "Support" }), /name/);
  assert.match(validateEnquiry({ name: "Alex", email: "not-an-email", service: "Support" }), /valid email/);
});

test("enquiry validation accepts a valid enquiry", () => {
  assert.equal(validateEnquiry({ name: " Alex ", email: "alex@example.com", service: "Support" }), "");
});

test("enquiry payload trims fields and supports anonymous submissions", () => {
  assert.deepEqual(buildEnquiryPayload({
    name: " Alex ", business: " Acme ", email: " alex@example.com ",
    phone: " 123 ", service: " Support ", message: " Hello "
  }), {
    client_id: null,
    contact_name: "Alex",
    business_name: "Acme",
    email: "alex@example.com",
    phone: "123",
    interested_services: ["Support"],
    message: "Hello"
  });
});
