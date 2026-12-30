# Understanding Container Names

`mongodb`, `backend` and `frontend` in our `compose.yaml` are **service names**, not container names. A service is a _definition_, and a container is a running instance of it.

## How Compose names containers

By default, Compose names each container:

```text
<project-name>-<service-name>-<number>
```

For example, with the project `fullstack-goals-app` and the service `mongodb`:

```text
fullstack-goals-app-mongodb-1
```

- **Project name**: by default, the name of the folder that contains the Compose file (lowercased, with unsupported characters removed). You can override it with `docker compose -p NAME ...`, the top-level `name:` key in the file, or the `COMPOSE_PROJECT_NAME` variable.
- **Service name**: the key under `services:`.
- **Number**: the instance number of that service, starting at 1.

Check the real names with:

```bash
docker compose ps
docker ps
```

## Why it works this way

The naming is deliberate, and it comes down to two things.

### 1. Scalability: one service, many containers

A service describes **what** to run, and you can run **several copies** of it:

```bash
docker compose up -d --scale backend=3
```

With the default naming, each copy gets a unique name:

```text
fullstack-goals-app-backend-1
fullstack-goals-app-backend-2
fullstack-goals-app-backend-3
```

A fixed name can't be shared by three containers, because container names must be unique. That's why Compose adds the number, and why a service with `container_name` set can't be scaled beyond one (Compose refuses with an error).

Scaling also needs care in our app: the backend publishes `80:80`, and only one container can hold that host port, so a scaled service needs a port range or no published port. Scaling is a preview here, and you don't need it for the goals app.

### 2. Isolation between projects

The **project prefix** lets you run the same Compose file for several projects on one machine without clashes. Two different projects can each have a service called `mongodb`, and their containers are `projectA-mongodb-1` and `projectB-mongodb-1`. The same applies to networks and volumes (`projectA_data` and `projectB_data`). The same file can also be started twice with different `-p` names, for example to run a test copy beside your dev copy.

::: info Names inside Docker don't depend on this
Containers reach each other by **service name** (`mongodb`), through Docker's DNS on the project network. So the long generated container name doesn't affect your connection string, and `mongodb://mongodb:27017/...` still works. Scaled services also resolve by service name, and Docker distributes connections across the copies.
:::

## Overriding with `container_name`

If you want a fixed container name, use `container_name`:

```yaml {3}
services:
  mongodb:
    container_name: mongodb
    image: "mongo:5"
    volumes:
      - data:/data/db
    env_file:
      - ./mongo.env

volumes:
  data:
```

The container is now called `mongodb`, so `docker logs mongodb` and `docker exec mongodb ...` work with it directly.

::: warning The trade-offs of `container_name`

- **No scaling.** A fixed name allows only one container for that service.
- **Clashes.** If any other container on the machine (including a leftover from the manual setup, or another Compose project) already uses the name, `up` fails with `name already in use`. This is the project isolation you give up.
- **You rarely need it.** Compose commands take the **service name**, so use `docker compose logs mongodb` and `docker compose exec mongodb sh` instead.
  :::

::: tip Service name vs. container name in commands

```bash
docker compose logs -f backend          # service name (Compose commands)
docker compose exec backend sh          # service name
docker logs fullstack-goals-app-backend-1   # container name (plain docker commands)
```

Compose commands use **service names**. Plain `docker` commands use **container names**.
:::
