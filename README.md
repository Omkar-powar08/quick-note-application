# Quick Note Application

A responsive, single-page full-stack note-taking app built with **Node.js**, **Express**, HTML, CSS and vanilla JavaScript. The frontend uses the Fetch API to communicate asynchronously with REST endpoints.

## Features

- Create, view, edit and delete notes (CRUD).
- REST API: `GET /notes`, `POST /notes`, `PUT /notes/:id`, `DELETE /notes/:id`.
- JSON-file storage (`data/notes.json`) — no database setup or API keys required.
- Search notes by title or content.
- Responsive layout for desktop and mobile.
- Input validation and clear error messages.

## Requirements

- Node.js 18 or later
- npm

## Run locally

1. Download and extract this project ZIP.
2. Open the extracted `quick-note-application` folder in VS Code.
3. Open the terminal in that folder.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Start the server:

   ```bash
   npm start
   ```

6. Open **http://localhost:3000** in your browser.

For development with automatic server restart, use `npm run dev`.

## REST API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/notes` | Get all notes |
| POST | `/notes` | Create a note |
| PUT | `/notes/:id` | Update a note |
| DELETE | `/notes/:id` | Delete a note |

### Example request body

```json
{
  "title": "My first note",
  "content": "Remember to complete the project."
}
```

### Quick API checks

- `GET http://localhost:3000/notes`
- `POST http://localhost:3000/notes` with JSON body above
- `PUT http://localhost:3000/notes/NOTE_ID` with a JSON body
- `DELETE http://localhost:3000/notes/NOTE_ID`

You can test these using Postman, Thunder Client, or the browser for GET requests.

## Project structure

```text
quick-note-application/
├── data/
│   └── notes.json
├── public/
│   ├── app.js
│   ├── index.html
│   └── style.css
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Deploy on Render

1. Create a GitHub repository and push this project.
2. Sign in to Render and choose **New → Web Service**.
3. Connect your GitHub repository.
4. Select **Node** as the runtime.
5. Set **Build Command** to `npm install`.
6. Set **Start Command** to `npm start`.
7. Deploy and open the generated public URL.

### Important note about JSON storage on hosting

The included JSON file is suitable for local demonstration and testing. Many hosting services use an ephemeral filesystem, so notes saved to a JSON file may be lost when the service restarts or redeploys. For persistent production storage, use a persistent disk or a hosted database and update the storage functions. The assignment allows a local JSON store, so no database or credentials are required for the submitted demo.

## Before submitting

- [ ] Run `npm install` and `npm start` locally.
- [ ] Open the app and create a note.
- [ ] Refresh the page and confirm the note is still visible.
- [ ] Edit and delete a note.
- [ ] Confirm the app works in a private/incognito browser window.
- [ ] Push the source code to GitHub.
- [ ] Deploy and add the live URL to your submission.
- [ ] Ensure the README includes setup instructions and API routes.

## Technologies used

- Frontend: HTML5, CSS3, JavaScript (Fetch API)
- Backend: Node.js and Express
- Storage: Local JSON file
