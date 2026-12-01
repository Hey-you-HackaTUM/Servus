# Running Na?DuDa! on a server

Everything runs in containers, described in [`compose.yml`](compose.yml):

```
browser ──▶ proxy that faces the internet (HTTPS) ──▶ web ──▶ backend ──▶ db
```

| Container | What it is |
|---|---|
| `web` | nginx with the built frontend: the public pages at `/`, the quest desk at `/desk`. Hands `/api` to `backend`. |
| `backend` | The API. Everything under `/api/admin` needs someone who signed in. |
| `db` | PostgreSQL. Data in the volume `naduda_database`, uploaded pictures in `naduda_pictures`. |

`web` listens on this machine only (port 8200 unless `.env` says otherwise). Two ways to put it on
the internet:

- **This setup does HTTPS itself.** Set `DOMAIN` and `COMPOSE_FILE` in `.env` as shown in
  [`.env.example`](.env.example). [`compose.https.yml`](compose.https.yml) then adds a small proxy
  (Caddy) that takes ports 80 and 443, gets a certificate from Let's Encrypt for the domain and
  renews it by itself. The domain's DNS record has to point to the server, and a firewall has to
  let 80 and 443 through. If another program already holds port 80 or 443 on one of the machine's
  addresses (a VPN that serves HTTPS on its own address, for example), set `LISTEN_ADDRESS` to the
  public address, and the proxy takes the ports there only.
- **Something else in front provides HTTPS** (a proxy you already run, a tunnel): point it at port
  8200. It must add the visitor's address as the last entry of `X-Forwarded-For`.

Either way the backend limits requests per address by that entry, sign-in attempts included.

## Try it on your own machine

```
cp deploy/.env.example deploy/.env      # set POSTGRES_PASSWORD, PUBLIC_URL=http://localhost:8200, ADMIN_EMAIL and ADMIN_PASSWORD
backend/gradle-in-docker bootJar        # the backend's image packs the jar this builds
docker compose -f deploy/compose.yml up --build --detach --wait
deploy/check.sh http://localhost:8200
```

The public pages are then at http://localhost:8200, the quest desk at http://localhost:8200/desk
(sign in with the admin from `.env`) and the interactive API documentation at
http://localhost:8200/api/docs.

## Setting up a server

Once, as root on the server (Ubuntu or Debian): copy [`setup-server.sh`](setup-server.sh) there and
run `./setup-server.sh USER` with the account that will deploy. It installs Docker and creates
`~USER/naduda/.env` with random passwords for the database and the first admin. Set `PUBLIC_URL`
and `ADMIN_EMAIL` in that file (and `ANTHROPIC_API_KEY` if an AI should review submissions; without
it people review everything), and `DOMAIN` and `COMPOSE_FILE` if this setup should do HTTPS itself.

The first start creates that admin. Sign in at `<PUBLIC_URL>/desk`, change the password, and add
the other people there. Once someone exists, the two settings are ignored.

## Releasing

```
deploy/deploy.sh user@host
```

builds the backend and both images from the current commit, sends them through the SSH connection (no registry),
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
docker compose --env-file .env --env-file release.env stop backend
docker compose --env-file .env exec -T db pg_restore --username=naduda --dbname=naduda --clean --if-exists < backups/database-<time>.dump
docker run --rm --volume naduda_pictures:/data --volume "$PWD/backups":/in alpine sh -c 'rm -rf /data/uploads && tar --extract --gzip --file /in/pictures-<time>.tar.gz --directory /data'
docker compose --env-file .env --env-file release.env up --detach --wait
```

## Moving the hackaTUM 2026 system over

The data of the first version of the project (Python and Valkey) is imported once, into the empty
new system: see [`hackatum-import/README.md`](hackatum-import/README.md).
