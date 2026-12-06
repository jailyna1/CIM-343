CREATE TABLE tracks(
    id SERIAL PRIMARY KEY,
    songtitle VARCHAR(100),
    artist VARCHAR(100),
    month VARCHAR(20),
    energylevel INT,
    moodtag VARCHAR(50),
    activity VARCHAR(100),
    personabadge VARCHAR(100),
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO tracks
    (songtitle,artist,month,energylevel,moodtag,activity,personabadge)

VALUES
('Blinding Lights',
'The Weeknd',
'September',
9,
'Hype',
'Walking To Class',
'Campus Energizer');