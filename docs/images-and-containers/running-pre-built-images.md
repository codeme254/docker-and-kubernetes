# Running Pre-Built Images

There are two ways of getting an image:

- Using an existing/pre-built image (e.g., from Docker Hub)
- Creating your own custom image

In this section, we learn how to run a pre-built image.

## How to Run a Pre-Built Image

### Example 1: A Node Image

Start by **pulling** (downloading) the image from Docker Hub:

```bash
docker pull node
```

::: info No tag = `latest`
`docker pull node` is shorthand for `docker pull node:latest`. We'll cover tags later, but in real projects you should pin a specific tag (e.g. `node:20`), because `latest` changes over time and breaks the "same environment everywhere" promise.
:::

Run a container from the image:

```bash
docker run -it node
```

- `-i` (**interactive**): keeps STDIN open so you can type input into the container.
- `-t` (**TTY**): allocates a pseudo-terminal, giving you a proper terminal-like interface.

You'll land in the **Node.js REPL** (the `>` prompt). That's because the `node` image's default command is simply `node`. Try some JavaScript, then leave with `.exit` or `Ctrl+D`.

::: tip What if you run it without `-it`?
`docker run node` starts the container, but Node has no terminal to read from, so it exits immediately. You can confirm with `docker ps -a`: the container is listed with status `Exited`. This is a nice way to see that a container only lives as long as its main process.
:::

_More about these flags later. For now, understand that `docker pull [IMAGE]` downloads the image and `docker run [IMAGE]` creates and starts a container from it._

::: info Pulling first is optional
If the image isn't on your machine, `docker run` pulls it automatically. Running `docker pull` first just separates the download from the run, which is useful for learning. Also note that `docker pull` doesn't update an image you already have unless you run it again.
:::

### Example 2: An Nginx Image

Pull the image:

```bash
docker pull nginx
```

Run a container from it:

```bash
docker run -dp 8080:80 nginx
```

- `-d` (**detached**): runs the container in the background and gives your terminal back.
- `-p` (**publish**): maps a host port to a container port, in the format `HOST:CONTAINER`. Here, port **8080** on your machine maps to port **80** inside the container.

`-dp` is just `-d -p` combined. Short flags can be stacked, as long as the one that takes a value (`-p`) comes last.

Visit `http://localhost:8080` and you should see the "Welcome to nginx!" page.

::: warning Why we need `-p`
The container has its own isolated network, so nginx listening on port 80 _inside_ the container is not reachable from your machine until you publish the port. Without `-p`, `localhost:8080` gets you nothing.
:::

### Managing and cleaning up

The nginx container keeps running in the background until you stop it:

```bash
docker ps               # list running containers (note the auto-generated name and ID)
docker stop <name-or-id>
docker ps -a            # stopped containers still exist
docker rm <name-or-id>  # remove it
```

If you get an error like `port is already allocated`, something on your machine is already using 8080. Pick a different host port (e.g. `-p 8081:80`).
