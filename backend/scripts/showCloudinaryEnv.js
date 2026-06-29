require("../config/loadEnv");

const mask = (value) => {
  const text = String(value || "");
  if (!text) return "MISSING";
  if (text.length <= 6) return "***";
  return `${text.slice(0, 4)}...${text.slice(-4)}`;
};

console.log("CLOUDINARY_URL set:", Boolean(process.env.CLOUDINARY_URL));
console.log("CLOUDINARY_NAME:", mask(process.env.CLOUDINARY_NAME));
console.log("CLOUDINARY_API_KEY:", mask(process.env.CLOUDINARY_API_KEY));
console.log("CLOUDINARY_API_SECRET:", mask(process.env.CLOUDINARY_API_SECRET));
console.log("API key ends with:", String(process.env.CLOUDINARY_API_KEY || "").slice(-6));
