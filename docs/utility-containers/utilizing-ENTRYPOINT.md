# Utilizing ENTRYPOINT

Our utility container runs `npm` commands, and it's meant for npm tasks only (one container, one job). But as it stands, it accepts **any** command. We could run `python --version`, or something like `rm -rf *`, and it would try to execute it.

That's risky because of the bind mount: a destructive command inside the container also deletes files in **our project folder on the host**.

## `CMD` vs. `ENTRYPOINT`

Docker gives us the `ENTRYPOINT` instruction. It's similar to `CMD`, with one key difference in what happens to the words you type after the image name:

| Instruction  | What you type after the image name  |
| ------------ | ----------------------------------- |
| `CMD`        | **Replaces** it                     |
| `ENTRYPOINT` | Is **appended** to it, as arguments |

```dockerfile
FROM node:24-bookworm-slim

WORKDIR /app

ENTRYPOINT ["npm"]
```

With this, `docker run ... IMAGE_NAME init -y` runs `npm init -y`.

::: warning Use the exec form
`ENTRYPOINT ["npm"]` (a JSON array) is the **exec form**, and it's the one that accepts appended arguments. The shell form (`ENTRYPOINT npm`) ignores them, so the pattern wouldn't work.
:::

::: info What about the inherited entrypoint?
The base `node` image already has its own `ENTRYPOINT` (a small script) and a `CMD`. When your Dockerfile sets an `ENTRYPOINT`, it **replaces** the inherited one, and it also **resets the inherited `CMD`** to empty. So `docker run IMAGE_NAME` with no arguments just runs plain `npm`, which prints its help. You can confirm with `docker image inspect mynpm` (`Config.Entrypoint` and `Config.Cmd`).
:::

### How they combine

`ENTRYPOINT` and `CMD` can be used together: `ENTRYPOINT` is the fixed program, and `CMD` provides **default arguments** that you can replace at run time.

```dockerfile
ENTRYPOINT ["npm"]
CMD ["--version"]
```

`docker run IMAGE_NAME` then runs `npm --version`, and `docker run mynpm init -y` runs `npm init -y`.

## Build and use it

```bash
docker build -t mynpm .
```

Delete the `package.json` from the previous lecture, then run:

::: code-group

```bash [Git Bash / MSYS2]
MSYS_NO_PATHCONV=1 docker run --rm -it -v "$(pwd)":/app mynpm init -y
```

```powershell [PowerShell]
docker run --rm -it -v "${PWD}:/app" mynpm init -y
```

```bat [Command Prompt]
docker run --rm -it -v "%cd%:/app" mynpm init -y
```

:::

Every command we pass is now **prefixed with `npm`** (the entrypoint). Try something that isn't an npm command:

```bash
MSYS_NO_PATHCONV=1 docker run --rm -it -v "$(pwd)":/app mynpm cat package.json
```

```text
Unknown command: "cat"

To see a list of supported npm commands, run:
  npm help
```

`cat` isn't dangerous, but it makes the point: the container can only do npm things.

::: warning A guardrail, not a security boundary
`ENTRYPOINT` stops **accidents**, not determined misuse:

- `npm exec`, `npm run` and lifecycle scripts can still run arbitrary commands.
- Installing a package can run that package's install scripts.
- Anyone can override it with `docker run --entrypoint sh ...`.

It's a good habit for a utility image, but don't rely on it to contain untrusted code.
:::

::: tip Debugging: get a shell anyway
When you need to look inside, override the entrypoint on purpose:

```bash
docker run --rm -it --entrypoint sh mynpm
```

:::

## Install a package

Let's install express:

```bash
MSYS_NO_PATHCONV=1 docker run --rm -it -v "$(pwd)":/app mynpm install express
```

You'll now see a `node_modules` folder and a `package-lock.json` in your working directory. Check `package.json`:

```json
"dependencies": {
  "express": "^5.3.0"
}
```

The exact version may differ, that doesn't matter.

We did all this **without Node installed on our machine**.

::: info Keep in mind

- `node_modules` was installed on **Linux** inside the container. Packages with native binaries may not work if you later run the project directly on Windows. Fine for Docker-based projects, but worth knowing.
- Add `node_modules` to `.gitignore`.
- On Linux (like EC2), the created files are owned by root. Add `--user "$(id -u):$(id -g)"` if that matters.
  :::

Currently, every run needs a long command: the `--rm`, the `-it`, the bind mount with shell-specific path syntax. Typing that repeatedly is tedious, and we already know the tool that turns long `docker run` commands into a config file: **Docker Compose**. That's next.
