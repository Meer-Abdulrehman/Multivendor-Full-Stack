require("../config/loadEnv");

const name = (process.env.CLOUDINARY_NAME || "").trim();
const key = (process.env.CLOUDINARY_API_KEY || "").trim();
const secret = (process.env.CLOUDINARY_API_SECRET || "").trim();

console.log("CLOUDINARY_NAME length:", name.length);
console.log("CLOUDINARY_API_KEY length:", key.length);
console.log("CLOUDINARY_API_SECRET length:", secret.length);
console.log("CLOUDINARY_NAME preview:", name.slice(0, 3) + "***");
console.log("CLOUDINARY_API_KEY preview:", key.slice(0, 3) + "***");
