# Container to WWW Communication

First scenario: can a container call something on the internet? Our app does this in `/movies` and `/people`, which call the Star Wars API.

## Temporarily disable the database

Our app can't reach a MongoDB yet, and as written it only starts listening **after** the database connects. So for this scenario, comment out the mongoose part and call `app.listen(3000)` directly:

```js
app.listen(3000);
// mongoose.connect(
//   'mongodb://localhost:27017/swfavorites',
//   { useNewUrlParser: true },
//   (err) => {
//     if (err) {
//       console.log(err);
//     } else {
//       app.listen(3000);
//     }
//   }
// );
```

## Build and run

```bash
docker build -t mongo-app .
docker run --name mongo-app --rm -dp 3000:3000 mongo-app
```

Test in the browser:

- GET [http://localhost:3000/movies](http://localhost:3000/movies)
- GET [http://localhost:3000/people](http://localhost:3000/people)

Both return data. Our container just talked to the web.

## Takeaway

For **container → WWW** communication we don't need to configure anything. Requests from inside a container to the internet work **out of the box**.

::: info Why it works
Containers are attached to Docker's default network, and outgoing traffic is routed (NAT) through the host's network connection, much like a device behind a home router. Only **incoming** traffic needs help, which is what `-p` is for. That's why we published port 3000 to reach our app, but needed nothing to let the app reach the Star Wars API.
:::

## If it doesn't work: what to check first

The Star Wars API is a free public service, and it has had outages and certificate problems in the past. Before blaming Docker, work from the outside in:

1. **Is the API itself up?** Open the API URL from `app.js` in your browser, or run `curl` on your host. If that fails, it's not a Docker problem, so wait or try again later.
2. **Does the container have the latest code?** If you edited `app.js` but didn't rebuild the image, the container is running the old code. Rebuild and start a new container.
3. **Is the app running at all?** Check `docker ps` and `docker logs mongo-app`. If the container exited, the logs say why. Drop `--rm` temporarily if the container disappears before you can read them.

<!-- 4. **Can the container itself reach the internet?** Test from inside it. The slim Node image has no `curl`, but Node does:

   ```bash
   docker exec mongo-app node -e "fetch('https://swapi.dev/api/films/1/').then(r => console.log(r.status)).catch(e => console.log(e.cause || e))"
   ```

   `200` means networking is fine and the problem is in your app code. A DNS or certificate error means the container's connection is the issue. -->

4. **Work network?** Corporate proxies, firewalls, or TLS inspection can block or intercept traffic from containers, even when the host browser works. Errors about certificates or timeouts only from inside the container point here. That's one for IT, or a reason to try the same steps on an EC2 box.
