# Docker Networks

A **Docker network** lets containers talk to each other **by name**. Containers attached to the same network can reach each other without IP addresses, and without publishing any ports between them.

You attach a container to a network with the `--network` option of `docker run`. The network name is any name of your choice.

## Step 1: Create a network

Unlike volumes, a network is **not created automatically** when you use it. Running a container with `--network some-name` fails if that network doesn't exist yet. Create it first:

```bash
docker network create mongo-app-net
```

List your networks:

```bash
docker network ls
```

You'll see a few built-in ones (`bridge`, `host`, `none`) plus yours. By default, `docker network create` makes a **bridge** network, which is what we want.

To see details, including which containers are attached and their IPs:

```bash
docker network inspect mongo-app-net
```

## Step 2: Run the Mongo container on the network

```bash
docker run -d --rm --name mongodb --network mongo-app-net mongo:5
```

::: info No `-p` needed for Mongo
We dropped `-p 27017:27017` on purpose. Publishing is only for traffic from **outside Docker** (your browser, Postman, your host). Containers on the same network reach each other directly on the container's own port.
:::

If the `mongodb` container from the last lecture is still around, remove it first:

```bash
docker rm -f mongodb
```

::: warning With `--rm`, the data goes too
Once this Mongo container is removed, your saved favorites are lost. For data you care about, add a named volume (previous module): `-v mongo-data:/data/db`. That's where the `mongo` image stores its data.
:::

## Step 3: Point the app at the container name

Within a shared network, Docker has a built-in DNS service. A container's **name** resolves to its current IP address. Our Mongo container is called `mongodb`, so we use that as the host name:

```js
mongoose.connect(
  "mongodb://mongodb:27017/swfavorites",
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

Rebuild the image, remove the old app container, and run a new one on the network:

```bash
docker stop mongo-app
docker build -t mongo-app .
docker run -d --rm --name mongo-app -p 3000:3000 --network mongo-app-net mongo-app
```

Notice that only the app publishes a port (`-p 3000:3000`), because we reach it from our browser. Visit `http://localhost:3000/favorites`, `POST` a favorite, and `GET` it back.

::: tip No rebuild needed: use the variable
With the `MONGODB_URL` variable from earlier, the container name goes in at run time:

::: code-group

```bash [Git Bash / WSL / macOS / Linux]
docker run -d --rm --name mongo-app -p 3000:3000 \
  --network mongo-app-net \
  -e MONGODB_URL=mongodb://mongodb:27017/swfavorites \
  mongo-app
```

```powershell [PowerShell]
docker run -d --rm --name mongo-app -p 3000:3000 `
  --network mongo-app-net `
  -e MONGODB_URL=mongodb://mongodb:27017/swfavorites `
  mongo-app
```

:::

## Why this is better than the IP address

|                               | Container IP                  | Container name on a network |
| ----------------------------- | ----------------------------- | --------------------------- |
| Lookup needed                 | Yes, with `inspect` each time | No                          |
| Survives container recreation | No, the IP can change         | **Yes**, the name stays     |
| Hard-coded in the image       | A fragile value               | A stable name               |

## What about the other two scenarios?

On a network, they still behave the same way:

- **Container → WWW**: still works with no setup.
- **Container → host**: still `host.docker.internal`.
- **Container → container**: use the **name**, on a **shared network**.

## Things to know

::: warning Names only resolve on user-defined networks
Name-based DNS works on networks **you create**. It does **not** work on Docker's default `bridge` network, which is where containers land when you don't pass `--network`. That's the classic cause of "it can't find my database".
:::

- **Both containers must be on the same network.** Two containers on different networks can't see each other by name.
- **Already-running container?** Attach it without restarting: `docker network connect mongo-app-net mongodb`. A container can be on several networks, and `docker network disconnect` reverses it.
- **No more `--link`.** It was the old way of doing this, and it's deprecated. Use networks.
- **Check name resolution** from inside the app container:

  ```bash
  docker exec mongo-app node -e "require('dns').lookup('mongodb', console.log)"
  ```

  It should print an IP address. If it fails, the containers aren't on the same network.

## Cleanup

```bash
docker network rm mongo-app-net     # fails while containers are still attached
docker network prune                # remove all unused networks
```

Stop or remove the containers first, then the network.

## Summary

```bash
docker network create NAME                 # create (required before use)
docker network ls                          # list
docker network inspect NAME                # details + attached containers
docker run --network NAME ...              # attach at start
docker network connect NAME CONTAINER      # attach a running container
docker network rm NAME                     # remove
```
