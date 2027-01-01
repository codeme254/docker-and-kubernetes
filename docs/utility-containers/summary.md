# Module Summary: Utility Containers (Cheat Sheet)

## The big idea

A **utility container** holds only an **environment** (a runtime or a tool), with no application. You run it together with a command, it does one job, and it exits.

- It's a **pattern, not a Docker feature**: a regular image and container, used in a particular way.
- It means a tool, its runtime and its exact version live in an image instead of on your machine.
- Our example: running `npm init` and `npm install` with **no Node installed on the host**.

|          | Application container   | Utility container      |
| -------- | ----------------------- | ---------------------- |
| Contains | Your code + environment | Only a tool or runtime |
| Starts   | Your app                | The command you pass   |
| Lifetime | Long-running            | Do a job, exit         |

## When it's worth it

- The install is **blocked, slow, version-sensitive, or needed once** (scaffolding, one-off tools).
- **Pinning a tool version** per project or per team (`hashicorp/terraform:1.9`).
- **CI/CD**, where every step already runs in a container.
- Throwaway experiments that leave nothing behind.
- Not always: if the tool is easy to install and used daily, installing it locally is often simpler.

## Ways to run a command in a container

|                 | `docker exec`                | `docker run IMAGE COMMAND` |
| --------------- | ---------------------------- | -------------------------- |
| Container       | An **existing, running** one | A **new** one              |
| Default command | Keeps running alongside      | **Replaced** by yours      |
| When it ends    | Container keeps running      | Container exits            |
| Best for        | Debugging a running app      | **Utility containers**     |

```bash
docker exec -it node-container npm init                       # in a running container
docker run --rm -it node:24-bookworm-slim npm init            # in a new, disposable one
```

Output created in the container's writable layer is **lost** on removal, which is why we need a bind mount.

## The utility image

```dockerfile
FROM node:24-bookworm-slim

WORKDIR /app

ENTRYPOINT ["npm"]
```

```bash
docker build -t mynpm .
```

- No `COPY` or `npm install`: the image is only an environment plus a working directory.
- `WORKDIR /app` is where commands run, and where we mount the project folder.

## `CMD` vs. `ENTRYPOINT`

| Instruction  | What you type after the image name |
| ------------ | ---------------------------------- |
| `CMD`        | **Replaces** it                    |
| `ENTRYPOINT` | Is **appended** as arguments       |

- Use the **exec form** (`["npm"]`). The shell form ignores appended arguments.
- Setting your own `ENTRYPOINT` **replaces** the base image's entrypoint and **resets** its inherited `CMD`.
- They combine: `ENTRYPOINT ["npm"]` plus `CMD ["--version"]` gives a default argument you can replace.
- Override the entrypoint on purpose with `--entrypoint`, for example to get a shell:

```bash
docker run --rm -it --entrypoint sh mynpm
```

::: warning A guardrail, not a security boundary
`ENTRYPOINT` prevents accidents (`mynpm cat package.json` is rejected). It doesn't stop `npm run`, `npm exec`, install scripts or `--entrypoint`.
:::

## Running it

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

| Part            | Purpose                                                 |
| --------------- | ------------------------------------------------------- |
| `--rm`          | Remove the container after the job                      |
| `-it`           | Interactive terminal (needed for prompts, not for `-y`) |
| `-v ...:/app`   | Bind mount, so files land in your host folder           |
| `mynpm init -y` | Image, then arguments appended to `npm`                 |

- `node_modules` is built on **Linux**. Native packages may not work if you later run the project directly on Windows. Add it to `.gitignore`.

## With Docker Compose

```yaml
services:
  mynpm2:
    build: ./
    volumes:
      - ./:/app
```

```bash
docker compose run --rm mynpm2 init
docker compose run --rm mynpm2 install express
```

- Use **`run`** (one service, one job), not **`up`** (every service, long-running).
- **Always pass `--rm`.** Containers from `run` are not removed automatically. Check leftovers with `docker compose ps -a`, and clean up with `docker compose rm`.
- The relative mount (`./:/app`) removes all the shell-specific path syntax.
- `run` gives you an interactive terminal by default, so `stdin_open` and `tty` aren't needed (`-T` turns the terminal off, useful in CI).
- `run` doesn't publish ports unless you add `--service-ports`.
- After changing the Dockerfile, add `--build`.
- Shortcut: `alias npmc='docker compose run --rm mynpm2'`, then `npmc install express`. PowerShell needs a function instead of an alias.

## Commands

```bash
docker build -t mynpm .                                  # build the utility image
docker run --rm -it -v "$(pwd)":/app mynpm CMD...        # run a job (adjust per shell)
docker run --rm -it --entrypoint sh mynpm                # shell into it
docker compose run --rm SERVICE ARGS...                  # the Compose version
docker compose ps -a                                     # leftover one-off containers
docker compose rm                                        # remove stopped containers
```

## Good habits

- **Official or well-known images, pinned tags.** Never `latest` for a tool you rely on.
- **Mount only what the tool needs**, and use `:ro` when it only reads. A bind mount gives the container write access to that folder.
- **Run from the project folder**, not a parent such as your home directory.
- **Linux and EC2:** files created in the container are owned by root. Add `--user "$(id -u):$(id -g)"` (or `user:` in Compose).

<!--
## Gotchas

- **`package.json` vanished:** it was written inside the container, not a bind mount. Check the `-v` flag.
- **`name already in use`:** leftover `--name` container. `docker rm -f` it.
- **`the input device is not a TTY` in Git Bash:** use PowerShell or `winpty`.
- **A strange `backend;C`-style folder appears:** Git Bash path mangling. Use `MSYS_NO_PATHCONV=1` or PowerShell.
- **Arguments ignored:** the `ENTRYPOINT` was written in shell form.
- **Unknown command errors from `mynpm`:** expected, everything is prefixed with `npm`.
- **Stopped containers pile up after `compose run`:** you forgot `--rm`.
- **Wrong `package.json` name:** the container folder is `/app`, so npm names it `app`.

## Quick self-test

1. What makes a container a "utility container"?
2. Why does `docker run IMAGE COMMAND` suit this better than `docker exec`?
3. Why does `package.json` appear on your host but `--rm` doesn't delete it?
4. What's the difference between `CMD` and `ENTRYPOINT` when you type extra words after the image name?
5. What happens to the base image's `CMD` when you set your own `ENTRYPOINT`?
6. Why is `ENTRYPOINT` a guardrail and not a security boundary?
7. Why `docker compose run` instead of `up`, and why always `--rm`?
8. When would you not use a utility container? -->
