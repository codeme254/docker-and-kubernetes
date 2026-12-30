# Container to Container Communication

Third scenario: our app talks to **another container** (a MongoDB container).

## Step 1: Start a Mongo container

```bash
docker run -d --name mongodb mongo:5
```

You don't need the `mongo` image locally. `docker run` pulls it automatically if it's missing.

::: warning Already running from the last lecture?
If the `mongodb` container from the host lecture is still around, you'll get `The container name "/mongodb" is already in use`. Reuse it (`docker ps`), or remove it first with `docker rm -f mongodb`.
:::

## Step 2: Find the container's IP address

Every container gets its own IP address on Docker's default network. To find it, inspect the container:

```bash
docker container inspect mongodb
```

Look for the `IPAddress` key under `NetworkSettings` → `Networks` → `bridge`, for example `172.17.0.2`. To print only that value:

```bash
docker container inspect --format "{{.NetworkSettings.Networks.bridge.IPAddress}}" mongodb
```

## Step 3: Use that IP in the connection string

Use the IP address instead of `host.docker.internal`:

```js
mongoose.connect(
  "mongodb://172.17.0.2:27017/swfavorites",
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

Use **your** IP from step 2, since yours may differ.

## Step 4: Build and run

```bash
docker stop mongo-app
docker build -t mongo-app .
docker run --name mongo-app --rm -dp 3000:3000 mongo-app
```

Visit `http://localhost:3000/favorites`. It works. To see data, `POST` a favorite first (same JSON body as in the last lecture).

## Why do both `host.docker.internal` and the container's IP work?

It looks odd that two different addresses reach the same database. They are **two different routes to the same Mongo container**:

```text
Route A (last lecture): app container -> host.docker.internal:27017 -> host ─(published port -p)-> mongodb container
Route B (this lecture): app container -> 172.17.0.2:27017 ──────────────────────────────────────> mongodb container
```

- **Route A** goes out to the **host machine**, then comes back in through the port we **published** with `-p 27017:27017`. In the last lecture, the "database on the host" was actually this same container, which is why it worked.
- **Route B** goes **straight to the container** over Docker's network, using the container's own IP and the port Mongo listens on _inside_ it. It never touches the host.

::: tip Prove it yourself
Remove the published port and run the Mongo container again:

```bash
docker rm -f mongodb
docker run -d --name mongodb mongo:5
```

Route B (the container IP) still works, because publishing is only needed for traffic coming from **outside Docker**. Route A (`host.docker.internal`) now fails, because nothing is published on the host. This is a good habit: don't publish ports that only other containers need.
:::

::: info Container IPs on Docker Desktop
On Windows, container IPs like `172.17.0.2` live inside Docker's Linux VM. Other **containers** can reach them, but your Windows machine usually can't, so you can't browse to them directly. That's fine here, since only the app container needs to reach Mongo.
:::

## Why this isn't a good solution

It works, but it's fragile:

- **Manual lookup**: you must inspect every container and copy its IP.
- **IPs change**: Docker assigns them when the container starts. Remove and recreate the Mongo container, or start containers in a different order, and the IP may differ.
- **Rebuild on every change**: the IP is hard-coded in the code, so every change means rebuilding the image.

::: tip Slightly better: pass it at run time
If you use the `MONGODB_URL` variable from earlier, you at least avoid the rebuild:

```bash
docker run --name mongo-app --rm -dp 3000:3000 \
  -e MONGODB_URL=mongodb://172.17.0.2:27017/swfavorites \
  mongo-app
```

You still have to look up the IP every time, though.
:::

There's an easier and more reliable way to make containers talk to each other: **Docker networks**, which is what we look at next.
