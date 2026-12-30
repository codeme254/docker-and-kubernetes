# Container to Host Communication

Second scenario: our app talks to a service running on **our host machine** (here, a MongoDB on port 27017).

## Step 1: Get a "host" database running

You don't need to install MongoDB on Windows. Run Mongo in a container with its port **published**, so it's reachable on the host at `localhost:27017`:

```bash
docker run -d --name mongodb -p 27017:27017 mongo:5
```

From the app's point of view, this is a database running on the host machine. Pin the tag (`mongo:5`) because our Mongoose 5 driver is old and may not get along with the newest server releases.

::: tip Port already in use?
If you get `port is already allocated`, something on your machine is already using 27017, such as a locally installed MongoDB. Stop it, or publish a different host port (`-p 27018:27017`) and use that port in the connection string below.
:::

## Step 2: Restore the database connection

Restore the Mongo connection in `app.js` (undo the temporary changes from the WWW lecture):

```js
mongoose.connect(
  "mongodb://localhost:27017/swfavorites",
  { useNewUrlParser: true },
  (err) => {
    if (err) {
      console.log(err);
    } else {
      app.listen(3000);
    }
  },
);
```

This callback form works because we're on Mongoose 5 (`^5.10.3`).

## Step 3: See it fail first

Build and run the app as-is:

```bash
docker build -t mongo-app .
docker run --name mongo-app --rm -dp 3000:3000 mongo-app
```

Now visit `http://localhost:3000/movies`. Nothing responds. Check the logs:

```bash
docker logs mongo-app
```

You'll see a connection error (something like `MongoNetworkError: failed to connect to server [localhost:27017]`, or `ECONNREFUSED`).

**Why:** inside a container, `localhost` means **the container itself**, not your machine. Nothing listens on 27017 in the app container, so the connection is refused. And since `app.listen(3000)` only runs after a successful connection, the app never starts serving, so even `/movies` is dead.

## Step 4: Use `host.docker.internal`

Docker provides a special hostname that **resolves to the host machine's IP address, as seen from inside the container**: `host.docker.internal`.

Use it instead of `localhost`:

```js
mongoose.connect(
  "mongodb://host.docker.internal:27017/swfavorites",
  { useNewUrlParser: true },
  (err) => {
    if (err) {
      console.log(err);
    } else {
      app.listen(3000);
    }
  },
);
```

Rebuild, since the code is baked into the image, and start a new container:

```bash
docker stop mongo-app
docker build -t mongo-app .
docker run --name mongo-app -dp 3000:3000 mongo-app
```

## Step 5: Test it

Send a `POST` to `http://localhost:3000/favorites` with Postman (or `curl`), using this JSON body:

```json
{
  "name": "A New Hope",
  "type": "movie",
  "url": "https://swapi.dev/api/films/1/"
}
```

Then `GET http://localhost:3000/favorites` should return it. Our container now talks to a service on the host.

## Takeaway

For **container → host** communication, replace `localhost` with `host.docker.internal`.

::: warning Platform differences

- **Docker Desktop (Windows and macOS)**: `host.docker.internal` works out of the box.
- **Docker Engine on Linux**: it is **not** defined by default. Add it when running the container:

  ```bash
  docker run --add-host=host.docker.internal:host-gateway ...
  ```

:::

## Better: don't hard-code the host in the code

Editing and rebuilding for every scenario is clumsy, you could use an environment variable:

```js
const MONGODB_URL =
  process.env.MONGODB_URL || "mongodb://localhost:27017/swfavorites";
```

you can change the target at run time, with no rebuild:

::: code-group

```bash [Git Bash / WSL / macOS / Linux]
docker run --name mongo-app --rm -dp 3000:3000 \
  -e MONGODB_URL=mongodb://host.docker.internal:27017/swfavorites \
  mongo-app
```

```powershell [PowerShell]
docker run --name mongo-app --rm -dp 3000:3000 `
  -e MONGODB_URL=mongodb://host.docker.internal:27017/swfavorites `
  mongo-app
```

:::

## Debugging: does the name resolve?

```bash
docker exec mongo-app node -e "require('dns').lookup('host.docker.internal', console.log)"
```

It should print an IP address. If it errors, the name isn't defined (the Linux case above). If it resolves but the connection still fails, check that the Mongo container is running (`docker ps`) and that port 27017 is published.
