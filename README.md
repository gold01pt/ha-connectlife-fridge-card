# ConnectLife Fridge Card for Home Assistant

A custom card for **Hisense** refrigerators and other ConnectLife appliances from Gorenje, ASKO, and ATAG, connected to Home Assistant through the **ConnectLife** integration ([oyvindwe/connectlife-ha](https://github.com/oyvindwe/connectlife-ha)). It shares the style of the [hOn dishwasher card](https://github.com/gold01pt/ha-hon-dishwasher-card).

<p align="center"><img src="https://raw.githubusercontent.com/gold01pt/ha-connectlife-fridge-card/main/images/screenshot.png" alt="The card in dark mode and with the light Origami theme (Super Cool enabled and the refrigerator door open)" width="640"></p>

The design is based on the **Hisense RQ5P470SETE** (Cross Door, white glass, 483 L): refrigerator on top, freezer and **My Fresh Choice** drawer below.

## What it shows

- **Three zones on the refrigerator:** Refrigerator, Freezer, and My Fresh Choice, each with:
  - the **current temperature** prominently displayed;
  - the **set temperature** with **− / +** buttons (within the limits reported by the refrigerator; rapid taps are combined into a single request);
  - the status: **On target**, **Cooling down** (current temperature above the setting), **Below the setting**, or a red warning if it is far above the setting.
- **Open doors:** an open door is highlighted in **soft red** in the illustration, and its zone shows how long it has been open. If the refrigerator's door alarm is active, the red becomes stronger and pulses slowly.
- **Modes** as buttons: **Super Cool**, **Super Freeze**, **Eco**, and **Holiday** — only those supported by your refrigerator. Turning a mode off requires confirmation. When Super Cool or Super Freeze is active, its zone displays "Super".
- **Below the refrigerator:** ambient temperature, humidity, and energy used today. Tap a value to view its history.

## Style

The card follows the **[Origami](https://github.com/hazymorning/origami)** style: Montserrat font, corner radii at 35% of each control's height, the set temperature in a pill with **− / +** buttons and a bold value, modes as Origami sub-buttons (filled with the active color when on), and status and readings below as header-style chips. When the Origami theme is active, the card uses its colors, font, and corner radii in both light and dark modes. Otherwise, it uses Origami's dark tones.

## Installation

### HACS / Marketplace

1. In HACS, choose **⋮ → Custom repositories** (in versions 2026.11 and later: **Settings → Marketplace → Add from link**).
2. Enter `https://github.com/gold01pt/ha-connectlife-fridge-card` and choose the **Dashboard** category.
3. Find **ConnectLife Fridge Card**, install it, and reload your browser.

### Manual

1. Copy `connectlife-fridge-card.js` to `config/www/`.
2. In **Settings → Dashboards → ⋮ → Resources**, add `/local/connectlife-fridge-card.js?v=1.0.0` as a **JavaScript module**.
3. Reload your browser.

## Usage

```yaml
type: custom:connectlife-fridge-card
name: Refrigerator
language: en
```

The card **finds your refrigerator automatically**. If you have more than one, or it cannot find yours, provide the beginning of its entity IDs. For example, if you have `number.kitchen_fridge_refrigerator_temperature`:

```yaml
type: custom:connectlife-fridge-card
entity: kitchen_fridge
```

A **visual editor** is also available for the title, language, entity prefix, variable drawer side and name, finish, and width.

### Options

| Option | Description |
|---|---|
| `entity` | Beginning of the entity IDs (automatically detected by default) |
| `name` | Card title |
| `language` | `en`, `fr`, or `pt`, regardless of Home Assistant's language (`auto` by default) |
| `variable_side` | Side of the variable drawer (My Fresh Choice): `right` (default) or `left` |
| `variable_name` | Name of the variable drawer (`My Fresh Choice` by default) |
| `finish` | Refrigerator finish: `white` (white glass, default), `inox`, or `black` |
| `max_width` | Maximum width, e.g. `380px` |
| `modes` | Mode buttons to show: `super_cool`, `super_freeze`, `eco`, `holiday` (by default, modes supported by the refrigerator) |
| `info` | Readings shown below: `ambient`, `humidity`, `energy` (all by default) |

## Entities used

For `entity: kitchen_fridge` (the card can also find entities by the integration's translation key, so it works with Home Assistant in any language):

| Entity | Purpose |
|---|---|
| `number.…_refrigerator_temperature`, `_freezer_temperature`, `_variation_temperature` | Set temperatures (− / +) |
| `sensor.…_refrigerator_real_temperature`, `_freezer_real_temperature`, `_variation_real_temperature` | Current temperatures |
| `sensor.…_refrigerator_min/max_temperature`, `_freeze_min/max_temperature`, `_variation_min/max_temperature` | Button limits |
| `binary_sensor.…_refrigerator_room_open`, `_free_room_open`, `_variable_room_open` | Open doors |
| `binary_sensor.…_open_refrigerator_door_alarm`, `_open_freeze_door_alarm`, `_open_variation_door_alarm` | Door alarms |
| `sensor.…_refrigerator_door_open_time`, `_freeze_door_open_time`, `_variation_door_open_time` | How long a door has been open |
| `switch.…_super_cool`, `_super_freeze`, `_eco_mode`, `_holiday_mode` | Modes |
| `binary_sensor.…_existing_sr_mode`, `_existing_sf_mode`, `_existing_save_mode`, `_existing_holiday_mode` | Modes supported by the refrigerator |
| `sensor.…_environment_real_temperature`, `_environment_humidity`, `_daily_energy` | Ambient conditions and energy |

If an entity is missing, the card simply hides that information.

## Notes

- The ConnectLife integration does not yet have a dedicated mapping for the RQ5P470SETE (code `026-1b0470z0065j`), so My Fresh Choice controls are **hidden** by default. The card can still use them.
- `preview.html` is a preview populated with values from a real RQ5P470SETE. Open it through a local server, e.g. `python3 -m http.server`.

MIT. Not affiliated with Hisense or ConnectLife.
