require("../config/loadEnv");

const jwt = require("jsonwebtoken");
const sendMail = require("../utils/sendMail");

const run = async () => {
  const email = process.argv[2] || process.env.SMTP_MAIL;

  const user = {
    name: "Activation Test",
    email,
    password: "Test@12345",
    avatar:
      "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
  };

  const activationToken = jwt.sign(user, process.env.ACTIVATION_SECRET, {
    expiresIn: "15m",
  });

  const activationUrl = `http://localhost:5173/activation/${activationToken}`;
  console.log("token length:", activationToken.length);
  console.log("url length:", activationUrl.length);

  await sendMail({
    email,
    subject: "Activate Your Account",
    message: `Hello ${user.name},\n\nPlease click the link below to activate your account:\n${activationUrl}\n\nThis link expires in 15 minutes.`,
    html: `
      <p>Hello ${user.name},</p>
      <p>Please click the link below to activate your account:</p>
      <p><a href="${activationUrl}">${activationUrl}</a></p>
      <p>This link expires in 15 minutes.</p>
    `,
  });

  console.log("activation email sent to:", email);
};

run().catch((error) => {
  console.error("failed:", error.message);
  process.exit(1);
});
