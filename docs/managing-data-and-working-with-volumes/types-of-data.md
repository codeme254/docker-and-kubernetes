# Types of Data

Different kinds of data need different handling, and telling them apart explains the problems this module solves.

## 1. Application data (code + environment)

- Written and provided by **you**, the developer: source code, dependencies, runtime.
- Added to the image at **build time** (`COPY`, `RUN npm install`).
- **Fixed**: it can't change once the image is built (images are read-only).
- Stored in: the **image**.

## 2. Temporary app data (e.g. user input, session state, caches)

- Fetched or produced **in the running container**.
- Held in memory or in temporary files.
- Dynamic and changing, but we **don't care if we lose it**.
- Stored in: the container's **writable layer** (or memory), so it's lost when the container is **removed**.

## 3. Permanent app data (e.g. user accounts, database files, uploads)

- Fetched or produced **in the running container**.
- Must **not** be lost, even if the container is stopped, restarted, **removed or replaced** (for example, when you rebuild the image and start a new container).
- Stored in: **volumes** (or bind mounts), which live **outside** the container. Volumes are one of the key concepts of this module.

## Summary

| Type                                            | Example                 | Created    | Changes?       | Lives in                            | Survives container removal? |
| ----------------------------------------------- | ----------------------- | ---------- | -------------- | ----------------------------------- | --------------------------- |
| Application                                     | Code, dependencies      | Build time | No (read-only) | Image                               | Yes (it's the image)        |
| Temporary                                       | Session state, caches   | Runtime    | Yes            | Container's writable layer / memory | **No**                      |
| Permanent                                       | User accounts, DB files | Runtime    | Yes            | **Volume**                          | **Yes**                     |
| ──────────────────────────────────────────────┘ |

::: warning Stop is not the problem, removal is
Data in a container's writable layer **survives `docker stop` and `docker start`**. It's lost when the container is **removed** (`docker rm`, `--rm`) or replaced by a new one. Since containers are meant to be disposable (new image, new container), anything you care about can't live there.
:::

::: info Which type is it? It depends on your app
The categories describe how _you_ treat the data. User input could be temporary in one app (a search box) and permanent in another (a signup form). Ask: "Would it matter if this vanished the next time I replace the container?" If yes, it's permanent data and needs a volume.
:::
