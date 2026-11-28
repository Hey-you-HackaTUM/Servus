#!/usr/bin/env bash
# Runs on the Raspberry Pi. If the internet connection stays down, Wi-Fi is switched
# off and on again, so NetworkManager reconnects to a known network. If that does not
# help for a long time, the Pi reboots, which also resets a hanging Wi-Fi chip.
#
# Install once on the Pi:  sudo ./deploy/wifi-watchdog.sh install
# Logs:                    journalctl -u wifi-watchdog
# Remove:                  sudo systemctl disable --now wifi-watchdog
set -u

TARGETS=(1.1.1.1 9.9.9.9)
CHECK_EVERY=15  # seconds
MAX_FAILS=6     # failed checks in a row before reconnecting; lossy Wi-Fi alone must not trigger it
PAUSE=90        # seconds to give a reconnect before checking again
REBOOT_AFTER=1200  # seconds without any connection before the Pi reboots

online() {
  local target
  for target in "${TARGETS[@]}"; do
    ping -c 2 -W 5 -q "$target" >/dev/null 2>&1 && return 0
  done
  return 1
}

watch() {
  local fails=0 last_online=$SECONDS
  # never leave Wi-Fi switched off, even if the service is stopped halfway
  trap 'nmcli radio wifi on' EXIT
  while true; do
    if online; then
      fails=0
      last_online=$SECONDS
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
  [ "$(id -u)" -eq 0 ] || { echo "Run with sudo." >&2; exit 1; }
  # Saved Wi-Fi networks: never give up reconnecting, no power saving
  local uuid type
  while IFS=: read -r uuid type; do
    [ "$type" = "802-11-wireless" ] || continue
    nmcli connection modify "$uuid" connection.autoconnect yes \
      connection.autoconnect-retries 0 802-11-wireless.powersave 2
  done < <(nmcli -t -f UUID,TYPE connection show)
  install -m 755 "$0" /usr/local/bin/wifi-watchdog
  cat > /etc/systemd/system/wifi-watchdog.service <<'UNIT'
[Unit]
Description=Reconnect Wi-Fi when the internet connection is lost
After=NetworkManager.service

[Service]
ExecStart=/usr/local/bin/wifi-watchdog
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
UNIT
  systemctl daemon-reload
  systemctl enable wifi-watchdog
  systemctl restart wifi-watchdog
  echo "wifi-watchdog installed and running."
}

case "${1:-}" in
  install) install_service ;;
  "") watch ;;
  *) echo "Usage: $0 [install]" >&2; exit 1 ;;
esac
