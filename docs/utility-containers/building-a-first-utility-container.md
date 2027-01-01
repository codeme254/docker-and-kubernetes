# Building a First Utility Container

Let's build our own utility image. Here is the `Dockerfile`:

```dockerfile
FROM node:24-bookworm-slim

WORKDIR /app
```

There is deliberately no `COPY`, `RUN npm install` or application code. The image only provides an **environment** (Node and npm) and a working directory. Whoever runs a container from it decides what it does.

::: info "No `CMD`" really means "no `CMD` of our own"
We don't set a `CMD`, but the base `node` image does (its default is `node`, which opens the REPL). Our image inherits it. So `docker run node-util` with no command drops you into the Node REPL, and any command you pass **replaces** that inherited `CMD`.
:::

Build it:

```bash
docker build -t node-util .
```

## Run it as a utility container

From an **empty project folder**, run:

::: code-group

```bash [Git Bash / MSYS2]
MSYS_NO_PATHCONV=1 docker run --rm -it -v "$(pwd)":/app node-util npm init -y
```

```powershell [PowerShell]
docker run --rm -it -v "${PWD}:/app" node-util npm init -y
```

```bat [Command Prompt]
docker run --rm -it -v "%cd%:/app" node-util npm init -y
```

:::

What each part does:

| Part               | Purpose                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| `--rm`             | Remove the container when the job is done                                                              |
| `-it`              | Interactive terminal. Not needed with `-y` (no questions are asked), but required for plain `npm init` |
| `-v "$(pwd)":/app` | **Bind mount**: your current folder is mounted at `/app` in the container                              |
| `node-util`        | Our image                                                                                              |
| `npm init -y`      | The command, which replaces the image's default `CMD`                                                  |

## What happens

1. Docker starts a container from `node-util`. The working directory is `/app` (from `WORKDIR`).
2. `npm init -y` runs there and creates `package.json` in `/app`.
3. `/app` is the bind mount, so that file is written **directly into your host folder**. It's one folder seen from two places, not a copy.
4. The job ends, the container exits, and `--rm` removes it. The `package.json` stays, because it was never stored in the container.

Check on your machine:

```bash
ls package.json
```

::: tip The package name will be `app`
`npm init -y` derives the package name from the **folder it runs in**. Inside the container that's `/app`, so `package.json` says `"name": "app"`, not your host folder's name. Edit it afterwards, or run without `-y` and type a name.
:::

::: info Do we even need a custom image?
Strictly, no. This does the same thing with the stock image:

```bash
docker run --rm -v "$(pwd)":/app -w /app node:24-bookworm-slim npm init -y
```

`-w /app` sets the working directory. Our `Dockerfile` just bakes that in, so the command is shorter and every teammate gets the same setup. It's also the stepping stone to `ENTRYPOINT`, next.
:::

::: warning Files created in the container are owned by the container's user
The `node` image runs as **root** by default. On Docker Desktop for Windows you won't notice, but on Linux (like an EC2 box) `package.json` ends up **owned by root** on your host. To fix that, run as your own user:

```bash
docker run --rm -v "$(pwd)":/app --user "$(id -u):$(id -g)" node-util npm init -y
```

:::

::: warning Only mount what the tool needs
A bind mount gives the container read and write access to that folder. Run utility containers from the project folder, not from a parent like your home directory.
:::
