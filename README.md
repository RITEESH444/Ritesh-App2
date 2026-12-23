# FlashMind — Smart Flashcard App

A student-focused web application developed as part of the Ritesh App portfolio. FlashMind helps students create, organize, study, and track their learning progress using interactive flashcards.

## Features

- **Flashcard Management:** Create, edit, and delete flashcards.
- **Category Organization:** Organize flashcards by subject or category.
- **Search & Filter:** Quickly find specific flashcards.
- **Interactive Study Mode:** Study flashcards with answer-reveal functionality.
- **Card Navigation:** Move between flashcards while studying.
- **Shuffle Cards:** Randomize flashcard order.
- **Review Tracking:** Mark flashcards as reviewed.
- **Learning Statistics:** Track study progress.
- **JSON Export:** Export flashcards for backup.
- **Persistent Storage:** Save flashcards using browser Local Storage.
- **Responsive Interface:** Use the application on desktop and mobile devices.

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

**Development Tools**
- Visual Studio Code
- Git
- GitHub

## How to Run the Web Application Locally

1. Download or clone this repository.
2. Open the project folder in VS Code or PowerShell.
3. Open a terminal in the repository directory.
4. Run:

```powershell
python -m http.server 5500 --directory frontend
```

5. Open the following address in your browser:

http://127.0.0.1:5500

The frontend runs directly in the browser.

## Live Web Application

**FlashMind — Smart Flashcard App**

https://riteesh444.github.io/Ritesh-App2/

## Data Storage

FlashMind uses browser Local Storage to save flashcards on the current browser and device.

Saved flashcards remain available after refreshing the page unless the browser's site data is cleared.

The JSON export feature allows users to create backups. Data is not automatically synchronized across different devices.

The repository also includes a separate Python and Flask backend implementation.

## Project Structure

```text
FlashMind/
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── backend/
│   ├── app.py
│   ├── flashcard.py
│   ├── requirements.txt
│   └── data/
│       └── flashcards.json
├── .gitignore
└── README.md
```

## Developer

**Ritesh Yadav**

GitHub Profile:  
https://github.com/RITEESH444

GitHub Repository:  
https://github.com/RITEESH444/Ritesh-App2

## Project Status

**Project 02 — FlashMind: Smart Flashcard App**

- Frontend application: Completed
- Flashcard management: Implemented
- Study mode: Implemented
- Browser storage: Implemented
- GitHub repository: Published
- GitHub Pages deployment: Active

Developed as part of the Ritesh App Project Portfolio.
