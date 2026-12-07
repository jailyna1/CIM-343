# FocusFlow – Study Analytics & Productivity Dashboard

🎥 **Video Walkthrough:** 
https://miami.zoom.us/rec/share/5QnYi5IVXL3TJfGKEvARi7lh_HcFlVQ6D0wqrz9ei_X5IpwaxM-CwxBuA9x4iRmv.Iivy2zFWioIpwdL5?startTime=1796660384000
Passcode: 5YC3c*%N

🌐 **GitHub Repository:** https://github.com/jailyna1/CIM-343/blob/main/cookie-tracker-dashboard/README.md

🌍 **Live Application:** https://study-tracker-ghwt.onrender.com/tracker/v2

---

## Project Overview

FocusFlow is a data-driven study analytics application designed to help college students track their study habits and better understand how they spend their academic time. Users can log study sessions by entering a date, number of hours studied, and the subject they worked on.

The application stores study data and transforms it into meaningful visualizations that highlight study patterns, subject distribution, productivity trends, and overall progress. By presenting information through charts and interactive graphics, FocusFlow encourages students to develop more consistent study habits and improve time management.

---

## Problem Statement

Many students know they spend time studying but struggle to understand:

- Which classes consume the most time
- How consistently they study
- Whether they are building productive habits
- How their workload changes over time

FocusFlow provides a visual dashboard that transforms raw study data into easy-to-understand insights.

---

## Target Audience

- College students
- Graduate students
- High school students preparing for exams
- Anyone interested in tracking study habits and academic productivity

---

## Features

### Study Session Entry

Users can record the date, hours, and subject studied


Example:
{
  "date": "2026-11-10",
  "hours": 3,
  "subject": "CIM 343"
}
```

---

### Dashboard Analytics

The dashboard displays:

#### Total Study Hours

The sum of all logged study sessions.

#### Total Study Sessions

The total number of study entries recorded.

#### Most Studied Subject

Displays the course receiving the greatest amount of study time.

---

### Data Visualization

#### Chart 1: Hours Studied Per Day

A bar chart that displays:

- X-axis: Date
- Y-axis: Hours Studied

This helps identify:

- Consistent study patterns
- High-productivity days
- Study gaps

---

#### Chart 2: Study Time by Subject

A doughnut chart that displays:

- Total hours spent per subject

This helps users understand where the majority of their study time is spent.

---

### Interactive Visualization

#### Study Garden (p5.js)

The application includes a creative data visualization called the Study Garden.

Each study session becomes a visual object:

- Circle size = Hours Studied
- Circle color = Subject
- Additional study sessions grow the garden

This creates an engaging visual representation of academic effort over time.

---

## User Flow

```text
Home Page
    ↓
Study Tracker Form
    ↓
Submit Study Session
    ↓
Data Saved
    ↓
Dashboard
 ├─ Total Statistics
 ├─ Hours Per Day Chart
 ├─ Subject Distribution Chart
 └─ Study Garden Visualization
    ↓
Continue Logging Study Sessions
    ↓
Dashboard Updates Automatically
```

---

## Wireframe

### Study Entry Page

```text
+------------------------------------+
|            FocusFlow               |
+------------------------------------+

 Date
 [________________]

 Hours Studied
 [________________]

 Subject
 [________________]

 [ Save Study Session ]

 [ View Dashboard ]

+------------------------------------+
```

---

### Dashboard Page

```text
+------------------------------------------------+
|             FocusFlow Dashboard                |
+------------------------------------------------+

+-----------+-----------+-----------+
| Total Hrs | Sessions  | Top Class |
+-----------+-----------+-----------+

+--------------------------------------+
| Hours Studied Per Day (Bar Chart)    |
+--------------------------------------+

+--------------------------------------+
| Study Time by Subject (Doughnut)     |
+--------------------------------------+

+--------------------------------------+
| Study Garden (p5.js Visualization)   |
+--------------------------------------+

[ Back To Tracker ]   [ Clear Data ]
```

---

## Technology Stack

### Front-End

- HTML5
- CSS3
- JavaScript
- Chart.js
- p5.js

### Back-End

- Node.js
- Express.js
- Cookie-Parser

### Deployment

- GitHub
- Render

---

## Express Functionality

The application uses Express routes to:

- Display the study tracker form
- Save new study sessions
- Read stored study data
- Display dashboard visualizations
- Clear saved study data

---

## Data Management

Study sessions are stored using cookies through the cookie-parser middleware.

The application:

1. Reads existing study data with `req.cookies`
2. Adds new study sessions
3. Saves updated information with `res.cookie`
4. Removes data using `res.clearCookie`

---

## Storytelling Through Data

FocusFlow tells the story of a student's academic habits over time. Rather than simply displaying numbers, it presents trends and visual patterns that help users reflect on their learning behavior.

The dashboard allows students to answer questions such as:

- Am I studying consistently?
- Which courses require the most effort?
- How has my study behavior changed over time?
- Where should I focus more attention?

---

## Innovation

FocusFlow goes beyond a traditional tracking application by combining:

- Interactive analytics
- Visual storytelling
- Creative p5.js visualizations
- Personalized productivity insights

The Study Garden transforms study data into an engaging experience that grows alongside the user’s academic progress.

---

## Future Improvements

Potential future features include:

- Authentication and user accounts
- MongoDB database integration
- Study streak tracking
- Achievement badges
- Goal setting
- Weekly productivity reports
- AI-generated study recommendations

---

## Lessons Learned

Through this project, I gained experience working with:

- Express.js routing
- Cookies and data persistence
- Chart.js visualizations
- p5.js creative coding
- User-centered dashboard design
- Data-driven storytelling

This project demonstrated how data can be transformed into meaningful visual experiences that encourage positive user behavior and engagement.