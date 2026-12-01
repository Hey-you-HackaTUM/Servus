# Running Na?DuDa! on a server

Everything runs in containers, described in [`compose.yml`](compose.yml):

```
internet ──▶ proxy that faces the internet ──▶ web  ──▶ backend        ──▶ db
team     ──▶ private network               ──▶ desk ──▶ backend-admin  ──▶ db
```

| Container | What it is |
|---|---|
| `web` | nginx with the built frontend. Serves the public site and hands `/api` to `backend`. |
| `desk` | The same image, serving the quest desk and handing `/api` to `backend-admin`. |
| `backend` | The API. The quest desk's routes (`/api/admin`) do not exist in it. |
| `backend-admin` | The same image with the quest desk's routes switched on. |
| `db` | PostgreSQL. Data in the volume `naduda_database`, uploaded pictures in `naduda_pictures`. |

`web` and `desk` listen on this machine only (ports 8200 and 8201 unless `.env` says otherwise).
What faces the internet is up to you: any proxy or tunnel that provides HTTPS, pointed at the port
of `web`. Give the port of `desk` only to the team's private network: the desk has no login.
That front proxy must add the visitor's address as the last entry of `X-Forwarded-For`; the
backend limits requests per address by it.

## Try it on your own machine

```
cp deploy/.env.example deploy/.env      # set POSTGRES_PASSWORD to anything, PUBLIC_URL=http://localhost:8200
docker compose -f deploy/compose.yml up --build --detach --wait
deploy/check.sh http://localhost:8200 http://localhost:8201
```

The public site is then at http://localhost:8200, the quest desk at http://localhost:8201 and the
interactive API documentation at http://localhost:8201/api/docs.

## Setting up a server

Once, as root on the server (Ubuntu or Debian): copy [`setup-server.sh`](setup-server.sh) there and
run `./setup-server.sh USER` with the account that will deploy. It installs Docker and creates
`~USER/naduda/.env` with a random database password. Set `PUBLIC_URL` in that file (and
`ANTHROPIC_API_KEY` if an AI should review submissions; without it people review everything).
Then point your front proxy at port 8200 and the private one at port 8201.

## Releasing

```
deploy/deploy.sh user@host
```

builds both images from the current commit, sends them through the SSH connection (no registry),
starts them, waits until every container is healthy and runs `check.sh`. The database tables are
created and updated by the backend when it starts.

```
deploy/rollback.sh user@host
```

starts the release before the current one again. It does not turn the database back.

## Backup and restore

On the server, in `~/naduda`:

```
./backup.sh
```

writes `backups/database-<time>.dump` and `backups/pictures-<time>.tar.gz`. They contain what
visitors submitted: keep them private, and copy them off the server now and then.

To restore both into a running system:

```
docker compose --env-file .env --env-file release.env stop backend backend-admin
docker compose --env-file .env exec -T db pg_restore --username=naduda --dbname=naduda --clean --if-exists < backups/database-<time>.dump
docker run --rm --volume naduda_pictures:/data --volume "$PWD/backups":/in alpine sh -c 'rm -rf /data/uploads && tar --extract --gzip --file /in/pictures-<time>.tar.gz --directory /data'
docker compose --env-file .env --env-file release.env up --detach --wait
```

## Moving the hackaTUM 2026 system over

The data of the first version of the project (Python and Valkey) is imported once, into the empty
new system: see [`hackatum-import/README.md`](hackatum-import/README.md).
