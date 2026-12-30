# Adding Data Persistence to MongoDB With Volumes

So far, our goals disappear whenever the Mongo container is removed. Let's make sure the data survives.

## Find where Mongo stores its data

To mount a volume, we first need to know **which path inside the container** holds the data. Check the image's documentation on Docker Hub: [Where to store data](https://hub.docker.com/_/mongo#where-to-store-data). Mongo stores its database files in `/data/db`.

::: tip Reading the image docs is a core skill
Official images document their data paths, environment variables and ports. Check them before writing a `docker run` command.
:::

## Mount a named volume

Stop the current container (`--rm` removes it):

```bash
docker stop mongodb
```

Start a new one on `goals-net`, with a named volume (any name works, we use `data`):

```bash
docker run --rm --name mongodb -d -v data:/data/db --network goals-net mongo:5
```

Restart the backend if it was already running, since it connects to Mongo at startup (`docker restart goals-node`). Then add a goal in the frontend, for example `Learn Docker`.

### Test that it persists

```bash
docker stop mongodb
docker ps -a            # mongodb is gone, --rm removed it
docker volume ls        # but the "data" volume is still there
```

Start a new container with the **same volume**:

```bash
docker run --rm --name mongodb -d -v data:/data/db --network goals-net mongo:5
```

Restart the backend again, reload the frontend, and `Learn Docker` is still there.

::: info Why only `/data/db`?
The `mongo` image also declares `/data/configdb` as a volume. Without your own mount there, Docker creates an anonymous volume for it, and `--rm` deletes it with the container. That's fine for us, since the goals live in `/data/db`.
:::

## Security: require a username and password

Right now anyone on the network can read and write the database. The `mongo` image supports two environment variables (see [Authentication](https://hub.docker.com/_/mongo#authentication) in the docs):

- `MONGO_INITDB_ROOT_USERNAME`
- `MONGO_INITDB_ROOT_PASSWORD`

When both are set, Mongo creates that root user the first time it starts, and from then on **requires authentication**.

::: warning They only apply to an empty data directory
These variables are used **only when Mongo initializes a new, empty database**. If you reuse an existing volume, Mongo keeps its existing users (or lack of them) and ignores the variables. Our `data` volume was created **without** credentials, so it won't pick them up.

If authentication "isn't working" after you set these, an old volume is almost always the reason.
:::

### Step 1: Start fresh

Stop the container, then delete the old volume:

```bash
docker stop mongodb
docker volume rm data
```

Deleting the volume **permanently deletes your goals**. That's fine for this demo.

### Step 2: Start Mongo with credentials

```bash
docker run --rm --name mongodb -d -v data:/data/db --network goals-net -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=1234 mongo:5
```

### Step 3: Update the backend's connection string

With authentication on, the backend must log in, or the frontend's requests fail. MongoDB accepts credentials in the connection string:

```text
mongodb://USERNAME:PASSWORD@HOST:PORT/DATABASE?authSource=admin
```

`authSource=admin` is needed because the root user is created in Mongo's `admin` database, while our data lives in `course-goals`.

```js
mongoose.connect(
  // username and password added
  "mongodb://admin:1234@mongodb:27017/course-goals?authSource=admin",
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

Stop the backend, rebuild, and start a new container:

```bash
docker stop goals-node
docker build -t goals-node .
docker run --rm --name goals-node --network goals-net -dp 80:80 goals-node
```

Check `docker logs goals-node` for `CONNECTED TO MONGODB`, then add a goal in the frontend.

<!-- ### Verify authentication is really on

```bash
docker exec mongodb mongosh --quiet --eval "db.getSiblingDB('course-goals').goals.find().toArray()"
```

This should fail with an `Unauthorized` / `requires authentication` error. Authenticated, it works:

```bash
docker exec mongodb mongosh -u admin -p 1234 --authenticationDatabase admin --quiet --eval "db.getSiblingDB('course-goals').getCollectionNames()"
``` -->

(The collection name depends on your model, so adjust it if needed. If `mongosh` isn't found, your image tag may be too old.)

## Keep secrets out of your code

::: warning Keep secrets out of your code
We hard-coded the username and password for simplicity. **Don't do this in real projects.** The password ends up in the image (anyone who can pull it can read it), and in Git.

Use environment variables, or a secrets manager in production.
:::

A better version of the connection string reads the credentials at run time:

```js
const { MONGODB_USERNAME, MONGODB_PASSWORD } = process.env;

mongoose.connect(
  `mongodb://${MONGODB_USERNAME}:${MONGODB_PASSWORD}@mongodb:27017/course-goals?authSource=admin`,
  // ...same options and callback
);
```

```bash
docker run --rm --name goals-node --network goals-net -dp 80:80 -e MONGODB_USERNAME=admin -e MONGODB_PASSWORD=1234 goals-node
```

Notes on this:

- If the password has special characters (`@`, `:`, `/`, `#`), **URL-encode** it in the connection string, or the connection fails with a confusing error.
- Typing passwords in `-e` keeps them out of the image, but they're still visible in your shell history and in `docker inspect`. Prefer `--env-file` with a `.env` that's in `.gitignore` and `.dockerignore`.
- `admin` / `1234` is fine for learning only. Use a strong password anywhere real data lives.

::: info Defense in depth
The database is already unreachable from outside Docker, since we removed its published port. Authentication adds a second layer: even another container on `goals-net` can't use it without credentials.
:::

## Summary

| Goal                                    | How                                                            |
| --------------------------------------- | -------------------------------------------------------------- |
| Keep data after container removal       | Named volume on the image's data path: `-v data:/data/db`      |
| Require a login                         | `MONGO_INITDB_ROOT_USERNAME` and `MONGO_INITDB_ROOT_PASSWORD`  |
| Backend logs in                         | Credentials in the connection string, plus `?authSource=admin` |
| Changed credentials but nothing happens | The volume is already initialized, so delete it (and its data) |
