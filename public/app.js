const form = document.getElementById("note-form");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const notesList = document.getElementById("notes-list");
const message = document.getElementById("form-message");
const saveButton = document.getElementById("save-button");
const cancelButton = document.getElementById("cancel-button");
const editBadge = document.getElementById("edit-badge");
const count = document.getElementById("note-count");
const charCount = document.getElementById("char-count");
const searchInput = document.getElementById("search");

let notes = [];
let editingId = null;

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

function showMessage(text = "", isError = true) {
  message.textContent = text;
  message.style.color = isError ? "#c14d4d" : "#26845c";
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function renderNotes() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = notes.filter(note =>
    note.title.toLowerCase().includes(query) || note.content.toLowerCase().includes(query)
  );
  count.textContent = notes.length;

  if (!filtered.length) {
    notesList.innerHTML = query
      ? '<div class="empty"><strong>No matching notes</strong>Try another search term.</div>'
      : '<div class="empty"><strong>Your notebook is empty</strong>Create your first note using the editor above.</div>';
    return;
  }

  notesList.replaceChildren();
  filtered.forEach(note => {
    const card = document.createElement("article");
    card.className = "note-card";

    const heading = document.createElement("h3");
    heading.textContent = note.title;
    const body = document.createElement("p");
    body.textContent = note.content;
    const date = document.createElement("span");
    date.className = "note-date";
    date.textContent = `Updated ${formatDate(note.updatedAt)}`;

    const actions = document.createElement("div");
    actions.className = "note-actions";
    const edit = document.createElement("button");
    edit.className = "icon-button";
    edit.type = "button";
    edit.textContent = "Edit";
    edit.setAttribute("aria-label", `Edit ${note.title}`);
    edit.addEventListener("click", () => startEditing(note));
    const remove = document.createElement("button");
    remove.className = "icon-button delete";
    remove.type = "button";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", `Delete ${note.title}`);
    remove.addEventListener("click", () => deleteNote(note.id));

    actions.append(edit, remove);
    card.append(actions, heading, body, date);
    notesList.append(card);
  });
}

async function loadNotes() {
  try {
    notes = await apiRequest("/notes");
    renderNotes();
  } catch (error) {
    notesList.innerHTML = `<div class="empty">${escapeHtml(error.message)}</div>`;
  }
}

// Escape error text before inserting it into the page.
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function resetForm() {
  form.reset();
  editingId = null;
  saveButton.textContent = "＋ Save note";
  cancelButton.hidden = true;
  editBadge.hidden = true;
  document.getElementById("editor-heading").textContent = "Create a note";
  charCount.textContent = "0 / 5000";
  showMessage("");
}

function startEditing(note) {
  editingId = note.id;
  titleInput.value = note.title;
  contentInput.value = note.content;
  saveButton.textContent = "Save changes";
  cancelButton.hidden = false;
  editBadge.hidden = false;
  document.getElementById("editor-heading").textContent = "Edit your note";
  charCount.textContent = `${note.content.length} / 5000`;
  showMessage("");
  titleInput.focus();
  document.querySelector(".editor").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function deleteNote(id) {
  const note = notes.find(item => item.id === id);
  if (!note || !window.confirm(`Delete "${note.title}"? This cannot be undone.`)) return;
  try {
    await apiRequest(`/notes/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (editingId === id) resetForm();
    await loadNotes();
  } catch (error) {
    window.alert(error.message);
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  if (!title || !content) return showMessage("Please enter both a title and note content.");

  saveButton.disabled = true;
  saveButton.textContent = "Saving...";
  try {
    const url = editingId ? `/notes/${encodeURIComponent(editingId)}` : "/notes";
    await apiRequest(url, {
      method: editingId ? "PUT" : "POST",
      body: JSON.stringify({ title, content })
    });
    resetForm();
    await loadNotes();
    showMessage("Your note has been saved.", false);
  } catch (error) {
    showMessage(error.message);
  } finally {
    saveButton.disabled = false;
    if (!editingId) saveButton.textContent = "＋ Save note";
  }
});

cancelButton.addEventListener("click", resetForm);
searchInput.addEventListener("input", renderNotes);
contentInput.addEventListener("input", () => {
  charCount.textContent = `${contentInput.value.length} / 5000`;
});

loadNotes();