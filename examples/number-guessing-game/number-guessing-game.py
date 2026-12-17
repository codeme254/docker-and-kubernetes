import random

while True:
    secret_number = random.randint(1, 100)
    attempts = 0

    print("\nI'm thinking of a number between 1 and 100.")

    while True:
        guess = int(input("Take a guess: "))
        attempts += 1

        if guess < secret_number:
            print("Too low!")
        elif guess > secret_number:
            print("Too high!")
        else:
            print(f"You got it! The number was {secret_number}.")
            print(f"Your final score: {attempts} attempts.")
            break

    play_again = input("\nWould you like to play again? (y/n): ").lower()

    if play_again != "y":
        print("Thanks for playing. Goodbye!")
        break