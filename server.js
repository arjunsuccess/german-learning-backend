const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();

// 🔴 IMPORTANT: Render/hosting uses dynamic PORT
const PORT = process.env.PORT || 5000;

// 🔐 Admin password (change later for security)
const ADMIN_PASSWORD = "159753";

// Middleware
app.use(cors());
app.use(express.json());

// DB file
const dbPath = path.join(__dirname, "database.json");

function getDB() {
    return JSON.parse(fs.readFileSync(dbPath, "utf8"));
}

function saveDB(data) {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

// =====================
// TEST ROUTE
// =====================
app.get("/", (req, res) => {
    res.send("Backend Running");
});

app.get("/test", (req, res) => {
    res.json({ message: "Backend OK" });
});

// =====================
// STUDENT LOGIN
// =====================
app.post("/login", (req, res) => {
    let { phone, dob } = req.body;

    const db = getDB();
    phone = phone.trim();

    const user = db.students.find(s =>
        s.phone.trim() === phone &&
        s.dob === dob
    );

    if (!user) return res.json({ success: false });

    res.json({ success: true, user });
});

// =====================
// ADMIN LOGIN
// =====================
app.post("/admin-login", (req, res) => {
    const { password } = req.body;

    if (password === ADMIN_PASSWORD) {
        return res.json({ success: true });
    }

    res.json({ success: false });
});

// =====================
// ADD STUDENT
// =====================
app.post("/add-student", (req, res) => {
    const db = getDB();

    db.students.push(req.body);
    saveDB(db);

    res.json({ success: true });
});

// =====================
// UPDATE COURSE
// =====================
app.post("/update-course", (req, res) => {
    const { phone, course, password } = req.body;

    if (password !== ADMIN_PASSWORD)
        return res.json({ success: false });

    const db = getDB();

    const user = db.students.find(s => s.phone === phone);
    if (!user) return res.json({ success: false });

    user.course = course;
    saveDB(db);

    res.json({ success: true });
});

// =====================
// UPDATE MARKS
// =====================
app.post("/update-marks", (req, res) => {
    const { phone, type, index, score, password } = req.body;

    if (password !== ADMIN_PASSWORD)
        return res.json({ success: false });

    const db = getDB();

    const user = db.students.find(s => s.phone === phone);
    if (!user) return res.json({ success: false });

    if (type === "class") {
        if (user.exams.classTests[index]) {
            user.exams.classTests[index].score = score;
        }
    } else {
        if (user.exams.mainExams[index]) {
            user.exams.mainExams[index].score = score;
        }
    }

    saveDB(db);

    res.json({ success: true });
});

// =====================
// START SERVER
// =====================
app.listen(PORT, () => {
    console.log("Backend running on port " + PORT);
});