require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/db");
const axios = require("axios");

const PORT = process.env.PORT || 5000;

connectDB();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  
  // Start the keep-alive self-pinging mechanism
  startKeepAlive();
});

function startKeepAlive() {
  // Render automatically injects RENDER_EXTERNAL_URL for web services
  const url = process.env.RENDER_EXTERNAL_URL || process.env.BACKEND_URL;
  if (!url) {
    console.log("Keep-Alive: No RENDER_EXTERNAL_URL or BACKEND_URL environment variable detected. Self-pinging is disabled.");
    return;
  }

  const targetUrl = `${url.replace(/\/$/, "")}/api/health`;
  console.log(`Keep-Alive: Initializing self-ping to ${targetUrl} every 10 minutes.`);

  // First ping after 15 seconds to let the server bind and start
  setTimeout(ping, 15000);

  // Repeat ping every 10 minutes (600,000 ms)
  setInterval(ping, 10 * 60 * 1000);

  async function ping() {
    try {
      console.log(`Keep-Alive: Sending ping to ${targetUrl}...`);
      const response = await axios.get(targetUrl);
      console.log(`Keep-Alive: Self-ping successful. Status: ${response.status} ${response.statusText}`);
    } catch (error) {
      console.error(`Keep-Alive: Self-ping failed: ${error.message}`);
    }
  }
}