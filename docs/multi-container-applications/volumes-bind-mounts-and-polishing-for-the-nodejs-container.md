# Volumes, Bind Mounts and Polishing for the Node.js Container

For the backend, we want two things:

- **Persistent logs**: the log files must survive container removal.
- **Live source code updates**: when we edit code in our project folder, the running container picks it up.

## The three mounts

Stop the current backend container first:

```bash
docker stop goals-node
```

We add three mounts:

| Purpose                    | Type             | Flag                                               |
| -------------------------- | ---------------- | -------------------------------------------------- |
| Log files (permanent data) | Named volume     | `-v logs:/app/logs`                                |
| Live source code           | Bind mount       | `-v "$(pwd)":/app` (run from the `backend` folder) |
| Node modules               | Anonymous volume | `-v /app/node_modules`                             |

As in the bind mounts lecture, the **more specific container path wins**. `/app/logs` and `/app/node_modules` are mounted on top of the `/app` bind mount, so the logs go to the volume and the image's `node_modules` stays visible.

## Nodemon: restarting on file changes

Node loads `app.js` once at startup, so a bind mount alone isn't enough. We need `nodemon` to watch the files and restart the app. Update `package.json`:

```json {7,16-18}
{
  "name": "backend",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "start": "nodemon app.js"
  },
  "license": "ISC",
  "dependencies": {
    "body-parser": "^1.19.0",
    "express": "^4.17.1",
    "mongoose": "^5.10.3",
    "morgan": "^1.10.0"
  },
  "devDependencies": {
    "nodemon": "^2.0.4"
  }
}
```

Then make the Dockerfile run the start script:

```dockerfile {13}
FROM node:24-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 80

CMD ["npm", "start"]
```

`npm install` also installs `devDependencies`, so nodemon is in the image. Rebuild:

```bash
docker build -t goals-node .
```

::: tip Dev vs. production
Nodemon is a development tool. For production, you'd run `node app.js` and install without dev dependencies (`npm ci --omit=dev`). A common pattern is two scripts: `"start": "node app.js"` and `"dev": "nodemon app.js"`, with the Dockerfile choosing one.
:::

## Run the container

::: code-group

```bash [Git Bash / MSYS2]
MSYS_NO_PATHCONV=1 docker run --rm -d --name goals-node \
  -p 80:80 \
  --network goals-net \
  -v logs:/app/logs \
  -v "$(cygpath -m "$(pwd)")":/app \
  -v /app/node_modules \
  goals-node
```

```powershell [PowerShell]
docker run --rm -d --name goals-node `
  -p 80:80 `
  --network goals-net `
  -v logs:/app/logs `
  -v "${PWD}:/app" `
  -v /app/node_modules `
  goals-node
```

```bat [Command Prompt]
docker run --rm -d --name goals-node ^
  -p 80:80 ^
  --network goals-net ^
  -v logs:/app/logs ^
  -v "%cd%:/app" ^
  -v /app/node_modules ^
  goals-node
```

:::

Run it from inside the `backend` folder. Read the output with:

```bash
docker logs -f goals-node
```

You should see something like:

```text
[nodemon] 2.0.22
[nodemon] to restart at any time, enter `rs`
[nodemon] watching path(s): *.*
[nodemon] watching extensions: js,mjs,json
[nodemon] starting `node app.js`
CONNECTED TO MONGODB
```

### Test the live update

Change `CONNECTED TO MONGODB` to `CONNECTED TO MONGODB!!` in `app.js` and save. With live updates working, the logs show `[nodemon] restarting due to changes...` and the new message.

::: warning On Windows, file changes may not be detected
If nothing happens, enable nodemon's **legacy watch** (polling) mode by adding `-L`:

```json
"scripts": {
  "start": "nodemon -L app.js"
}
```

Rebuild the image afterwards, since `package.json` is baked into it. Polling uses a bit more CPU, which is fine for development. See the explanation below.
:::

## Environment variables for the username and password

Right now the MongoDB credentials are hard-coded in `app.js`. That puts them in the image and in Git. Let's move them out.

### 1. Read them from the environment

```js
const {
  MONGODB_USERNAME,
  MONGODB_PASSWORD,
  MONGODB_HOST = "mongodb",
  MONGODB_NAME = "course-goals",
} = process.env;

if (!MONGODB_USERNAME || !MONGODB_PASSWORD) {
  console.error("MONGODB_USERNAME and MONGODB_PASSWORD must be set");
  process.exit(1);
}

const credentials = `${encodeURIComponent(MONGODB_USERNAME)}:${encodeURIComponent(MONGODB_PASSWORD)}`;
const mongoUrl = `mongodb://${credentials}@${MONGODB_HOST}:27017/${MONGODB_NAME}?authSource=admin`;

mongoose.connect(
  mongoUrl,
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

- **No default for the secrets.** If they're missing, the app stops with a clear message instead of quietly using a known password.
- **Defaults are fine for non-secret settings** (host and database name).
- **`encodeURIComponent`** keeps special characters in a password (`@`, `:`, `/`, `#`) from breaking the connection string.

### 2. Keep the values in an env file

File: `backend/.env`

```text
MONGODB_USERNAME=admin
MONGODB_PASSWORD=change-me
```

File: `mongo.env` (for the database container; the image uses different variable names)

```text
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=change-me
```

The values must match. Remember the rule from earlier: Mongo only applies these on an **empty** data volume. Our existing `data` volume already has `admin` / `1234`, so either keep those values or delete the volume (and its data) to start fresh.

Add the env files to `.gitignore` and `.dockerignore`, and commit a `.env.example` with fake values instead:

```text
.env
mongo.env
```

### 3. Supply them at run time

Add `--env-file .env` to the backend's `docker run` command (same mounts as above):

```bash
MSYS_NO_PATHCONV=1 docker run --rm -d --name goals-node \
  -p 80:80 \
  --network goals-net \
  --env-file .env \
  -v logs:/app/logs \
  -v "$(cygpath -m "$(pwd)")":/app \
  -v /app/node_modules \
  goals-node
```

And for Mongo:

```bash
docker run --rm -d --name mongodb \
  --network goals-net \
  --env-file ../mongo.env \
  -v data:/data/db \
  mongo:5
```

### 4. Declare only the non-secret defaults in the Dockerfile

```dockerfile
ENV MONGODB_HOST=mongodb \
    MONGODB_NAME=course-goals
```

This documents what the app expects and sets safe defaults. You can still override them with `-e` or `--env-file`.
