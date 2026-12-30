# Dockerizing the Node App

## The Dockerfile

```dockerfile
FROM node:24-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 80

CMD ["node", "app.js"]
```

Dependencies are installed before the rest of the code is copied, so the `npm install` layer stays cached when only source files change (the layers lecture).

## Add a `.dockerignore`

Create it **before building**, especially if you ran `npm install` in the last lecture. Otherwise your Windows `node_modules` gets copied into the image.

File: `.dockerignore`

```text
node_modules
```

## Build and run

```bash
docker build -t goals-node .
docker run --name goals-backend --rm -p 80:80 goals-node
```

Make sure the `mongodb` container from the last lecture is still running (`docker ps`).

::: warning Port 80 already in use on Windows?
Host port 80 is often taken (IIS, a local web server, or other software on a work machine). If you get `port is already allocated` or a permission error, something is using it. You can map another host port (`-p 8080:80`), but then the frontend must call `localhost:8080` instead.
:::

## It can't reach the database

The container can't connect to MongoDB. The relevant code in `app.js`:

```js
mongoose.connect(
  "mongodb://localhost:27017/course-goals",
  {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  },
  (err) => {
    if (err) {
      console.error("FAILED TO CONNECT TO MONGODB");
      console.error(err);
    } else {
      console.log("CONNECTED TO MONGODB");
      app.listen(80);
    }
  },
);
```

You'll see `FAILED TO CONNECT TO MONGODB` in the output (it can take a few seconds, since the driver retries first). Because `app.listen(80)` only runs after a successful connection, the app never starts serving. Depending on the setup, the container may then exit. Read the output, or `docker logs goals-backend` if you ran it detached.

**Why:** inside the backend container, `localhost` means **the backend container itself**, and nothing is listening on 27017 there.

## The fix: `host.docker.internal`

The Mongo container's port is **published on our host machine**, so we can reach it through the host. As we learned in the networking module, `host.docker.internal` is the host's address as seen from inside a container:

```js
mongoose.connect(
  "mongodb://host.docker.internal:27017/course-goals",
  {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  },
  (err) => {
    if (err) {
      console.error("FAILED TO CONNECT TO MONGODB");
      console.error(err);
    } else {
      console.log("CONNECTED TO MONGODB");
      app.listen(80);
    }
  },
);
```

The code is baked into the image, so **rebuild and start a new container**:

```bash
docker stop goals-backend
docker build -t goals-node .
docker run --name goals-backend --rm -p 80:80 goals-node
```

You should now see `CONNECTED TO MONGODB`. (Add `-d` and use `docker logs goals-backend` if you want your terminal back.)

::: info This is the "container to host" route
It works because the database's port is published on the host, and the backend reaches it through the host. It's a stepping stone. The container-to-container version (a shared network and the container name) comes in the next lectures, and it won't need a published database port at all.
:::

## Try the frontend (optional)

With the backend and database running, start the frontend on your machine (not in Docker yet):

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`) and add some goals. They're saved to the database.

::: tip Why `-p 80:80` matters
The React code runs **in your browser**, so it calls the backend at `http://localhost/...` (port 80 on your machine). That only reaches the container because we published port 80. The browser knows nothing about Docker names or networks.
:::
