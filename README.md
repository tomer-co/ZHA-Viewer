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

Open **Zigbee Traffic** in the sidebar (admins only):
- **Status row:** capture on/off, when the current capture started and how long it has been running
  (hover for the time range of the stored messages), message counts and memory use.
- **Live log** of every message, newest first, with device names, cluster and command names, decoded
  data, LQI/RSSI and delivery status. Failed messages are shown in red.
- **Decoded data:** payloads are decoded with the cluster definitions ZHA uses for each device,
  including its quirk, with units where known (for example `temperature 21.5 °C`, `power 123.4 W`).
  Power and energy use the device's own multiplier and divisor from ZHA's cache; a `~` means they
  weren't known yet and 1 was assumed.
- **Tuya devices:** messages on the Tuya cluster (0xEF00) are split into data points
  (`dp1 True`, `dp59 44`) for every device. When the device's quirk maps a data point, it is shown
  by name with the quirk's conversion (`battery_percentage_remaining 88`). Time sync messages show
  the time sent to the device.
- **Tuya attributes on standard clusters:** Tuya lights send private values in their own layout, which
  standard decoders reject; they are shown as raw bytes (`0xF003 00000e0d00000000c800`). The few whose
  meaning is known are named as in Zigbee2MQTT (`Tuya color mode white`, `Tuya level 80 %`).
- **Not fully decoded:** messages with unknown attributes, commands or leftover bytes get a **?** mark.
  Hover over it to see why, or use the **Not fully decoded** filter to list them for investigation.
- **Filters:** device, direction, type (messages / routing / joins), failed only, not fully decoded, hide
  loopback (the coordinator hearing its own broadcasts), and a search over cluster, command, data,
  payload and IEEE. **Clear filters** returns to the default view.
- **Problems tab:** per-device totals of sent, received and failed messages in a time window (last
  15 minutes to everything stored; the last 24 hours by default, which the tab's count also uses),
  and these problems:
  - **ack lost:** sending failed, but the device answered, so only its acknowledgement was lost.
  - **failed:** sending failed and nothing came back.
  - **no reply:** delivered, but the expected reply didn't arrive within 20 seconds. Many devices
    ignore the routing and binding table requests of ZHA's network scan, so those are only flagged
    for a device that has answered one before.
  - **retry / duplicate:** the same message sent again, or received again.
  - **burst:** the device sent 60 or more messages of its own (not replies) within a minute, at
    least half of them the same message: usually a firmware fault or a device that keeps restarting.
    A device that is just busy with changing values, such as a power meter while an appliance runs,
    isn't flagged.

  Requests and replies are matched exactly by transaction number when **Record outgoing message
  contents** is on. Without it, lost acknowledgements are only guessed (**ack lost?**) and missing
  replies can't be detected. Click a device to list its problem messages; in the details, follow the
  links between a request, its reply and the original of a retry.
- **Statistics tab:** for the last 15 minutes to 24 hours, or everything stored:
  - messages per hour, the share of sends that failed, how much of the traffic is ZHA polling
    (attribute reads and their replies), and how many devices were heard;
  - a chart of messages received, sent and failed over time, for the network or one device;
  - per device: messages per hour and share of all traffic, messages it sent on its own, ZHA reads
    per hour, failed sends, reply time, signal (RSSI) and rejoins. Click a device for its own chart and
    a breakdown by message type.
  - **About signal:** the coordinator measures the last hop. For a device whose messages are relayed by a
    router, the RSSI is that router's. The **Link** column shows how the device reached the coordinator
    at ZHA's last network scan: direct, via its parent, or via other routers.
- **Health tab:** while capturing, each device's usual interval between messages is learned. A device
  is **silent** when it has been quiet for 3 times its usual interval and 1.5 times its longest gap,
  and at least 15 minutes (6 hours for battery devices, which often report only on events or check in every 4 hours). The tab
  also lists rejoins, the failed sends in the last hour, and the coordinator's counters (kept by
  bellows/zigpy; reading them sends nothing).
- **Sorting:** click a column header in the Problems, Statistics and Health tables to sort by it; click
  again to reverse.
- **Pause** freezes the list while you read; new messages are counted and added when you resume.
- **Click a row** for the decoded fields, the device (manufacturer, model, router or end device,
  mains or battery, and the quirk ZHA uses), every message field and the raw payload in hex.
- **Export** downloads the messages that match the current filters as JSON Lines, with device names.
  The file starts with one `"kind": "device"` line per device (manufacturer, model, type, quirk).

Also available outside the panel:
- **Health sensors**, updated every minute while capturing: `sensor.zha_viewer_silent_devices`
  (the number of silent devices; the `devices` attribute names them) and `sensor.zha_viewer_failed_sends`
  (the percentage of messages sent in the last hour that failed). Use them in automations or alerts.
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
cd frontend; npm install; npm run build      # rebuild the panel (output is committed)
.\scripts\deploy.ps1                          # copy to HA over the Samba share add-on
```

The integration icon is drawn in `assets/icon.svg`. The PNGs in `custom_components/zha_viewer/brand/`
are rendered from it: 256 and 512 px, plus `dark_` versions with a light handle for dark themes.

## Removal
Delete the integration in **Settings → Devices & services**. The radio listener is removed at once.
Then uninstall it in the Marketplace, or delete the folder.
