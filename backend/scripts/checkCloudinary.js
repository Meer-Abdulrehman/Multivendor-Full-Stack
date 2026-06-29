require("../config/loadEnv");

const cloudinary = require("cloudinary").v2;
const { ensureCloudinaryConfig } = require("../cloudinary");

ensureCloudinaryConfig();

cloudinary.api
  .ping()
  .then((result) => {
    console.log("Cloudinary credentials are valid:", result.status);
    process.exit(0);
  })
  .catch((error) => {
    const message = error.error?.message || error.message || "Unknown error";
    console.error("Cloudinary credentials are invalid:", message);

    if (message.toLowerCase().includes("disabled api_key")) {
      console.error(
        "Your API key was disabled after generating a new one. Copy the NEW active API key from Cloudinary Dashboard into backend/.env and restart the server."
      );
    } else {
      console.error(
        "Update CLOUDINARY_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env"
      );
    }

    process.exit(1);
  });
