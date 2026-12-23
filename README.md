# TBR Random Generator

A single-page web app (`index.html`) for a to-be-read random prompt generator.

- Add categories and prompts by typing/pasting (one prompt per line) or by uploading `.txt` files (one prompt per line; the file name becomes the category).
- Generate a random prompt from one category or from all of them.
- **My Books** page (with a random book picker): enter books yourself (title, author, Owned, Kindle+) or upload a `.txt` file with one `title, author, owned, kindle+, audiobook` per line (missing owned/kindle+/audiobook = no, anything present = yes). Books are only what you enter; nothing is looked up online. A **Tags & Genres** button on that page opens a manager where each tag can be edited or deleted.
- **Tags**: two default tag lists (genre and trope) you click on each book (🏷️ Tags); add your own tags, or upload a `.txt` file like `genre: cozy, sports romance` (list name, colon, comma-separated tags; duplicates skipped). Filter the book list by tag.
- View, rename, edit and delete categories and prompts. Drag a prompt onto another category to move it. Add an optional subgenre (stored as "Genre › Subgenre"; empty = main genre).
- Data is saved in the browser (localStorage). Inside Claude's artifact viewer it is also saved to the artifact's online storage.

Open `index.html` in a browser to use it.

## Windows app

Download the installer (`TBR Random Generator Setup 1.0.0.exe`) from the repo's **Releases** page, or from the **Actions** tab (run "Build Windows installer", then download the `windows-installer` artifact). Run it to install; a Start menu and desktop shortcut are created.

Windows may show a SmartScreen warning because the app is not code-signed: choose "More info" then "Run anyway".

To build locally on Windows: `npm install` then `npm run dist` (output in `dist/`). To run without installing: `npm install` then `npm start`.

In the desktop app, prompts are saved on your computer in the app's local storage.

## Updates

The installed app checks GitHub Releases for a newer version when it starts (and via Help > Check for updates), downloads it, and offers to restart. Your prompts are kept. The repository must be public for this to work.

To ship an update: bump `version` in `package.json`, push, then run the "Build Windows installer" workflow. It publishes a release tagged `v<version>` with the installer and `latest.yml`.
