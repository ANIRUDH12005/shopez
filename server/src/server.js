require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const http = require("http");

// Connect database
connectDB();

const DEFAULT_PORT = 5000;
const MAX_PORT = Number(process.env.PORT_MAX) || DEFAULT_PORT + 50;

function startServer(port) {
  const server = http.createServer(app);

  server.on("error", (err) => {
    if (err?.code === "EADDRINUSE") {
      const nextPort = port + 1;
      if (nextPort <= MAX_PORT) {
        console.error(
          `Port ${port} is already in use. Trying ${nextPort}...`
        );
        return startServer(nextPort);
      }
      console.error(
        `Ports ${DEFAULT_PORT}-${MAX_PORT} are in use. Set PORT or free a port and try again.`
      );
    } else {
      console.error("Server error:", err);
    }
    process.exit(1);
  });

  server.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}

const PORT = Number(process.env.PORT) || DEFAULT_PORT;
startServer(PORT);