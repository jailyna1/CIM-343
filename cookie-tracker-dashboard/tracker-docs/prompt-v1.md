# Prompt Script v1

## Goal

Create a study hours tracking application for college students to log study sessions and visualize their study habits.

## Where it lives

- It is part of an existing Express.js application
- The application already uses cookie-parser
- Routes go into my main Express file (server.js)
- Do not modify existing routes
- Do not install additional npm packages

## Data

Each entry should look like:

{
  date: "2026-11-10",
  hours: 3,
  subject: "CIM 343"
}

Cookie name:

studyLog_v1

Cookie expiration:

30 days

## Routes

### /tracker/v1

Display a form with:

- Date
- Hours Studied
- Subject

Buttons:

- Save Study Session
- View Dashboard

When submitted:

- Read existing cookie using req.cookies
- Add new entry
- Save updated cookie using res.cookie

### /tracker/v1/dashboard

Read cookie data using req.cookies

Display:

- Chart 1
- Chart 2
- p5.js sketch

Include:

- Clear All Data button
- Link back to tracker page

The Clear All Data button should use res.clearCookie

## Chart 1

Type:

Bar Chart

Title:

Hours Studied Per Day

X-axis:

Date

Y-axis:

Hours

Color:

Blue

## Chart 2

Type:

Doughnut Chart

Title:

Study Time by Subject

Display:

Total hours by subject

Use multiple colors

## p5.js sketch

Draw one circle for each study session.

Circle size:

Hours studied

Circle color:

Subject

Position:

Random

## Rules / Constraints

- Plain HTML, CSS, and JavaScript only
- No React
- No frameworks
- Use cookie-parser for storage
- Do NOT use localStorage
- Load Chart.js through CDN
- Load p5.js through CDN
- Comment every function
- Include a Clear All Data button
