Act as a senior full-stack web developer. Build the complete codebase for Soundtrack of the Semester, a Node.js + Express web application ready for deployment on Render.com.

Tech Stack & Constraints:

Backend: Node.js, Express.js, dotenv, cors, and Mongoose (MongoDB Atlas) with a fallback to an in-memory JSON store if MONGODB_URI is not set so it never crashes during local testing.

Frontend: Vanilla semantic HTML5 (<header>, <nav>, <main>, <section>, <article>, <footer>), responsive CSS3 (dark-mode "vinyl studio" theme with CSS Grid/Flexbox), and Chart.js via CDN. No React or build steps—serve static files directly from Express (public/).

Required Features & Rubric Alignment:

Express Middleware & Routes (server.js):

Custom request logger middleware and input validation middleware.

GET /api/tracks — Returns all tracks plus aggregated monthly mood counts and average radar dimensions (Energy, Focus, Stress, Nostalgia, Hype).

POST /api/tracks — Validates { songTitle, artist, month, energyLevel, moodTag, activity }, computes a custom Sonic Persona (e.g., "The Midnight Lo-Fi Sprinter", "The September Hype Beast", "The Finals Week Stoic"), saves to the database, and returns the new track + Persona readout.

Database Seeding (seed.js or auto-seed on startup):

Automatically populate the database with 36 realistic Fall 2026 entries spanning September, October, November, and December so the charts tell a clear story (high energy in Sept transitioning to ambient/stressed in Dec) immediately on first load.

Data Visualizations (public/app.js):

Stacked Area Timeline: Tracks mood shifts across September–December with working filter pills (All Activities, Late-Night Cramming, Walking to Class).

Radial Radar Chart: Displays the collective campus Mood Fingerprint across the 5 dimensions.

Interactive Studio & Live Wall (public/index.html & public/styles.css):

Form with Song Title, Artist, Month dropdown, Energy Slider (1–10), Mood tag, and Activity selector.

Animated Sonic Persona Card that flips open on submit with a comparison stat against the class average.

Live Listening Wall grid displaying the 6 most recent submissions with energy bars and persona badges.

Include a GitHub repo link placeholder in the <header> and <footer>.

Output Format: Provide the exact folder structure, package.json, .env.example, server.js, models/Track.js, public/index.html, public/styles.css, and public/app.js with complete, runnable code—no placeholders or skipped functions.