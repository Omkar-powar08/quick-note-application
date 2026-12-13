const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "notes.json");

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]", "utf8");
}

function readNotes() {
  ensureStore();
  try {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function writeNotes(notes) {
  ensureStore();
  fs.writeFileSync(DATA_FILE, JSON.stringify(notes, null, 2), "utf8");
}

function validateNote(title, content) {
  if (typeof title !== "string" || !title.trim()) return "A note title is required.";
  if (typeof content !== "string" || !content.trim()) return "Note content is required.";
  if (title.trim().length > 100) return "Title must be 100 characters or fewer.";
  if (content.trim().length > 5000) return "Content must be 5000 characters or fewer.";
  return null;
}

// GET /notes — return all notes, newest first.
app.get("/notes", (req, res) => {
  const notes = readNotes().sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  res.json(notes);
});

// POST /notes — create a note.
app.post("/notes", (req, res) => {
  const { title, content } = req.body || {};
  const error = validateNote(title, content);
  if (error) return res.status(400).json({ error });

  const notes = readNotes();
  const note = {
    id: require("crypto").randomUUID(),
    title: title.trim(),
    content: content.trim(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  notes.push(note);
  writeNotes(notes);
  res.status(201).json(note);
});

// PUT /notes/:id — update a note.
app.put("/notes/:id", (req, res) => {
  const { title, content } = req.body || {};
  const error = validateNote(title, content);
  if (error) return res.status(400).json({ error });

  const notes = readNotes();
  const index = notes.findIndex(note => note.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Note not found." });

  notes[index] = { ...notes[index], title: title.trim(), content: content.trim(), updatedAt: new Date().toISOString() };
  writeNotes(notes);
  res.json(notes[index]);
});

// DELETE /notes/:id — delete a note.
app.delete("/notes/:id", (req, res) => {
  const notes = readNotes();
  const filtered = notes.filter(note => note.id !== req.params.id);
  if (filtered.length === notes.length) return res.status(404).json({ error: "Note not found." });
  writeNotes(filtered);
  res.json({ message: "Note deleted successfully." });
});

// Return JSON for unknown API routes.
app.use("/notes", (req, res) => res.status(404).json({ error: "API endpoint not found." }));

app.listen(PORT, () => console.log(`Quick Note is running on port ${PORT}`));