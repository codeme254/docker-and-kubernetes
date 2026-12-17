# Understanding Image Layers

Images are **layer-based**. Each instruction in the `Dockerfile` that changes the filesystem (`COPY`, `RUN`, etc.) produces a **layer**, and the image is those layers stacked on top of each other.

When you rebuild, Docker checks each instruction in order against its **cache**:

- If an instruction and its inputs are unchanged, Docker **reuses** the cached layer.
- Once one instruction changes, **that layer and every layer after it are rebuilt**, even if the later instructions themselves didn't change.

```text
FROM node:24          ← cached
WORKDIR /app          ← cached
COPY . .              ← changed (server.js was edited) → rebuilt
RUN npm install       ← rebuilt (comes after a changed layer)
CMD [...]             ← rebuilt
```

## See it in action

Edit `server.js` and run `docker build .` again. In the build output, steps that were reused are marked `CACHED`:

```text
=> CACHED [2/4] WORKDIR /app
=> [3/4] COPY . .
=> [4/4] RUN npm install
```

The build is quick because the base image doesn't have to be downloaded again and the steps before `COPY` are reused. But notice that `npm install` **still re-ran**, which is the problem we fix next.

::: info How does Docker decide a layer is unchanged?

- For `RUN`, it compares the instruction text and the layer before it. (So `RUN npm install` is _not_ re-run just because newer package versions exist on the registry. Use `docker build --no-cache .` to force a full rebuild.)
- For `COPY`, it compares the **contents** of the files being copied (checksums), not just the filenames.
  :::

## A chance for optimization

With the current Dockerfile, any change to _any_ file (even a one-line edit in `server.js`) invalidates `COPY . .`, which means `RUN npm install` runs again every time, even though the dependencies didn't change.

Since we know how layers work, we can reorder the Dockerfile:

1. Copy **only `package.json`** first
2. Run `npm install`
3. Copy the **rest of the code**

```dockerfile
FROM node:24

WORKDIR /app

COPY package.json .

RUN npm install

COPY . .

CMD ["node", "server.js"]
```

Now, if you only change source files (like `server.js`), the `COPY package.json .` and `RUN npm install` layers are **cached**, and only `COPY . .` onwards is rebuilt. `npm install` only re-runs when `package.json` itself changes.

::: tip The rule of thumb
Order instructions from **least frequently changing** to **most frequently changing**. Dependencies change rarely, and your code changes constantly, so dependencies go first.
:::

::: tip Common real-world version
Projects usually copy the lockfile too, and install from it for reproducible builds:

```dockerfile
COPY package*.json ./
RUN npm ci
```

`package*.json` matches both `package.json` and `package-lock.json`. `npm ci` installs exactly what the lockfile says (it requires a lockfile, so only use it if your project has one).
:::

## Inspecting layers

```bash
docker history <image-name-or-id>
```

This lists each layer with the instruction that created it and its size. Layers are **read-only and shared**: two images built from the same base reuse the same layers on disk.
