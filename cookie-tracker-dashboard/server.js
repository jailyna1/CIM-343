const express = require("express");
const cookieParser = require("cookie-parser");

const app = express();
const PORT = process.env.PORT || 3000;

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
    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Study Tracker</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background: #f4f6fb;
                    margin: 0;
                    padding: 40px 20px;
                }
                .container {
                    max-width: 500px;
                    margin: auto;
                    background: white;
                    padding: 30px;
                    border-radius: 12px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
                }
                h1 {
                    text-align: center;
                    color: #234e9b;
                }
                label {
                    display: block;
                    margin-top: 20px;
                    font-weight: bold;
                }
                input {
                    width: 100%;
                    box-sizing: border-box;
                    padding: 12px;
                    margin-top: 8px;
                    border: 1px solid #ccc;
                    border-radius: 6px;
                }
                button {
                    width: 100%;
                    padding: 13px;
                    margin-top: 20px;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 16px;
                }
                .save {
                    background: #234e9b;
                    color: white;
                }
                .dashboard {
                    background: #e8edf7;
                    color: #234e9b;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>Study Tracker</h1>
                <p>Track your study sessions and visualize your habits.</p>

                <form action="/tracker/v1" method="POST">
                    <label for="date">Date</label>
                    <input type="date" id="date" name="date" required>

                    <label for="hours">Hours Studied</label>
                    <input
                        type="number"
                        id="hours"
                        name="hours"
                        min="0.01"
                        max="24"
                        step="0.01"
                        placeholder="Example: 3"
                        required
                    >

                    <label for="subject">Subject</label>
                    <input
                        type="text"
                        id="subject"
                        name="subject"
                        placeholder="Example: CIM 343"
                        maxlength="100"
                        required
                    >

                    <button type="submit" class="save">Save Study Session</button>
                </form>

                <form action="/tracker/v1/dashboard" method="GET">
                    <button type="submit" class="dashboard">View Dashboard</button>
                </form>
            </div>
        </body>
        </html>
    `);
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

    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Study Tracker Dashboard</title>
            <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js"></script>
            <script src="https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.11.3/p5.min.js"></script>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background: #f4f6fb;
                    margin: 0;
                    padding: 30px 20px;
                }
                .container {
                    max-width: 1000px;
                    margin: auto;
                }
                h1, h2 {
                    color: #234e9b;
                }
                .panel {
                    background: white;
                    padding: 25px;
                    margin-bottom: 25px;
                    border-radius: 12px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
                }
                .chart-container {
                    position: relative;
                    width: 100%;
                    height: 350px;
                }
                #p5-container {
                    display: flex;
                    justify-content: center;
                    overflow: hidden;
                }
                canvas {
                    max-width: 100%;
                }
                .actions {
                    display: flex;
                    gap: 15px;
                    flex-wrap: wrap;
                }
                button, .back {
                    padding: 12px 20px;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 15px;
                    text-decoration: none;
                    text-align: center;
                }
                .clear {
                    background: #c0392b;
                    color: white;
                }
                .back {
                    background: #234e9b;
                    color: white;
                }
                .empty {
                    color: #777;
                    text-align: center;
                    padding: 40px 20px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>Study Dashboard</h1>
                <p>Visualize your study habits and progress.</p>

                ${
                    sessions.length === 0
                        ? `<div class="panel empty">No study sessions logged yet. Add a session to see your charts!</div>`
                        : `
                        <div class="panel">
                            <h2>Hours Studied Per Day</h2>
                            <div class="chart-container">
                                <canvas id="chart1"></canvas>
                            </div>
                        </div>

                        <div class="panel">
                            <h2>Study Time by Subject</h2>
                            <div class="chart-container">
                                <canvas id="chart2"></canvas>
                            </div>
                        </div>

                        <div class="panel">
                            <h2>Study Session Visualization</h2>
                            <p>Each circle represents one study session (hover to inspect).</p>
                            <div id="p5-container"></div>
                        </div>
                        `
                }

                <div class="panel">
                    <div class="actions">
                        <form
                            action="/tracker/v1/dashboard/clear"
                            method="POST"
                            onsubmit="return confirm('Are you sure you want to clear all study data?');"
                        >
                            <button type="submit" class="clear">Clear All Data</button>
                        </form>
                        <a href="/tracker/v1" class="back">Back to Tracker</a>
                    </div>
                </div>
            </div>

            <script>
                const sessions = ${safeSessions};
                const dates = ${safeDates};
                const dailyHours = ${safeDailyHours};
                const subjects = ${safeSubjects};
                const subjectHours = ${safeSubjectHours};

                if (sessions.length > 0) {
                    // CHART 1: BAR CHART
                    new Chart(document.getElementById("chart1"), {
                        type: "bar",
                        data: {
                            labels: dates,
                            datasets: [{
                                label: "Hours Studied",
                                data: dailyHours,
                                backgroundColor: "rgba(54, 116, 219, 0.7)",
                                borderColor: "rgb(35, 78, 155)",
                                borderWidth: 1
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            scales: {
                                x: { title: { display: true, text: "Date" } },
                                y: { beginAtZero: true, title: { display: true, text: "Hours" } }
                            }
                        }
                    });

                    // CHART 2: DOUGHNUT CHART
                    new Chart(document.getElementById("chart2"), {
                        type: "doughnut",
                        data: {
                            labels: subjects,
                            datasets: [{
                                label: "Total Hours",
                                data: subjectHours,
                                backgroundColor: [
                                    "#3674DB", "#F39C12", "#27AE60", "#9B59B6",
                                    "#E74C3C", "#1ABC9C", "#E84393", "#34495E"
                                ],
                                borderWidth: 2
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                legend: { position: "bottom" },
                                tooltip: {
                                    callbacks: {
                                        label: context => context.label + ": " + context.parsed + " hours"
                                    }
                                }
                            }
                        }
                    });

                    // P5.JS VISUALIZATION
                    const sketch = function(p) {
                        const circles = [];
                        const canvasWidth = 800;
                        const canvasHeight = 400;

                        function subjectHue(subject) {
                            let hash = 0;
                            for (let i = 0; i < subject.length; i++) {
                                hash = subject.charCodeAt(i) + ((hash << 5) - hash);
                            }
                            return Math.abs(hash) % 360;
                        }

                        p.setup = function() {
                            p.createCanvas(canvasWidth, canvasHeight);
                            p.colorMode(p.HSB, 360, 100, 100, 1);

                            sessions.forEach(session => {
                                const size = Math.min(110, Math.max(14, session.hours * 15));
                                const radius = size / 2;

                                circles.push({
                                    x: p.random(radius + 8, canvasWidth - radius - 8),
                                    y: p.random(radius + 8, canvasHeight - radius - 8),
                                    size,
                                    hue: subjectHue(session.subject),
                                    subject: session.subject,
                                    hours: session.hours,
                                    date: session.date
                                });
                            });
                        };

                        p.draw = function() {
                            p.background(228, 3, 98);
                            let hovered = null;

                            circles.forEach(c => {
                                const isOver = p.dist(p.mouseX, p.mouseY, c.x, c.y) <= c.size / 2;
                                if (isOver) hovered = c;

                                p.fill(c.hue, 70, 80, isOver ? 0.95 : 0.75);
                                p.stroke(c.hue, 80, 50, isOver ? 1 : 0.3);
                                p.strokeWeight(isOver ? 2 : 1);
                                p.circle(c.x, c.y, c.size);
                            });

                            if (hovered) {
                                const label = hovered.subject + " (" + hovered.hours + "h - " + hovered.date + ")";
                                p.textSize(13);
                                const padding = 8;
                                const boxW = p.textWidth(label) + padding * 2;
                                const boxH = 26;
                                const tipX = Math.min(Math.max(8, p.mouseX + 10), canvasWidth - boxW - 8);
                                const tipY = Math.max(8, p.mouseY - boxH - 6);

                                p.fill(220, 20, 20, 0.9);
                                p.noStroke();
                                p.rect(tipX, tipY, boxW, boxH, 5);

                                p.fill(0, 0, 100);
                                p.textAlign(p.LEFT, p.CENTER);
                                p.text(label, tipX + padding, tipY + boxH / 2);
                            }
                        };
                    };

                    new p5(sketch, "p5-container");
                }
            </script>
        </body>
        </html>
    `);
});

// ROUTE 4: CLEAR ALL STUDY DATA
app.post("/tracker/v1/dashboard/clear", (req, res) => {
    res.clearCookie(STUDY_COOKIE, STUDY_COOKIE_OPTIONS);
    res.redirect("/tracker/v1");
});

// ==========================================
// START SERVER
// ==========================================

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
    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Study Tracker v2</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background: #f0f4fa;
                    margin: 0;
                    padding: 48px 20px;
                    color: #1e293b;
                }

                .container {
                    max-width: 520px;
                    margin: auto;
                    background: #ffffff;
                    padding: 36px;
                    border-radius: 14px;
                    box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08);
                }

                h1 {
                    margin-top: 0;
                    text-align: center;
                    color: #163a70;
                }

                .subtitle {
                    text-align: center;
                    color: #64748b;
                    margin-bottom: 28px;
                }

                label {
                    display: block;
                    margin-top: 20px;
                    font-weight: bold;
                    font-size: 14px;
                }

                input {
                    width: 100%;
                    box-sizing: border-box;
                    padding: 12px 14px;
                    margin-top: 8px;
                    border: 1px solid #cbd5e1;
                    border-radius: 8px;
                    font-size: 15px;
                }

                input:focus {
                    outline: none;
                    border-color: #163a70;
                }

                .hint {
                    font-size: 12px;
                    color: #64748b;
                    margin-top: 4px;
                }

                button {
                    width: 100%;
                    padding: 14px;
                    margin-top: 20px;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 16px;
                    font-weight: bold;
                }

                .save {
                    background: #163a70;
                    color: #ffffff;
                    margin-top: 28px;
                }

                .save:hover {
                    background: #1e4d91;
                }

                .dashboard {
                    background: #e2e8f0;
                    color: #163a70;
                }

                .dashboard:hover {
                    background: #cbd5e1;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>Study Tracker v2</h1>
                <p class="subtitle">Log your college study sessions and track your progress.</p>

                <form action="/tracker/v2" method="POST">
                    <label for="date">Date</label>
                    <input
                        type="date"
                        id="date"
                        name="date"
                        required
                    >

                    <label for="hours">Hours Studied</label>
                    <input
                        type="number"
                        id="hours"
                        name="hours"
                        min="1"
                        max="12"
                        step="0.25"
                        placeholder="Example: 3"
                        required
                    >
                    <div class="hint">Enter between 1 and 12 hours.</div>

                    <label for="subject">Subject</label>
                    <input
                        type="text"
                        id="subject"
                        name="subject"
                        placeholder="Example: CIM 343"
                        maxlength="100"
                        required
                    >

                    <button type="submit" class="save">Save Study Session</button>
                </form>

                <form action="/tracker/v2/dashboard" method="GET">
                    <button type="submit" class="dashboard">View Dashboard</button>
                </form>
            </div>
        </body>
        </html>
    `);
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

    res.redirect("/tracker/v2");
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

    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Study Tracker v2 Dashboard</title>
            <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js"></script>
            <script src="https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.11.3/p5.min.js"></script>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background: #f0f4fa;
                    margin: 0;
                    padding: 40px 24px;
                    color: #1e293b;
                }

                .container {
                    max-width: 1100px;
                    margin: auto;
                }

                .header {
                    margin-bottom: 32px;
                }

                h1 {
                    margin: 0 0 8px 0;
                    color: #163a70;
                }

                h2 {
                    margin: 0 0 18px 0;
                    color: #163a70;
                    font-size: 20px;
                }

                .subtitle {
                    margin: 0;
                    color: #64748b;
                }

                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
                    gap: 24px;
                    margin-bottom: 32px;
                }

                .stat-card {
                    background: #ffffff;
                    padding: 28px;
                    border-radius: 14px;
                    box-shadow: 0 6px 20px rgba(15, 23, 42, 0.06);
                    border-left: 6px solid #163a70;
                }

                .stat-label {
                    font-size: 14px;
                    color: #64748b;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    margin-bottom: 8px;
                }

                .stat-value {
                    font-size: 36px;
                    font-weight: bold;
                    color: #163a70;
                }

                .charts-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(440px, 1fr));
                    gap: 32px;
                    margin-bottom: 32px;
                }

                .panel {
                    background: #ffffff;
                    padding: 32px;
                    border-radius: 14px;
                    box-shadow: 0 6px 20px rgba(15, 23, 42, 0.06);
                    margin-bottom: 32px;
                }

                .charts-grid .panel {
                    margin-bottom: 0;
                }

                .chart-container {
                    position: relative;
                    width: 100%;
                    height: 360px;
                }

                #p5-container {
                    display: flex;
                    justify-content: center;
                    margin-top: 16px;
                    overflow: hidden;
                }

                canvas {
                    max-width: 100%;
                }

                .empty {
                    text-align: center;
                    color: #64748b;
                    padding: 48px 20px;
                    font-size: 16px;
                }

                .actions {
                    display: flex;
                    gap: 16px;
                    flex-wrap: wrap;
                }

                button, .back {
                    padding: 14px 24px;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 15px;
                    font-weight: bold;
                    text-decoration: none;
                    text-align: center;
                }

                .clear {
                    background: #dc2626;
                    color: #ffffff;
                }

                .clear:hover {
                    background: #b91c1c;
                }

                .back {
                    background: #163a70;
                    color: #ffffff;
                }

                .back:hover {
                    background: #1e4d91;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Study Tracker Dashboard</h1>
                    <p class="subtitle">Showing summary statistics and your most recent 30 study sessions.</p>
                </div>

                <!-- SUMMARY STATISTICS -->
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-label">Total Study Hours</div>
                        <div class="stat-value">${totalHours}</div>
                    </div>

                    <div class="stat-card">
                        <div class="stat-label">Total Study Sessions</div>
                        <div class="stat-value">${totalSessions}</div>
                    </div>
                </div>

                ${
                    sessions.length === 0
                        ? `<div class="panel empty">No study sessions recorded yet. Add your first session to unlock charts and your bubble garden!</div>`
                        : `
                        <!-- CHARTS GRID -->
                        <div class="charts-grid">
                            <div class="panel">
                                <h2>Hours Studied Per Day</h2>
                                <div class="chart-container">
                                    <canvas id="chart1"></canvas>
                                </div>
                            </div>

                            <div class="panel">
                                <h2>Study Time by Subject</h2>
                                <div class="chart-container">
                                    <canvas id="chart2"></canvas>
                                </div>
                            </div>
                        </div>

                        <!-- P5.JS STUDY BUBBLE GARDEN -->
                        <div class="panel">
                            <h2>Study Bubble Garden</h2>
                            <p class="subtitle">Each bubble represents a study session — sized by hours and colored by subject.</p>
                            <div id="p5-container"></div>
                        </div>
                        `
                }

                <!-- DASHBOARD ACTIONS -->
                <div class="panel">
                    <div class="actions">
                        <form
                            action="/tracker/v2/dashboard/clear"
                            method="POST"
                            onsubmit="return confirm('Are you sure you want to clear all v2 study data?');"
                        >
                            <button type="submit" class="clear">Clear All Data</button>
                        </form>

                        <a href="/tracker/v2" class="back">Back to Tracker</a>
                    </div>
                </div>
            </div>

            <script>
                const sessions = ${safeSessions};
                const dates = ${safeDates};
                const dailyHours = ${safeDailyHours};
                const subjects = ${safeSubjects};
                const subjectHours = ${safeSubjectHours};

                if (sessions.length > 0) {
                    // ==========================================
                    // CHART 1: BAR CHART (DARK BLUE)
                    // ==========================================
                    new Chart(document.getElementById("chart1"), {
                        type: "bar",
                        data: {
                            labels: dates,
                            datasets: [{
                                label: "Hours Studied",
                                data: dailyHours,
                                backgroundColor: "#163a70",
                                borderColor: "#0f2952",
                                borderWidth: 1,
                                borderRadius: 4
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            scales: {
                                x: {
                                    title: {
                                        display: true,
                                        text: "Date"
                                    }
                                },
                                y: {
                                    beginAtZero: true,
                                    title: {
                                        display: true,
                                        text: "Hours"
                                    }
                                }
                            }
                        }
                    });

                    // ==========================================
                    // CHART 2: DOUGHNUT CHART
                    // ==========================================
                    new Chart(document.getElementById("chart2"), {
                        type: "doughnut",
                        data: {
                            labels: subjects,
                            datasets: [{
                                label: "Total Hours",
                                data: subjectHours,
                                backgroundColor: [
                                    "#163a70",
                                    "#2563eb",
                                    "#0d9488",
                                    "#d97706",
                                    "#7c3aed",
                                    "#dc2626",
                                    "#059669",
                                    "#db2777"
                                ],
                                borderWidth: 2
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                legend: {
                                    position: "bottom"
                                },
                                tooltip: {
                                    callbacks: {
                                        label: function(context) {
                                            return context.label + ": " + context.parsed + " hours";
                                        }
                                    }
                                }
                            }
                        }
                    });

                    // ==========================================
                    // P5.JS STUDY BUBBLE GARDEN
                    // ==========================================

                    // Generates a deterministic hue (0-359) from a subject name.
                    function getSubjectHue(subjectName) {
                        let hash = 0;

                        for (let i = 0; i < subjectName.length; i++) {
                            hash = subjectName.charCodeAt(i) + ((hash << 5) - hash);
                        }

                        return Math.abs(hash) % 360;
                    }

                    // Initializes and draws the p5.js study bubble garden.
                    const bubbleGardenSketch = function(p) {
                        const bubbles = [];
                        const canvasWidth = 900;
                        const canvasHeight = 400;

                        // Sets up the canvas and generates random positions for each session bubble.
                        p.setup = function() {
                            p.createCanvas(canvasWidth, canvasHeight);
                            p.colorMode(p.HSB, 360, 100, 100, 1);

                            sessions.forEach(session => {
                                const diameter = session.hours * 10;
                                const radius = diameter / 2;

                                bubbles.push({
                                    x: p.random(radius + 10, canvasWidth - radius - 10),
                                    y: p.random(radius + 10, canvasHeight - radius - 10),
                                    diameter: diameter,
                                    hue: getSubjectHue(session.subject),
                                    subject: session.subject,
                                    hours: session.hours,
                                    date: session.date
                                });
                            });

                            p.noLoop();
                        };

                        // Renders each session bubble on the garden canvas.
                        p.draw = function() {
                            p.background(216, 4, 97);

                            bubbles.forEach(bubble => {
                                p.fill(bubble.hue, 65, 78, 0.85);
                                p.stroke(bubble.hue, 75, 50, 0.6);
                                p.strokeWeight(2);
                                p.circle(bubble.x, bubble.y, bubble.diameter);
                            });
                        };
                    };

                    new p5(bubbleGardenSketch, "p5-container");
                }
            </script>
        </body>
        </html>
    `);
});

// ==========================================
// ROUTE 4: CLEAR ALL V2 STUDY DATA
// POST /tracker/v2/dashboard/clear
// ==========================================

app.post("/tracker/v2/dashboard/clear", (req, res) => {
    res.clearCookie(STUDY_COOKIE_V2, STUDY_COOKIE_OPTIONS_V2);
    res.redirect("/tracker/v2");
});