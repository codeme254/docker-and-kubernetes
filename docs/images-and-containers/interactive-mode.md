# Interactive Mode

Some programs need **input from you while they run** (answering a prompt, typing commands in a shell). **Interactive mode** is how we give a container that ability: it connects your keyboard to the container's standard input (STDIN), and usually gives the program a terminal to talk to.

In this hands-on, we will work with the following app.

File: `number-guessing-game/number-guessing-game.py`

<<< @../../examples/number-guessing-game/number-guessing-game.py{py}

Here is the `Dockerfile`:

```dockerfile
FROM python:3

WORKDIR /app

COPY number-guessing-game.py .

CMD ["python3", "number-guessing-game.py"]
```

Build it (naming it with `-t` so we don't have to juggle IDs):

```bash
docker build -t number-guessing-game .
```

## The problem

If you run a container from this image the normal way:

```bash
docker run number-guessing-game
```

you get this error:

```text
I'm thinking of a number between 1 and 100.
Take a guess: Traceback (most recent call last):
  File "/app/number-guessing-game.py", line 10, in <module>
    guess = int(input("Take a guess: "))
                ~~~~~^^^^^^^^^^^^^^^^^^
EOFError: EOF when reading a line
```

**Why?** By default, a container's STDIN is **closed**. When the program calls `input()`, it tries to read from STDIN, immediately hits "end of file" (EOF), and crashes. The container has no way to receive our input.

## The fix: `-i` and `-t`

- **`-i` (interactive)**: keeps STDIN **open**, so the container can receive input from us.
- **`-t` (TTY)**: allocates a **pseudo-terminal** for the container.

```bash
docker run -i -t number-guessing-game
```

Or with the flags combined (the usual form):

```bash
docker run -it number-guessing-game
```

::: info What is a TTY (pseudo-terminal)?
TTY comes from "teletypewriter", the old hardware terminals. Today it means **a terminal device**: the thing that makes a program behave as if a real person is sitting at a keyboard and screen.

A program can tell whether it's talking to a terminal or just to a pipe/file. When a TTY is present, you get:

- **Line editing and cursor keys** (backspace, arrow keys, command history in shells)
- **Signal handling** (`Ctrl+C` is turned into an interrupt for the program)
- **Prompts and output shown immediately**, plus colors and formatting
- **Programs that require a terminal** (like a shell or `top`) work properly

"Pseudo" because there's no physical terminal. Docker creates a **software** one and connects it to your terminal window.
:::

::: tip Why combine them?

- `-i` alone: input reaches the program, but it's like piping text in. Prompts and line editing may look off, and `Ctrl+C` often won't work.
- `-t` alone: you get a terminal, but your keystrokes aren't forwarded.
- `-it`: input goes in, and it feels like a normal terminal session.

Rule of thumb: **use `-it` whenever you want to interact with a container**, e.g. `docker run -it ubuntu bash`.
:::

## Restarting an interactive container

`docker start` is **detached** by default (see the previous lecture), so an interactive container restarted that way has nothing to type into. Use both flags:

```bash
docker start -a -i <container-name-or-id>
# or
docker start -ai <container-name-or-id>
```

- `-a`: attach to the container's output
- `-i`: attach STDIN so you can type

::: warning The TTY is chosen at creation
`-t` is set when the container is **created** (`docker run`), and `docker start` reuses it. You can't add a TTY later with `docker start`.
:::

## Summary

| Flag  | Meaning     | Effect                                              |
| ----- | ----------- | --------------------------------------------------- |
| `-i`  | Interactive | Keeps STDIN open so the container can receive input |
| `-t`  | TTY         | Gives the container a pseudo-terminal               |
| `-it` | Both        | A normal interactive terminal session               |
