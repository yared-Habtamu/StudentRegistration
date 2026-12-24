# Student Registration Application System (SRAS)

A student registration and application system built with TanStack Start, Supabase, and React.

## Development

You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Docker

The Compose file defines the application, Nginx proxy, Supabase services, database, and worker. Local Supabase settings are supplied by `docker-compose.override.yml`, which Docker Compose loads automatically.

```sh
docker compose up --build
```

The application is available at `http://localhost:8080` through the Nginx proxy.
