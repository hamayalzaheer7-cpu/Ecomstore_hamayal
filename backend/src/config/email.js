const { BrevoClient } = require("@getbrevo/brevo");

// Brevo API Configuration
const brevo = new BrevoClient({
  apiKey: process.env.BREVO_API_KEY,
});

// Sender Information
const emailSender = {
  name: process.env.BREVO_SENDER_NAME || "ELAN STUDIO",
  email: process.env.BREVO_SENDER_EMAIL,
};

module.exports = {
  brevo,
  emailSender,
};
