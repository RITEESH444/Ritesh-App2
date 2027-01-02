# FlashMind — Smart Flashcard App

A student-focused application developed as **Project 02 of the Ritesh App portfolio**. It helps students create, organize, study, and track their learning progress using interactive flashcards.

## Features

- **Dashboard:** View flashcard activity and statistics.
- **Flashcard Management:** Create, edit, and delete flashcards.
- **Category Organization:** Organize flashcards by subject or category.
- **Search & Filter:** Find flashcards quickly.
- **Study Mode:** Review flashcards with answer-reveal functionality.
- **Card Navigation:** Move between flashcards while studying.
- **Shuffle Cards:** Randomize flashcard order.
- **Review Tracking:** Mark flashcards as reviewed.
- **Learning Statistics:** Track study progress.
- **JSON Export:** Export flashcards for backup.
- **Local Storage:** Save flashcards in the browser.
- **Responsive Design:** Supports desktop and mobile devices.

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript
- Browser Local Storage

**Backend**
- Python
- Flask
- JSON

**Tools:** Visual Studio Code, Git, GitHub

## Run Locally

1. Clone or download this repository.
2. Open the project folder.
3. Open a terminal in the repository directory.
4. Run the following command:

```bash
python -m http.server 5500 --directory frontend
```

5. Open the following address in your browser:

```text
http://127.0.0.1:5500
```

The frontend runs directly in the browser.

## Live Web Application

**FlashMind — Smart Flashcard App**

[Open FlashMind](https://riteesh444.github.io/Ritesh-App2/)

The web application runs directly in a browser.

## Data Storage

FlashMind uses browser Local Storage to save flashcards on the current browser and device. Saved data remains available after refreshing the page unless the browser's site data is cleared.

The JSON export feature allows users to create backups. Data is not automatically synchronized across devices.

The repository also includes a separate Python/Flask backend implementation. The live GitHub Pages version runs entirely in the browser and uses Local Storage.

## Project Structure

```text
Ritesh-App2/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── backend/
│   ├── app.py
│   ├── flashcard.py
│   ├── requirements.txt
│   └── data/
│       └── flashcards.json
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── index.html
├── style.css
├── script.js
├── .gitignore
└── README.md
```

## Developer

**Ritesh Yadav**

- [GitHub Profile](https://github.com/RITEESH444)
- [Project Repository](https://github.com/RITEESH444/Ritesh-App2)

## Project Status

**Completed**

- Flashcard management: Implemented
- Study Mode: Implemented
- Progress tracking: Implemented
- Browser storage: Implemented
- GitHub repository: Published
- GitHub Pages deployment: Active

---

Part of the **Ritesh App Project Portfolio**.
