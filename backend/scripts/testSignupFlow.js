require("../config/loadEnv");

const jwt = require("jsonwebtoken");
const sendMail = require("../utils/sendMail");
const getDefaultAvatarUrl = require("../utils/defaultAvatar");
const uploadToCloudinary = require("../utils/uploadToCloudinary");

const buf = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);

const run = async () => {
  const name = "Test User";
  let avatarUrl = getDefaultAvatarUrl(name);
  let usedDefaultAvatar = true;

  try {
    const result = await uploadToCloudinary(buf, { folder: "user_avatars" }, "image/png");
    avatarUrl = result.secure_url;
    usedDefaultAvatar = false;
    console.log("cloudinary upload: success");
  } catch (error) {
    console.log("cloudinary upload: failed, using default avatar");
  }

  const user = {
    name,
    email: process.env.SMTP_MAIL,
    password: "test123",
    avatar: avatarUrl,
  };

  const activationToken = jwt.sign(user, process.env.ACTIVATION_SECRET, {
    expiresIn: "15m",
  });
  const activationUrl = `http://localhost:5173/activation/${activationToken}`;

  await sendMail({
    email: user.email,
    subject: "Activate Your Account",
    message: `Test signup flow\n${activationUrl}`,
  });

  console.log("signup flow: success");
  console.log("default avatar used:", usedDefaultAvatar);
  console.log("avatar url:", avatarUrl);
};

run().catch((error) => {
  console.error("signup flow failed:", error.message);
  process.exit(1);
});
