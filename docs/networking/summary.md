# Module Summary: Networking, Cross-Container Communication (Cheat Sheet)

## The big idea

A container is an isolated machine with its own network. Inside a container, **`localhost` means the container itself**, never your host and never another container.

The module covered three scenarios:

| Scenario                     | Works out of the box?  | What to use                                                   |
| ---------------------------- | ---------------------- | ------------------------------------------------------------- |
| **Container → WWW**          | **Yes**                | Nothing, use the normal URL                                   |
| **Container → host machine** | Needs a special name   | `host.docker.internal` instead of `localhost`                 |
| **Container → container**    | Needs a shared network | The **container name** as hostname, on a user-defined network |

## Publishing ports vs. networking

- **`-p HOST:CONTAINER`** is for traffic coming **from outside Docker** (your browser, Postman, your host).
- **Outbound traffic** (container to internet) needs nothing. It is routed through the host, like a device behind a home router.
- **Container to container** traffic on the same network needs **no `-p`**. Publish only what you need to reach from outside.

## Scenario 1: Container → WWW

- No configuration needed.
- If it fails, check from the outside in:
  1. Is the API itself up? Try it in your browser.
  2. Does the container run your latest code (rebuilt image, new container)?
  3. Is the app running? Check `docker ps` and `docker logs`.

## Scenario 2: Container → host

```js
// localhost: wrong inside a container
"mongodb://localhost:27017/swfavorites";

// host.docker.internal: resolves to the host's IP as seen from the container
"mongodb://host.docker.internal:27017/swfavorites";
```

- Works out of the box on **Docker Desktop** (Windows and macOS).
- On **Docker Engine for Linux** (for example EC2), add it yourself:

```bash
docker run --add-host=host.docker.internal:host-gateway ...
```

- The service on the host must actually be listening and reachable. Our "host database" was a Mongo container with `-p 27017:27017`.

## Scenario 3: Container → container

### Method 1: container IP (works, but fragile)

```bash
docker container inspect mongodb
docker container inspect --format "{{.NetworkSettings.Networks.bridge.IPAddress}}" mongodb
```

- Connection string: `mongodb://172.17.0.2:27017/...`
- Problems: manual lookup, the IP changes when the container is recreated, and it is hard-coded in the image.
- It works because it's a direct route to the container. It does **not** need `-p`.

### Method 2: Docker network (the right way)

```bash
docker network create mongo-app-net

docker run -d --rm --name mongodb --network mongo-app-net mongo:5
docker run -d --rm --name mongo-app -p 3000:3000 --network mongo-app-net mongo-app
```

- Connection string: `mongodb://mongodb:27017/swfavorites` (the **container name** is the hostname).
- Docker's built-in DNS resolves names to the container's current IP.
- Only the app publishes a port. Mongo stays unexposed.

## Network rules to remember

- Networks must be **created first** (unlike volumes, which are auto-created).
- Both containers must be on the **same** network.
- Name-based DNS works only on **user-defined** networks, **not** on the default `bridge`.
- A container can join several networks.

## Configuring without rebuilding

Don't hard-code the target. Read it from an environment variable:

```js
const MONGODB_URL =
  process.env.MONGODB_URL || "mongodb://localhost:27017/swfavorites";

mongoose
  .connect(MONGODB_URL, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => app.listen(3000))
  .catch((err) => console.log(err));
```

```bash
docker run -d --rm --name mongo-app -p 3000:3000 \
  --network mongo-app-net \
  -e MONGODB_URL=mongodb://mongodb:27017/swfavorites \
  mongo-app
```

- The same image works in all three scenarios, and only `-e` changes.
- On PowerShell, use a backtick (`` ` ``) instead of `\` for line breaks.

## Commands summary

```bash
docker network create NAME                 # create (required before use)
docker network ls                          # list (bridge, host, none + yours)
docker network inspect NAME                # details + attached containers + IPs
docker run --network NAME ...              # attach at start
docker network connect NAME CONTAINER      # attach a running container
docker network disconnect NAME CONTAINER   # detach
docker network rm NAME                     # remove (fails while containers are attached)
docker network prune                       # remove all unused networks
```

## Windows notes

- Container IPs like `172.17.0.2` live inside Docker Desktop's Linux VM. Other containers can reach them, but your Windows machine usually can't.
- `host.docker.internal` is a Docker Desktop convenience, so don't assume it exists on EC2 or any Linux server.
- In PowerShell, use `curl.exe`, not `curl`, to test endpoints.
