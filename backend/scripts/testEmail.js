require("../config/loadEnv");

const nodemailer = require("nodemailer");
const sendMail = require("../utils/sendMail");

const run = async () => {
  const port = Number(process.env.SMTP_PORT) || 465;
  const host = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const service = (process.env.SMTP_SERVICE || "").trim();
  const smtpMail = process.env.SMTP_MAIL.trim();

  console.log("Using host:", host);
  console.log("Using port:", port);
  console.log("Using service:", service || "(none)");
  console.log("From:", smtpMail);

  const transporter =
    service && !process.env.SMTP_HOST
      ? nodemailer.createTransport({
          service,
          auth: {
            user: smtpMail,
            pass: process.env.SMTP_PASSWORD.trim(),
          },
        })
      : nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          auth: {
            user: smtpMail,
            pass: process.env.SMTP_PASSWORD.trim(),
          },
        });

  try {
    await transporter.verify();
    console.log("SMTP verify: OK");
  } catch (error) {
    console.error("SMTP verify failed:", error.message);
    process.exit(1);
  }

  const testEmail = process.argv[2] || smtpMail;

  try {
    await sendMail({
      email: testEmail,
      subject: "Multivendor activation test",
      message: "If you received this, SMTP is working.",
      html: "<p>If you received this, <strong>SMTP is working</strong>.</p>",
    });
    console.log("Test email sent to:", testEmail);
  } catch (error) {
    console.error("sendMail failed:", error.message);
    process.exit(1);
  }
};

run();
