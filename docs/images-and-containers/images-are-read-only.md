# Images Are Read-Only

Once an image is built, it is **locked**: a read-only snapshot of your code and dependencies _at build time_.

- Editing your local files does **not** change an existing image.
- To pick up changes, you must **rebuild**, and the result is a **brand new image** (the old one stays until you remove it).
- A running container started from the old image keeps running the old code.

```text
edit code → docker build → new image → new container
```

::: tip Rebuilds are not as expensive as they sound
The build doesn't redo everything every time. Docker builds images in **layers** and reuses the ones that haven't changed (the layer cache). That's what we look at next.
:::

<!-- ::: info Dev workflow: do we really rebuild on every change?
Usually not. During development you typically **mount your source folder into the container** (a *bind mount*) so edits show up instantly, and you rebuild only when something baked into the image changes (the `Dockerfile`, or dependencies in `package.json`). For production and CI, you do build an immutable image, which is the point: what you tested is exactly what you ship. The course will likely cover volumes and bind mounts later.
::: -->
