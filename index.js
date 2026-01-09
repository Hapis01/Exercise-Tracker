const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config();

// --- 1. MIDDLEWARE (Wajib di paling atas) ---
app.use(cors());
app.use(express.static("public"));

// PENTING: Body Parser agar bisa membaca data form POST
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// --- 2. DATABASE (In-Memory Array) ---
const users = [];
const exercises = [];

// Fungsi untuk generate ID acak
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// --- 3. ROUTES (Definisi Alamat URL) ---

// Halaman Utama
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/views/index.html");
});

// A. CREATE USER (POST /api/users)
app.post("/api/users", (req, res) => {
  const { username } = req.body;

  // Validasi sederhana jika username kosong
  if (!username) {
    return res.json({ error: "Username is required" });
  }

  const newUser = {
    username: username,
    _id: generateId(),
  };

  users.push(newUser);
  // console.log("User Created:", newUser); // Uncomment untuk debugging di terminal
  res.json(newUser);
});

// B. GET ALL USERS (GET /api/users)
app.get("/api/users", (req, res) => {
  res.json(users);
});

// C. ADD EXERCISE (POST /api/users/:_id/exercises)
app.post("/api/users/:_id/exercises", (req, res) => {
  const { _id } = req.params;
  const { description, duration, date } = req.body;

  // Cari user
  const user = users.find((u) => u._id === _id);

  if (!user) {
    return res.send("User not found");
  }

  // Validasi Tanggal
  const exerciseDate = date ? new Date(date) : new Date();

  // Buat objek exercise
  const newExercise = {
    _id: user._id,
    description: description,
    duration: parseInt(duration),
    date: exerciseDate.toDateString(),
  };

  exercises.push(newExercise);

  // Return response sesuai format
  res.json({
    _id: user._id,
    username: user.username,
    date: newExercise.date,
    duration: newExercise.duration,
    description: newExercise.description,
  });
});

// D. GET LOGS (GET /api/users/:_id/logs)
app.get("/api/users/:_id/logs", (req, res) => {
  const { _id } = req.params;
  const { from, to, limit } = req.query;

  const user = users.find((u) => u._id === _id);
  if (!user) return res.send("User not found");

  let log = exercises.filter((ex) => ex._id === _id);

  // Filter Date From
  if (from) {
    const fromDate = new Date(from);
    log = log.filter((ex) => new Date(ex.date) >= fromDate);
  }

  // Filter Date To
  if (to) {
    const toDate = new Date(to);
    log = log.filter((ex) => new Date(ex.date) <= toDate);
  }

  // Filter Limit
  if (limit) {
    log = log.slice(0, parseInt(limit));
  }

  res.json({
    _id: user._id,
    username: user.username,
    count: log.length,
    log: log.map((ex) => ({
      description: ex.description,
      duration: ex.duration,
      date: ex.date,
    })),
  });
});

// --- 4. LISTENER (Wajib di paling bawah) ---
const listener = app.listen(process.env.PORT || 3000, () => {
  console.log("Your app is listening on port " + listener.address().port);
});
