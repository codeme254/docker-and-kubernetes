# Project Setup

In this module, we'll mainly work with the following app, **feedback-app**. Find the source code [here](https://github.com/codeme254/docker-and-kubernetes/tree/main/examples) (look for `feedback-app`), or copy and paste the files as described below.

File: `feedback-app/pages/exists.html`

<<< @../../examples/feedback-app/pages/exists.html{html}

File: `feedback-app/pages/feedback.html`

<<< @../../examples/feedback-app/pages/feedback.html{html}

File: `feedback-app/public/styles.css`

<<< @../../examples/feedback-app/public/styles.css{css}

File: `feedback-app/package.json`

<<< @../../examples/feedback-app/package.json{json}

File: `feedback-app/server.js`

<<< @../../examples/feedback-app/server.js{js}

## Create two empty folders

Inside `feedback-app`, create two empty folders:

- `feedback/`
- `temp/`

<!-- ::: warning Git doesn't track empty folders
If you commit these folders empty, they won't exist after a `git clone`, and the app may crash when it tries to write into them. Put a placeholder file in each (conventionally an empty `.gitkeep`):

```bash
touch feedback/.gitkeep temp/.gitkeep
```
::: -->

## How the app works

The app lets users submit feedback, which is stored as a file:

1. The submitted feedback is first written to a file in `temp/`.
2. The app then checks whether a file with the same name already exists in `feedback/`.
3. If it **doesn't exist**, the file is moved/copied into `feedback/` (this is the **permanent** data).
4. If it **exists**, the new file is ignored and the user sees the "exists" page.

Mapping this to the previous lecture:

| Folder      | Type of data       | Why                                                 |
| ----------- | ------------------ | --------------------------------------------------- |
| `temp/`     | Temporary app data | Intermediate files we don't mind losing             |
| `feedback/` | Permanent app data | Stored feedback that must survive container removal |

::: info Why two folders matter for this module
`temp/` and `feedback/` need **different treatment** when we containerize the app. Keep that in mind, since it's exactly what the volume lectures will address.
:::

## Your turn: dockerize it

Next, build (dockerize) the app and work out how it behaves. Try it yourself first. Questions to answer from `server.js` and `package.json`:

- Which **port** does the server listen on, and therefore what goes on the right side of `-p`?
- What command **starts** the app?
- Which files should be copied **before** `npm install` for good layer caching?
- Should you add a `.dockerignore` (hint: `node_modules`)?

Then run it, submit some feedback, and check where the files end up.
