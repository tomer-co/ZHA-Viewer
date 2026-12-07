# ZHA Viewer

A Home Assistant custom integration that shows the Zigbee messages passing through your
ZHA coordinator: message type, source and destination, failed messages and statistics.

- **Passive only:** it listens to the radio's EZSP callbacks (bellows) and never sends Zigbee traffic.
- **Supported radios:** Silicon Labs EmberZNet (EZSP) coordinators, e.g. Sonoff ZBDongle-E.
- **Storage:** in memory, capped at 50 MB by default, with export to JSON Lines for debugging.

> Status: early development.

## Installation

### Marketplace (Home Assistant 2026.11+)
1. Go to **Settings → Marketplace**, then select **Add from link** (upper right).
2. Enter this repository's GitHub link and select **Add** (type: Integration).
3. Install **ZHA Viewer** and restart Home Assistant.
4. Go to **Settings → Devices & services → Add integration → ZHA Viewer**.
5. Open **Zigbee Traffic** in the sidebar.

### Manual
Copy `custom_components/zha_viewer/` into `/config/custom_components/`, restart Home Assistant,
then add the integration as in step 4.

## Removal
Delete the integration in **Settings → Devices & services**. The radio listener is removed at once.
Then uninstall it in the Marketplace, or delete the folder.
