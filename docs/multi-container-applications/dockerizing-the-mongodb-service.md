# Dockerizing the MongoDB Service

Let's start with the database: a MongoDB container.

```bash
docker run --rm --name mongodb -dp 27017:27017 mongo:5
```

- `--rm`: remove the container when it stops
- `--name mongodb`: a name we can refer to later
- `-dp 27017:27017`: detached, with host port 27017 mapped to Mongo's port 27017
- `mongo:5`: the official Mongo image, pinned to major version 5

::: info Why version 5?
The backend uses an older Mongoose driver, so we pin an older server that it works well with. Always **pin** the tag instead of using `latest`, so the environment doesn't change underneath you. In real projects, choose a **currently supported** version. Mongo 5 is end-of-life, so it's fine for learning but not for production.
:::

## Try the backend against it (optional)

This container is enough to start our backend. If you want to see it work, run the backend **directly on your machine** (not in Docker yet):

```bash
cd backend
npm install
node app.js
```

You should see `CONNECTED TO MONGODB`.

It works because the backend runs on the host and connects to `localhost:27017`, and our `-p` mapping forwards that port to the container.

::: info This setup is temporary
Right now the database has **no volume** and **no authentication**. Stopping the container (with `--rm`) deletes the data, and anyone who can reach port 27017 can use the database. Both get fixed later.
:::
