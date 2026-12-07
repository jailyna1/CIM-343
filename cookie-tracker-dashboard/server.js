const express = require("express");
const cookieParser = require("cookie-parser");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


// ==========================================
// CONSTANTS & CONFIGURATION
// ==========================================

const STUDY_COOKIE = "studyLog_v1";
const MAX_COOKIE_BYTES = 3800; // Safe margin under browser 4096-byte limit

const STUDY_COOKIE_OPTIONS = {
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function getStudySessions(req) {
    try {
        const cookieData = req.cookies[STUDY_COOKIE];
        if (!cookieData) return [];

        const sessions = JSON.parse(cookieData);
        return Array.isArray(sessions) ? sessions : [];
    } catch (error) {
        console.error("Error reading study cookie:", error);
        return [];
    }
}

function safeJSON(data) {
    return JSON.stringify(data).replace(/</g, "\\u003c");
}

function isValidISODate(dateString) {
    if (typeof dateString !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return false;
    }
    const parsed = new Date(`${dateString}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === dateString;
}

function normalizeSubject(subject) {
    return subject
        .trim()
        .replace(/\s+/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, char => char.toUpperCase());
}

function roundHours(num) {
    return Number(num.toFixed(2));
}

// ==========================================
// ROUTES
// ==========================================

app.get("/", (req, res) => {
    res.redirect("/tracker/v1");
});

// ROUTE 1: STUDY TRACKER FORM
app.get("/tracker/v1", (req, res) => {
    res.sendFile(__dirname + "/public/main/tracker-v1.html");
});

// ROUTE 2: SAVE STUDY SESSION
app.post("/tracker/v1", (req, res) => {
    const { date, hours, subject } = req.body;
    const parsedHours = Number(hours);

    if (
        !isValidISODate(date) ||
        !Number.isFinite(parsedHours) ||
        parsedHours <= 0 ||
        parsedHours > 24 ||
        typeof subject !== "string" ||
        !subject.trim() ||
        subject.trim().length > 100
    ) {
        return res.status(400).send("Invalid study session information.");
    }

    const sessions = getStudySessions(req);

    sessions.push({
        date,
        hours: roundHours(parsedHours),
        subject: normalizeSubject(subject)
    });

    const serialized = JSON.stringify(sessions);

    if (Buffer.byteLength(serialized, "utf8") > MAX_COOKIE_BYTES) {
        return res
            .status(413)
            .send("Cookie storage limit reached. Please clear old data or switch to database/localStorage.");
    }

    res.cookie(STUDY_COOKIE, serialized, STUDY_COOKIE_OPTIONS);
    res.redirect("/tracker/v1");
});

// ROUTE 3: STUDY DASHBOARD
app.get("/tracker/v1/dashboard", (req, res) => {
    const sessions = getStudySessions(req);

    const dailyHours = {};
    const subjectHours = {};

    sessions.forEach(session => {
        dailyHours[session.date] = roundHours((dailyHours[session.date] || 0) + session.hours);
        subjectHours[session.subject] = roundHours((subjectHours[session.subject] || 0) + session.hours);
    });

    const dates = Object.keys(dailyHours).sort();
    const hoursPerDay = dates.map(date => dailyHours[date]);

    const subjects = Object.keys(subjectHours);
    const hoursPerSubject = subjects.map(subject => subjectHours[subject]);

    const safeSessions = safeJSON(sessions);
    const safeDates = safeJSON(dates);
    const safeDailyHours = safeJSON(hoursPerDay);
    const safeSubjects = safeJSON(subjects);
    const safeSubjectHours = safeJSON(hoursPerSubject);

    res.sendFile(__dirname + "/public/dashboard/tracker-v1.html", {
        locals: {
            sessions: safeSessions,
            dates: safeDates,
            hoursPerDay: safeDailyHours,
            subjects: safeSubjects,
            hoursPerSubject: safeSubjectHours
        }
    });
});

// ROUTE 4: CLEAR ALL STUDY DATA
app.post("/tracker/v1/dashboard/clear", (req, res) => {
    res.clearCookie(STUDY_COOKIE, STUDY_COOKIE_OPTIONS);
    res.redirect("/tracker/v1");
});

// ==========================================
// START SERVER
// ==========================================
app.get("/tracker/v2/data", (req, res) => {
    const sessions = getStudySessionsV2(req);

    const dailyHours = {};
    const subjectHours = {};

    sessions.forEach(session => {
        dailyHours[session.date] =
            (dailyHours[session.date] || 0) + session.hours;

        subjectHours[session.subject] =
            (subjectHours[session.subject] || 0) + session.hours;
    });

    const dates = Object.keys(dailyHours).sort();
    const hoursPerDay = dates.map(date => dailyHours[date]);

    const subjects = Object.keys(subjectHours);
    const hoursPerSubject = subjects.map(
        subject => subjectHours[subject]
    );

    const totalHours = hoursPerDay.reduce(
        (sum, val) => sum + val,
        0
    );

    res.json({
        sessions,
        dates,
        hoursPerDay,
        subjects,
        hoursPerSubject,
        totalHours,
        totalSessions: sessions.length
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// ==========================================
// STUDY TRACKER V2
// ==========================================

const STUDY_COOKIE_V2 = "studyLog_v2";
const MAX_SESSIONS_V2 = 30;

const STUDY_COOKIE_OPTIONS_V2 = {
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
};

// ==========================================
// V2 HELPER FUNCTIONS
// ==========================================

// Reads and parses the most recent study sessions from the v2 cookie.
function getStudySessionsV2(req) {
    try {
        const cookieData = req.cookies[STUDY_COOKIE_V2];

        if (!cookieData) {
            return [];
        }

        const sessions = JSON.parse(cookieData);

        return Array.isArray(sessions) ? sessions.slice(-MAX_SESSIONS_V2) : [];
    } catch (error) {
        console.error("Error reading v2 study cookie:", error);
        return [];
    }
}

// Validates that a date string is a real YYYY-MM-DD calendar date.
function isValidDateV2(dateString) {
    if (typeof dateString !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return false;
    }

    const parsedDate = new Date(`${dateString}T00:00:00Z`);

    return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === dateString
    );
}

// Normalizes subject names so consistent capitalization is stored.
function formatSubjectV2(subject) {
    return subject.trim().replace(/\s+/g, " ");
}

// Rounds decimal numbers to two decimal places to avoid floating-point drift.
function roundHoursV2(value) {
    return Number(value.toFixed(2));
}

// Safely serializes JSON data before embedding it into a client script tag.
function safeJSONV2(data) {
    return JSON.stringify(data).replace(/</g, "\\u003c");
}

// ==========================================
// ROUTE 1: STUDY TRACKER V2 FORM
// GET /tracker/v2
// ==========================================

app.get("/tracker/v2", (req, res) => {
    res.sendFile(__dirname + "/public/main/tracker-v2.html");
});

// ==========================================
// ROUTE 2: SAVE STUDY SESSION V2
// POST /tracker/v2
// ==========================================

app.post("/tracker/v2", (req, res) => {
    const { date, hours, subject } = req.body;
    const parsedHours = Number(hours);

    // Require valid date, hours strictly between 1 and 12, and non-empty subject.
    if (
        !isValidDateV2(date) ||
        !Number.isFinite(parsedHours) ||
        parsedHours < 1 ||
        parsedHours > 12 ||
        typeof subject !== "string" ||
        !subject.trim() ||
        subject.trim().length > 100
    ) {
        return res
            .status(400)
            .send("Invalid study session. Please provide a valid date, 1 to 12 hours, and a subject.");
    }

    // Read existing sessions from cookie.
    const sessions = getStudySessionsV2(req);

    // Append new session.
    sessions.push({
        date: date,
        hours: roundHoursV2(parsedHours),
        subject: formatSubjectV2(subject)
    });

    // Keep only the most recent 30 sessions.
    const recentSessions = sessions.slice(-MAX_SESSIONS_V2);

    // Save updated cookie.
    res.cookie(
        STUDY_COOKIE_V2,
        JSON.stringify(recentSessions),
        STUDY_COOKIE_OPTIONS_V2
    );

    res.redirect("/tracker/v2/dashboard");
});

// ==========================================
// ROUTE 3: STUDY DASHBOARD V2
// GET /tracker/v2/dashboard
// ==========================================

app.get("/tracker/v2/dashboard", (req, res) => {
    const sessions = getStudySessionsV2(req);

    // Calculate summary statistics.
    const totalSessions = sessions.length;
    const totalHours = roundHoursV2(
        sessions.reduce((sum, session) => sum + session.hours, 0)
    );

    // Aggregate study hours by date and by subject.
    const dailyHours = {};
    const subjectHours = {};

    sessions.forEach(session => {
        dailyHours[session.date] = roundHoursV2((dailyHours[session.date] || 0) + session.hours);
        subjectHours[session.subject] = roundHoursV2((subjectHours[session.subject] || 0) + session.hours);
    });

    const dates = Object.keys(dailyHours).sort();
    const hoursPerDay = dates.map(date => dailyHours[date]);

    const subjects = Object.keys(subjectHours);
    const hoursPerSubject = subjects.map(subject => subjectHours[subject]);

    // Safely serialize data for client-side scripts.
    const safeSessions = safeJSONV2(sessions);
    const safeDates = safeJSONV2(dates);
    const safeDailyHours = safeJSONV2(hoursPerDay);
    const safeSubjects = safeJSONV2(subjects);
    const safeSubjectHours = safeJSONV2(hoursPerSubject);

    res.sendFile(__dirname + "/public/dashboard/tracker-v2.html", {
        locals: {
            sessions: safeSessions,
            dates: safeDates,
            dailyHours: safeDailyHours,
            subjects: safeSubjects,
            subjectHours: safeSubjectHours
        }
    });
});

// ==========================================
// ROUTE 4: CLEAR ALL V2 STUDY DATA
// POST /tracker/v2/dashboard/clear
// ==========================================

app.post("/tracker/v2/dashboard/clear", (req, res) => {
    res.clearCookie(STUDY_COOKIE_V2, STUDY_COOKIE_OPTIONS_V2);
    res.redirect("/tracker/v2");
});