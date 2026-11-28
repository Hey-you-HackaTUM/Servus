#!/usr/bin/env bash
# Runs on the Raspberry Pi and brings it back online without anyone touching it:
#   1. no internet for about a minute    -> Wi-Fi off and on again
#   2. internet works, Tailscale doesn't -> restart Tailscale (otherwise the public pages stay down)
#   3. no internet for 10 minutes        -> reboot, which also resets a hanging Wi-Fi chip
# On start it also tells NetworkManager to never give up on saved Wi-Fi networks.
#
# Install on the running Pi:           sudo ./deploy/wifi-watchdog.sh install
# Install on its SD card in a laptop:  sudo ./deploy/wifi-watchdog.sh install /path/to/rootfs
# Logs:                                journalctl -u wifi-watchdog
# Remove:                              sudo systemctl disable --now wifi-watchdog
set -u

TARGETS=(1.1.1.1 9.9.9.9)
CHECK_EVERY=10    # seconds
MAX_FAILS=4       # failed checks in a row before reconnecting; lossy Wi-Fi alone must not trigger it
PAUSE=45          # seconds to give a reconnect before checking again
MAX_TS_FAILS=12   # failed Tailscale checks in a row before restarting it
REBOOT_AFTER=600  # seconds without any connection before the Pi reboots

online() {
  local target
  for target in "${TARGETS[@]}"; do
    ping -c 2 -W 3 -q "$target" >/dev/null 2>&1 && return 0
  done
  return 1
}

# Only a clear "offline" counts. If the status can't be read, nothing is restarted.
tailscale_offline() {
  timeout 10 tailscale status --json 2>/dev/null |
    python3 -c 'import json, sys; sys.exit(0 if json.load(sys.stdin)["Self"]["Online"] is False else 1)' 2>/dev/null
}

# Saved Wi-Fi networks: connect automatically, retry forever, no power saving
harden_wifi() {
  local uuid type
  while IFS=: read -r uuid type; do
    [ "$type" = "802-11-wireless" ] || continue
    nmcli connection modify "$uuid" connection.autoconnect yes \
      connection.autoconnect-retries 0 802-11-wireless.powersave 2 ||
      echo "Could not update Wi-Fi profile $uuid"
  done < <(nmcli -t -f UUID,TYPE connection show)
}

watch() {
  local fails=0 ts_fails=0 last_online=$SECONDS
  # never leave Wi-Fi switched off, even if the service is stopped halfway
  trap 'nmcli radio wifi on' EXIT
  trap 'exit 0' TERM INT
  nmcli radio wifi on
  harden_wifi
  while true; do
    if online; then
      fails=0
      last_online=$SECONDS
      if tailscale_offline; then ts_fails=$((ts_fails + 1)); else ts_fails=0; fi
      if [ "$ts_fails" -ge "$MAX_TS_FAILS" ]; then
        echo "Internet works but Tailscale is offline, restarting tailscaled"
        systemctl restart tailscaled
        ts_fails=0
      fi
    else
      fails=$((fails + 1))
    fi
    # counted from service start, so an outage causes at most one reboot per REBOOT_AFTER
    if [ $((SECONDS - last_online)) -ge "$REBOOT_AFTER" ]; then
      echo "Offline for more than $REBOOT_AFTER seconds, rebooting"
      systemctl reboot
    elif [ "$fails" -ge "$MAX_FAILS" ]; then
      echo "No connection after $fails checks, restarting Wi-Fi"
      nmcli radio wifi off
      sleep 5
      nmcli radio wifi on
      fails=0
      sleep "$PAUSE"
    fi
    sleep "$CHECK_EVERY"
  done
}

install_service() {
  local root="${1%/}"  # empty = this machine
  [ "$(id -u)" -eq 0 ] || { echo "Run with sudo." >&2; exit 1; }
  if [ -n "$root" ] && [ ! -f "$root/etc/rpi-issue" ]; then
    echo "$root is not the root partition of a Raspberry Pi." >&2
    exit 1
  fi
  set -e

  install -D -m 755 "$0" "$root/usr/local/bin/wifi-watchdog"

  cat > "$root/etc/systemd/system/wifi-watchdog.service" <<'UNIT'
[Unit]
Description=Bring the Pi back online when the connection is lost
After=NetworkManager.service

[Service]
ExecStart=/usr/local/bin/wifi-watchdog
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
UNIT
  mkdir -p "$root/etc/systemd/system/multi-user.target.wants"
  ln -sfn /etc/systemd/system/wifi-watchdog.service \
    "$root/etc/systemd/system/multi-user.target.wants/wifi-watchdog.service"

  # Hardware watchdog: reboot if the whole system freezes
  mkdir -p "$root/etc/systemd/system.conf.d"
  printf '[Manager]\nRuntimeWatchdogSec=15\n' > "$root/etc/systemd/system.conf.d/90-hardware-watchdog.conf"

  # Keep logs across reboots, so an outage can be examined afterwards
  mkdir -p "$root/etc/systemd/journald.conf.d" "$root/var/log/journal"
  printf '[Journal]\nStorage=persistent\nSystemMaxUse=100M\n' > "$root/etc/systemd/journald.conf.d/90-persistent.conf"

  if [ -z "$root" ]; then
    systemctl daemon-reload
    systemctl restart wifi-watchdog
    echo "wifi-watchdog installed and running. Logs persist and the hardware watchdog is active after a reboot."
  else
    sync
    echo "wifi-watchdog installed on the SD card. It starts with the next boot."
  fi
}

case "${1:-}" in
  install) install_service "${2:-}" ;;
  "") watch ;;
  *) echo "Usage: $0 [install [rootfs-path]]" >&2; exit 1 ;;
esac
