# Live Source Code Updates for the React Container

We also want live updates for the React container: edit a component, and the browser updates.

We don't need nodemon here, because Vite's dev server already watches files and hot-reloads the browser.

## Add the mounts

Same idea as the backend: a bind mount for the code, plus an anonymous volume so the image's `node_modules` isn't hidden. Run it from the `frontend` folder:

::: code-group

```bash [Git Bash / MSYS2]
MSYS_NO_PATHCONV=1 docker run --rm --name goals-react -it -dp 3000:5173 \
  -v "$(pwd)":/app \
  -v /app/node_modules \
  goals-react
```

```powershell [PowerShell]
docker run --rm --name goals-react -it -dp 3000:5173 `
  -v "${PWD}:/app" `
  -v /app/node_modules `
  goals-react
```

```bat [Command Prompt]
docker run --rm --name goals-react -it -dp 3000:5173 ^
  -v "%cd%:/app" ^
  -v /app/node_modules ^
  goals-react
```

:::

Edit a component and look at the page. **Nothing changes.**

## Why nothing happens

Two different Vite:

| Problem                                              | Symptom                                     | Fix                                                       |
| ---------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------- |
| Vite listens only on the container's own `localhost` | The page doesn't load at all                | `server.host: true` (already done in the earlier lecture) |
| File-change events don't cross the bind mount        | The page loads, but edits are never noticed | `server.watch.usePolling: true`                           |

Here the page loads, so we have the **second** problem. Vite relies on OS file-change events (inotify on Linux). Your files live on the **Windows** filesystem, and Docker mounts them into a Linux VM. Windows changes the file, but the notification often never reaches the container, so Vite never learns that anything changed.

## The fix: polling

Add the `watch` block to `vite.config.js`:

```js {15-17}
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],

  server: {
    host: true,
    port: 5173,
    watch: {
      usePolling: true,
    },
  },
});
```

Polling makes Vite check file timestamps on a timer instead of waiting for events, so it works regardless of what the filesystem reports.

Then start the container again. Because the bind mount supplies your host's files, the new `vite.config.js` is picked up without rebuilding, but the dev server must restart to read it:

```bash
docker stop goals-react
```

Run the same `docker run` command as before. (Rebuilding with `docker build -t goals-react .` is harmless, and it keeps the image's copy in sync.) Now edits show up in the browser.

## Polling vs. the WSL filesystem

Polling is the **easiest** fix, but not the best one.

### Why polling isn't ideal

- **It costs CPU all the time.** Vite re-checks files on an interval (every 100 ms by default), even when nothing changes. The cost grows with the number of watched files, and on a laptop that means heat, fans and battery.
- **It's slower to react.** Changes are noticed at the next poll, not instantly.
- **It's a workaround for a real mismatch.** Events are lost because the files and the watcher live on different operating systems.

You can soften it by raising the interval (`watch: { usePolling: true, interval: 300 }`), at the cost of slower reloads. Vite ignores `node_modules` by default, which keeps the file count down.

### The better route: keep the project inside WSL

If the project lives in the **Linux filesystem** of a WSL 2 distro (for example `~/projects/goals-app` inside Ubuntu), then the files, the Docker VM and the watcher all live on Linux. File events work natively, so you don't need polling (or nodemon's `-L`).

Roughly:

1. Install a WSL 2 distro and enable Docker Desktop's **WSL integration** for it (Settings, Resources, WSL integration).
2. Clone or copy the project **into the WSL filesystem**, not under `/mnt/c/...`. A project under `/mnt/c` is still on the Windows disk, so you get the same problem.
3. Work from the WSL terminal, and open the folder in VS Code with the **WSL** extension.
4. Run the same `docker run` commands there, with `$(pwd)` and no `cygpath` or `MSYS_NO_PATHCONV`, because WSL is a real Linux shell.

Benefits: instant file events, much faster file I/O (bind mounts from `/mnt/c` are slow, especially `npm install`), and no path-mangling issues.

Trade-offs: a one-time setup, you must remember where the project lives, and Windows tools see your files through `\\wsl$\...`.
