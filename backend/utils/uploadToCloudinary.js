const cloudinary = require("../cloudinary");
const { ensureCloudinaryConfig } = require("../cloudinary");

const getCloudinaryErrorMessage = (error) => {
  if (!error) {
    return "Avatar upload failed";
  }

  const httpCode = error.http_code || error.error?.http_code;

  if (httpCode === 401 || httpCode === 403) {
    const message = (error.message || error.error?.message || "").toLowerCase();

    if (message.includes("disabled api_key")) {
      return "Cloudinary API key is disabled. Generate a new active API key in Cloudinary Dashboard and update backend/.env, then restart the server.";
    }

    return "Cloudinary authentication failed. Use CLOUDINARY_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET from the same Cloudinary account.";
  }

  if (httpCode === 499 || error.name === "TimeoutError") {
    return "Cloudinary upload timed out. Please try again.";
  }

  return error.message || error.error?.message || "Avatar upload failed";
};

const uploadToCloudinary = async (buffer, options = {}, mimetype = "image/jpeg") => {
  ensureCloudinaryConfig();

  const dataUri = `data:${mimetype};base64,${buffer.toString("base64")}`;

  try {
    return await cloudinary.uploader.upload(dataUri, options);
  } catch (error) {
    const uploadError = new Error(getCloudinaryErrorMessage(error));
    uploadError.http_code = error.http_code || error.error?.http_code;
    throw uploadError;
  }
};

module.exports = uploadToCloudinary;
module.exports.getCloudinaryErrorMessage = getCloudinaryErrorMessage;
