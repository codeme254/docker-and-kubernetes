# Building the Demo

Use the following `Dockerfile` to dockerize the app (if you haven't already):

```dockerfile
FROM node:24-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

# Documentation only: EXPOSE does not publish the port (that's what -p does)
EXPOSE 80

CMD ["node", "server.js"]
```

## Build and run

Build the image:

```bash
docker build -t feedback-app:1 .
```

Start a container from it:

```bash
docker run --rm --name feedback-app -dp 3000:80 feedback-app:1
```

- `--rm`: remove the container automatically when it stops
- `--name`: so we can refer to it without IDs
- `-dp 3000:80`: detached, with host port 3000 mapped to container port 80

Visit [http://localhost:3000](http://localhost:3000) and you should see the app.

::: tip Test the application
Submit some feedback. The **title** becomes the file name, and the **document text** becomes the file content.

For this example, use `hello` as the title and `Hello World!` as the text, then visit [http://localhost:3000/feedback/hello.txt](http://localhost:3000/feedback/hello.txt).

To look inside the running container's filesystem:

```bash
docker exec -it feedback-app sh
```

Then `ls feedback` shows your file (type `exit` to leave). To check without opening a shell:

```bash
docker exec feedback-app ls feedback
```

:::

## Understanding the problem

Remove the container. Because it's **running**, `docker rm feedback-app` would fail with an error about removing a running container. Since we used `--rm`, stopping it is enough, because Docker deletes it for us:

```bash
docker stop feedback-app
docker ps -a        # confirm it's gone
```

Now start a **new** container from the same image:

```bash
docker run --rm --name feedback-app -dp 3000:80 feedback-app:1
```

Visit [http://localhost:3000/feedback/hello.txt](http://localhost:3000/feedback/hello.txt) again. You get `Cannot GET /feedback/hello.txt`. The file is gone, because it lived in the old container's writable layer, and the new container starts fresh from the image.

We don't want to lose these feedback files when the container is removed. This is our **permanent data**.

Let's look at how **volumes** fix this.

::: info Stopping alone wouldn't lose it
Without `--rm`, `docker stop` followed by `docker start` would keep `hello.txt`, as we saw in the last lecture. It's **removal** (or replacing the container) that deletes it.
:::
