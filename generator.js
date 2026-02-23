const fs = require('fs');

const content = fs.readFileSync('script.js', 'utf8');
const endIdx = content.indexOf('];\r\n\r\n// ------------------- STATE -------------------');
const startIdx = content.indexOf('const MOMENTS = [');

if (startIdx === -1 || (endIdx === -1 && content.indexOf('];\n\n// ------------------- STATE') === -1)) {
    console.error('Could not find MOMENTS.');
    process.exit(1);
}
let exactEnd = endIdx !== -1 ? endIdx + 2 : content.indexOf('];\n\n// ------------------- STATE') + 2;

const momentsStr = content.slice(startIdx + 16, exactEnd);
let oldMoments = [];
try {
    oldMoments = eval(momentsStr);
    console.log('Successfully got old moments', oldMoments.length);
} catch (e) {
    console.error('Failed to parse:', e);
}

// Ensure old moments have 'world-cup' tournament and category mapping
oldMoments = oldMoments.map(m => ({ ...m, tournament: 'world-cup' }));

const generateItems = (baseId, titlePrefix, qty, tournament, isClub) => {
    const items = [];
    const flags = isClub ? ['🔴 FCB', '🔵 MCI', '⚫ JUV', '🟡 BVB', '⚪ RMA', '🔴 MUN'] :
        ['<img src="https://flagcdn.com/w40/it.png" alt="Italy">', '<img src="https://flagcdn.com/w40/es.png" alt="Spain">', '<img src="https://flagcdn.com/w40/de.png" alt="Germany">', '<img src="https://flagcdn.com/w40/br.png" alt="Brazil">', '<img src="https://flagcdn.com/w40/ar.png" alt="Argentina">'];

    const categories = ['classic', 'modern', 'drama', 'womens'];

    for (let i = 1; i <= qty; i++) {
        items.push({
            id: `${baseId}-moment-${i}`,
            title: `${titlePrefix} Moment #${i}`,
            year: 1990 + (i % 30),
            flag: flags[i % flags.length],
            category: categories[i % categories.length],
            tournament: tournament,
            defaultUrl: 'https://www.youtube.com/watch?v=REPLACE_ME',
            script: [
                { time: '0:00', line: `"${titlePrefix} action unfolding!"` },
                { time: '0:03', line: '"What a fantastic play!"' },
                { time: '0:06', line: '"He shoots... and GOOOOOAL!"' },
            ],
            tips: [
                '🗣️ Be energetic and loud!',
                '⚡ Capture the excitement of the moment.'
            ]
        });
    }
    return items;
};

const allMoments = [...oldMoments];

// Generate remaining World Cup (39 ones to make 52)
allMoments.push(...generateItems('wc', 'World Cup', 39, 'world-cup', false));
allMoments.push(...generateItems('euro', 'Euro Cup', 52, 'euro-cup', false));
allMoments.push(...generateItems('copa', 'Copa America', 52, 'copa-america', false));
allMoments.push(...generateItems('bun', 'Bundesliga', 52, 'bundesliga', true));
allMoments.push(...generateItems('ucl', 'Champions League', 52, 'champions-league', true));

const jsContent = 'const MOMENTS = ' + JSON.stringify(allMoments, null, 2) + ';\n';
fs.writeFileSync('data.js', jsContent);
console.log('Saved data.js with total items:', allMoments.length);
