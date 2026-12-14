const express = require('express');
const { MongoClient } = require('mongodb');

const app = express();
app.use(express.urlencoded({ extended: false }));
let db = null;

const TITLE = 'My Notes App (updated via Pull Request)';
const escape = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

app.get('/version', (req, res) => res.json({ name: TITLE, version: '1.0.0' }));

app.get('/health', (req, res) => res.json({ status: 'ok', database: db ? 'connected' : 'disconnected' }));

app.get('/', async (req, res) => {
  const notes = db ? await db.collection('notes').find().toArray() : [];
  res.send(`<!doctype html><meta charset="utf-8"><title>${TITLE}</title>
<body style="font-family:sans-serif;max-width:600px;margin:40px auto">
<h1>${TITLE}</h1>
<p>Database: <b>${db ? 'MongoDB connected' : 'not connected'}</b></p>
<form method="post" action="/notes"><input name="text" placeholder="Write a note" required> <button>Save</button></form>
<ul>${notes.map((n) => `<li>${escape(n.text)}</li>`).join('')}</ul></body>`);
});

app.post('/notes', async (req, res) => {
  if (db && req.body.text) await db.collection('notes').insertOne({ text: String(req.body.text) });
  res.redirect('/');
});

async function start() {
  const url = process.env.MONGO_URL || 'mongodb://localhost:27017/notesdb';
  const client = new MongoClient(url);
  await client.connect();
  db = client.db();
  console.log('Connected to MongoDB');
  app.listen(3000, () => console.log('App running on port 3000'));
}

if (require.main === module) {
  start().catch((err) => { console.error(err.message); process.exit(1); });
}
module.exports = app;
