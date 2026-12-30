# Docker Networks for Cross-Container Communication

Last lecture, our containers talked through published ports and `host.docker.internal`. Now we replace the **backend to database** route with a Docker network, so the database no longer needs to be exposed on our machine.

## Create the network

Any name works. We'll use `goals-net`:

```bash
docker network create goals-net
docker network ls        # confirm it exists
```

Now we start the containers on this network. The database doesn't need a published port anymore, because the only thing talking to it is another container on the same network.

## MongoDB

```bash
docker run --name mongodb --rm -d --network goals-net mongo:5
```

No `-p 27017:27017`. Nothing on the host can reach this database, and it doesn't need to.

## The backend

Update the connection string to use the **container name** as the host name:

```js
mongoose.connect(
  // host.docker.internal replaced with the container name
  "mongodb://mongodb:27017/course-goals",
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

The code is baked into the image, so rebuild, then start a container on the network:

```bash
docker build -t goals-node .
docker run --name goals-node --rm -d --network goals-net goals-node
```

Confirm the connection in the logs:

```bash
docker logs goals-node
```

You should see `CONNECTED TO MONGODB`.

::: info Backend without `-p`, for now
We haven't published the backend's port yet, so you can't reach it from your browser. That's fine for this check, since the database connection is container to container and doesn't need `-p`. We'll add the port in a moment, and you'll see why.
:::

## The React app

Start a container from the image we already built:

```bash
docker run --name goals-react --rm -it -dp 3000:5173 goals-react
```

(`-itdp` also works, since short flags combine and `-p`, which takes a value, comes last. The separated form is easier to read. As in the last lecture, `-i` is the flag that keeps Vite alive.)

Open `http://localhost:3000` and try to add a goal. **It fails.** The frontend can't reach the backend.

### Why? Ask: who is making the request?

You might think the fix is to put the React container on `goals-net` and change the URL in the code from `localhost` to `goals-node`. That would not work, for one reason:

**The React code doesn't run in the React container. It runs in your browser.**

The React container only _serves_ the JavaScript files. Once your browser has downloaded them, the code executes on your machine, and the API calls come from the browser.

A Docker network is a private network **between containers**. The browser is not on it, so:

- The name `goals-node` means nothing to the browser. It can't resolve it.
- Putting the React container on the network changes nothing, because that container isn't the one sending the request.
- The only way in from the browser is through a **published port** on `localhost`.

| Request             | Made by         | Route                                |
| ------------------- | --------------- | ------------------------------------ |
| Backend to database | A **container** | Network + container name (`mongodb`) |
| Browser to frontend | The **browser** | Published port (`localhost:3000`)    |
| Browser to backend  | The **browser** | Published port (`localhost:80`)      |

So the React code keeps calling `http://localhost/...`, unchanged, and the backend needs a published port.

::: tip The rule of thumb
Network and container names are for **container to container** traffic. Anything that starts in the browser (or on your host) comes in through a **published port**.
:::

::: info The exception: a dev-server proxy
If the Vite config proxied API calls (`server.proxy`), the **Vite server inside the container** would send them, and then it would need to be on the network and could use `goals-node`. Our app doesn't do that. Its code calls the backend directly from the browser.
:::

## Publish the backend's port

Stop the backend (`--rm` removes it) and start a new one with the port published:

```bash
docker stop goals-node
docker run --name goals-node --rm -dp 80:80 --network goals-net goals-node
```

Now the browser's requests to `localhost:80` reach the backend, and the backend reaches Mongo by name. Reload `http://localhost:3000` and add a goal.

## The final picture

| Container                | On `goals-net`? | Published port                            |
| ------------------------ | --------------- | ----------------------------------------- |
| `mongodb`                | Yes             | **None**                                  |
| `goals-node` (backend)   | Yes             | `80:80`, because the browser calls it     |
| `goals-react` (frontend) | Not needed      | `3000:5173`, because the browser loads it |

<!-- ::: warning Things to know
- **Port 80 on Windows** is often taken. If `docker run` fails with `port is already allocated`, map another host port (`-p 8080:80`), and update the URL in the React code to `http://localhost:8080`.
- **Start order:** the backend connects to Mongo once, at startup. Start `mongodb` first, and restart the backend if Mongo was down.
- **No data persistence yet.** `--rm` and no volume means stopping Mongo deletes your goals. The next lectures fix this.
- **Container names clash** with leftovers from earlier lectures (`goals-backend`, `mongodb`). If you get `name already in use`, use `docker rm -f` on the old one.
:::

## Cleanup

All three were started with `--rm`, so stopping them removes them:

```bash
docker stop goals-react goals-node mongodb
docker network rm goals-net
``` -->
