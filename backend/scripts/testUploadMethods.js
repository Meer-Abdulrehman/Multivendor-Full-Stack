require("../config/loadEnv");

const cloudinary = require("../cloudinary");
const { ensureCloudinaryConfig } = require("../cloudinary");

const buf = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);

const run = async () => {
  ensureCloudinaryConfig();

  try {
    const ping = await cloudinary.api.ping();
    console.log("ping:", ping.status);
  } catch (error) {
    console.log("ping fail:", error.error?.message || error.message);
  }

  try {
    const uploaded = await cloudinary.uploader.upload(
      `data:image/png;base64,${buf.toString("base64")}`,
      { folder: "user_avatars" }
    );
    console.log("upload() ok:", uploaded.secure_url);
  } catch (error) {
    console.log(
      "upload() fail:",
      error.error?.message || error.message,
      error.error?.http_code || error.http_code
    );
  }

  try {
    await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "user_avatars" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.on("error", reject);
      stream.end(buf);
    });
    console.log("upload_stream ok");
  } catch (error) {
    console.log(
      "upload_stream fail:",
      error.error?.message || error.message,
      error.error?.http_code || error.http_code
    );
  }
};

run();
