const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'data', 'summaries.json');
if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'));
}

const summaries = {
    'copa-america-c0': 'Match: Colombia vs Argentina — Copa América 1999\nMoment: Martín Palermo misses 3 penalties in one match\nSearch: Palermo missed three penalties Colombia Argentina Copa America 1999',
    'copa-america-c1': 'Match: Brazil vs Argentina — Copa América Final 2004\nMoment: Adriano scores a stoppage-time equaliser to make it 2–2\nSearch: Adriano 90+2 goal Brazil Argentina Copa America 2004 final',
    'copa-america-c2': 'Match: Brazil vs Argentina — Final 2004\nMoment: César Delgado’s late goal (87’) described as looking like the winner\nSearch: Cesar Delgado 87th minute goal Brazil Argentina Copa America 2004 final',
    'copa-america-c3': 'Match: Brazil vs Argentina — Final 2007\nMoment: Dani Alves scores Brazil’s 3rd on a counter (69’)\nSearch: Dani Alves goal Brazil Argentina Copa America 2007 final 69',
    'copa-america-c4': 'Match: Brazil vs Argentina — Final 2007\nMoment: Julio Baptista scores in the 4th minute\nSearch: Julio Baptista 4th minute goal Brazil Argentina Copa America 2007 final',
    'copa-america-c5': 'Match: Uruguay vs Peru — Semi-final 2011\nMoment: Uruguay reach the final with two Suárez goals\nSearch: Uruguay Peru 2011 Copa America Suarez dribbles goalkeeper goal',
    'copa-america-c6': 'Match: Uruguay vs Paraguay — Final 2011\nMoment: Goals by Suárez and Forlán in a 3–0 final win\nSearch: Uruguay Paraguay 2011 Copa America final Forlan goal',
    'copa-america-c7': 'Match: Chile vs Peru — Semi-final 2015\nMoment: Eduardo Vargas scores a “stunning goal”\nSearch: Eduardo Vargas stunning goal Chile Peru Copa America 2015 semifinal',
    'copa-america-c8': 'Match: Peru vs Bolivia — Copa América 2015\nMoment: Paolo Guerrero scores a hat-trick\nSearch: Peru Bolivia 2015 Copa America Guerrero hat trick goals',
    'copa-america-c9': 'Match: Chile vs Argentina — Final 2015 (penalties)\nMoment: Sánchez wins it with a chipped “Panenka” penalty\nSearch: Alexis Sanchez Panenka penalty Chile Argentina Copa America 2015 final',
    'copa-america-c10': 'Match: Argentina vs USA — Copa América Centenario 2016\nMoment: Messi curls in a famous free kick\nSearch: Messi free kick Argentina USA Copa America 2016',
    'copa-america-c11': 'Match: Chile vs Mexico — Quarter-final 2016\nMoment: Vargas scores four in a historic 7–0\nSearch: Chile Mexico 7-0 Vargas four goals Copa America 2016',
    'copa-america-c12': 'Match: Chile vs Argentina — Final 2016 (penalties)\nMoment: Messi misses in the shootout\nSearch: Messi penalty miss Chile Argentina Copa America 2016 final',
    'copa-america-c13': 'Match: Chile vs Argentina — Final 2016 (penalties)\nMoment: Claudio Bravo praised as shootout hero\nSearch: Claudio Bravo penalty save Chile Argentina Copa America 2016 final',
    'copa-america-c14': 'Match: Argentina vs Colombia — Semi-final 2021 (penalties)\nMoment: Emiliano Martínez makes 3 shootout saves\nSearch: Emiliano Martinez 3 penalty saves Argentina Colombia Copa America 2021',
    'copa-america-c15': 'Match: Argentina vs Brazil — Final 2021\nMoment: Di María scores the only goal (a chip)\nSearch: Di Maria goal Argentina Brazil Copa America 2021 final chip',
    'copa-america-c16': 'Match: Brazil vs Peru — Final 2019\nMoment: Final is 3–1; Everton named Man of the Match\nSearch: Everton goal Brazil Peru Copa America 2019 final',
    'copa-america-c17': 'Match: Brazil vs Peru — Final 2019\nMoment: Gabriel Jesus scores/assists and later is sent off\nSearch: Gabriel Jesus red card Brazil Peru Copa America 2019 final',
    'copa-america-c18': 'Match: Argentina vs Ecuador — Quarter-final 2024 (penalties)\nMoment: Messi’s Panenka-style penalty hits the crossbar\nSearch: Messi Panenka miss Ecuador Argentina Copa America 2024',
    'copa-america-c19': 'Match: Argentina vs Colombia — Final 2024\nMoment: Lautaro scores in extra time (112’) to win it\nSearch: Lautaro Martinez 112th minute goal Argentina Colombia Copa America 2024 final'
};

let existing = {};
try {
    if (fs.existsSync(file)) {
        existing = JSON.parse(fs.readFileSync(file, 'utf8'));
    }
} catch (e) {
    console.log('Error reading existing summaries.json', e);
}

const merged = { ...existing, ...summaries };
fs.writeFileSync(file, JSON.stringify(merged, null, 2), 'utf8');
console.log('Successfully filled summaries.json!');
