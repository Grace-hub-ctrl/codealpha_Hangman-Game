import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Code2, 
  Terminal as TerminalIcon, 
  RotateCcw, 
  Copy, 
  Check, 
  FileCode, 
  Download, 
  Monitor, 
  HelpCircle,
  Sparkles,
  Trophy,
  Flame,
  Award
} from "lucide-react";

// Predefined list of 5 words matching hangman.py exactly
const WORD_LIST = ["apple", "banana", "cherry", "orange", "grape"];

export default function App() {
  // Navigation & View Toggles
  const [activeTab, setActiveTab] = useState<"terminal" | "code">("terminal");
  const [copied, setCopied] = useState(false);

  // States synchronized with game actions
  const [secretWord, setSecretWord] = useState("");
  const [guessedWord, setGuessedWord] = useState<string[]>([]);
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [lives, setLives] = useState(6);
  const [history, setHistory] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameResult, setGameResult] = useState<"win" | "lose" | null>(null);

  // Score & Streak indicators tracking consecutive wins
  const [score, setScore] = useState(1250);
  const [streak, setStreak] = useState(5);
  const [hintsRemaining, setHintsRemaining] = useState(2);

  // Terminal screen handles
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);

  // Start initialization
  const startNewGame = (wordToUse?: string, isResetAll = false) => {
    const word = wordToUse || WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)];
    setSecretWord(word);
    setGuessedWord(new Array(word.length).fill("_"));
    setGuessedLetters([]);
    setLives(6);
    setIsGameOver(false);
    setGameResult(null);
    setInputValue("");
    setHintsRemaining(2);

    if (isResetAll) {
      setScore(1250);
      setStreak(0);
    }
    
    // Clear terminal and append simulated Python launch header
    const initialHeader = [
      "username@localhost:~$ python3 hangman.py",
      "=========================================",
      "      WELCOME TO HANGMAN (PYTHON)       ",
      "=========================================",
      `The secret word has ${word.length} letters.`,
      "Try to guess the word letter by letter!",
      "You start with 6 lives.",
      "=========================================\n",
      `Word to guess: ${new Array(word.length).fill("_").join(" ")}`,
      "Lives remaining: 6",
      "Guessed letters: None",
    ];
    setHistory(initialHeader);
    
    // Focus terminal input
    setTimeout(() => {
      textInputRef.current?.focus();
    }, 100);
  };

  // Run on mount
  useEffect(() => {
    startNewGame();
  }, []);

  // Scroll to bottom of terminal output
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  // Handle single guess inputs (simulating code checks)
  const handleGuessSubmit = (char: string) => {
    if (isGameOver) return;
    
    const letter = char.trim().toLowerCase();
    
    // Skip if empty or space
    if (!letter) return;
    
    const nextHistory = [...history];
    nextHistory.push(`\nGuess a letter: ${letter}`);

    // Validate input format
    if (letter.length !== 1 || !/^[a-z]$/i.test(letter)) {
      nextHistory.push("❌ Invalid input! Please enter a single alphabetical letter.\n");
      appendStatusLines(nextHistory, guessedWord, lives, guessedLetters);
      setHistory(nextHistory);
      setInputValue("");
      return;
    }

    // Keep track of already guessed characters
    if (guessedLetters.includes(letter)) {
      nextHistory.push(`⚠️ You already guessed '${letter}'! Guess a different letter.\n`);
      appendStatusLines(nextHistory, guessedWord, lives, guessedLetters);
      setHistory(nextHistory);
      setInputValue("");
      return;
    }

    // Process new letter guess
    const newGuessedLetters = [...guessedLetters, letter];
    setGuessedLetters(newGuessedLetters);

    // Update placeholders or reduce lives
    let isCorrectUpdate = false;
    const newGuessedWord = [...guessedWord];

    if (secretWord.includes(letter)) {
      isCorrectUpdate = true;
      nextHistory.push(`✅ Good job! '${letter}' is in the word.\n`);
      for (let i = 0; i < secretWord.length; i++) {
        if (secretWord[i] === letter) {
          newGuessedWord[i] = letter;
        }
      }
      setGuessedWord(newGuessedWord);
      // Give score point for correct letters
      setScore(prev => prev + 50);
    } else {
      const updatedLives = lives - 1;
      setLives(updatedLives);
      nextHistory.push(`❌ Oops! '${letter}' is not in the word.\n`);
      // Subtract point for failure (bottom bound at 0)
      setScore(prev => Math.max(0, prev - 25));
    }

    const currentLives = isCorrectUpdate ? lives : (lives - 1);
    const hasWon = !newGuessedWord.includes("_");
    const hasLost = currentLives <= 0;

    if (hasWon) {
      appendStatusLines(nextHistory, newGuessedWord, currentLives, newGuessedLetters);
      nextHistory.push("🎉 Congratulations! You guessed the word correctly!");
      nextHistory.push(`The secret word was: '${secretWord.toUpperCase()}'\n`);
      nextHistory.push("=========================================");
      nextHistory.push("               THANK YOU!                ");
      nextHistory.push("=========================================");
      setIsGameOver(true);
      setGameResult("win");
      
      // Reward completion
      setScore(prev => prev + 250 + (currentLives * 50));
      setStreak(prev => prev + 1);
    } else if (hasLost) {
      appendStatusLines(nextHistory, newGuessedWord, currentLives, newGuessedLetters);
      nextHistory.push("💀 Game Over! You ran out of lives.");
      nextHistory.push(`The secret word was: '${secretWord.toUpperCase()}'\n`);
      nextHistory.push("=========================================");
      nextHistory.push("               THANK YOU!                ");
      nextHistory.push("=========================================");
      setIsGameOver(true);
      setGameResult("lose");

      // Reset streak and punish score mildly
      setStreak(0);
      setScore(prev => Math.max(0, prev - 100));
    } else {
      appendStatusLines(nextHistory, newGuessedWord, currentLives, newGuessedLetters);
    }

    setHistory(nextHistory);
    setInputValue("");
  };

  const appendStatusLines = (hist: string[], wordArr: string[], remainingLives: number, lettersArr: string[]) => {
    hist.push(`Word to guess: ${wordArr.join(" ")}`);
    hist.push(`Lives remaining: ${remainingLives}`);
    hist.push(`Guessed letters: ${lettersArr.length > 0 ? lettersArr.sort().join(", ") : "None"}`);
  };

  const handleKeyboardFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue) {
      handleGuessSubmit(inputValue);
    }
  };

  // Reveal a random valid unrevealed letter using up one hint point
  const triggerHint = () => {
    if (isGameOver || hintsRemaining <= 0) return;

    // Find all characters in the secretWord that are not yet revealed
    const unrevealed = [];
    for (let i = 0; i < secretWord.length; i++) {
      if (guessedWord[i] === "_") {
        unrevealed.push(secretWord[i]);
      }
    }

    if (unrevealed.length > 0) {
      // Pick random
      const randomChar = unrevealed[Math.floor(Math.random() * unrevealed.length)];
      setHintsRemaining(prev => prev - 1);
      handleGuessSubmit(randomChar);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(pythonCodeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadPythonFile = () => {
    const element = document.createElement("a");
    const file = new Blob([pythonCodeText], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "hangman.py";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // SVG Render for Visual Status Panel gallows drawing
  const renderHangmanSVG = () => {
    return (
      <svg viewBox="0 0 200 240" className="w-52 h-60 drop-shadow-lg transition-all duration-300">
        {/* Gallows wood base stand */}
        <line x1="25" y1="215" x2="155" y2="215" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
        {/* Main vertical wooden pillar */}
        <line x1="55" y1="215" x2="55" y2="25" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
        {/* Top wooden bar */}
        <line x1="55" y1="25" x2="135" y2="25" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
        {/* Support brace */}
        <line x1="55" y1="65" x2="95" y2="25" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
        {/* Hanging rope loop hook */}
        <line x1="135" y1="25" x2="135" y2="55" stroke="#b45309" strokeWidth="4" strokeLinecap="round" />

        {/* Head */}
        {lives <= 5 && (
          <circle 
            cx="135" 
            cy="75" 
            r="16" 
            fill="white" 
            stroke={lives === 0 ? "#ef4444" : "#4338ca"} 
            strokeWidth="5" 
            className="transition-all duration-200"
          />
        )}

        {/* Face coordinates */}
        {lives <= 5 && (
          <>
            {lives === 0 ? (
              <>
                {/* Dead X Eyes */}
                <line x1="128" y1="71" x2="132" y2="75" stroke="#ef4444" strokeWidth="2" />
                <line x1="132" y1="71" x2="128" y2="75" stroke="#ef4444" strokeWidth="2" />
                <line x1="138" y1="71" x2="142" y2="75" stroke="#ef4444" strokeWidth="2" />
                <line x1="142" y1="71" x2="138" y2="75" stroke="#ef4444" strokeWidth="2" />
                <path d="M 129 84 Q 135 80 141 84" fill="none" stroke="#ef4444" strokeWidth="2.5" />
              </>
            ) : (
              <>
                {/* Active smiley eyes */}
                <circle cx="129" cy="72" r="2.5" fill="#4338ca" />
                <circle cx="141" cy="72" r="2.5" fill="#4338ca" />
                <path d="M 129 80 Q 135 85 141 80" fill="none" stroke="#4338ca" strokeWidth="2.5" />
              </>
            )}
          </>
        )}

        {/* Spinal Spine */}
        {lives <= 4 && (
          <line x1="135" y1="91" x2="135" y2="145" stroke="#4338ca" strokeWidth="5" strokeLinecap="round" />
        )}

        {/* Hand left */}
        {lives <= 3 && (
          <line x1="135" y1="105" x2="105" y2="125" stroke="#4338ca" strokeWidth="4.5" strokeLinecap="round" className="animate-pulse" />
        )}

        {/* Hand right */}
        {lives <= 2 && (
          <line x1="135" y1="105" x2="165" y2="125" stroke="#4338ca" strokeWidth="4.5" strokeLinecap="round" />
        )}

        {/* Foot left */}
        {lives <= 1 && (
          <line x1="135" y1="145" x2="110" y2="185" stroke="#4338ca" strokeWidth="4.5" strokeLinecap="round" />
        )}

        {/* Foot right */}
        {lives <= 0 && (
          <line x1="135" y1="145" x2="160" y2="185" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
        )}
      </svg>
    );
  };

  const pythonCodeText = `import random

def play_hangman():
    # 1. Define a list of 5 predefined words
    word_list = ["apple", "banana", "cherry", "orange", "grape"]
    
    # 2. Select a random word from the list
    secret_word = random.choice(word_list)
    
    # 3. Create a list of underscores to represent the hidden letters of the word
    guessed_word = ["_"] * len(secret_word)
    
    # 4. Create lists to track guessed letters and set initial lives
    guessed_letters = []
    lives = 6
    
    print("=========================================")
    print("      WELCOME TO HANGMAN (PYTHON)       ")
    print("=========================================")
    print(f"The secret word has {len(secret_word)} letters.")
    print("Try to guess the word letter by letter!")
    print("You start with 6 lives.")
    print("=========================================\\n")
    
    # 5. Main gameplay loop
    while lives > 0 and "_" in guessed_word:
        # Display the current state of the word and remaining lives
        print(f"Word to guess: {' '.join(guessed_word)}")
        print(f"Lives remaining: {lives}")
        print(f"Guessed letters: {', '.join(sorted(guessed_letters)) if guessed_letters else 'None'}")
        
        # Get user input and convert to lowercase
        guess = input("Guess a letter: ").strip().lower()
        print()  # Print a blank line for layout
        
        # 6. Validate the user's input
        if len(guess) != 1 or not guess.isalpha():
            print("❌ Invalid input! Please enter a single alphabetical letter.\\n")
            continue
            
        if guess in guessed_letters:
            print(f"⚠️ You already guessed '{guess}'! Guess a different letter.\\n")
            continue
            
        # Add the valid, new guess to our list of tracked letters
        guessed_letters.append(guess)
        
        # 7. Check if the guessed letter is in the secret word
        if guess in secret_word:
            print(f"✅ Good job! '{guess}' is in the word.\\n")
            # Update the guessed_word list to reveal the correct letter
            for index, letter in enumerate(secret_word):
                if letter == guess:
                    guessed_word[index] = guess
        else:
            # Incorrect guess reduces a life
            lives -= 1
            print(f"❌ Oops! '{guess}' is not in the word.\\n")
            
    # 8. Game over conditions (Win or Lose)
    if "_" not in guessed_word:
        print("🎉 Congratulations! You guessed the word correctly!")
        print(f"The secret word was: '{secret_word.upper()}'\\n")
    else:
        print("💀 Game Over! You ran out of lives.")
        print(f"The secret word was: '{secret_word.upper()}'\\n")
    
    print("=========================================")
    print("               THANK YOU!                ")
    print("=========================================")

if __name__ == "__main__":
    play_hangman()`;

  const alphabet = "abcdefghijklmnopqrstuvwxyz".split("");

  return (
    <div className="min-h-screen bg-indigo-600 text-white flex flex-col font-sans select-none overflow-x-hidden p-4 md:p-8">
      
      {/* Brand Header representing standard Word Quest design */}
      <header className="max-w-6xl w-full mx-auto flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        
        {/* Left Side logo with 'P' */}
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-amber-400 rounded-2xl flex items-center justify-center shadow-lg shadow-black/25 transform hover:scale-105 transition-transform duration-200">
            <span className="text-3xl font-black text-indigo-900">P</span>
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight uppercase leading-none">
              Word Quest
            </h1>
            <p className="text-xs text-indigo-200 tracking-wider font-mono mt-1 uppercase">
              Simulated python console
            </p>
          </div>
        </div>

        {/* Tab Selection Controls */}
        <div className="flex items-center gap-1.5 bg-indigo-950/40 p-1.5 rounded-2xl border border-indigo-400/20 shadow-inner">
          <button
            onClick={() => setActiveTab("terminal")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all uppercase tracking-wide ${
              activeTab === "terminal" 
                ? "bg-white text-indigo-900 shadow-lg" 
                : "text-indigo-200 hover:text-white"
            }`}
          >
            <Monitor size={14} />
            Interactive Console
          </button>
          <button
            onClick={() => setActiveTab("code")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all uppercase tracking-wide ${
              activeTab === "code" 
                ? "bg-white text-indigo-900 shadow-lg" 
                : "text-indigo-200 hover:text-white"
            }`}
          >
            <Code2 size={14} />
            hangman.py Source
          </button>
        </div>

        {/* Stats overlay for score + lives */}
        <div className="flex items-center space-x-6 bg-indigo-700/50 px-6 py-3 rounded-3xl border border-indigo-400/30 shadow-lg backdrop-blur-md">
          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase font-mono font-black text-indigo-200 tracking-wider">Score</span>
            <span className="text-2xl font-black text-amber-400">{score}</span>
          </div>
          <div className="w-px h-8 bg-indigo-400/30"></div>
          <div className="flex items-center space-x-2">
            <span className="text-2xl" title="Lives Remaining">❤️</span>
            <span className="text-2.5xl font-black text-white">{lives}</span>
            <span className="text-indigo-200 text-sm">/ 6</span>
          </div>
        </div>

      </header>

      {/* Main Grid Content Area */}
      <main className="max-w-6xl w-full mx-auto flex-grow grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-8">
        
        {/* COLUMN 1: Visual Scaffold & Shell simulator (5 cols) */}
        <div className="col-span-12 lg:col-span-5 flex flex-col space-y-6">
          
          {/* Hangman Scaffold Drawing Panel */}
          <div className="bg-white text-zinc-800 rounded-[40px] shadow-2xl relative overflow-hidden flex flex-col items-center justify-center border-b-8 border-slate-200 p-8 min-h-[380px]">
            <div className="absolute top-6 left-8">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <Award size={12} className="text-indigo-500" />
                Current Status
              </span>
            </div>

            {/* Game Result Indicator Mask */}
            {isGameOver && (
              <div className="absolute inset-0 bg-indigo-950/95 backdrop-blur-sm z-30 flex flex-col items-center justify-center p-8 text-center text-white transition-all duration-300">
                <div className="w-16 h-16 rounded-full bg-indigo-900 border border-indigo-500/20 flex items-center justify-center mb-4">
                  {gameResult === "win" ? (
                    <Trophy className="text-amber-400 animate-bounce" size={32} />
                  ) : (
                    <span className="text-3xl">💀</span>
                  )}
                </div>
                <h4 className="text-2xl font-black uppercase tracking-tight">
                  {gameResult === "win" ? "VICTORY ACHIEVED" : "MISSION FAILED"}
                </h4>
                <p className="text-xs font-mono text-indigo-200 mt-2 max-w-xs leading-relaxed">
                  {gameResult === "win" 
                    ? `Brilliant! You guessed the keyword "${secretWord.toUpperCase()}" with ${lives} health points remaining.` 
                    : `You ran out of lives. The python script secret word was "${secretWord.toUpperCase()}"`
                  }
                </p>
                <div className="mt-6 flex flex-col w-full gap-2">
                  <button
                    onClick={() => startNewGame()}
                    className="w-full py-3 bg-amber-400 text-indigo-950 font-black rounded-2xl shadow-lg border-b-4 border-amber-600 hover:bg-amber-300 transition duration-150 active:translate-y-0.5 active:border-b-0 uppercase tracking-wider text-xs"
                  >
                    Play Next Word
                  </button>
                  <button
                    onClick={() => startNewGame(undefined, true)}
                    className="w-full py-2.5 bg-indigo-850 hover:bg-indigo-800 border border-indigo-700/50 rounded-2xl text-xs font-bold text-indigo-200 hover:text-white transition"
                  >
                    Reset Score & History
                  </button>
                </div>
              </div>
            )}

            {/* Render vector SVG */}
            <div className="my-4 flex items-center justify-center">
              {renderHangmanSVG()}
            </div>

            {/* Sub-label indicators */}
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-2 mt-2">
              <span className="text-xs font-mono font-medium text-slate-500">
                Guessed: <strong className="text-indigo-600">{guessedLetters.length}</strong>
              </span>
              <div className="w-px h-3 bg-slate-200"></div>
              <span className="text-xs font-mono font-medium text-slate-500">
                Errors Allowed: <strong className="text-red-500">{lives} Left</strong>
              </span>
            </div>
          </div>

          {/* Simulated Terminal Shell console widget inside a nice dark window */}
          <div className="bg-slate-950 rounded-[28px] border border-indigo-900/40 p-4 flex flex-col flex-1 shadow-xl relative overflow-hidden min-h-[300px]">
            {/* Window bar */}
            <div className="flex items-center justify-between border-b border-indigo-950 pb-2.5 mb-3 text-xs text-indigo-400 font-mono">
              <div className="flex items-center gap-2">
                <span className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/30 block"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/30 block"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/30 block"></span>
                </span>
                <span className="text-[10px] text-indigo-200/50 bg-indigo-950/80 px-2.5 py-0.5 rounded border border-indigo-900/30">
                  sandbox-stdin
                </span>
              </div>
              <div className="text-[9px] text-indigo-400/60 font-bold uppercase tracking-widest">
                bash terminal
              </div>
            </div>

            {/* CLI Body */}
            <div 
              onClick={() => textInputRef.current?.focus()}
              className="flex-1 font-mono text-xs text-indigo-300 overflow-y-auto cursor-text relative pr-1 scrollbar-thin scrollbar-thumb-indigo-900/40 h-48 max-h-56"
            >
              <div className="space-y-1 z-10 relative">
                {history.map((line, index) => (
                  <div 
                    key={index} 
                    className={`whitespace-pre-wrap leading-relaxed ${
                      line.startsWith("❌") ? "text-red-400" :
                      line.startsWith("✅") ? "text-emerald-400 font-bold" :
                      line.startsWith("⚠️") ? "text-amber-400" :
                      line.startsWith("username") ? "text-sky-400" :
                      line.startsWith("===") ? "text-indigo-800" : 
                      "text-slate-300"
                    }`}
                  >
                    {line}
                  </div>
                ))}
                
                {/* Simulated python interactive inline input */}
                {!isGameOver && (
                  <form onSubmit={handleKeyboardFormSubmit} className="inline-flex items-center w-full mt-1.5">
                    <span className="text-indigo-400 font-bold mr-1">
                      Guess a letter:
                    </span>
                    <div className="relative flex-1 flex items-center">
                      <input
                        ref={textInputRef}
                        type="text"
                        maxLength={1}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value.toLowerCase())}
                        className="bg-transparent border-none outline-none p-0 m-0 text-white font-mono text-xs w-4 focus:ring-0"
                        autoFocus
                        disabled={isGameOver}
                      />
                      <div className={`w-2 h-3.5 ${inputValue ? "left-2" : "left-0"} bg-indigo-400 cursor-blink absolute`}></div>
                    </div>
                  </form>
                )}
                <div ref={terminalEndRef} />
              </div>
            </div>
          </div>

        </div>

        {/* COLUMN 2: Guessed Card Slots + Alphabet (7 cols) */}
        <div className="col-span-12 lg:col-span-7 flex flex-col justify-between space-y-6">
          
          {activeTab === "terminal" ? (
            <div className="flex flex-col space-y-6 flex-1 justify-between">
              
              {/* Playful Word Slots styled container */}
              <div className="bg-indigo-700/35 p-8 md:p-10 rounded-[40px] border border-indigo-400/20 flex flex-col items-center justify-center flex-grow shadow-lg">
                <div className="flex flex-wrap items-center justify-center gap-3.5 mb-8">
                  {guessedWord.map((letter, index) => {
                    const isRevealed = letter !== "_";
                    return (
                      <div 
                        key={index} 
                        className={`w-14 h-16 md:w-16 md:h-20 rounded-2xl flex items-center justify-center text-4xl md:text-5xl font-black shadow-xl transition-all duration-300 ${
                          isRevealed 
                            ? "bg-white text-indigo-950 scale-100 rotate-0 animate-bounce" 
                            : "bg-indigo-500/50 border-2 border-dashed border-indigo-300 text-white/10"
                        }`}
                      >
                        {isRevealed ? letter.toUpperCase() : ""}
                      </div>
                    );
                  })}
                </div>

                <p className="text-indigo-200 font-medium text-sm">
                  Topic: <span className="text-amber-400 font-bold uppercase tracking-wider">Fruits Predefined Array</span>
                </p>
              </div>

              {/* Active Interactive Keypad alphabet container */}
              <div className="grid grid-cols-6 sm:grid-cols-9 gap-2 md:gap-3 bg-white/10 p-5 md:p-6 rounded-[32px] backdrop-blur-md border border-indigo-200/5 shadow-xl">
                {alphabet.map((letter) => {
                  const wasGuessed = guessedLetters.includes(letter);
                  const isCorrect = wasGuessed && secretWord.includes(letter);
                  const isIncorrect = wasGuessed && !secretWord.includes(letter);
                  
                  let keyClasses = "bg-white text-indigo-900 border-b-4 border-slate-200 hover:bg-slate-50 hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-0";
                  if (isCorrect) {
                     keyClasses = "bg-emerald-400 text-indigo-950 cursor-default border-b-2 border-emerald-600 scale-95 opacity-90";
                  } else if (isIncorrect) {
                     keyClasses = "bg-slate-400/20 text-white/30 cursor-default border-none scale-95";
                  }

                  return (
                    <button
                      key={letter}
                      onClick={() => handleGuessSubmit(letter)}
                      disabled={wasGuessed || isGameOver}
                      className={`aspect-square rounded-xl flex items-center justify-center font-black text-xl transition-all duration-150 uppercase shadow-md ${keyClasses}`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>

            </div>
          ) : (
            /* Standalone Source viewer panel */
            <div className="rounded-[36px] border border-indigo-400/20 bg-indigo-950 overflow-hidden shadow-2xl flex flex-col flex-grow">
              
              {/* Toolbar */}
              <div className="px-6 py-4 bg-indigo-900/40 border-b border-indigo-900/30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileCode className="text-amber-400" size={18} />
                  <span className="text-xs font-mono font-bold text-indigo-200">hangman.py</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-900 hover:bg-indigo-850 text-xs font-mono font-black text-indigo-100 hover:text-white transition duration-150 active:scale-95"
                  >
                    {copied ? (
                      <>
                        <Check size={12} className="text-emerald-400" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy size={12} className="text-indigo-300" />
                        Copy Code
                      </>
                    )}
                  </button>
                  <button
                    onClick={downloadPythonFile}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-900 hover:bg-indigo-850 text-xs font-mono font-black text-indigo-100 hover:text-white transition duration-150 active:scale-95"
                  >
                    <Download size={12} className="text-indigo-300" />
                    Download File
                  </button>
                </div>
              </div>

              {/* Read Only Python Source Code Body */}
              <div className="p-4 md:p-6 bg-[#090b10] flex-grow overflow-x-auto text-xs font-mono leading-relaxed select-text scrollbar-thin scrollbar-thumb-indigo-950">
                <pre className="text-slate-200">
                  <code>
                    {pythonCodeText.split("\n").map((line, count) => {
                      const lineNum = count + 1;
                      const isComment = line.trim().startsWith("#");
                      return (
                        <div key={count} className="table-row">
                          <span className="table-cell text-indigo-900 text-right pr-4 select-none w-8 font-bold">{lineNum}</span>
                          <span className={`table-cell whitespace-pre ${isComment ? "text-emerald-500/80 italic font-medium" : "text-zinc-200"}`}>
                            {line}
                          </span>
                        </div>
                      );
                    })}
                  </code>
                </pre>
              </div>

            </div>
          )}

        </div>

      </main>

      {/* FOOTER widget featuring visual game controls */}
      <footer className="max-w-6xl w-full mx-auto mt-auto pt-6 border-t border-indigo-400/20 flex flex-col sm:flex-row justify-between items-center gap-6">
        
        {/* Play Action Buttons */}
        <div className="flex space-x-4">
          <button 
            onClick={triggerHint}
            disabled={hintsRemaining <= 0 || isGameOver || activeTab !== "terminal"}
            className="px-8 py-4 bg-white hover:bg-slate-50 text-indigo-900 font-extrabold rounded-2xl shadow-lg border-b-4 border-slate-200 active:border-b-0 active:translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm uppercase tracking-wider"
          >
            HINT ({hintsRemaining})
          </button>
          
          <button 
            onClick={() => startNewGame()}
            className="px-8 py-4 bg-indigo-700 hover:bg-indigo-720 text-white font-extrabold rounded-2xl shadow-lg border-b-4 border-indigo-900 active:border-b-0 active:translate-y-1 transition-all text-sm uppercase tracking-wider"
          >
            NEW WORD
          </button>
        </div>

        {/* Streaks stats */}
        <div className="text-center sm:text-right">
          <p className="text-indigo-200 text-xs font-black uppercase tracking-widest flex items-center justify-center sm:justify-end gap-1.5">
            <Flame size={14} className="text-amber-400" />
            Current Streak
          </p>
          <p className="text-2xl font-black text-white mt-1 uppercase">
            🔥 {streak} WORDS
          </p>
        </div>

      </footer>

    </div>
  );
}
