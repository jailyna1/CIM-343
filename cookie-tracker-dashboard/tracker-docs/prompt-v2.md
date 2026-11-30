# Test Log for V1

| What I Tested | What Happened | What I Want Instead |
|---------------|---------------|---------------------|
| Empty hours field | Form accepted invalid input | Require valid hours |
| Dashboard layout | Charts looked crowded | Improve spacing |
| Subject field | Any text accepted | Require subject name |
| Large number of entries | Dashboard became harder to read | Display summary statistics |

# Prompt Script v2

## Goal

Create an improved study hours tracker for college students that tracks study sessions and provides clearer visualizations.

## Where it lives

- Existing Express.js app
- Uses cookie-parser
- Routes go into server.js
- Do not modify existing routes
- Do not add npm packages

## Data

{
  date: "2026-11-10",
  hours: 3,
  subject: "CIM 343"
}

Cookie name:

studyLog_v2

Cookie expiration:

30 days

Keep only the most recent 30 sessions.

## Routes

### /tracker/v2

Display a form with:

- Date
- Hours Studied
- Subject

Requirements:

- All fields required
- Hours must be between 1 and 12

Buttons:

- Save Study Session
- View Dashboard

When submitted:

- Read existing cookie using req.cookies
- Add new entry
- Save updated cookie using res.cookie

### /tracker/v2/dashboard

Read cookie using req.cookies

Display:

- Total Study Hours
- Total Study Sessions

Display:

- Chart 1
- Chart 2
- p5.js sketch

Include:

- Clear All Data button
- Link back to tracker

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

Dark Blue

## Chart 2

Type:

Doughnut Chart

Title:

Study Time by Subject

Data:

Total hours by subject

## p5.js Sketch

Create a study bubble garden.

Each study session becomes a circle.

Size:

Hours studied

Color:

Subject

Position:

Random

## Rules

- Plain HTML/CSS/JavaScript only
- No React
- No frameworks
- No localStorage
- Use cookie-parser
- Use Chart.js CDN
- Use p5.js CDN
- Comment every function
- Include Clear All Data button