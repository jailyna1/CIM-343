const SEED_USERS = [
  { username: 'jailyn.mathews', password: 'password123', displayName: 'Jailyn Mathews', major: 'Software Engineering' },
  { username: 'devon.brooks', password: 'password123', displayName: 'Devon Brooks', major: 'Audio Engineering' },
  { username: 'sofia.reyes', password: 'password123', displayName: 'Sofia Reyes', major: 'Architecture' },
  { username: 'liam.oconnor', password: 'password123', displayName: "Liam O'Connor", major: 'Biochemistry' },
  { username: 'priya.patel', password: 'password123', displayName: 'Priya Patel', major: 'Economics' }
];

//Fall 2026 entries
const RAW_SEED_TRACKS = [
  // SEPTEMBER
  { username: 'jailyn.mathews', songTitle: 'STARGAZING', artist: 'Travis Scott', month: 'September', energyLevel: 9, moodTag: 'Hype', activity: 'Walking to Class' },
  { username: 'devon.brooks', songTitle: '360', artist: 'Charli xcx', month: 'September', energyLevel: 10, moodTag: 'Hype', activity: 'Walking to Class' },
  { username: 'sofia.reyes', songTitle: 'Espresso', artist: 'Sabrina Carpenter', month: 'September', energyLevel: 8, moodTag: 'Hype', activity: 'Walking to Class' },
  { username: 'liam.oconnor', songTitle: 'LEAVEMEALONE', artist: 'Fred again.. & Baby Keem', month: 'September', energyLevel: 9, moodTag: 'Hype', activity: 'Gym & Commute' },
  { username: 'priya.patel', songTitle: 'Good Luck, Babe!', artist: 'Chappell Roan', month: 'September', energyLevel: 8, moodTag: 'Hype', activity: 'Walking to Class' },
  { username: 'jailyn.mathews', songTitle: 'Nights', artist: 'Frank Ocean', month: 'September', energyLevel: 7, moodTag: 'Nostalgia', activity: 'Walking to Class' },
  { username: 'devon.brooks', songTitle: 'Tame Impala - Let It Happen', artist: 'Tame Impala', month: 'September', energyLevel: 8, moodTag: 'Focus', activity: 'Walking to Class' },
  { username: 'sofia.reyes', songTitle: 'After Hours', artist: 'The Weeknd', month: 'September', energyLevel: 8, moodTag: 'Hype', activity: 'Late-Night Cramming' },
  { username: 'liam.oconnor', songTitle: 'FE!N', artist: 'Travis Scott', month: 'September', energyLevel: 10, moodTag: 'Hype', activity: 'Gym & Commute' },

  // OCTOBER
  { username: 'priya.patel', songTitle: 'Midnight City', artist: 'M83', month: 'October', energyLevel: 7, moodTag: 'Nostalgia', activity: 'Walking to Class' },
  { username: 'jailyn.mathews', songTitle: 'Genesis', artist: 'Grimes', month: 'October', energyLevel: 7, moodTag: 'Focus', activity: 'Late-Night Cramming' },
  { username: 'devon.brooks', songTitle: 'Pink + White', artist: 'Frank Ocean', month: 'October', energyLevel: 5, moodTag: 'Nostalgia', activity: 'Walking to Class' },
  { username: 'sofia.reyes', songTitle: 'Veridis Quo', artist: 'Daft Punk', month: 'October', energyLevel: 6, moodTag: 'Focus', activity: 'Late-Night Cramming' },
  { username: 'liam.oconnor', songTitle: '505', artist: 'Arctic Monkeys', month: 'October', energyLevel: 7, moodTag: 'Nostalgia', activity: 'Walking to Class' },
  { username: 'priya.patel', songTitle: 'Kiara', artist: 'Bonobo', month: 'October', energyLevel: 6, moodTag: 'Focus', activity: 'Late-Night Cramming' },
  { username: 'jailyn.mathews', songTitle: 'All Too Well (10 Min)', artist: 'Taylor Swift', month: 'October', energyLevel: 6, moodTag: 'Nostalgia', activity: 'Walking to Class' },
  { username: 'devon.brooks', songTitle: 'Breathe Deeper', artist: 'Tame Impala', month: 'October', energyLevel: 7, moodTag: 'Hype', activity: 'Walking to Class' },
  { username: 'sofia.reyes', songTitle: 'Everything In Its Right Place', artist: 'Radiohead', month: 'October', energyLevel: 5, moodTag: 'Stress', activity: 'Late-Night Cramming' },

  // NOVEMBER
  { username: 'liam.oconnor', songTitle: 'Time', artist: 'Hans Zimmer', month: 'November', energyLevel: 6, moodTag: 'Focus', activity: 'Late-Night Cramming' },
  { username: 'priya.patel', songTitle: 'Motion Picture Soundtrack', artist: 'Radiohead', month: 'November', energyLevel: 3, moodTag: 'Stress', activity: 'Late-Night Cramming' },
  { username: 'jailyn.mathews', songTitle: 'Resonance', artist: 'HOME', month: 'November', energyLevel: 5, moodTag: 'Focus', activity: 'Late-Night Cramming' },
  { username: 'devon.brooks', songTitle: 'Space Song', artist: 'Beach House', month: 'November', energyLevel: 4, moodTag: 'Nostalgia', activity: 'Walking to Class' },
  { username: 'sofia.reyes', songTitle: 'Avril 14th', artist: 'Aphex Twin', month: 'November', energyLevel: 3, moodTag: 'Ambient', activity: 'Late-Night Cramming' },
  { username: 'liam.oconnor', songTitle: 'Runaway', artist: 'Kanye West', month: 'November', energyLevel: 6, moodTag: 'Stress', activity: 'Late-Night Cramming' },
  { username: 'priya.patel', songTitle: 'Intro', artist: 'The xx', month: 'November', energyLevel: 4, moodTag: 'Focus', activity: 'Late-Night Cramming' },
  { username: 'jailyn.mathews', songTitle: 'Flashing Lights', artist: 'Kanye West', month: 'November', energyLevel: 6, moodTag: 'Stress', activity: 'Walking to Class' },
  { username: 'devon.brooks', songTitle: 'Cornfield Chase', artist: 'Hans Zimmer', month: 'November', energyLevel: 7, moodTag: 'Focus', activity: 'Late-Night Cramming' },

  // DECEMBER
  { username: 'sofia.reyes', songTitle: 'Weightless', artist: 'Marconi Union', month: 'December', energyLevel: 2, moodTag: 'Ambient', activity: 'Late-Night Cramming' },
  { username: 'liam.oconnor', songTitle: 'An Ending (Ascent)', artist: 'Brian Eno', month: 'December', energyLevel: 2, moodTag: 'Ambient', activity: 'Late-Night Cramming' },
  { username: 'priya.patel', songTitle: 'Glimpse of Us', artist: 'Joji', month: 'December', energyLevel: 3, moodTag: 'Stress', activity: 'Late-Night Cramming' },
  { username: 'jailyn.mathews', songTitle: 'Subterranean Homesick Alien', artist: 'Radiohead', month: 'December', energyLevel: 3, moodTag: 'Stress', activity: 'Walking to Class' },
  { username: 'devon.brooks', songTitle: 'Gymnopédie No. 1', artist: 'Erik Satie', month: 'December', energyLevel: 1, moodTag: 'Ambient', activity: 'Late-Night Cramming' },
  { username: 'sofia.reyes', songTitle: 'Experience', artist: 'Ludovico Einaudi', month: 'December', energyLevel: 4, moodTag: 'Focus', activity: 'Late-Night Cramming' },
  { username: 'liam.oconnor', songTitle: 'No Surprises', artist: 'Radiohead', month: 'December', energyLevel: 2, moodTag: 'Stress', activity: 'Walking to Class' },
  { username: 'priya.patel', songTitle: 'Snowfall', artist: 'Øneheart & reidenshi', month: 'December', energyLevel: 2, moodTag: 'Ambient', activity: 'Late-Night Cramming' },
  { username: 'jailyn.mathews', songTitle: 'Clair de Lune', artist: 'Claude Debussy', month: 'December', energyLevel: 2, moodTag: 'Ambient', activity: 'Coffee Shop Reset' }
];


function computeSonicPersona({ month, energyLevel, moodTag, activity }) {
  // September special
  if (month === 'September' && energyLevel >= 8) {
    return {
      title: 'The September Hype Beast',
      badge: 'SYLLABUS WEEK LEGEND',
      description: 'Maximum BPM, fresh sneakers on the quad, and zero overdue assignments in sight.'
    };
  }

  // Late-night studying
  if (
    activity === 'Late-Night Cramming' &&
    (moodTag === 'Ambient' || moodTag === 'Focus') &&
    energyLevel <= 5
  ) {
    return {
      title: 'The Midnight Lo-Fi Sprinter',
      badge: '3AM LIBRARY GHOST',
      description: 'Fueled by cold brew and ambient synth pads while debugging life at 2:47 AM.'
    };
  }

  // December finals
  if (
    month === 'December' &&
    (moodTag === 'Stress' || moodTag === 'Ambient')
  ) {
    return {
      title: 'The Finals Week Stoic',
      badge: 'ENDGAME SURVIVOR',
      description: 'Calm exterior, existential orchestral soundtrack, surviving purely on willpower and noise cancellation.'
    };
  }

  // Mood-based personas
  if (moodTag === 'Nostalgia' && energyLevel <= 4) {
    return {
      title: 'The Vinyl Time Traveler',
      badge: 'OLD SOUL, NEW TRACK',
      description: 'Living somewhere between a dusty record store and a perfectly curated playlist from another decade.'
    };
  }

  if (moodTag === 'Nostalgia') {
    return {
      title: 'The Quad Daydreamer',
      badge: 'MAIN CHARACTER ARC',
      description: 'Staring out the campus shuttle window pretending life is an indie coming-of-age film.'
    };
  }

  if (moodTag === 'Euphoria' && energyLevel >= 8) {
    return {
      title: 'The Dopamine Disc Jockey',
      badge: 'INFINITE REPLAY',
      description: 'Found one song that scratches the brain just right and has decided the next 86 plays are mandatory.'
    };
  }

  if (moodTag === 'Heartbreak') {
    return {
      title: 'The Emotional Damage DJ',
      badge: 'HEARTBREAK ON REPEAT',
      description: 'One minor inconvenience away from making a 47-song playlist about it. Every track is personal.'
    };
  }

  if (moodTag === 'Chaos') {
    return {
      title: 'The Chaos Frequency',
      badge: 'NO SKIP POLICY',
      description: 'Genre-hopping at dangerous speeds. One minute techno, the next 2000s pop, followed by an inexplicable country song.'
    };
  }

  if (moodTag === 'Creative') {
    return {
      title: 'The Bedroom Producer',
      badge: 'STUDIO IN MY HEAD',
      description: 'Analyzing every kick, snare, and synth layer like the next Grammy-winning track is hiding in your headphones.'
    };
  }

  if (moodTag === 'Calm' && energyLevel <= 4) {
    return {
      title: 'The Acoustic Overthinker',
      badge: 'GUITAR-STRING THERAPY',
      description: 'Soft guitar, questionable life decisions, and a suspicious amount of staring at the ceiling.'
    };
  }

  // Activity-based personas
  if (activity === 'Walking to Class' && energyLevel >= 7) {
    return {
      title: 'The Walk-to-Class Warrior',
      badge: 'BPM: UNREASONABLE',
      description: 'Moving through campus like the soundtrack is building toward the greatest drop of all time.'
    };
  }

  if (activity === 'Walking to Class') {
    return {
      title: 'The Campus Tempo Setter',
      badge: 'HIGH VOLTAGE',
      description: 'Walking 20% faster than everyone else on the sidewalk to a relentless bassline.'
    };
  }

  if (activity === 'Campus Shuttle') {
    return {
      title: 'The Campus Shuttle DJ',
      badge: 'ROUTE 2 REMIX',
      description: 'Every shuttle ride becomes a private music video with questionable eye contact and perfect timing.'
    };
  }

  if (activity === 'Studying' && moodTag === 'Focus') {
    return {
      title: 'The Study Room Phantom',
      badge: 'SILENT BUT SYNCED',
      description: 'Headphones on, notifications off, and an entire library convinced you have your life together.'
    };
  }

  if (activity === 'Coffee Shop') {
    return {
      title: 'The Coffee Shop Composer',
      badge: 'CAFFEINE IN C MINOR',
      description: 'One iced coffee, one open laptop, and a soundtrack that makes answering emails feel artistic.'
    };
  }

  if (activity === 'Driving') {
    return {
      title: 'The Parking Lot Philosopher',
      badge: 'ENGINE OFF, MUSIC ON',
      description: 'Arrived at your destination 12 minutes ago but the song is too good to turn off.'
    };
  }

  if (activity === 'Dorm Room' && energyLevel >= 8) {
    return {
      title: 'The Dorm Room Headliner',
      badge: 'SOLD OUT: ROOM 304',
      description: 'The room is the venue, the desk is the DJ booth, and your neighbors are the unwilling audience.'
    };
  }

  if (activity === 'Weekend' && energyLevel >= 8) {
    return {
      title: 'The Weekend Soundcheck',
      badge: 'FRIDAY NIGHT FREQUENCY',
      description: 'Already mentally at the function while everyone else is still deciding what to wear.'
    };
  }

  if (activity === 'Spring Break') {
    return {
      title: 'The Spring Break Soundtrack',
      badge: 'NO THOUGHTS, JUST WAVES',
      description: 'Sunshine, questionable plans, and a playlist that refuses to acknowledge Monday exists.'
    };
  }

  if (activity === 'After an Exam') {
    return {
      title: 'The Post-Exam Rebirth',
      badge: 'ACADEMIC REDEMPTION ARC',
      description: 'Walking out of the exam room like the credits just rolled on your academic comeback.'
    };
  }

  if (activity === 'Going Out' && energyLevel >= 8) {
    return {
      title: 'The Festival Daydreamer',
      badge: 'FRONT ROW ENERGY',
      description: 'Mentally at a festival, physically getting ready. Already knows the setlist and the outfit.'
    };
  }

  if (activity === 'Late-Night Drive') {
    return {
      title: 'The Neon Night Runner',
      badge: 'AFTER DARK MODE',
      description: 'Powered by midnight city lights, pulsing electronic beats, and the delusion that tomorrow starts at noon.'
    };
  }

  // Music-style personas
  if (moodTag === 'House' || activity === 'House Music') {
    return {
      title: 'The House Music Highway',
      badge: 'FOUR-ON-THE-FLOOR',
      description: 'Locked into a hypnotic groove, moving through the day like the drop is always 32 bars away.'
    };
  }

  if (moodTag === 'Bass' || activity === 'Listening to EDM') {
    return {
      title: 'The Bassline Menace',
      badge: 'SUBWOOFER SUPREMACY',
      description: 'Turning every walk to class into a festival headliner set. The bass is louder than your inner monologue.'
    };
  }

  if (moodTag === 'Sunset' || activity === 'Watching the Sunset') {
    return {
      title: 'The Sunset Synth Wanderer',
      badge: 'GOLDEN HOUR FREQUENCY',
      description: 'Chasing the last bit of daylight with dreamy synths, distant memories, and absolutely nowhere to be.'
    };
  }

  if (moodTag === 'Indie') {
    return {
      title: 'The Indie Film Protagonist',
      badge: 'ROLL CREDITS',
      description: 'Every coffee run is a cinematic montage. Every minor inconvenience deserves an acoustic soundtrack.'
    };
  }

  if (moodTag === 'Acoustic') {
    return {
      title: 'The Acoustic Overthinker',
      badge: 'GUITAR-STRING THERAPY',
      description: 'Soft guitar, questionable life decisions, and a suspicious amount of staring at the ceiling.'
    };
  }

  if (moodTag === 'Vinyl') {
    return {
      title: 'The Vinyl Time Traveler',
      badge: 'OLD SOUL, NEW TRACK',
      description: 'Living somewhere between a dusty record store and a perfectly curated playlist from another decade.'
    };
  }

  if (moodTag === 'Electronic' && energyLevel >= 7) {
    return {
      title: 'The Neon Night Runner',
      badge: 'AFTER DARK MODE',
      description: 'Powered by midnight city lights, pulsing electronic beats, and the delusion that tomorrow starts at noon.'
    };
  }

  // General energy-based personas
  if (energyLevel >= 7) {
    return {
      title: 'The Campus Tempo Setter',
      badge: 'HIGH VOLTAGE',
      description: 'Walking 20% faster than everyone else on the sidewalk to a relentless bassline.'
    };
  }

  if (energyLevel <= 3) {
    return {
      title: 'The Analog Scholar',
      badge: 'DEEP WORK VINYL',
      description: 'Curating steady, intentional frequencies to turn chaotic deadlines into clean execution.'
    };
  }

  return {
    title: 'The Sunset Synth Wanderer',
    badge: 'GOLDEN HOUR FREQUENCY',
    description: 'Chasing the last bit of daylight with dreamy synths, distant memories, and absolutely nowhere to be.'
  };
}


function getSeedTracks() {
  const baseTime = new Date('2026-12-01T12:00:00Z').getTime();
  return RAW_SEED_TRACKS.map((track, idx) => ({
    ...track,
    sonicPersona: computeSonicPersona(track),
    createdAt: new Date(baseTime + idx * 3600000).toISOString(),
    updatedAt: new Date(baseTime + idx * 3600000).toISOString()
  }));
}

module.exports = {
  SEED_USERS,
  getSeedTracks,
  computeSonicPersona
};