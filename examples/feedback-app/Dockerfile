FROM node:24-bookworm-slim

WORKDIR /app

COPY package*.json .

RUN npm install

COPY . .

ENV PORT=80

# The port has no effect, it is just here for documentation purposes
EXPOSE $PORT

CMD [ "node", "server.js" ]