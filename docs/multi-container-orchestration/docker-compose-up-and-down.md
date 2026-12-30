# Docker Compose Up and Down

Remember the six manual steps from the start of this module? Now it's one command to start everything, and one to remove everything.

Run these from the folder that contains `compose.yaml`.

## Start everything

```bash
docker compose up
```

All services start. Visit [http://localhost:3000](http://localhost:3000).

On the first run, Compose does the setup work for us:

1. **Builds** the images for services that use `build` (`backend`, `frontend`), and pulls `mongo:5`.
2. **Creates** the default network and the named volumes (`data`, `logs`).
3. **Starts** the containers, in `depends_on` order.

This runs in the **foreground** (attached), and the logs of all services are interleaved in your terminal, each prefixed with the service name. `Ctrl+C` stops the containers, but doesn't remove them.

### Detached mode

```bash
docker compose up -d
```

`-d` gives you your terminal back, the same flag as `docker run -d`.

### Rebuilding

`up` builds an image only if it doesn't exist yet. After changing a Dockerfile or `package.json`, force a rebuild:

```bash
docker compose up --build
```

## Useful companions

```bash
docker compose ps                  # status of this project's containers
docker compose logs -f             # follow all logs (add a service name to filter)
docker compose logs -f backend     # one service
docker compose stop                # stop, but keep containers and network
docker compose start               # start stopped containers again
docker compose restart backend     # restart one service
```

## Shut everything down

```bash
docker compose down
```

This **stops and removes** the containers and the default network.

::: info `stop` vs `down`

- `docker compose stop`: containers are stopped but **still exist** (like `docker stop`).
- `docker compose down`: containers and the network are **removed**.
  :::

### Volumes survive `down`

`down` does **not** remove volumes. That's the point: your database and logs outlive the containers, so `up` again and your goals are still there.

To remove the volumes too, add `-v`:

```bash
docker compose down -v
```

::: danger `down -v` deletes your data
It permanently deletes the **named volumes** declared in the Compose file (`data` and `logs`), including your MongoDB data. Use it only when you want a clean slate. It's also the fix when Mongo ignores new credentials: that happens because the volume was initialized earlier.
:::

Bind mounts are never touched, since they're your own folders. Anonymous volumes are removed with their containers.

## Things to know

::: warning Port or name clashes
If `up` fails with `port is already allocated` or `name already in use`, leftover containers from the manual setup (`goals-node`, `goals-react`, `mongodb`) are probably still running. Stop them with `docker ps` and `docker rm -f`. Port 80 on Windows is also commonly taken by other software.
:::

- **Start order isn't readiness.** `depends_on` starts `mongodb` first, but the backend connects at startup and may fail if Mongo isn't ready yet. Check `docker compose logs backend` for `CONNECTED TO MONGODB`, and restart the backend if it failed (`docker compose restart backend`).
- **Fresh volumes.** Compose names volumes `<project>_data` and `<project>_logs`, so it starts with empty ones, not the `data` volume from the manual setup. Mongo will initialize with the credentials from `mongo.env`.
- **The credentials must match.** `mongo.env` and the backend's `.env` have to agree, or the backend gets an authentication error.
- **Container names** look like `<project>-backend-1`. Use service names in Compose commands, as in `docker compose logs backend`.
- **Different project folders** give different project names, so running `up` from another folder creates a separate set of containers and volumes. Use `-p NAME` to set one explicitly.
- **Don't mix** `docker compose down` with `docker rm` on its containers. Let Compose manage them.

## Summary

| Command                            | What it does                                     |
| ---------------------------------- | ------------------------------------------------ |
| `docker compose up`                | Create and start everything (attached)           |
| `docker compose up -d`             | Same, in the background                          |
| `docker compose up --build`        | Rebuild images first                             |
| `docker compose ps`                | List the project's containers                    |
| `docker compose logs -f [service]` | Follow logs                                      |
| `docker compose stop` / `start`    | Stop / start without removing                    |
| `docker compose down`              | Remove containers and network (**volumes stay**) |
| `docker compose down -v`           | Also delete named volumes (**data is lost**)     |
