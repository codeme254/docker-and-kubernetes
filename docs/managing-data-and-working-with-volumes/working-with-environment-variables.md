# Working With Environment Variables

Docker supports two kinds of variables, with different lifetimes:

- **ARG** (arguments): **build-time** variables
- **ENV** (environment variables): **runtime** variables

They make our images and containers more flexible, because we can change behavior without editing the code or the Dockerfile.

## Arguments (`ARG`)

An argument is a variable that exists **only while the image is being built**. You use it to customize the build, for example to choose a default port or a version number.

- Declared in the Dockerfile with `ARG`, and available to the instructions **after** that line.
- Set at build time with `--build-arg` (`docker build`).
- **Not available** in the running container, so not in `CMD` and not in application code.

## Environment variables (`ENV`)

An environment variable is a variable that exists **in the container's environment**, so the application can read it (in Node: `process.env.NAME`).

- Available in the Dockerfile (after the `ENV` line) **and** in application code at runtime.
- Set in the Dockerfile with `ENV` (a default baked into the image), or at run time with `--env` / `-e` on `docker run`, which **overrides** the default.

|                                | `ARG`                      | `ENV`                                    |
| ------------------------------ | -------------------------- | ---------------------------------------- |
| Lives during                   | Image **build**            | Build **and** container **runtime**      |
| Set in Dockerfile with         | `ARG`                      | `ENV`                                    |
| Set from the CLI with          | `docker build --build-arg` | `docker run --env` / `-e` / `--env-file` |
| Readable by app code and `CMD` | **No**                     | **Yes**                                  |
| Visible in `docker history`    | **Yes**                    | **Yes**                                  |

## Making the feedback app's port configurable

Let's make the app run on any port supplied at startup. Start with this change in `server.js`:

```js
app.listen(80); // [!code --]
app.listen(process.env.PORT); // [!code ++]
```

The app now expects an environment variable called `PORT`.

::: warning No `PORT` means a random port
`app.listen(undefined)` doesn't fail, it picks a random free port. That's why we give `PORT` a default in the Dockerfile. If you also run the app outside Docker, `process.env.PORT || 80` is a safer line.
:::

Next, declare the variable in the Dockerfile:

```dockerfile
FROM node:24-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

# [!code ++]
ENV PORT=80

EXPOSE $PORT

CMD ["node", "server.js"]
```

This declares an environment variable `PORT` with the default value `80`. Notice that we reuse it in `EXPOSE`.

::: info `EXPOSE` uses the build-time value
`EXPOSE $PORT` records port 80 in the image metadata. If you later run with `-e PORT=8000`, the metadata still says 80, because `EXPOSE` is documentation only and doesn't change what the app listens on. What actually matters is the `-p` mapping.
:::

Build an image from the new configuration (name it `feedback-app:2`):

```bash
docker build -t feedback-app:2 .
```

### Overriding it at run time

We can now pick a different port when running the container with `--env`:

::: code-group

```bash [Git Bash / WSL / macOS / Linux]
docker run --env PORT=8000 \
  -dp 3000:8000 \
  --rm --name feedback-app \
  feedback-app:2
```

```powershell [PowerShell]
docker run --env PORT=8000 `
  -dp 3000:8000 `
  --rm --name feedback-app `
  feedback-app:2
```

:::

The **container side** of `-p` must match the `PORT` the app now listens on (8000 here). The host side (3000) is still our choice. Visit `http://localhost:3000`.

`--env` can be shortened to `-e`:

```bash
-e PORT=8000
```

For several variables, repeat the flag:

```bash
-e KEY1=VAL1 -e KEY2=VAL2 -e KEY3=VAL3
```

### Using an `ARG` to set the default

Here is how an argument fits in. We make the **default** port a build-time choice, and copy it into the runtime variable:

```dockerfile
ARG DEFAULT_PORT=80
ENV PORT=$DEFAULT_PORT

EXPOSE $PORT
```

```bash
docker build -t feedback-app:3 --build-arg DEFAULT_PORT=8000 .
```

`DEFAULT_PORT` exists only during the build. `PORT` is the variable the app reads at run time, and you can still override it with `-e PORT=...`.

## Using an environment variable file

A long list of `-e` flags makes the `docker run` command messy. Put the variables in a file instead (usually called `.env`) and pass it with `--env-file`.

File: `.env`

```text
PORT=8000
```

And then run:

```bash
docker run --env-file .env -dp 3000:8000 --rm --name feedback-app feedback-app:2
```

Docker reads the file **when you run the container**, so changing a value needs no image rebuild.

::: warning `--env-file` format
One `KEY=VALUE` per line. Lines starting with `#` are comments. Unlike some other tools, Docker does **not** strip quotes: `PORT="8000"` gives the value `"8000"` _including_ the quotes. Don't write `export` either.
:::

## Environment variables and security

Don't put sensitive values (passwords, API keys, private keys) directly in the Dockerfile.

- Values set with `ENV` are **baked into the image**. Anyone who can pull the image can read them with `docker history <image>` or `docker image inspect <image>` (the `Config.Env` field from the inspect lecture).
- `ARG` values are visible in `docker history` too, so arguments are **not** a safe place for secrets either.
- Supply secrets **at run time** instead, with `-e` or `--env-file`. The values then aren't part of the image.

::: danger `COPY . .` can copy your `.env` into the image
The `.env` file isn't "not in the container" automatically. It's only kept out of the image if the build **doesn't copy it**. With `COPY . .`, a `.env` sitting in the project folder is copied into the image, and then everyone who pulls the image can read it. Add it to `.dockerignore`:

```text
.git
node_modules
.env
```

:::

Also make sure you **don't commit** the `.env` file to source control. Add `.env` to `.gitignore`, and commit a `.env.example` with fake values instead.

::: info Runtime variables aren't fully secret either
Even when passed at run time, the values are visible to anyone who can run `docker inspect <container>` on that machine. For production secrets, use a proper secrets mechanism (Docker secrets, or your cloud's, such as AWS Secrets Manager or SSM Parameter Store). We will take a look at these later.
:::
