# Bind Mounts

Right now, when we change our source code, the running container doesn't see the change, because the code was **copied into the image** at build time. We'd have to rebuild the image and start a new container every time.

**Bind mounts** fix this. A bind mount connects a folder **you choose on your host machine** to a folder inside the container, so the container sees your live files.

## Volumes vs. bind mounts

|                                 | Named volume                                    | Bind mount                        |
| ------------------------------- | ----------------------------------------------- | --------------------------------- |
| Who manages the storage         | **Docker**                                      | **You**                           |
| Location on host                | Hidden, chosen by Docker                        | The exact folder you specify      |
| You can edit the files directly | Not in practice                                 | **Yes**                           |
| Typical use                     | Persisting app data (feedback files, databases) | **Development**: live source code |

::: info Are bind mounts "a type of volume"?
Loosely, both use the `-v` flag and both connect a container path to outside storage. But Docker treats them as **separate mount types** with different behavior (see "What gets overwritten" below), so keep them apart in your head.
:::

## Adding a bind mount

Use `-v` again, but the first part is a **path on your host**:

```text
-v HOST_PATH:CONTAINER_PATH
```

For example, `-v /path/to/feedback-app:/app` mounts that host folder at `/app` in the container.

::: warning The host path must be absolute
A value without a leading path, like `-v feedback-app/:/app/`, is **not** treated as a host folder. Docker reads a bare name as a **named volume** called `feedback-app/` and either errors out or creates the wrong thing. Use a full path, such as `C:\Users\johndoe\documents\feedback-app` (in VS Code: right-click the folder → **Copy Path**).

<!-- Recent Docker versions may accept a relative path that starts with `./`, but I'm not certain on every setup, so treat it as something to test, not rely on. -->

:::

If the path contains spaces or special characters, wrap the whole mapping in double quotes:

```bash
-v "C:\Users\john doe\documents\feedback-app:/app"
```

### Shortcuts: use the current folder

Instead of typing the absolute path, let the shell insert your current directory. Make sure you're **inside `feedback-app`** first.

| Shell                                      | Flag               |
| ------------------------------------------ | ------------------ |
| **PowerShell**                             | `-v "${PWD}:/app"` |
| **Command Prompt (cmd)**                   | `-v "%cd%":/app`   |
| **Git Bash / MSYS2 / WSL / macOS / Linux** | `-v "$(pwd)":/app` |

The syntax `$(pwd)` works in any Bash-style shell. Quote it so folders with spaces don't break.

<!-- ::: tip Git Bash / MSYS2
Your UCRT64 shell may rewrite `:/app` into a Windows path. If you get a strange path error, prefix the command with `MSYS_NO_PATHCONV=1`, or use PowerShell.
::: -->

## The first attempt breaks the app

If we run this with only the bind mount:

```bash
docker run -dp 3000:80 --rm --name feedback-app -v "$(pwd)":/app feedback-app:1
```

the container crashes (check `docker logs feedback-app` if you drop `--rm`) with an error about a missing module. To see why, we need to understand what a mount does to the container's filesystem.

## What gets overwritten when mounting?

A mount doesn't _merge_ two folders. It **replaces what the container sees at that path** with the mounted storage.

```text
Inside the image:        /app
                          ├── server.js
                          ├── package.json
                          └── node_modules/   ← installed by RUN npm install

Your host folder:        feedback-app/
                          ├── server.js
                          └── package.json     (no node_modules!)
```

After `-v "$(pwd)":/app`, the container's `/app` **is** your host folder. The image's `/app`, including `node_modules`, is **hidden underneath** it. Nothing is deleted from the image, it's just not visible while the mount is there.

Key rules:

1. **A mount hides whatever the image had at that path.** With a bind mount, the host content always wins.
2. **Writes go through to the host.** If the container writes into `/app`, the files appear in your host folder, and vice versa. It's the same storage seen from two places.
3. **Docker never touches your host folder in the other direction.** It doesn't copy the image's files out to your host to "fill in the gaps".

::: info A difference from named volumes
When you mount an **empty named volume** onto a path that has content in the image, Docker copies the image's content into the volume the first time. **Bind mounts never do this.** This is also why an anonymous volume at `/app/node_modules` gets populated with the installed packages (see below).
:::

## The fix: protect `node_modules` with an anonymous volume

We need to tell Docker: "mount my code over `/app`, but **keep `/app/node_modules` from the image**."

We do that by adding an **anonymous volume** at that specific path:

```text
-v /app/node_modules
```

A path with no host side and no name creates an anonymous volume. Because it's mounted at `/app/node_modules`, **inside** the bind-mounted `/app`, it takes priority for that subfolder, and its starting contents come from the image's `node_modules`.

The full command (bind mount, named volume, and anonymous volume together):

::: code-group

```powershell [PowerShell]
docker run -dp 3000:80 --rm --name feedback-app `
  -v feedback:/app/feedback `
  -v "${PWD}:/app" `
  -v /app/node_modules `
  feedback-app:1
```

```bash [Git Bash / WSL / macOS / Linux]
docker run -dp 3000:80 --rm --name feedback-app \
  -v feedback:/app/feedback \
  -v "$(pwd)":/app \
  -v /app/node_modules \
  feedback-app:1
```

```bat [Command Prompt]
docker run -dp 3000:80 --rm --name feedback-app -v feedback:/app/feedback -v "%cd%":/app -v /app/node_modules feedback-app:1
```

:::

Now edit `pages/feedback.html` and reload the browser. The change shows up **without rebuilding the image**.

## Why does this work? "The longer container path wins"

Docker applies all the mounts on a container, and when they overlap, **the more specific container path wins**. "Longer" means the **container-side path** (the part after the colon, or the lone path), not the host path. Here the three mounts are:

| Mount                       | Container path      | Specificity        |
| --------------------------- | ------------------- | ------------------ |
| `-v "$(pwd)":/app`          | `/app`              | shortest, broadest |
| `-v feedback:/app/feedback` | `/app/feedback`     | deeper             |
| `-v /app/node_modules`      | `/app/node_modules` | deeper             |

- `/app` is the **parent**, so it's mounted first.
- `/app/feedback` and `/app/node_modules` are **inside** `/app`, so they're mounted on top and override that one subfolder.

The host path (`%cd%`, `$(pwd)`) never takes part in the comparison. It's just where the data comes from, and it could be 100 characters long. What matters is how deep the path is **inside the container**.

Result:

```text
/app                → your host folder (live code)
/app/feedback       → named volume "feedback" (permanent data)
/app/node_modules   → anonymous volume (packages from the image)
```

## Things to know

- **Not everything reloads automatically.** The HTML page is read on each request, so edits show instantly. Node loads `server.js` **once at startup**, so a change to it needs a restart (`docker restart feedback-app`), or a watcher like `node --watch server.js` or `nodemon`.
- **Changed `package.json`?** The anonymous `node_modules` volume keeps the **old** packages. Rebuild the image, and use a fresh volume (stop the container with `--rm` so it's cleaned up, or run `docker run -V ...` / `docker volume prune`).
- **Bind mounts are for development, not production.** In production you run the image as built, with named volumes for data.
- **The container can modify your host files.** Mounting a folder gives the container write access to it. Add `:ro` for read-only (`-v "$(pwd)":/app:ro`), but note this app writes to `temp/`, so a read-only `/app` would break it unless `temp` is mounted separately.
- **Windows speed.** Bind mounts from the Windows filesystem into the WSL 2 VM are slower than native Linux paths. Large projects can feel sluggish, and file-change notifications sometimes don't reach the container. Keeping the project inside the WSL filesystem avoids that.
- **`.dockerignore` doesn't apply to mounts.** It only filters what `COPY` sends at build time.

## Summary: the three ways to store data

|                            | Anonymous volume                                 | Named volume              | Bind mount                          |
| -------------------------- | ------------------------------------------------ | ------------------------- | ----------------------------------- |
| Syntax                     | `-v /container/path`                             | `-v name:/container/path` | `-v /host/path:/container/path`     |
| Managed by                 | Docker                                           | Docker                    | You                                 |
| Survives container removal | No (new one each time)                           | **Yes**                   | **Yes** (it's your folder)          |
| Best for                   | Protecting a path (`node_modules`), scratch data | **Permanent data**        | **Live source code in development** |
