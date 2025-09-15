// server.js
const express = require("express");
const http = require("http");
const cors = require("cors");
const dotenv = require("dotenv");
const socketIo = require("socket.io");
const connectDB = require("./config/db");
const donationRoutes = require("./routes/donationRoutes");
const authRoutes = require("./routes/authRoutes");
const cookieParser = require("cookie-parser");
const Donation = require("./models/donation");
const { setSocketIO } = require("./socket"); // ✅ New import

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);

const corsOptions = {
  origin: "http://localhost:5173",
  credentials: true,
};

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json());
app.use("/api/donations", donationRoutes);
app.use("/api/auth", authRoutes);

// Initialize socket.io and store reference globally
const io = socketIo(server, {
  cors: corsOptions,
});
setSocketIO(io); // ✅ store in shared module

let totalAmount = 0;

const preloadTotal = async () => {
  try {
    const result = await Donation.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    totalAmount = result[0]?.total || 0;
    console.log("\uD83D\uDCB0 Initial totalAmount loaded:", totalAmount);
  } catch (err) {
    console.error("\u274C Failed to load total:", err.message);
  }
};

preloadTotal();
io.on("connection", (socket) => {
  console.log("🔌 Client connected:", socket.id);

  // Fetch total from DB on connect (best practice)
  Donation.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }])
    .then((result) => {
      const totalAmount = result[0]?.total || 0;
      console.log("📤 Sending totalAmount on connect:", totalAmount);
      socket.emit("updateTotal", { totalAmount });
    })
    .catch((err) => {
      console.error("❌ Failed to send total on connect:", err.message);
    });

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\uD83D\uDE80 Server running on http://localhost:${PORT}`);
});
