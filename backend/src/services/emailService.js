const { brevo, emailSender } = require("../config/email");

const sendEmail = async ({ to, subject, htmlContent, textContent }) => {
  try {
    console.log("Starting email sending...");
    console.log("Recipient:", to);
    console.log("Sender:", emailSender.email);

    if (!process.env.BREVO_API_KEY) {
      throw new Error("Brevo API key is missing.");
    }

    if (!emailSender.email) {
      throw new Error("Brevo sender email is missing.");
    }

    const result = await brevo.transactionalEmails.sendTransacEmail({
      sender: emailSender,
      to: [{ email: to }],
      subject,
      htmlContent,
      textContent,
    });

    console.log("Email sent successfully:", result);

    return result;
  } catch (error) {
    console.error("EMAIL ERROR DETAILS:", {
      message: error.message,
      statusCode: error.statusCode,
      body: error.body,
      response: error.response,
    });

    throw error;
  }
};

module.exports = sendEmail;
