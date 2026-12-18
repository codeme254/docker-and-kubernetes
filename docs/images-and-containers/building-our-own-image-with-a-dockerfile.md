# Building Our Own Image With a Dockerfile

In this hands-on, we are going to **dockerize a Node app**.

Start by copying the following files.

File: `goals-app/server.js`

<<< @../../examples/goals-app/server.js{js}

File: `goals-app/package.json`

<<< @../../examples/goals-app/package.json{json}

File: `goals-app/public/styles.css`

<<< @../../examples/goals-app/public/styles.css{css}

## Running the app without Docker (for comparison)

To run this Node application directly on your machine, we would need to:

1. Install Node.js from nodejs.org
2. Open a terminal in the project folder and run `npm install`
3. Run `node server.js`. This starts the server on the specified port, and you can then visit the app in the browser.

::: tip The point of Docker
With a Dockerfile, none of this has to be installed on the machine. Node, the dependencies and the start command all live in the image, which solves the "different environments" problems from chapter 1.
:::

## Building our own image

To build a custom image, go to the folder that contains the code and create a file named exactly `Dockerfile` (capital D, **no extension**).

For the best editor support, install Microsoft's Docker extension in VS Code (in recent versions it may be listed as **Container Tools**).

![VS Docker Extension](/docker-extension.png)

The `Dockerfile` contains the **instructions** Docker executes when we **build** our image.

### `FROM`: choose a base image

`FROM` builds our image **on top of another image**, which is what you'll do most of the time. The base typically provides an OS layer, a runtime (here, Node), and common tools. Starting from scratch is possible, but rare.

```dockerfile
FROM node:24
```

Here we start from the official `node` image, with the tag `24` pinning the Node version to 24, now everyone running this application from our image will be using node version 24.

### `COPY`: put our code into the image

`COPY` tells Docker which files from our machine go into the image. It takes the **source** first and the **destination** second.

```dockerfile
FROM node:24

COPY . /app
```

- **Source (`.`)**: a path on our machine, relative to the build context (the folder containing the `Dockerfile`). `.` means "everything in this folder".
- **Destination (`/app`)**: a path **inside the image**. Every image/container has its own filesystem, separate from ours. Instead of dumping our files in the root `/`, we put them in `/app`. Docker creates the folder if it doesn't exist.

### `RUN`: execute a command at build time

`RUN` executes a command **while the image is being built**. We use it to install the dependencies:

```dockerfile
FROM node:24

COPY . /app

RUN npm install
```

**This version is broken.** By default, commands run in the container's root directory (`/`), but our files are in `/app`. So `npm install` can't find `package.json` and fails.

### `WORKDIR`: set the working directory

`WORKDIR /app` sets `/app` as the working directory. All following instructions (`COPY`, `RUN`, `CMD`) run **relative to it**. If the folder doesn't exist, Docker creates it.

```dockerfile
FROM node:24

WORKDIR /app

COPY . /app

RUN npm install
```

Since Docker now knows the working directory is `/app`, **we don't need to repeat it in `COPY`**. A relative destination is resolved against `WORKDIR`, so these two lines are equivalent:

```dockerfile
COPY . /app    # explicit destination
COPY . .       # destination "." = the WORKDIR, i.e. /app
```

::: info Which one to use?
Both work. `COPY . .` is the common idiom once `WORKDIR` is set. Writing `/app` explicitly is also fine and can read more clearly while you're learning. Pick one and stay consistent.
:::

### `CMD`: what to run when a container starts

The final step is starting the server with `node server.js`. You might be tempted to use `RUN`, but that wouldn't work as intended:

- `RUN` executes at **image build time**, and its result is baked into the image. A server started there would just block the build.
- `CMD` defines the default command that runs when a **container is started** from the image.

```dockerfile
FROM node:24

WORKDIR /app

COPY . .

RUN npm install

CMD ["node", "server.js"]
```

The array form (`["node", "server.js"]`) is called the **exec form** and is the recommended syntax.

::: tip Build time vs run time

| Instruction | When it runs                             |
| ----------- | ---------------------------------------- |
| `RUN`       | While **building the image** (once)      |
| `CMD`       | When a **container starts** (every time) |
| :::         |

## Our complete Dockerfile

```dockerfile
FROM node:24

WORKDIR /app

COPY . .

RUN npm install

CMD ["node", "server.js"]
```

::: warning Don't copy your local `node_modules`
If you ran `npm install` on your Windows machine, a `node_modules` folder now exists next to the `Dockerfile`, and `COPY . .` will copy it into the image, overwriting or mixing with the Linux dependencies. Some packages contain OS-specific binaries, so this can break the app. The fix is a `.dockerignore` file (same folder as the `Dockerfile`) with:

```text
node_modules
```

:::

Now we have a Dockerfile with all the setup instructions for our image. Next, we'll see how to use it to **build an image** and **run a container** from it.
