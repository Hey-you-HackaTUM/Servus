# The Pi is offline: how to recover

Signs: the public pages show a TLS error or time out.

You never have to start the apps by hand. They start automatically when the Pi boots.

## 1. Restart the Pi (works without a screen)

1. Unplug the power, wait 10 seconds, plug it in again. Use its own power supply, not a laptop USB port.
2. Wait 3 minutes.
3. Open the public wall (`/wall`) on a phone using mobile data. If it loads, you are done.

Pulling the plug can damage the SD card, so only do it when the Pi is not reachable. If SSH still works, use `sudo reboot` instead.

## 2. Still offline: look at the Pi (screen and keyboard)

Open a terminal **on the Pi** (no `ssh` needed):

```bash
sudo nmcli radio wifi off; sleep 5; sudo nmcli radio wifi on
sleep 20
nmcli -f NAME,DEVICE connection show --active   # connected to a network?
ping -c 5 1.1.1.1                               # internet?
tailscale status                                # Tailscale running?
```

| Problem | Fix |
|---|---|
| No Wi-Fi connection | `sudo nmcli connection up joyquest-hackatum` |
| Wi-Fi is bad or does not connect | Use a phone hotspot or a network cable: `sudo nmtui` → "Activate a connection" |
| `ping` works, Tailscale does not | `sudo systemctl restart tailscaled`, then `sudo tailscale up` |
| `ping` and Tailscale work, pages do not | `systemctl --user restart joyquest-public joyquest-admin`, then `tailscale funnel status` |

The public address stays the same on every network.

If `tailscale funnel status` no longer lists port 8443 (public) or `tailscale serve status` no longer lists port 10000 (admin):

```bash
sudo tailscale funnel --bg --https=8443 http://127.0.0.1:8100
sudo tailscale serve --bg --https=10000 http://127.0.0.1:8101
```

Never run `tailscale serve reset` or `tailscale funnel reset`: the Pi hosts other projects. Never put port 8101 (admin) on Funnel.

## 3. Check from a laptop

The laptop must be in the same tailnet for the SSH part.

```bash
./deploy/check.sh user@host https://public-address            # check
./deploy/check.sh user@host https://public-address --restart  # also restart the apps
```

## Wi-Fi watchdog

`deploy/wifi-watchdog.sh` restarts Wi-Fi after about two minutes or more without internet and reboots the Pi after 20 minutes. Install once on the Pi:

```bash
cd ~/joyquest && sudo ./deploy/wifi-watchdog.sh install
```

Logs: `journalctl -u wifi-watchdog`. It cannot fix a network that is down or overloaded.

## Keep it stable

- Own power supply (Pi 4: 5 V, 3 A), a fixed place, a note on it: "Do not unplug".
- Prefer a network cable. Otherwise use a network that stays available all night.
- Check the pages in the evening and before the pitch.
