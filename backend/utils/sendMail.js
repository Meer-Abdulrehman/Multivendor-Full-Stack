const nodemailer = require("nodemailer");

const validateSmtpConfig = () => {
  const requiredVars = ["SMTP_MAIL", "SMTP_PASSWORD"];
  const missing = requiredVars.filter((key) => !(process.env[key] || "").trim());

  if (missing.length) {
    throw new Error(
      `Email service is not configured. Missing environment variables: ${missing.join(", ")}`
    );
  }
};

const getSmtpCredentials = () => {
  const smtpMail = process.env.SMTP_MAIL.trim();
  const smtpPassword = process.env.SMTP_PASSWORD.trim().replace(/\s+/g, "");

  return { smtpMail, smtpPassword };
};

const createTransporter = () => {
  validateSmtpConfig();

  const { smtpMail, smtpPassword } = getSmtpCredentials();
  const service = (process.env.SMTP_SERVICE || "").trim().toLowerCase();
  const port = Number(process.env.SMTP_PORT) || 465;
  const host = (process.env.SMTP_HOST || "smtp.gmail.com").trim();

  if (service === "gmail") {
    return nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: smtpMail,
        pass: smtpPassword,
      },
    });
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port === 587,
    auth: {
      user: smtpMail,
      pass: smtpPassword,
    },
  });
};

const sendMail = async (options) => {
  if (!options.email || !options.email.trim()) {
    throw new Error("Recipient email address is missing");
  }

  const transporter = createTransporter();
  const { smtpMail } = getSmtpCredentials();
  const to = options.email.trim();

  const mailOptions = {
    from: `"Multivendor Store" <${smtpMail}>`,
    replyTo: smtpMail,
    to,
    subject: options.subject,
    text: options.message,
  };

  if (options.html) {
    mailOptions.html = options.html;
  }

  try {
    const info = await transporter.sendMail(mailOptions);

    if (!info.messageId) {
      throw new Error("Email was not accepted by the mail server");
    }

    return info;
  } catch (error) {
    if (error.code === "EAUTH") {
      throw new Error(
        "Email authentication failed. Verify SMTP_MAIL and SMTP_PASSWORD (use a Gmail App Password if using Gmail)."
      );
    }

    if (error.code === "ESOCKET" || error.code === "ECONNECTION") {
      throw new Error(
        "Unable to connect to the email server. Verify SMTP_HOST, SMTP_PORT, and SMTP_SERVICE in your .env file."
      );
    }

    throw new Error(error.message || "Failed to send activation email");
  }
};

module.exports = sendMail;
