import random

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
    print("=========================================\n")
    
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
            print("❌ Invalid input! Please enter a single alphabetical letter.\n")
            continue
            
        if guess in guessed_letters:
            print(f"⚠️ You already guessed '{guess}'! Guess a different letter.\n")
            continue
            
        # Add the valid, new guess to our list of tracked letters
        guessed_letters.append(guess)
        
        # 7. Check if the guessed letter is in the secret word
        if guess in secret_word:
            print(f"✅ Good job! '{guess}' is in the word.\n")
            # Update the guessed_word list to reveal the correct letter
            for index, letter in enumerate(secret_word):
                if letter == guess:
                    guessed_word[index] = guess
        else:
            # Incorrect guess reduces a life
            lives -= 1
            print(f"❌ Oops! '{guess}' is not in the word.\n")
            
    # 8. Game over conditions (Win or Lose)
    if "_" not in guessed_word:
        print("🎉 Congratulations! You guessed the word correctly!")
        print(f"The secret word was: '{secret_word.upper()}'\n")
    else:
        print("💀 Game Over! You ran out of lives.")
        print(f"The secret word was: '{secret_word.upper()}'\n")
    
    print("=========================================")
    print("               THANK YOU!                ")
    print("=========================================")

if __name__ == "__main__":
    play_hangman()
