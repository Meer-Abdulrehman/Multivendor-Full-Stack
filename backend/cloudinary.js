const cloudinary = require("cloudinary").v2;

const trim = (value) => (value || "").trim();

const getCloudinaryCredentials = () => ({
  cloud_name: trim(process.env.CLOUDINARY_NAME),
  api_key: trim(process.env.CLOUDINARY_API_KEY),
  api_secret: trim(process.env.CLOUDINARY_API_SECRET),
});

const ensureCloudinaryConfig = () => {
  const cloudinaryUrl = trim(process.env.CLOUDINARY_URL);

  if (cloudinaryUrl) {
    cloudinary.config({ secure: true });
    return cloudinary;
  }

  const credentials = getCloudinaryCredentials();
  const missing = Object.entries({
    CLOUDINARY_NAME: credentials.cloud_name,
    CLOUDINARY_API_KEY: credentials.api_key,
    CLOUDINARY_API_SECRET: credentials.api_secret,
  })
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length) {
    throw new Error(
      `Cloudinary is not configured. Missing environment variables: ${missing.join(", ")}`
    );
  }

  cloudinary.config({
    ...credentials,
    secure: true,
  });

  return cloudinary;
};

const hasCloudinaryCredentials = () => {
  if (trim(process.env.CLOUDINARY_URL)) {
    return true;
  }

  const credentials = getCloudinaryCredentials();
  return Boolean(
    credentials.cloud_name && credentials.api_key && credentials.api_secret
  );
};

if (hasCloudinaryCredentials()) {
  try {
    ensureCloudinaryConfig();
  } catch (error) {
    console.error(error.message);
  }
}

module.exports = cloudinary;
module.exports.ensureCloudinaryConfig = ensureCloudinaryConfig;
module.exports.hasCloudinaryCredentials = hasCloudinaryCredentials;
