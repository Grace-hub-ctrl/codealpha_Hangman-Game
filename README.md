# Python Hangman Simulator & Console Quest 🐍🎮

A pure Python-based text console Hangman game coupled with a high-fidelity, vibrant web-based interactive sandbox simulator.

---

## 📌 Project Architecture

This application bridges a pristine standalone Python CLI script with a gorgeous, high-fidelity playground simulator in React & Tailwind CSS.

- **`/hangman.py`**: The raw, standalone Python source file containing the complete text-based game. It features random selection, comments, game state tracking, and classic input handling.
- **`/src/App.tsx`**: The interactive React Web Simulator. This applet allows you to play the core Python CLI loop directly inside a simulated console window or look at the code side-by-side using the gorgeous **Vibrant Palette** UI theme.

---

## ⚡ How to Run the Pure Python CLI Game

To play the raw console game directly under a terminal without any web browser overhead, make sure you have python installed and execute:

```bash
python hangman.py
```

### 🎮 Gameplay Mechanics
1. **Predefined Array**: Selects a secret word from a predefined list of 5 popular fruits (`apple`, `banana`, `cherry`, `orange`, `grape`).
2. **Turn-based Guessing**: Input a single alphabet letter to reveal matching placeholders or subtract an error life count.
3. **Tracking & Victory**: Correctly guess all characters before 6 lives run out to complete the quest!

---

## 💻 How to Run the Web Simulator Locally

The simulation app runs on a standard Node.js & Vite stack. To start the local web development portal:

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Boot the development server**:
   ```bash
   npm run dev
   ```

3. **Open the web application**:
   Navigate with your browser to `http://localhost:3000` to interact with custom keypad helper layouts, live SVG hangman vector scaffolds, score metrics, and consecutive win streaks tracker!
