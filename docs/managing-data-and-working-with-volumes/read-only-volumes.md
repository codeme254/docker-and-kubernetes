# Read-Only Volumes

By default, mounts are **read-write**: the container can both read from and write to them.

You can restrict that by adding `:ro` (read-only) after the container path:

```text
-v HOST_PATH:CONTAINER_PATH:ro
```

With `:ro`, the **container** can read the mounted folder but can't create, modify or delete anything in it, **including its subfolders**. Our host machine isn't affected: we can still edit the files from outside, and the container sees those changes. The restriction applies only to the container's access.

```bash
docker run -dp 3000:80 --rm --name feedback-app -v "$(pwd)":/app:ro feedback-app:1
```

If the container tries to write there, the write fails with an error like `EROFS: read-only file system`.

::: tip The opposite is `:rw`
Read-write is the default, so `:rw` is rarely written out.
:::

## Why would we want this?

- **Safety**: our source code is mounted from the host. A bug (or a compromised dependency) in the container could otherwise overwrite or delete our real files.
- **Intent**: code and config are things the container should **read**, not change. `:ro` turns that intention into a guarantee.
- **Predictability**: the container can't quietly modify its own code, so what runs is what you wrote.
- **Shared reference data**: several containers can mount the same config or data folder read-only, without any of them being able to corrupt it.

## The catch: our app writes files

The one-mount command above won't give a working app, for two reasons:

1. **`node_modules` is hidden** by the bind mount (the same problem as in the last lecture).
2. **The app needs to write** to `temp/` and `feedback/`, both inside `/app`, which is now read-only.

The fix uses the rule from the last lecture: **the more specific container path wins**. We mount writable storage at the subfolders that need it:

::: code-group

```bash [Git Bash / WSL / macOS / Linux]
docker run -dp 3000:80 --rm --name feedback-app \
  -v "$(pwd)":/app:ro \
  -v feedback:/app/feedback \
  -v /app/temp \
  -v /app/node_modules \
  feedback-app:1
```

```powershell [PowerShell]
docker run -dp 3000:80 --rm --name feedback-app `
  -v "${PWD}:/app:ro" `
  -v feedback:/app/feedback `
  -v /app/temp `
  -v /app/node_modules `
  feedback-app:1
```

:::

| Mount                   | Container path      | Access                            |
| ----------------------- | ------------------- | --------------------------------- |
| bind mount (your code)  | `/app`              | **read-only**                     |
| named volume `feedback` | `/app/feedback`     | read-write (permanent data)       |
| anonymous volume        | `/app/temp`         | read-write (temporary data)       |
| anonymous volume        | `/app/node_modules` | read-write, filled from the image |

Notice how this lines up with the **types of data** lecture: code is read-only, temporary data gets disposable storage, and permanent data gets a named volume.

::: info `:ro` is per mount
The subfolders have their own mounts, and `ro` only applies to the mount it's written on. That's why `/app/feedback` stays writable even though `/app` isn't.
:::
<!--
## Related options

```bash
# Long syntax, more explicit
--mount type=bind,source="$(pwd)",target=/app,readonly

# Make the container's entire filesystem read-only
docker run --read-only --tmpfs /tmp my-app
```

`--read-only` locks the whole container filesystem (a good hardening step for production), and `--tmpfs` gives it a writable in-memory folder for scratch files.

::: tip Git Bash / MSYS2
As before, `:/app:ro` can be rewritten into a Windows path in your UCRT64 shell. Use PowerShell, or prefix the command with `MSYS_NO_PATHCONV=1`.
::: -->
