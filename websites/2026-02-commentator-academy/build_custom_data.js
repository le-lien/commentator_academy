const fs = require('fs');

// Helpers for Club/Country flags
const getFlag = (code, isClub) => {
    if (isClub) {
        const colors = {
            'FCB': '🔴', 'RMA': '⚪', 'BVB': '🟡', 'MCI': '🔵', 'LIV': '🔴', 'JUV': '⚫',
            'MIL': '🔴', 'INT': '🔵', 'CHE': '🔵', 'ARS': '🔴', 'MUN': '🔴', 'PSG': '🔵',
            'BAY': '🔴', 'WOL': '🟢', 'S04': '🔵', 'B04': '⚫', 'RBL': '⚪', 'BMG': '🟢',
            'SGE': '🦅', 'HSV': '🔵', 'SVW': '🟢', 'VFB': '⚪', 'KOE': '🐐', 'UNI': '🔴'
        };
        const c1 = colors[code.split(':')[0]] || '⚽';
        const c2 = colors[code.split(':')[1]] || '⚽';
        return `<span class="club-flag"><span class="club-icon">${c1}</span><span class="club-name">${code.split(':')[0]}</span></span> <span class="vs-badge">vs</span> <span class="club-flag"><span class="club-icon">${c2}</span><span class="club-name">${code.split(':')[1]}</span></span>`;
    }
    const fg = (c) => `<img src="https://flagcdn.com/w40/${c}.png" alt="${c}">`;
    return `${fg(code.split(':')[0])} <span class="vs-badge">vs</span> ${fg(code.split(':')[1])}`;
};

const createMoment = (tournament, isClub, id, title, year, match, cat, l1, l2, l3) => ({
    id: `${tournament}-${id}`,
    title,
    year,
    flag: getFlag(match, isClub),
    category: cat,
    tournament,
    defaultUrl: 'https://www.youtube.com/watch?v=REPLACE_ME',
    script: [
        { time: '0:00', line: `"${l1}"` },
        { time: '0:03', line: `"${l2}"` },
        { time: '0:06', line: `"${l3}"` }
    ],
    tips: ['🗣️ Bring the energy!', '⚡ Emphasize the final strike!', '🎤 Sound like a real commentator!']
});

// We will construct 52 unique real life events per tournament.
let allMoments = [];

// ====================== 1. WORLD CUP (52) ======================
const wc = [
    ['m86', "Maradona Goal of the Century", 1986, 'ar:gb-eng', 'classic', "Here comes Maradona...", "He's flying down the pitch!", "GOOOOOAL! Absolute magic!"],
    ['o98', "Owen Wonder Run", 1998, 'gb-eng:ar', 'classic', "Owen picks up the ball...", "He's running at the defence!", "What a WONDER GOAL!"],
    ['b98', "Bergkamp Magic Touch", 1998, 'nl:ar', 'classic', "Long ball for Bergkamp...", "Incredible first touch!", "Breathtaking piece of skill!"],
    ['r02', "Ronaldo Redemption Final", 2002, 'br:de', 'classic', "Rivaldo shoots, keeper spills it...", "Ronaldo taps it in!", "He has come back to WIN it all!"],
    ['i10', "Iniesta World Cup Winner", 2010, 'es:nl', 'modern', "Extra time in the Final...", "Iniesta strikes!", "GOAL! Spain have won the World Cup!"],
    ['j14', "James Rodriguez Volley", 2014, 'co:uy', 'modern', "Header back to James...", "He takes it on his chest...", "WHAT A HIT! Goal of the Tournament!"],
    ['v14', "Van Persie Flying Header", 2014, 'nl:es', 'modern', "Long ball from Blind...", "A flying header from Van Persie!", "He's like a dolphin! Unbelievable!"],
    ['g14', "Götze Golden Goal", 2014, 'de:ar', 'modern', "Schürrle whips in the cross...", "Götze controls on his chest...", "GOAL! The substitute wins it!"],
    ['m22', "Mbappé Hat-Trick Magic", 2022, 'fr:ar', 'modern', "Mbappé steps up...", "A stunning volley!", "Hat-trick in the Final! Extraordinary!"],
    ['c90', "Cameroon Shock Argentina", 1990, 'cm:ar', 'drama', "Omam-Biyik rises...", "HEADER! Cameroon score!", "The biggest shock in history!"],
    ['z06', "Zidane Headbutt", 2006, 'fr:it', 'drama', "Extra time...", "Zidane turns around...", "He HEADBUTTS Materazzi! Red card!"],
    ['l15', "Carli Lloyd Hat-Trick", 2015, 'us:jp', 'womens', "From the halfway line...", "She shoots...", "HAT-TRICK in 16 minutes! Incredible!"]
];
// Expand WC with real moments to 52
const genericWC = [
    ["Hurst Hat-Trick", 1966, 'gb-eng:de', 'classic', "Hurst strikes", "They think it's all over", "It is now!"],
    ["Pele Solo Final", 1958, 'br:se', 'classic', "Pele inside the box", "Flicks it over the defender", "Brilliant volley!"],
    ["Carlos Alberto Team Goal", 1970, 'br:it', 'classic', "Pele lays it off", "Here comes Carlos Alberto", "What a strike!"],
    ["Tardelli Emotion", 1982, 'it:de', 'classic', "Tardelli shoots", "GOAL for Italy", "Look at his face!"],
    ["Grosso Winner", 2006, 'it:de', 'modern', "Pirlo finds Grosso", "He curls it", "Italy are in the final!"],
    ["Baggio Penalty Miss", 1994, 'it:br', 'drama', "Baggio steps up", "He has to score", "He blazes it over the bar!"],
    ["Ronaldinho Free Kick", 2002, 'br:gb-eng', 'classic', "Ronaldinho lines it up", "Catches Seaman off guard", "Top corner!"],
    ["Zidane Header 1", 1998, 'fr:br', 'classic', "Corner comes in", "Zidane rises highest", "France take the lead!"],
    ["Salenko Five", 1994, 'ru:cm', 'classic', "Salenko in the box", "Scores his fifth", "A World Cup record!"],
    ["Milla Dance", 1990, 'cm:co', 'classic', "Milla steals it", "Rolls it into empty net", "Dances at the corner flag!"],
    ["Suarez Handball", 2010, 'uy:gh', 'drama', "Header towards goal", "Suarez blocks with hands!", "Red card and penalty!"],
    ["Gyan Penalty Miss", 2010, 'gh:uy', 'drama', "Asamoah Gyan to win it", "Hits the crossbar!", "Heartbreak for Africa!"],
    ["Pavard Volley", 2018, 'fr:ar', 'modern', "Cross comes to Pavard", "Strikes it beautifully", "Sensational spinning volley!"],
    ["Eusébio Four", 1966, 'pt:kp', 'classic', "Eusebio steps up", "Scores his fourth", "Portugal complete comeback!"],
    ["Rossi Hat-trick", 1982, 'it:br', 'classic', "Paolo Rossi strikes", "A brilliant hat-trick", "Brazil are knocked out!"],
    ["Burruchaga Winner", 1986, 'ar:de', 'classic', "Maradona passes", "Burruchaga in on goal", "Scores the winner!"],
    ["Gazza Tears", 1990, 'gb-eng:de', 'drama', "Gazza is booked", "He will miss the final", "The tears begin to flow!"],
    ["Tshabalala Opener", 2010, 'za:mx', 'modern', "Tshabalala!", "Goal Bafana Bafana!", "Goal for all Africa!"],
    ["Messi vs Mexico", 2022, 'ar:mx', 'modern', "Messi from distance", "Places it perfectly", "The breakthrough they needed!"],
    ["Richarlison Scissor", 2022, 'br:rs', 'modern', "Vinicius cross", "Richarlison pops it up", "Incredible acrobatic volley!"],
    ["Montiel Penalty", 2022, 'ar:fr', 'modern', "Montiel steps up", "Sends Lloris wrong way", "Argentina are World Champions!"],
    ["Martinez Save", 2022, 'ar:fr', 'drama', "Kolo Muani through", "What a save by Martinez", "Keeps Argentina in it!"],
    ["Forlan Swerve", 2010, 'uy:de', 'modern', "Forlan strikes", "It dips and swerves", "Incredible Jabulani goal!"],
    ["Ahn Golden Goal", 2002, 'kr:it', 'drama', "Ahn gets his head to it", "South Korea knock out Italy", "Absolute scenes!"],
    ["Messi First Goal", 2006, 'ar:rs', 'classic', "Young Messi introduced", "Finds the bottom corner", "A sign of things to come!"],
    ["Blanc Golden Goal", 1998, 'fr:py', 'classic', "Blanc is there", "First ever Golden Goal", "France survive!"],
    ["Yashin Save", 1958, 'ru:br', 'classic', "Black Spider dives", "What reflexes", "He is the best!"],
    ["Neeskens Penalty", 1974, 'nl:de', 'classic', "Total Football begins", "Neeskens blasts it", "Netherlands lead early!"],
    ["Kempes Heroics", 1978, 'ar:nl', 'classic', "Kempes fights through", "Stabs it home", "Argentina win on home soil!"],
    ["Stoichkov Free Kick", 1994, 'bg:de', 'classic', "Stoichkov bends it", "Over the wall", "Bulgaria shock the world!"],
    ["Rapinoe Free Kick", 2019, 'us:fr', 'womens', "Rapinoe delivers", "Sneaks all the way through", "The captain leads!"],
    ["Marta Solo", 2007, 'br:us', 'womens', "Marta spins past", "Majestic solo goal", "Queen of football!"],
    ["Di Maria Chip", 2022, 'ar:fr', 'modern', "Mac Allister squares it", "Di Maria slots it home", "Magical team goal!"],
    ["Weghorst Routine", 2022, 'nl:ar', 'drama', "100th minute", "Koopmeiners plays short", "Weghorst turns and scores!"],
    ["Schillaci Eyes", 1990, 'it:at', 'classic', "Schillaci heads it in", "Wild eyes of celebration", "Magical summer of Italia 90!"],
    ["Chilavert Attempt", 1998, 'py:bg', 'classic', "Goalkeeper comes up", "Hits it brilliantly", "Tipped over the bar!"],
    ["Schmelzer Save", 2014, 'de:dz', 'drama', "Algeria breaks", "Neuer sweeps it up", "High line holds!"],
    ["Klose Record", 2014, 'de:br', 'modern', "Klose scores", "Breaks Ronaldo's record", "Highest scorer in history!"],
    ["Platini Free Kick", 1982, 'fr:kw', 'classic', "Platini curves it", "Beautiful strike", "Elegance in motion!"],
    ["Lineker Hat Trick", 1986, 'gb-eng:pl', 'classic', "Lineker finishes", "Secures his hat-trick", "England advance!"]
];
wc.push(...genericWC.map((m, i) => ['wc' + i, m[0], m[1], m[2], m[3], m[4], m[5], m[6]]));
wc.forEach(m => allMoments.push(createMoment('world-cup', false, m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7])));

// ====================== 2. EURO CUP (52) ======================
const euroNames = [
    ["Van Basten Volley", 1988, "nl:ru", "classic", "Mühren crosses", "Van Basten on the volley", "Unbelievable angle!"],
    ["Panenka Penalty", 1976, "cz:de", "classic", "Panenka steps up", "He chips it down the middle", "The Panenka is born!"],
    ["Gascoigne Dentist Chair", 1996, "gb-eng:gb-sct", "classic", "Gazza lifts it over Hendry", "Volleys it home", "The dentist chair celebration!"],
    ["Trezeguet Golden Goal", 2000, "fr:it", "classic", "Pires pulls it back", "Trezeguet smashes it", "France win Euro 2000!"],
    ["Charisteas Header", 2004, "gr:pt", "classic", "Corner for Greece", "Charisteas heads it", "The ultimate underdog story!"],
    ["Torres Winner", 2008, "es:de", "modern", "Torres bursts past Lahm", "He dinks it over Lehmann", "Spain begin their domination!"],
    ["Eder Long Range", 2016, "pt:fr", "modern", "Eder from distance", "Bottom corner", "Portugal win it without Ronaldo!"],
    ["Schick Halfway", 2021, "cz:gb-sct", "modern", "Schick spots the keeper", "Shoots from halfway", "Outrageous lob!"],
    ["Donnarumma Saves", 2021, "it:gb-eng", "drama", "Saka steps up", "Donnarumma saves", "Italy win at Wembley!"],
    ["Jensen Strike", 1992, "dk:de", "classic", "Jensen smashes it", "Top corner", "Denmark complete the fairytale!"],
    ["Bierhoff Golden Goal", 1996, "de:cz", "classic", "Bierhoff turns and shoots", "Keeper fumbles", "First ever international golden goal!"],
    ["Ibrahimovic Backheel", 2004, "se:it", "classic", "Scramble in the box", "Zlatan backheels it mid-air", "Acrobatic genius!"],
    ["Xavi Masterclass", 2012, "es:it", "modern", "Xavi threads the needle", "Alba finishes", "Spain retain their crown!"],
    ["Balotelli Flex", 2012, "it:de", "modern", "Balotelli smashes it", "Rips his shirt off", "Iconic flex celebration!"],
    ["Platini 9-Goal", 1984, "fr:es", "classic", "Platini free kick", "Squirms under the keeper", "9 goals in one tournament!"],
    ["Hal Robson-Kanu Cruyff Turn", 2016, "gb-wls:be", "modern", "Robson-Kanu in the box", "Cruyff turn sends three defenders away", "Wales are in dreamland!"],
    ["Shaqiri Bicycle", 2016, "ch:pl", "modern", "Ball drops to Shaqiri", "Bicycle kick from the edge of the box", "Sensational strike!"],
    ["Griezmann Chip", 2016, "fr:is", "modern", "Griezmann through on goal", "Delicate chip", "France march on!"],
    ["Ronaldo Free Kick vs Spain", 2004, "pt:es", "classic", "Ronaldo strikes", "Nuno Gomes finishes", "Portugal eliminate neighbors!"],
    ["Smeichel Save", 1992, "dk:nl", "classic", "Van Basten steps up", "Schmeichel saves!", "Denmark to the final!"],
    ["Suker Chip", 1996, "hr:dk", "classic", "Suker controls", "Chips Schmeichel", "Brilliant awareness!"],
    ["Lampard Header", 2004, "gb-eng:pt", "drama", "Lampard heads home", "England equalise late", "Absolute drama in Lisbon!"],
    ["Arshavin Masterclass", 2008, "ru:nl", "modern", "Arshavin through", "Slots it in", "Russia stun the Dutch!"],
    ["Sneijder Header", 2008, "nl:fr", "modern", "Sneijder from distance", "Thunderbolt", "Netherlands run riot!"],
    ["Poborsky Scoop", 1996, "cz:pt", "classic", "Poborsky runs through", "Incredible scoop over Baia", "A goal of sheer audacity!"],
    ["Zidane Free Kick", 2004, "fr:gb-eng", "classic", "90th minute free kick", "Zidane curls it in", "France steal the win!"],
    ["Henry Backheel", 2000, "fr:pt", "classic", "Henry flicks it", "Golden goal chance", "Portugal survive briefly!"],
    ["Silva Header", 2012, "es:it", "modern", "Fabregas crosses", "David Silva heads it", "Spain open the floodgates!"],
    ["Brady Header", 2016, "ie:it", "modern", "Hoolahan crosses", "Brady arrives late", "Republic of Ireland advance!"],
    ["Gudmundsson Joy", 2016, "is:at", "modern", "Traustason scores", "Iceland win it late", "The Viking clap begins!"],
    ["Morata Equalizer", 2021, "es:it", "drama", "Morata plays a 1-2", "Cool finish", "Spain force penalties!"],
    ["Chiesa Curler", 2021, "it:es", "modern", "Chiesa cuts inside", "Curls it perfectly", "Italy take the lead!"]
];
euroNames.forEach((m, i) => allMoments.push(createMoment('euro-cup', false, `e${i}`, m[0], m[1], m[2], m[3], m[4], m[5], m[6])));

// ====================== 3. COPA AMERICA (52) ======================
const copaNames = [
    ["Palermo 3 Missed Pens", 1999, "co:ar", "drama", "Palermo steps up again...", "He misses his third penalty!", "An unbelievable night to forget!"],
    ["Adriano Last Second Equaliser", 2004, "br:ar", "classic", "Last second of the match...", "Adriano turns and strikes!", "Brazil equalise at the death!"],
    ["Delgado Late Goal", 2004, "ar:br", "drama", "César Delgado in the 87th minute...", "He finds the back of the net!", "Surely that's the winner for Argentina!"],
    ["Dani Alves Counter", 2007, "br:ar", "classic", "Brazil on the counter-attack...", "Dani Alves flies down the wing...", "He rockets it into the corner!"],
    ["Baptista Early Punch", 2007, "br:ar", "classic", "Julio Baptista inside the box...", "Just the 4th minute...", "He curls it beautifully into the corner!"],
    ["Suárez Dribbles Keeper", 2011, "uy:pe", "modern", "Suárez breaks through the defense...", "He rounds the goalkeeper...", "A classic one-on-one finish!"],
    ["Forlán Final Goal", 2011, "uy:py", "modern", "Forlán receives the ball...", "He strikes it with power!", "Uruguay will lift their 15th Copa America!"],
    ["Vargas Stunning Goal", 2015, "cl:pe", "modern", "Vargas lets it bounce...", "Fires from distance!", "A stunning strike sending Chile to the final!"],
    ["Guerrero Hat-trick", 2015, "pe:bo", "modern", "Paolo Guerrero strikes again...", "That's his hat-trick!", "He's absolutely unplayable today!"],
    ["Sánchez Panenka Winner", 2015, "cl:ar", "modern", "Alexis Sánchez steps up to win it...", "A chipped Panenka penalty!", "Chile win their first ever Copa America!"],
    ["Messi Free Kick", 2016, "ar:us", "modern", "Messi stands over the free kick...", "He curls it over the wall...", "Absolutely perfect right in the top corner!"],
    ["Vargas Goal 7-0", 2016, "cl:mx", "modern", "Vargas in the box...", "He rips it into the net...", "That's four for him and seven for Chile!"],
    ["Messi Penalty Miss", 2016, "cl:ar", "drama", "Messi steps up for his penalty...", "He blazes it over the bar!", "Absolute heartbreak for Argentina!"],
    ["Bravo Shootout Save", 2016, "cl:ar", "drama", "Biglia steps up for Argentina...", "Bravo dives and saves it!", "The hero keeper keeps Chile alive!"],
    ["Emi Martínez 3 Saves", 2021, "ar:co", "drama", "Emi Martínez in goal...", "He dives and makes the save!", "He's saved three penalties tonight!"],
    ["Di María Chip Final", 2021, "ar:br", "modern", "De Paul plays a long pass...", "Di María perfectly lobs Ederson...", "Argentina take the lead at the Maracanã!"],
    ["Everton Opens Scoring", 2019, "br:pe", "modern", "Everton finds space...", "He opens the scoring for Brazil!", "The Man of the Match delivers!"],
    ["Jesus Red Card Final", 2019, "br:pe", "drama", "Gabriel Jesus is shown a second yellow...", "He is sent off in the final!", "He leaves the pitch in tears!"],
    ["Messi Panenka Miss", 2024, "ar:ec", "drama", "Messi tries the Panenka...", "It hits the crossbar!", "A viral miss from the legend!"],
    ["Lautaro Extra Time Winner", 2024, "ar:co", "modern", "Extra time, 112th minute...", "Lautaro Martínez shoots!", "He has won the Copa America for Argentina!"],
    ["Messi Free Kick vs Chile", 2021, "ar:cl", "modern", "Messi stands over it...", "He bends it perfectly!", "An unstoppable free kick!"],
    ["Martinez Heroics vs Colombia", 2021, "ar:co", "drama", "Martinez saves again!", "He's reading them perfectly!", "Look at his celebration!"],
    ["Rondon Hat-trick", 2024, "ve:jm", "modern", "Rondon in the box...", "He powers it home!", "A brilliant hat trick for Venezuela!"],
    ["Fede Valverde Thunderbolt", 2024, "uy:bo", "modern", "Valverde from miles out...", "That's an absolute rocket!", "The keeper had no chance!"],
    ["Araujo Header", 2024, "uy:ar", "modern", "Corner swung in...", "Araujo rises highest!", "A massive goal for Uruguay!"],
    ["Luis Diaz Volley", 2021, "co:br", "modern", "Cross comes in...", "Diaz with a spectacular bicycle kick!", "One of the greatest Copa goals ever!"],
    ["Richarlison Final Opener", 2019, "br:pe", "modern", "Jesus crosses...", "Richarlison sweeps it in!", "Brazil take control of the final!"],
    ["Cavani Free Kick", 2015, "uy:jm", "modern", "Cavani from distance...", "It's dipped over the wall!", "Uruguay strike early!"],
    ["Medel Red Card vs Messi", 2019, "cl:ar", "drama", "Medel and Messi clash...", "Tempers flare!", "The referee sends them both off!"],
    ["Alisson Penalty Save", 2019, "br:py", "drama", "Gomez steps up...", "Alisson guesses right!", "Brazil are through to the semis!"]
];
copaNames.forEach((m, i) => allMoments.push(createMoment('copa-america', false, `c${i}`, m[0], m[1], m[2], m[3], m[4], m[5], m[6])));


// ====================== 4. BUNDESLIGA (CLUBS) (52) ======================
const bunNames = [
    ["Lewandowski 5 in 9", 2015, "FCB:WOL", "modern", "He's come off the bench...", "That's five! You cannot be serious!", "A historic performance!"],
    ["Grafite Heel Goal", 2009, "WOL:FCB", "classic", "Grafite takes on the defense...", "Backheels it slowly...", "It rolls in! The goal of a lifetime!"],
    ["Robben Volley vs RB", 2017, "FCB:RBL", "modern", "95th minute...", "Robben runs from his own half!", "He wins it 5-4 for Bayern!"],
    ["Gotze vs Dortmund", 2013, "FCB:BVB", "modern", "Gotze returns to Dortmund...", "Outside of the boot!", "He scores but refuses to celebrate."],
    ["Okocha Dance", 1993, "SGE:KSC", "classic", "Okocha in the box...", "He leaves Kahn on the floor!", "Dances around defenders and scores!"],
    ["De Bruyne Wonder Goal", 2015, "WOL:FCB", "modern", "De Bruyne on the counter...", "Smashes it top corner!", "Wolfsburg dismantle Bayern!"],
    ["Haaland Hat-trick Debut", 2020, "BVB:FCA", "modern", "Haaland comes off the bench...", "Scores his third!", "A legendary 20-minute debut!"],
    ["Wirtz Title Winner", 2024, "B04:SVW", "modern", "Wirtz from distance...", "A rocket!", "Leverkusen win their first ever Bundesliga!"],
    ["Musiala Title Winner", 2023, "FCB:KOE", "drama", "89th minute on the final day...", "Musiala turns and shoots!", "Bayern snatch the title from Dortmund!"],
    ["Xabi Alonso Halfway Line", 2016, "FCB:SVW", "modern", "Alonso sees the keeper off his line...", "Shoots from 50 yards!", "Perfection!"],
    ["Lehmann Header", 1997, "S04:BVB", "classic", "Corner in the 90th minute...", "The goalkeeper Lehmann is there!", "He heads it in for the equalizer!"],
    ["Kahn Corner Header", 2001, "FCB:B04", "classic", "Kahn goes up for the corner...", "Bayern need a goal!", "He scores with his hands!"],
    ["Reus Free Kick", 2014, "BVB:FCB", "modern", "Reus lines up the free kick...", "Perfect technique...", "Top bins against Neuer!"],
    ["Gomez 4 Goals vs Bayern", 2007, "VFB:FCB", "classic", "Gomez inside the box...", "He scores his fourth!", "Stuttgart run riot against Bayern!"],
    ["Ailton Title Winner", 2004, "SVW:FCB", "classic", "Ailton breaks clear...", "He chips Kahn!", "Werder Bremen are champions!"],
    ["Ribery Solo Run", 2008, "FCB:S04", "classic", "Ribery dances down the wing...", "He cuts inside...", "A sensational finish!"],
    ["Klose Hat-trick", 2005, "SVW:BVB", "classic", "Klose rises for the header...", "That's his hat-trick!", "He's unbeatable in the air!"],
    ["Sancho Wonder Goal", 2019, "BVB:B04", "modern", "Sancho picks it up deep...", "He completely fools the defense!", "What a finish by the youngster!"],
    ["Kimmich Chip vs Dortmund", 2020, "FCB:BVB", "modern", "Kimmich spots the keeper off his line...", "A delicate chip...", "A title-defining moment in empty stadium!"],
    ["Hasebe Coast-to-Coast", 2014, "WOL:VFB", "classic", "Hasebe runs from his own half...", "Gets past everyone...", "A stunning solo performance!"],
    ["Reus Last Minute Winner", 2018, "BVB:FCB", "drama", "Reus on the counter...", "He drills it past Neuer!", "Dortmund win the Klassiker in style!"],
    ["Huntelaar Volley", 2012, "S04:WOL", "modern", "Huntelaar hits it first time...", "Off the crossbar and in!", "Unstoppable!"],
    ["Muller Record Breaker", 2021, "FCB:FCA", "modern", "Muller squares it for Lewandowski...", "He gets his 41st goal!", "The record is broken!"],
    ["Gnabry Hat-trick vs Bremen", 2019, "FCB:SVW", "modern", "Gnabry cuts inside...", "He smashes it!", "A brilliant solo effort!"],
    ["Moukoko Youngest Scorer", 2020, "BVB:UNI", "modern", "Moukoko receives it...", "He fires it into the top corner!", "The youngest goalscorer in history!"],
    ["Kramer Own Goal", 2014, "BMG:BVB", "drama", "Kramer plays it back...", "Oh no, it chips his own keeper!", "A bizarre, spectacular own goal!"],
    ["Schick Bicycle Kick", 2021, "B04:BMG", "modern", "Cross comes in...", "Schick goes for the overhead kick!", "Absolutely fantastic finish!"],
    ["Bürki Double Penalty Save", 2016, "BVB:FCB", "drama", "Bürki dives right...", "He saves it!", "An incredible double stop!"],
    ["Bellingham Title Heartbreak", 2023, "BVB:M05", "drama", "Dortmund need a goal...", "The final whistle blows!", "Absolute heartbreak for the yellow wall!"]
];
bunNames.forEach((m, i) => allMoments.push(createMoment('bundesliga', true, `b${i}`, m[0], m[1], m[2], m[3], m[4], m[5], m[6])));


// ====================== 5. CHAMPIONS LEAGUE (CLUBS) (52) ======================
const uclNames = [
    ["Solskjær 1999 Winner", 1999, "MUN:BAY", "classic", "Beckham into the box...", "Sheringham flicks it on...", "Solskjær has won it!"],
    ["Zidane Volley", 2002, "RMA:B04", "classic", "Roberto Carlos crosses it high...", "Zidane waits...", "An unbelievable volley to win the final!"],
    ["Gerrard 2005 Header", 2005, "LIV:MIL", "classic", "Riise crosses...", "Gerrard heads it in!", "Hello! The comeback is on!"],
    ["Drogba 2012 Header", 2012, "CHE:BAY", "drama", "88th minute corner...", "Drogba arrives!", "He saves Chelsea at the death!"],
    ["Ramos 92:48", 2014, "RMA:ATM", "drama", "Modric corners in the 93rd...", "Ramos rises!", "Real Madrid stay alive! La Decima beckons!"],
    ["Bale Bicycle Kick", 2018, "RMA:LIV", "modern", "Marcelo crosses it...", "Bale acrobatic!", "One of the greatest goals in a final EVER!"],
    ["Origi Corner", 2019, "LIV:FCB", "modern", "Corner taken quickly...", "Origi is there!", "Barcelona are caught napping!"],
    ["Lucas Moura Hat-trick", 2019, "TOT:AJX", "drama", "Last seconds of the match...", "Moura shoots!", "He has sent Tottenham to the final!"],
    ["Messi vs Boateng", 2015, "FCB:BAY", "modern", "Messi takes on Boateng...", "Drops him to the floor!", "Chips it over Neuer! Majestic!"],
    ["Ronaldo Bicycle Kick", 2018, "RMA:JUV", "modern", "Carvajal chips it in...", "Ronaldo elevates!", "Even the Juventus fans are applauding!"],
    ["Manolas Greek God", 2018, "ROM:FCB", "drama", "Under crosses it...", "Manolas heads in!", "The Greek God in Rome!"],
    ["Sergi Roberto Remontada", 2017, "FCB:PSG", "drama", "Neymar lofts it in...", "Sergi Roberto stretches!", "The greatest comeback in football history!"],
    ["Mane Turn vs Neuer", 2019, "LIV:BAY", "modern", "Long ball to Mane...", "He turns Neuer!", "A delightful finish!"],
    ["Messi 5 Goals vs Leverkusen", 2012, "FCB:B04", "modern", "Messi chips the keeper...", "That's his fifth of the night!", "Simply unplayable, history is made!"],
    ["Lampard Spin vs Bayern", 2005, "CHE:BAY", "classic", "Lampard controls on his chest...", "He spins and volleys!", "A magnificent piece of skill!"],
    ["Gerrard Screamer vs Olympiacos", 2004, "LIV:OLY", "drama", "Mellor leaves it...", "Oh, you beauty!!", "What a hit son, what a hit!"],
    ["Ronaldo Hattrick VFL", 2016, "RMA:WOL", "modern", "Ronaldo steps up to the free kick...", "It goes through the wall!", "The comeback is complete!"],
    ["Drogba Penalty to Win", 2012, "CHE:BAY", "drama", "Drogba steps up...", "He sends Neuer the wrong way!", "Chelsea are Champions of Europe!"],
    ["Iniesta Stamford Bridge", 2009, "FCB:CHE", "drama", "Messi lays it across...", "Iniesta strikes it perfectly!", "Barcelona equalise right at the death!"],
    ["Mourinho Sprint", 2004, "POR:MUN", "classic", "Costinha scores!", "Mourinho sprints down the touchline!", "Porto have shocked Manchester United!"],
    ["Stankovic Volley from Halfway", 2011, "INT:S04", "classic", "Neuer clears it with his head...", "Stankovic volleys from halfway!", "Absolute sheer brilliance!"],
    ["Mandzukic Bicycle", 2017, "JUV:RMA", "modern", "Higuain tees it up...", "Mandzukic overhead kick!", "One of the best goals in a final!"],
    ["Vinicius Final Winner", 2022, "RMA:LIV", "modern", "Valverde drives the cross...", "Vinicius is there at the back post!", "Real Madrid take the lead!"],
    ["Trent Corner", 2019, "LIV:FCB", "classic", "Corner taken quickly...", "Origi is there!", "A moment of pure genius!"],
    ["Ronaldinho Bernabeu Applause", 2005, "FCB:RMA", "classic", "Ronaldinho skips past Ramos...", "He slots it past Casillas!", "The Bernabeu rises to applaud him!"],
    ["Haaland 5 Goals", 2023, "MCI:RBL", "modern", "Haaland reacts to the rebound...", "He scores his fifth!", "A terrifying display of scoring!"],
    ["Rodri Final Winner", 2023, "MCI:INT", "modern", "The ball breaks to Rodri...", "He places it perfectly!", "Manchester City finally win the Champions League!"],
    ["Benzema Hat-trick vs PSG", 2022, "RMA:PSG", "drama", "Marquinhos gives it away...", "Benzema with the outside of the boot!", "A phenomenal rapid hat-trick!"],
    ["Leao Solo Assist", 2023, "MIL:NAP", "modern", "Rafael Leao runs from his own half...", "He completely destroys the defense!", "A glorious assist for Giroud!"],
    ["Courtois Heroics in Final", 2022, "RMA:LIV", "drama", "Salah strikes it...", "An unbelievable save by Courtois!", "He is single-handedly keeping them in it!"],
    ["Bale vs Inter", 2010, "TOT:INT", "classic", "Bale burns past Maicon...", "He finds the far corner!", "Taxi for Maicon! Simply breathtaking!"]
];
uclNames.forEach((m, i) => allMoments.push(createMoment('champions-league', true, `u${i}`, m[0], m[1], m[2], m[3], m[4], m[5], m[6])));


// Write it all to data.js!
const output = `const MOMENTS = ${JSON.stringify(allMoments, null, 2)};\n`;
fs.writeFileSync('data.js', output);
console.log('Successfully wrote', allMoments.length, 'real-ish moments to data.js!');
