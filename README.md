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

## Using it

- **Capture on/off:** the `switch.zha_viewer_capture` entity. Off removes the radio listener
  completely. Its `status` attribute shows `capturing`, `waiting_for_zha`, `unsupported_radio` or `error`.
- **Export:** call the `zha_viewer.export` action. It writes `/config/zha_viewer/export_<time>.jsonl`
  and returns the path.
- **Clear:** call the `zha_viewer.clear` action.
- **Quick look:** **Settings → Devices & services → ZHA Viewer → ⋮ → Download diagnostics**
  shows the capture status and the 200 most recent messages.

### Options
- **Memory limit:** 50 MB by default. The oldest messages are removed first.
- **Record outgoing message contents:** off by default. By default the dongle reports sent messages
  without their contents, so sent messages show destination, cluster and delivery result only.
  Turning this on changes a radio setting (EZSP policy `MESSAGE_CONTENTS_IN_CALLBACK`). Read the
  caution in the options dialog first.

## Development

```
python -m unittest discover -s tests -v     # tests that don't need Home Assistant
.\scripts\deploy.ps1                          # copy to HA over the Samba share add-on
```

## Removal
Delete the integration in **Settings → Devices & services**. The radio listener is removed at once.
Then uninstall it in the Marketplace, or delete the folder.
