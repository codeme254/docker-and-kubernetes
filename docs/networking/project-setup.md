# Project Setup

In this module, we'll work with a small Node.js + MongoDB app (**mongo-app**) that stores favorite Star Wars movies and characters.

File: `mongo-app/models/favorite.js`

<<< @../../examples/mongo-app/models/favorite.js{js}

File: `mongo-app/app.js`

<<< @../../examples/mongo-app/app.js{js}

File: `mongo-app/Dockerfile`

<<< @../../examples/mongo-app/Dockerfile{dockerfile}

File: `mongo-app/package.json`

<<< @../../examples/mongo-app/package.json{json}

## Endpoints

| Method | Path         | What it does                                                                  |
| ------ | ------------ | ----------------------------------------------------------------------------- |
| `GET`  | `/favorites` | List saved favorites (from MongoDB)                                           |
| `POST` | `/favorites` | Save a favorite. JSON body: `name`, `type` (`movie` or `character`) and `url` |
| `GET`  | `/movies`    | Fetch movies from the Star Wars API                                           |
| `GET`  | `/people`    | Fetch characters from the Star Wars API                                       |

## Three communication scenarios

This app is a deliberate setup for the three kinds of networking a container does:

| Scenario                     | In our app                                            | Question it raises                                     |
| ---------------------------- | ----------------------------------------------------- | ------------------------------------------------------ |
| **Container → WWW**          | `/movies` and `/people` call the Star Wars API        | Can a container reach the internet? (Yes, by default.) |
| **Container → host machine** | The app talks to a MongoDB running on **our machine** | What does `localhost` mean inside a container?         |
| **Container → container**    | The app talks to a **MongoDB container**              | How do two containers find each other?                 |

::: info No local MongoDB install needed
You don't have to install MongoDB on Windows. For the "host" scenario, we can run Mongo in a container with its port published (`-p 27017:27017`). From the app's point of view, that's a database running on the host machine, reachable on port 27017. The container-to-container scenario then moves it onto a Docker network.
:::

<!-- ::: warning Check your connection string
Open `app.js` and find the `mongoose.connect(...)` call. It probably points at `localhost`. Inside a container, `localhost` means **the container itself**, not your machine, so that string will need to change in each scenario. Spotting that is the point of this chapter. Try the app now and see what error you get.
::: -->

## One container, one job

It's good practice for each container to do **one thing**: a container for the app, a separate one for the database. Reasons:

- Each can be **updated, restarted, scaled and replaced independently**.
- Images stay small and focused.
- Logs and failures are easier to trace.

(More precisely: one _concern_ per container. It doesn't have to be literally one process.) We'll follow this with two containers here, and Docker Compose will later make running several of them manageable.

## Testing the API: you need an API client

Your browser can only send `GET` requests from the address bar, so you can't test `POST /favorites` with it. Download **[Postman](https://www.postman.com/downloads/)** (or a lighter alternative such as Bruno, or the Thunder Client extension for VS Code) to send requests with a JSON body.

In Postman: method `POST`, URL `http://localhost:3000/favorites`, **Body → raw → JSON**:

```json
{
  "name": "A New Hope",
  "type": "movie",
  "url": "https://swapi.dev/api/films/1/"
}
```

Or from the terminal with `curl`:

::: code-group

```bash [Git Bash / WSL / macOS / Linux]
curl -X POST http://localhost:3000/favorites \
  -H "Content-Type: application/json" \
  -d '{"name":"A New Hope","type":"movie","url":"https://swapi.dev/api/films/1/"}'
```

```powershell [PowerShell]
curl.exe -X POST http://localhost:3000/favorites `
  -H "Content-Type: application/json" `
  -d '{\"name\":\"A New Hope\",\"type\":\"movie\",\"url\":\"https://swapi.dev/api/films/1/\"}'
```

:::

::: tip PowerShell and `curl`
In PowerShell, plain `curl` is an alias for `Invoke-WebRequest` with different options. Use `curl.exe` to get the real curl. The backslash-escaped quotes are needed because of how PowerShell passes arguments.
:::

Then check `GET http://localhost:3000/favorites` in the browser.

::: warning The Star Wars API may be flaky
The public API the course uses (`swapi.dev`) has had outages and certificate problems over the years. If `/movies` or `/people` fails, check the URL in `app.js` in a browser first. A failure there isn't a Docker problem.
:::
