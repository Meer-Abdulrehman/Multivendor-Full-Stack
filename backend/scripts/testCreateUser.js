require("../config/loadEnv");

const run = async () => {
  const email = process.argv[2];
  if (!email) {
    console.error("Usage: node scripts/testCreateUser.js <email>");
    process.exit(1);
  }

  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64"
  );

  const form = new FormData();
  form.append("name", "Email Test User");
  form.append("email", email);
  form.append("password", "Test@12345");
  form.append("file", new Blob([png], { type: "image/png" }), "avatar.png");

  const response = await fetch("http://localhost:8000/api/v2/user/create-user", {
    method: "POST",
    body: form,
  });

  const data = await response.json();
  console.log("status:", response.status);
  console.log("response:", data);

  if (!response.ok) {
    process.exit(1);
  }
};

run().catch((error) => {
  console.error("request failed:", error.message);
  process.exit(1);
});
