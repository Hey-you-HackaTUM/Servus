# Import of the hackaTUM 2026 data

The event ran on the first version of this project (Python with Valkey, git tag `hackatum-2026`).
These two scripts move everything people did there into the new system, with the original times:

| Old | New |
|---|---|
| Coffee counter, 46 cups | Challenge `coffee`, type check-in, design `coffee` |
| Compliment board, every compliment with its status | Challenge `compliments`, type text-answer, design `compliment` |
| Meme battle, every meme with its record and picture | Challenge `memes`, type photo-ranking, design `meme` |
| Every vote (from Valkey's write log) | One row per vote, so a browser still cannot vote twice on a pair |
| Reviews with the AI's advice and history | The same, per submission |
| The printed stickers `/meme`, `/coffee`, `/compliment` with their scans | Stickers that open the three challenges |
| The fixed rules of the AI check for compliments and memes | The moderation rules of the two challenges |

Not imported, on purpose: the seven demo stickers of the city mock-up (they opened demo quests and
were never scanned), and the 414 fake votes of 2026-11-29 that the team had removed during the event.

## What you need

A folder with the old system's data, here called the snapshot:

```
snapshot/
  data.json        from the old server:  scripts/backup.py dump data.json
  appendonlydir/   Valkey's write log    (/var/lib/valkey/appendonlydir)
  uploads/         the uploaded pictures (shared/data/uploads)
```

The server keeps such a snapshot of the frozen system in
`shared/backups/hackatum-2026-final/` (`data-frozen.json` is the `data.json`, the two archives
unpack to the folders). It contains what visitors submitted: keep it private, never commit it.

## Steps

The commands are for a system started with [`../compose.yml`](../compose.yml), run on the server in
the folder that holds `compose.yml` and `.env`, with the two scripts and the snapshot next to them.

1. Start the new system on an **empty** database, so it creates its tables
   ([`../README.md`](../README.md), "Releasing").
2. Make the SQL. The script checks the snapshot first (the votes of the write log must add up to
   every meme's record) and writes nothing if something does not fit:

   ```
   python3 make_import_sql.py snapshot > import.sql
   ```

3. Run it. It is one transaction that ends with checks; if a number is off, nothing is imported.
   A second run refuses, because the database is no longer empty.

   ```
   docker compose --env-file .env exec -T db psql --username=naduda --dbname=naduda --set ON_ERROR_STOP=1 --quiet < import.sql
   ```

4. Copy the pictures into the new system's picture volume, readable for the backend's user:

   ```
   docker run --rm --volume naduda_pictures:/data --volume "$PWD/snapshot/uploads":/in:ro alpine \
     sh -c 'mkdir -p /data/uploads && cp /in/*.jpg /data/uploads/ && chown -R 10001 /data/uploads'
   ```

5. Compare the new system with the old data. The check reads the quest desk's API too, so it
   signs in with the e-mail address and password given in `NADUDA_EMAIL` and `NADUDA_PASSWORD`:

   ```
   NADUDA_EMAIL=you@example.org NADUDA_PASSWORD=... python3 verify_import.py snapshot http://127.0.0.1:8200
   ```

   Every line must say `ok`. It compares cups per hour, the compliments and their order, every
   meme's record and score, the ranking, the last duel, every picture byte for byte, the
   stickers and the reviews.

`import.sql` contains submissions too. Delete it after the import.

## Switching a server over

The old system can keep running while the new one is set up next to it; only the last step is
visible to visitors, and it is undone by pointing the front proxy back.

1. Freeze the old system (pause its challenges, close uploads), so nothing changes any more.
   Sticker scans still count, which is why the snapshot is taken as late as possible.
2. Release the new system. It listens on its own ports and is not public yet.
3. Take a fresh snapshot of the old system and import it (steps above).
4. Point the front proxy's public address at the new `web` port. Keep the old system reachable
   under an address of its own for as long as you want to look things up in it.
5. From outside the server, open the printed addresses `/meme`, `/coffee`, `/compliment` and
   `/screen`, and run `deploy/check.sh` against the public address.
