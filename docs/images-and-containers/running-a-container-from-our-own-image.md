# Running a Container From Our Own Image

## Building the image

To build an image from our Dockerfile:

```bash
docker build [PATH_TO_BUILD_CONTEXT]
```

The path is the **build context**: the folder containing the `Dockerfile` and the files to copy. It is not the path to the Dockerfile itself. For example, from inside the project folder:

```bash
docker build .
```

::: info Dockerfile in a different place or with a different name?
Use `-f`: `docker build -f path/to/Dockerfile .`
:::

### Reading the build output

When the build succeeds, the last lines show the new image's ID. The format depends on the **builder** and Docker version:

```text
# Legacy builder (older Docker versions)
Successfully built [IMAGE_ID]

# BuildKit (the default in current Docker)
=> exporting to image
=> => writing image sha256:[IMAGE_ID]
=> => naming to [NAME]

# Newer Docker Desktop with the containerd image store
=> => naming to [NAME]@sha256:[IMAGE_ID]
=> => unpacking to [NAME]@sha256:[IMAGE_ID]
```

Take note of the image ID, you'll need it to run containers.

::: tip Lost the ID? Don't rebuild
Run `docker images` to list your images with their (short) IDs. An image built without a name shows `<none>` under REPOSITORY and TAG, which is why we're using the ID for now.
:::

::: tip You don't need the full ID
The full ID is a 64-character hash. You only need enough leading characters to be unambiguous (usually the first 5 or 6, and `docker images` shows 12).

Instead of: `09204a1cc593aad736c93904a78ae076b5e3fee194ee86439e164c406e537e56`
Use: `09204a1cc5`
:::

::: info Image names
Referring to images by ID is clumsy. You can give images names and tags with `-t`. More on this later.
:::

## Running a container from the built image

```bash
docker run [IMAGE_ID]
```

For example:

```bash
docker run 09204a1cc5
```

The command is valid, and the container **will start and the server will run**, but you won't be able to reach it from your browser.

Our app listens on port 80 _inside_ the container, and the container has its own isolated network. Nothing on your machine can reach that port until we **publish** it.

### Publishing a port with `-p`

`-p` (publish) maps a port on your **host** machine to a port inside the **container**:

```text
-p HOST_PORT:CONTAINER_PORT
```

Traffic sent to `HOST_PORT` on your machine is forwarded to `CONTAINER_PORT` in the container. The **container port** must match the port the app listens on (80 in our `server.js`). The **host port** is your choice, as long as nothing else on your machine is using it.

In our case:

```bash
docker run -p 3000:80 09204a1cc5
```

Visit `http://localhost:3000`.

### Stopping it

This container runs in the **foreground**, so your terminal is occupied by it. Press `Ctrl+C` to stop it. If that doesn't work (a known quirk with Node as the main process), open a second terminal:

```bash
docker ps                  # find the container
docker stop <name-or-id>
```

Or run it detached with `-d`, as in the nginx example: `docker run -d -p 3000:80 09204a1cc5`.

::: warning Changed your code? Rebuild.
An image is a **snapshot** of your code at build time. If you edit `server.js`, the running container won't change. You need to run `docker build .` again, get a new image, and start a new container from it.
:::
