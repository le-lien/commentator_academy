const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3001;
const WEBSITES_DIR = path.join(__dirname, '..');
const COMMENTATOR_SITE_DIR = path.join(WEBSITES_DIR, '2026-02-commentator-academy');
const READER_SITE_DIR = __dirname;
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const COMMENTARY_DIR = path.join(READER_SITE_DIR, 'commentary');
const FLAGS_DIR = path.join(READER_SITE_DIR, 'flags');
const READER_UPLOADS_DIR = path.join(UPLOADS_DIR, 'reader-recordings');

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(COMMENTATOR_SITE_DIR));
app.use(express.static(READER_SITE_DIR));
app.use('/websites', express.static(WEBSITES_DIR));
app.use('/commentary', express.static(COMMENTARY_DIR));
app.use('/flags', express.static(FLAGS_DIR));
app.use('/uploads', express.static(UPLOADS_DIR));

app.get('/index.html', (req, res) => {
    res.sendFile(path.join(COMMENTATOR_SITE_DIR, 'index.html'));
});

app.get('/readers.html', (req, res) => {
    res.sendFile(path.join(READER_SITE_DIR, 'readers.html'));
});

if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
}
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR);
}
if (!fs.existsSync(READER_UPLOADS_DIR)) {
    fs.mkdirSync(READER_UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    filename: (req, file, cb) => {
        const momentId = req.params.momentId || 'unknown';
        const ext = path.extname(file.originalname);
        cb(null, `${momentId}${ext}`);
    }
});
const upload = multer({ storage, limits: { fileSize: 200 * 1024 * 1024 } });

const readerStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, READER_UPLOADS_DIR),
    filename: (req, file, cb) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        const ext = path.extname(file.originalname) || '.webm';
        cb(null, `${id}${ext}`);
    }
});
const readerUpload = multer({ storage: readerStorage, limits: { fileSize: 200 * 1024 * 1024 } });

const getFilePath = (filename) => path.join(DATA_DIR, filename);

const readData = (filename, defaultData) => {
    const file = getFilePath(filename);
    if (fs.existsSync(file)) {
        return JSON.parse(fs.readFileSync(file, 'utf8'));
    }
    return defaultData;
};

const writeData = (filename, data) => {
    fs.writeFileSync(getFilePath(filename), JSON.stringify(data, null, 2), 'utf8');
};

app.get('/api/recordings', (req, res) => {
    res.json(readData('recordings.json', []));
});

app.post('/api/recordings', (req, res) => {
    writeData('recordings.json', req.body);
    res.json({ success: true });
});

app.get('/api/reader-matches', (req, res) => {
    const flagMap = {
        Argentina: '🇦🇷',
        Belgium: '🇧🇪',
        Brazil: '🇧🇷',
        CaboVerde: '🇨🇻',
        Canada: '🇨🇦',
        Colombia: '🇨🇴',
        Columbia: '🇨🇴',
        Egypt: '🇪🇬',
        England: '🏴',
        France: '🇫🇷',
        Mexico: '🇲🇽',
        Morocco: '🇲🇦',
        Norway: '🇳🇴',
        Paraguay: '🇵🇾',
        Portugal: '🇵🇹',
        Spain: '🇪🇸',
        Switzerland: '🇨🇭',
        USA: '🇺🇸'
    };
    const titleOverrides = {
        WC2026_Argentina_Egypt: 'Argentina vs Egypt',
        WC2026_Argentina_CaboVerde: 'Argentina vs Cabo Verde',
        WC2026_Brazil_Norway: 'Brazil vs Norway',
        WC2026_Canada_Morocco: 'Canada vs Morocco',
        WC2026_Columbia_Switzerland: 'Colombia vs Switzerland',
        WC2026_Mexico_England: 'Mexico vs England',
        WC2026_Paraguay_France: 'Paraguay vs France',
        WC2026_Spain_Portugal: 'Spain vs Portugal',
        WC2026_USA_Belgium: 'USA vs Belgium'
    };

    const files = fs.readdirSync(COMMENTARY_DIR)
        .filter(file => file.endsWith('_printable_reader.html'))
        .sort();

    const matches = files.map(file => {
        const id = file.replace('_printable_reader.html', '');
        const teams = id.replace(/^WC2026_/, '').split('_');
        return {
            id,
            file: `/commentary/${file}`,
            pdf: `/commentary/${id}_4page_portrait.pdf`,
            title: titleOverrides[id] || teams.join(' vs '),
            flags: teams.map(team => flagMap[team] || '⚽').join(' ')
        };
    });

    res.json(matches);
});

app.get('/api/reader-answers/:matchId', (req, res) => {
    const safeId = req.params.matchId.replace(/[^a-zA-Z0-9_-]/g, '');
    const answersPath = path.join(COMMENTARY_DIR, `${safeId}_answers.txt`);

    if (!fs.existsSync(answersPath)) {
        return res.json({ text: 'No answers file found yet.' });
    }

    res.json({ text: fs.readFileSync(answersPath, 'utf8') });
});

app.get('/api/reader-recordings', (req, res) => {
    res.json(readData('reader-recordings.json', []));
});

app.get('/api/reader-notes', (req, res) => {
    res.json(readData('reader-notes.json', []));
});

app.post('/api/reader-notes', (req, res) => {
    const notes = readData('reader-notes.json', []);
    const now = new Date().toISOString();
    const note = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        matchId: req.body.matchId,
        text: req.body.text || 'New note',
        x: Number(req.body.x) || 50,
        y: Number(req.body.y) || 50,
        width: Number(req.body.width) || 12,
        height: Number(req.body.height) || 4,
        color: req.body.color || '#111111',
        background: req.body.background || '#fff7b2',
        size: Number(req.body.size) || 15,
        createdAt: now,
        updatedAt: now
    };

    notes.push(note);
    writeData('reader-notes.json', notes);
    res.json(note);
});

app.patch('/api/reader-notes/:id', (req, res) => {
    const notes = readData('reader-notes.json', []);
    const note = notes.find(item => item.id === req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });

    ['text', 'color', 'background'].forEach(key => {
        if (typeof req.body[key] === 'string') note[key] = req.body[key];
    });
    ['x', 'y', 'width', 'height', 'size'].forEach(key => {
        if (req.body[key] !== undefined && Number.isFinite(Number(req.body[key]))) {
            note[key] = Number(req.body[key]);
        }
    });
    note.updatedAt = new Date().toISOString();

    writeData('reader-notes.json', notes);
    res.json(note);
});

app.delete('/api/reader-notes/:id', (req, res) => {
    const notes = readData('reader-notes.json', []);
    writeData('reader-notes.json', notes.filter(item => item.id !== req.params.id));
    res.json({ success: true });
});

app.post('/api/reader-recordings', readerUpload.single('audio'), (req, res) => {
    const recordings = readData('reader-recordings.json', []);
    const now = new Date().toISOString();
    const recording = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        matchId: req.body.matchId,
        name: req.body.name || 'Commentary recording',
        url: req.file ? `/uploads/reader-recordings/${req.file.filename}` : '',
        filename: req.file ? req.file.filename : '',
        createdAt: now,
        updatedAt: now
    };

    recordings.unshift(recording);
    writeData('reader-recordings.json', recordings);
    res.json(recording);
});

app.patch('/api/reader-recordings/:id', (req, res) => {
    const recordings = readData('reader-recordings.json', []);
    const recording = recordings.find(item => item.id === req.params.id);
    if (!recording) return res.status(404).json({ error: 'Recording not found' });

    if (typeof req.body.name === 'string' && req.body.name.trim()) {
        recording.name = req.body.name.trim();
        recording.updatedAt = new Date().toISOString();
    }

    writeData('reader-recordings.json', recordings);
    res.json(recording);
});

app.delete('/api/reader-recordings/:id', (req, res) => {
    const recordings = readData('reader-recordings.json', []);
    const recording = recordings.find(item => item.id === req.params.id);
    const remaining = recordings.filter(item => item.id !== req.params.id);

    if (recording && recording.filename) {
        const target = path.join(READER_UPLOADS_DIR, recording.filename);
        if (fs.existsSync(target)) fs.unlinkSync(target);
    }

    writeData('reader-recordings.json', remaining);
    res.json({ success: true });
});

app.get('/api/urls', (req, res) => {
    res.json(readData('urls.json', {}));
});

app.post('/api/urls', (req, res) => {
    writeData('urls.json', req.body);
    res.json({ success: true });
});

app.get('/api/summaries', (req, res) => {
    res.json(readData('summaries.json', {}));
});

app.post('/api/summaries', (req, res) => {
    writeData('summaries.json', req.body);
    res.json({ success: true });
});

app.post('/api/clips/:momentId', upload.single('clip'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    res.json({ success: true, url: `/uploads/${req.file.filename}` });
});

app.delete('/api/clips/:momentId', (req, res) => {
    const momentId = req.params.momentId;
    // Find and delete any file starting with momentId
    const files = fs.readdirSync(UPLOADS_DIR);
    const match = files.find(f => f.startsWith(momentId));
    if (match) {
        fs.unlinkSync(path.join(UPLOADS_DIR, match));
    }
    res.json({ success: true });
});

app.get('/api/clips/:momentId', (req, res) => {
    const momentId = req.params.momentId;
    const files = fs.readdirSync(UPLOADS_DIR);
    const match = files.find(f => f.startsWith(momentId));
    if (match) {
        res.json({ url: `/uploads/${match}` });
    } else {
        res.json({ url: null });
    }
});

app.listen(PORT, () => {
    console.log(`Soccer Commentator server running at http://localhost:${PORT}`);
});
