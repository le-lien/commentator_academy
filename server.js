const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_DIR = path.join(__dirname, 'data');

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(__dirname));

if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
}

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

app.listen(PORT, () => {
    console.log(`Soccer Commentator server running at http://localhost:${PORT}`);
});
