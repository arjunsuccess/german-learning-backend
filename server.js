const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

const ADMIN_PASSWORD = "1234";

app.use(cors());
app.use(express.json());

const dbPath = path.join(__dirname, "database.json");

function getDB() {
    return JSON.parse(fs.readFileSync(dbPath, "utf8"));
}

function saveDB(data) {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

/* =====================
   LOGIN
===================== */
app.post("/login", (req, res) => {
    let { phone, dob } = req.body;

    const db = getDB();

    const user = db.students.find(s =>
        s.phone.trim() === phone.trim() &&
        s.dob === dob
    );

    if (!user) return res.json({ success: false });

    res.json({ success: true, user });
});

/* =====================
   ADMIN LOGIN
===================== */
app.post("/admin-login", (req, res) => {
    const { password } = req.body;

    if (password === ADMIN_PASSWORD) {
        return res.json({ success: true });
    }

    res.json({ success: false });
});

/* =====================
   ADD STUDENT
===================== */
app.post("/add-student", (req, res) => {
    const db = getDB();

    const newStudent = {
        ...req.body,
        access: req.body.access || [],
        exams: {
            classTests: [],
            mainExams: []
        }
    };

    const exists = db.students.find(s => s.phone === newStudent.phone);

    if (exists) {
        return res.json({ success: false, message: "Student exists" });
    }

    db.students.push(newStudent);
    saveDB(db);

    res.json({ success: true });
});

/* =====================
   UPDATE ACCESS (COURSE REPLACEMENT)
===================== */
app.post("/update-course", (req, res) => {
    const { phone, access, password } = req.body;

    if (password !== ADMIN_PASSWORD) {
        return res.json({ success: false });
    }

    const db = getDB();
    const user = db.students.find(s => s.phone === phone);

    if (!user) return res.json({ success: false });

    user.access = access; // IMPORTANT CHANGE

    saveDB(db);

    res.json({ success: true });
});

/* =====================
   UPDATE MARKS
===================== */
app.post("/update-marks", (req, res) => {
    const { phone, type, index, score, password } = req.body;

    if (password !== ADMIN_PASSWORD) {
        return res.json({ success: false });
    }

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

app.get("/test", (req, res) => {
    res.json({ message: "Backend OK" });
});

app.listen(PORT, () => {
    console.log("Backend running on http://127.0.0.1:" + PORT);
});