# Chess Puzzle Master

A lightweight, web-based chess puzzle trainer designed to help players practice tactical patterns. Master "Mate in 1", "Mate in 2", and "Mate in 3" puzzles with an interactive board.

## 🚀 Live Demo

Check out the live application here: [https://alexanderortizcuellar.github.io/mates/](https://alexanderortizcuellar.github.io/mates/)

## ✨ Features

- **Puzzle Variety:** Practice different mate patterns (Mate in 1, 2, or 3).
- **Interactive Board:** Powered by [Chessground](https://github.com/lichess-org/chessground) for a smooth and responsive experience.
- **Move Validation:** Accurate move checking using [Chess.js](https://github.com/jhlywa/chess.js).
- **Auto-Advance:** Option to automatically move to the next puzzle after a successful solve.
- **Specific Navigation:** Jump to any puzzle by its ID.
- **Responsive Design:** Clean UI built with [Tailwind CSS](https://tailwindcss.com/).

## 🛠️ Technology Stack

- **Frontend:** HTML5, CSS3, JavaScript (ES6 Modules)
- **Styling:** Tailwind CSS (via CDN)
- **Chess Logic:** Chess.js
- **Board UI:** Chessground
- **Data:** JSON-based puzzle database

## 📂 Project Structure

- `index.html`: Main entry point and UI structure.
- `index.js`: Main application logic and state management.
- `puzzles.js`: Puzzle loading and filtering logic.
- `utils.js`: Chess-related utility functions (legal moves, promotion checks).
- `promotion.js`: Custom promotion dialog handling.
- `puzzles/problems.json`: Database containing chess puzzles in FEN format.

## 📥 Local Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/Alexanderortizcuellar/mates.git
   ```
2. Open `index.html` in your browser (using a local server like Live Server is recommended due to ES6 module imports).

## 📄 License

This project is open-source and available under the MIT License.
