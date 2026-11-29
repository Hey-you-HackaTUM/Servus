# The pages are down: how to recover

You never have to start anything by hand. The apps and Tailscale start automatically when the server boots, and crashed apps are restarted.

## 1. Is it really the server?

Open the event screen (`/screen`) on a phone using **mobile data**. If it loads, the problem is the network you were using before.

## 2. Check from a laptop

The script tests the pages the way outsiders reach them (for `*.ts.net` addresses on port 443). Opening the address in the laptop's browser does not, if the laptop is in the same tailnet.

```bash
./deploy/check.sh user@host https://public-address            # check
./deploy/check.sh user@host https://public-address --restart  # also restart both apps
```

For continuous monitoring, point an uptime service at `https://public-address/api/health`.

## 3. SSH works, pages still down

A release broke something: `./deploy/rollback.sh user@host`.

Otherwise, as root on the server:

```bash
systemctl status valkey-server      # the database; restart: systemctl restart valkey-server
systemctl restart tailscaled
tailscale serve status              # 443 -> 8100 "Funnel on", 10000 -> 8101 "tailnet only"
```

If a line is missing, publish it again (see "Deploy to the server" in `docs/DEVELOPMENT.md`). Never put port 8101 (admin) on Funnel.

App logs, as the app user: `journalctl --user -u joyquest-public -n 50`. `/api/health` answers 503 if the app runs but the database is unreachable.

**Data lost or damaged:** restore a dump, as the app user (replaces all current data):

```bash
cd ~/joyquest/current/backend
ls ~/joyquest/shared/backups/
../.venv/bin/python scripts/backup.py restore ~/joyquest/shared/backups/before-<version>.json
```

Dumps are made before every deployment, so newer entries are not in them. Uploaded pictures are not part of the dumps.

## 4. No SSH

Reboot the server in the hosting provider's web console, wait two minutes and check again. The console also gives you a terminal if SSH stays unreachable.
