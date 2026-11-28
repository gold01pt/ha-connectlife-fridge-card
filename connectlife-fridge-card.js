// ConnectLife fridge card for Home Assistant (Hisense, Gorenje, ASKO, ATAG fridges) via the ConnectLife integration
// (oyvindwe/connectlife-ha). Drawn after the Hisense RQ5P470SETE (cross door, white glass): fridge on top,
// freezer and the My Fresh Choice drawer below. MIT licence.
//
//   type: custom:connectlife-fridge-card
//
// Each compartment shows its real temperature, the set temperature with − / + buttons, and whether it is cooling down.
// Open doors light up on the drawing. Super cool, Super freeze, Eco and Holiday are buttons; ambient temperature,
// humidity and today's energy sit under the fridge.
//
// Options:
//   entity: cozinha_frigorifico    the start of your entity IDs (number.<entity>_refrigerator_temperature, ...).
//                                  Leave it out and the card finds your ConnectLife fridge by itself.
//   name: Frigorífico              card title
//   language: fr                   fr, pt or en, whatever Home Assistant is set to (default auto: Home Assistant's language)
//   variable_side: right           which lower door is the variable drawer (My Fresh Choice): right (default) or left
//   variable_name: My Fresh Choice the variable drawer's name
//   max_width: 380px
//   modes: [super_cool, super_freeze, eco, holiday]   which mode buttons show (default: the ones the fridge has)
//   info: [ambient, humidity, energy]                 which readings show under the fridge (default all)

const CLF_VERSION = "1.0.0";

// what the card reads, by entity ID ending (English entity IDs) and by the integration's translation key (any language)
const KEYS = {
  fridge_set:   { ends: ["refrigerator_temperature"], tk: ["refrigerator_temperature"], domain: "number" },
  freezer_set:  { ends: ["freezer_temperature", "freeze_temperature"], tk: ["freeze_temperature"], domain: "number" },
  var_set:      { ends: ["variation_temperature"], tk: ["variation_temperature"], domain: "number" },
  fridge_real:  { ends: ["refrigerator_real_temperature"], tk: ["refrigerator_real_temperature"], domain: "sensor" },
  freezer_real: { ends: ["freezer_real_temperature", "freeze_real_temperature"], tk: ["freeze_real_temperature"], domain: "sensor" },
  var_real:     { ends: ["variation_real_temperature"], tk: ["variation_real_temperature"], domain: "sensor" },
  fridge_min:   { ends: ["refrigerator_min_temperature"], tk: ["refrigerator_min_temperature"], domain: "sensor" },
  fridge_max:   { ends: ["refrigerator_max_temperature"], tk: ["refrigerator_max_temperature"], domain: "sensor" },
  freezer_min:  { ends: ["freeze_min_temperature", "freezer_min_temperature"], tk: ["freeze_min_temperature"], domain: "sensor" },
  freezer_max:  { ends: ["freeze_max_temperature", "freezer_max_temperature"], tk: ["freeze_max_temperature"], domain: "sensor" },
  var_min:      { ends: ["variation_min_temperature"], tk: ["variation_min_temperature"], domain: "sensor" },
  var_max:      { ends: ["variation_max_temperature"], tk: ["variation_max_temperature"], domain: "sensor" },
  fridge_door:  { ends: ["refrigerator_room_open"], tk: ["refrigerator_room_open"], domain: "binary_sensor" },
  freezer_door: { ends: ["free_room_open", "freeze_room_open", "freezer_room_open"], tk: ["free_room_open", "freeze_room_open"], domain: "binary_sensor" },
  var_door:     { ends: ["variable_room_open", "vari_room_open"], tk: ["vari_room_open"], domain: "binary_sensor" },
  fridge_alarm: { ends: ["open_refrigerator_door_alarm"], tk: ["open_refrigerator_door_alarm"], domain: "binary_sensor" },
  freezer_alarm:{ ends: ["open_freeze_door_alarm"], tk: ["open_freeze_door_alarm"], domain: "binary_sensor" },
  var_alarm:    { ends: ["open_variation_door_alarm"], tk: ["open_variation_door_alarm"], domain: "binary_sensor" },
  door_alarm:   { ends: ["open_the_door_alarm"], tk: ["open_the_door_alarm"], domain: "binary_sensor" },
  fridge_time:  { ends: ["refrigerator_door_open_time"], tk: ["refrigerator_door_open_time"], domain: "sensor" },
  freezer_time: { ends: ["freeze_door_open_time", "freezer_door_open_time"], tk: ["freeze_door_open_time"], domain: "sensor" },
  var_time:     { ends: ["variation_door_open_time"], tk: ["variation_door_open_time"], domain: "sensor" },
  super_cool:   { ends: ["super_cool"], tk: ["sr_mode"], domain: "switch" },
  super_freeze: { ends: ["super_freeze"], tk: ["sf_mode"], domain: "switch" },
  eco:          { ends: ["eco_mode"], tk: ["save_mode"], domain: "switch" },
  holiday:      { ends: ["holiday_mode"], tk: ["holiday_mode"], domain: "switch" },
  has_super_cool:   { ends: ["existing_sr_mode"], tk: ["existing_sr_mode"], domain: "binary_sensor" },
  has_super_freeze: { ends: ["existing_sf_mode"], tk: ["existing_sf_mode"], domain: "binary_sensor" },
  has_eco:          { ends: ["existing_save_mode"], tk: ["existing_save_mode"], domain: "binary_sensor" },
  has_holiday:      { ends: ["existing_holiday_mode"], tk: ["existing_holiday_mode"], domain: "binary_sensor" },
  ambient:      { ends: ["environment_real_temperature"], tk: ["environment_real_temperature"], domain: "sensor" },
  humidity:     { ends: ["environment_humidity"], tk: ["environment_humidity"], domain: "sensor" },
  energy:       { ends: ["daily_energy", "daily_energy_kwh"], tk: ["daily_energy_kwh"], domain: "sensor" },
};
// the three compartments: their entities, default limits (when the fridge doesn't report them) and colour
const ZONES = {
  fridge:  { set: "fridge_set", real: "fridge_real", min: "fridge_min", max: "fridge_max", door: "fridge_door", alarm: "fridge_alarm",
             time: "fridge_time", lo: 0, hi: 9, colour: "var(--blue-color, #93ADCF)", name: "Fridge", mode: "super_cool" },
  freezer: { set: "freezer_set", real: "freezer_real", min: "freezer_min", max: "freezer_max", door: "freezer_door", alarm: "freezer_alarm",
             time: "freezer_time", lo: -24, hi: -13, colour: "var(--cyan-color, #A1C6C7)", name: "Freezer", mode: "super_freeze" },
  var:     { set: "var_set", real: "var_real", min: "var_min", max: "var_max", door: "var_door", alarm: "var_alarm",
             time: "var_time", lo: -18, hi: 5, colour: "var(--deep-purple-color, #B5A3C0)", name: "My Fresh Choice" },
};
const MODES = [
  { key: "super_cool", has: "has_super_cool", icon: "mdi:snowflake", name: "Super cool" },
  { key: "super_freeze", has: "has_super_freeze", icon: "mdi:snowflake-variant", name: "Super freeze" },
  { key: "eco", has: "has_eco", icon: "mdi:leaf", name: "Eco" },
  { key: "holiday", has: "has_holiday", icon: "mdi:beach", name: "Holiday" },
];

const I18N = {
  en: {
    cooling: "Cooling down", warming: "Below the setting", steady: "On target", no_reading: "No reading",
    door_open: "Door open", door_alarm: "Door alarm", for_t: t => `· ${t}`,
    ask_off: m => `Turn ${m} off?`, send_err: m => `Couldn't send that: ${m}`,
    not_found: "Couldn't find a ConnectLife fridge. Set the entity option to the start of its entity IDs.",
    set_to: (z, v) => `${z}: set to ${v}`,
  },
  pt: {
    Fridge: "Frigorífico", Freezer: "Congelador", "Super cool": "Super frio", "Super freeze": "Super congelação", Eco: "Eco", Holiday: "Férias",
    Ambient: "Ambiente", Humidity: "Humidade", "Energy today": "Energia hoje", Set: "Definida", All_ok: "Tudo bem", Doors_open: "Porta aberta",
    cooling: "A arrefecer", warming: "Abaixo do definido", steady: "No ponto", no_reading: "Sem leitura",
    door_open: "Porta aberta", door_alarm: "Alarme de porta", for_t: t => `· ${t}`,
    ask_off: m => `Desligar ${m}?`, send_err: m => `Não foi possível enviar: ${m}`,
    not_found: "Não encontrei um frigorífico ConnectLife. Indique na opção entity o início dos IDs das entidades.",
    set_to: (z, v) => `${z}: definir ${v}`,
  },
  fr: {
    Fridge: "Réfrigérateur", Freezer: "Congélateur", "Super cool": "Super réfrigération", "Super freeze": "Super congélation", Eco: "Éco", Holiday: "Vacances",
    Ambient: "Température ambiante", Humidity: "Humidité", "Energy today": "Énergie aujourd'hui", Set: "Consigne", All_ok: "Tout va bien", Doors_open: "Porte ouverte",
    cooling: "En refroidissement", warming: "Sous la consigne", steady: "À la bonne température", no_reading: "Aucune donnée",
    door_open: "Porte ouverte", door_alarm: "Alarme de porte", for_t: t => `· ${t}`,
    ask_off: m => `Désactiver ${m} ?`, send_err: m => `Impossible d'envoyer : ${m}`,
    not_found: "Impossible de trouver un réfrigérateur ConnectLife. Renseignez l'option entity avec le préfixe des identifiants d'entité.",
    set_to: (z, v) => `${z} : réglé sur ${v}`,
  },
};
I18N.en.All_ok = "All good"; I18N.en.Doors_open = "Door open";
const LANG_ALIASES = { portugues: "pt", "português": "pt", portuguese: "pt", english: "en", ingles: "en", "inglês": "en", french: "fr", francais: "fr", "français": "fr" };
const pickLang = (c, h) => {
  const own = String(c.language || "").toLowerCase().trim(), forced = own && own !== "auto" ? LANG_ALIASES[own] || own : "";
  const l = String(forced || h?.locale?.language || h?.language || "en").toLowerCase().split(/[-_]/)[0];
  return I18N[l] ? l : "en";
};
const tr = (lang, key, ...a) => {
  const v = I18N[lang]?.[key] ?? I18N.en[key] ?? key;
  return typeof v === "function" ? v(...a) : v;
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = s => { const v = parseFloat(s?.state); return isNaN(v) ? null : v; };
const fmtT = (v, unit = "°") => v == null ? "–" : `${String(Math.round(v * 10) / 10).replace("-", "\u2212")}${unit}`;
const dur = s => s < 60 ? `${Math.round(s)} s` : s < 3600 ? `${Math.floor(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.floor(s % 3600 / 60)} min`;

// the fridge, drawn front on: 600 x 1100 (79 x 178 cm, a little squatter). White glass cross door:
// two doors on top, a dark band, two doors below, feet.
const DOORS = { tl: [30, 20, 266, 566], tr: [304, 20, 266, 566], bl: [30, 614, 266, 426], br: [304, 614, 266, 426] };
const fridgeSVG = finish => {
  const f = finish === "black" ? { g0: "#2c3036", g1: "#3d434a", g2: "#24282d", edge: "#15181b", refl: ".10" }
    : finish === "inox" ? { g0: "#b9bfc5", g1: "#eef0f2", g2: "#a9afb6", edge: "#8d949b", refl: ".18" }
    : { g0: "#eef1f4", g1: "#ffffff", g2: "#e4e8ec", edge: "#c9cfd6", refl: ".55" };
  const door = ([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#clfglass)" stroke="${f.edge}" stroke-width="2"/>
    <path d="M${x + w * .55} ${y + 4} L${x + w - 4} ${y + 4} L${x + w - 4} ${y + h * .32} Z" fill="#fff" opacity="${f.refl}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#clfshade)"/>`;
  return `<svg class="fridge" viewBox="0 0 600 1100" aria-hidden="true">
  <defs>
    <linearGradient id="clfglass" x1="0" x2="1"><stop offset="0" stop-color="${f.g0}"/><stop offset=".5" stop-color="${f.g1}"/><stop offset="1" stop-color="${f.g2}"/></linearGradient>
    <linearGradient id="clfshade" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".06"/></linearGradient>
    <radialGradient id="clfground"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="300" cy="1068" rx="300" ry="22" fill="url(#clfground)"/>
  <rect x="24" y="14" width="552" height="1032" rx="12" fill="#1c1f23"/>
  ${door(DOORS.tl)}${door(DOORS.tr)}
  <rect x="30" y="589" width="540" height="22" rx="3" fill="#2f3338"/>
  <rect x="34" y="595" width="18" height="10" rx="2" fill="#9aa1a8"/><rect x="548" y="595" width="18" height="10" rx="2" fill="#9aa1a8"/>
  <rect x="282" y="595" width="36" height="10" rx="2" fill="#9aa1a8"/>
  ${door(DOORS.bl)}${door(DOORS.br)}
  <rect x="50" y="1044" width="36" height="16" rx="3" fill="#2a2d31"/><rect x="514" y="1044" width="36" height="16" rx="3" fill="#2a2d31"/>
</svg>`;
};
const pct = ([x, y, w, h]) => ({ x: x / 6, y: y / 11, w: w / 6, h: h / 11 });

const CSS = `
:host { display:block;
  /* Origami (hazymorning/origami): the theme's variables when it is on, its dark tones otherwise */
  --o-text:var(--primary-text-color,#E5E3DD); --o-card:var(--ha-card-background,var(--card-background-color,#2F2D2A)); --o-ratio:var(--radius-ratio,.35);
  --o-fill:var(--fill-subtle,color-mix(in srgb, var(--o-text) 5%, transparent)); --o-fill-strong:var(--fill-strong,color-mix(in srgb, var(--o-text) 12%, transparent));
  --o-on:var(--toggle-on,color-mix(in srgb, var(--o-text) 85%, var(--o-card))); --o-muted:color-mix(in srgb, var(--o-text) 64%, transparent);
  --o-mini:var(--control-height-mini,32px); --o-icon:var(--control-height-icon,40px);
  --ok:var(--green-color,#AFC0AC); --warn:var(--orange-color,#EABA89); --bad:var(--red-color,#DA8282);
  --o-ease:var(--ease-standard,cubic-bezier(.22,1,.36,1)); --o-normal:var(--duration-normal,250ms); }
ha-card { display:block; background:var(--o-card); border:var(--ha-card-border-width,0) solid var(--ha-card-border-color,transparent);
  border-radius:var(--ha-card-border-radius,22px); box-shadow:var(--ha-card-box-shadow,none); padding:var(--card-padding,12px);
  color:var(--o-text); font-family:var(--primary-font-family, Montserrat, system-ui, sans-serif); font-weight:var(--ha-font-weight-normal,500); }
.head { display:flex; align-items:center; gap:8px; margin:2px 2px 12px 4px; min-height:var(--o-mini); }
.head .name { font-weight:var(--ha-font-weight-bold,700); font-size:var(--ha-font-size-l,18px); }
/* state chip, as the chips in Origami's headers: a dot in the state's colour */
.pill { margin-left:auto; display:flex; align-items:center; gap:7px; height:var(--o-mini); box-sizing:border-box; padding:0 12px;
  border-radius:calc(var(--o-mini) * var(--o-ratio)); background:var(--o-fill); font-size:var(--ha-font-size-s,14px); font-weight:700; white-space:nowrap; }
.pill::before { content:""; width:var(--dot-size,12px); height:var(--dot-size,12px); border-radius:50%; background:var(--ok); }
.pill.warn::before { background:var(--warn); } .pill.bad::before { background:var(--bad); }
/* mode buttons, as Origami's sub-buttons: a rounded square tray, filled with the active colour when on */
.modes { display:flex; flex-wrap:wrap; gap:var(--ha-space-2,8px); margin:0 0 12px; }
.modes:empty { display:none; }
.mode { display:flex; align-items:center; gap:8px; height:var(--o-icon); box-sizing:border-box; padding:0 14px 0 11px; border:none;
  border-radius:calc(var(--o-icon) * var(--o-ratio)); background:var(--o-fill); color:var(--o-text); font:inherit; font-size:var(--ha-font-size-s,14px); font-weight:700;
  cursor:pointer; -webkit-tap-highlight-color:transparent; touch-action:manipulation;
  transition:background-color var(--o-normal) ease, color var(--o-normal) ease, transform var(--duration-fast,150ms) var(--o-ease); }
.mode ha-icon { --mdc-icon-size:var(--icon-size-s,20px); color:var(--mc); transition:color var(--o-normal) ease; }
.mode:hover { background:var(--o-fill-strong); }
.mode.on { background:var(--o-on); color:var(--o-card); } .mode.on ha-icon { color:var(--o-card); }
.mode:active { transform:scale(var(--press-scale,.96)); }
.ask { display:flex; align-items:center; gap:8px; margin:0 0 12px; padding:8px 8px 8px 14px; border-radius:calc(var(--ha-card-border-radius,22px) * .7);
  background:var(--o-fill); }
.ask[hidden] { display:none; } .ask span { flex:1; font-size:var(--ha-font-size-s,14px); font-weight:500; }
.ask button { height:var(--o-mini); padding:0 14px; border:none; border-radius:calc(var(--o-mini) * var(--o-ratio)); background:var(--o-fill-strong); color:var(--o-text);
  font:inherit; font-size:var(--ha-font-size-s,14px); font-weight:700; cursor:pointer; }
.ask .go { background:var(--bad); color:var(--o-card); }
.err { font-size:13px; color:var(--bad); margin:-4px 4px 10px; } .err:empty { display:none; }
.pic { position:relative; margin:0 auto; max-width:var(--maxw,420px); container-type:inline-size; aspect-ratio:600/1100; }
.pic > svg.fridge { position:absolute; inset:0; width:100%; height:100%; filter:drop-shadow(0 6px 14px #0007); }
.at { position:absolute; }
.door { border-radius:1.4cqw; pointer-events:none; transition:box-shadow .4s, background .4s; }
.door { --red:var(--red-color,#DA8282); }
/* an open door is painted a soft red (the theme's red); the fridge's own door alarm makes it stronger and gently pulsing */
.door.open { background:color-mix(in srgb, var(--red) 30%, transparent); box-shadow:inset 0 0 0 .5cqw color-mix(in srgb, var(--red) 55%, transparent); }
.door.alarm { background:color-mix(in srgb, var(--red) 45%, transparent); box-shadow:inset 0 0 0 .7cqw color-mix(in srgb, var(--red) 80%, transparent),
  0 0 3cqw color-mix(in srgb, var(--red) 50%, transparent); animation:pulse 2s ease-in-out infinite; }
/* The compartment panels follow Origami (hazymorning/origami): its theme's variables when the Origami theme is on, its dark tones
   otherwise. Montserrat, corners at 35% of a control's height, a stepper capsule with − / + on rounded squares and the value in bold. */
.zone { font-family:var(--primary-font-family, Montserrat, system-ui, sans-serif); color:var(--o-text);
  transform:translate(-50%,-50%); box-sizing:border-box; border-radius:calc(var(--ha-card-border-radius,22px) * .8);
  background:color-mix(in srgb, var(--o-card) 90%, transparent); -webkit-backdrop-filter:blur(12px); backdrop-filter:blur(12px);
  box-shadow:inset 0 .5px 0 rgba(255,255,255,.06), 0 0 0 .5px rgba(0,0,0,.35), 0 1px 2px rgba(0,0,0,.3), 0 6px 14px -6px rgba(0,0,0,.5);
  padding:max(8px,2.4cqw) max(8px,2.4cqw) max(7px,2cqw); display:grid; gap:max(4px,1.2cqw); justify-items:center; text-align:center; z-index:2; }
.zone .lbl { font-size:clamp(11px,3cqw,14px); font-weight:700; color:var(--o-text); white-space:nowrap; display:flex; gap:6px; align-items:center; }
.zone .lbl .dot { width:9px; height:9px; border-radius:50%; background:var(--zc); flex:none; }
.zone .real { font-weight:700; line-height:1; font-size:clamp(22px,8.4cqw,38px); font-variant-numeric:tabular-nums; color:var(--o-text); letter-spacing:-.01em; cursor:pointer; }
.zone .stepper { display:flex; align-items:center; gap:max(4px,1cqw); padding:max(4px,1cqw); border-radius:calc(var(--sh) * var(--o-ratio) + max(4px,1cqw));
  background:var(--o-fill); --sh:clamp(28px,8.4cqw,36px); }
.zone .stepper .val { min-width:calc(var(--sh) * 1.35); font-weight:700; font-size:clamp(12px,3.4cqw,16px); font-variant-numeric:tabular-nums; color:var(--o-text);
  transition:opacity var(--duration-normal,250ms) ease; }
.zone .stepper button { width:var(--sh); height:var(--sh); border-radius:calc(var(--sh) * var(--o-ratio)); border:none; padding:0; cursor:pointer; display:grid; place-items:center;
  background:var(--o-fill-strong); color:var(--o-text); -webkit-tap-highlight-color:transparent; touch-action:manipulation;
  transition:background-color var(--duration-normal,250ms) ease, transform var(--duration-fast,150ms) var(--ease-standard,cubic-bezier(.22,1,.36,1)); }
.zone .stepper button ha-icon { --mdc-icon-size:calc(var(--sh) * .5); display:grid; place-items:center; }
.zone .stepper button:hover { background:color-mix(in srgb, var(--o-text) 18%, transparent); }
.zone .stepper button:active { transform:scale(var(--press-scale,.96)); }
.zone .stepper button:disabled { opacity:var(--opacity-disabled,.3); cursor:default; }
.zone.pending .stepper .val { opacity:var(--opacity-muted,.6); }
.zone .st { font-size:clamp(10px,2.7cqw,13px); font-weight:500; color:color-mix(in srgb, var(--o-text) 64%, transparent); display:flex; gap:4px; align-items:center;
  justify-content:center; line-height:1.2; max-width:100%; }
.zone .st.cool { color:var(--zc); } .zone .st.ok { color:var(--green-color,#AFC0AC); } .zone .st.warn { color:var(--orange-color,#EABA89); } .zone .st.bad { color:var(--red-color,#DA8282); }
.zone .st ha-icon { --mdc-icon-size:clamp(12px,3cqw,15px); }
.zone .badge { font-size:clamp(9px,2.4cqw,11px); font-weight:700; color:var(--o-card); background:var(--zc); border-radius:6px; padding:1px 6px; }
.zone .badge[hidden] { display:none; }
/* readings under the fridge, as Origami's header chips */
.info { display:flex; flex-wrap:wrap; justify-content:center; gap:var(--ha-space-2,8px); margin-top:12px; }
.info:empty { display:none; }
.chip { display:flex; align-items:center; gap:6px; height:var(--o-mini); box-sizing:border-box; padding:0 12px 0 9px; border-radius:calc(var(--o-mini) * var(--o-ratio));
  background:var(--o-fill); font-size:var(--ha-font-size-s,14px); color:var(--o-muted); cursor:pointer; }
.chip ha-icon { --mdc-icon-size:var(--icon-size-xs,18px); color:var(--o-muted); }
.chip b { font-weight:700; color:var(--o-text); }
@keyframes pulse { 50% { background:color-mix(in srgb, var(--red) 30%, transparent); } }
@media (prefers-reduced-motion:reduce) { .door.alarm { animation:none; } }
`;

class ConnectLifeFridgeCard extends HTMLElement {
  setConfig(c) {
    this._config = { ...c, title: c.name || "Fridge", ownTitle: !!c.name,
      variable_side: String(c.variable_side || "right").toLowerCase() === "left" ? "left" : "right" };
    this._ids = null;
    if (this.isConnected && this._hass) { this._build(); this._render(); }
  }
  getCardSize() { return 12; }
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement("connectlife-fridge-card-editor"); }
  connectedCallback() {
    if (!this.shadowRoot && this._config && this._hass) { this._build(); this._render(); }
    clearInterval(this._tick); this._tick = setInterval(() => this._doorTimes(), 1000);
  }
  disconnectedCallback() { clearInterval(this._tick); }
  set hass(h) {
    const first = !this._hass; this._hass = h;
    if (first || pickLang(this._config, h) !== this._lang) this._build();
    this._render();
  }
  _tr(k, ...a) { return tr(this._lang, k, ...a); }
  _title() { return this._config.ownTitle ? this._config.title : this._tr(this._config.title); }

  // which entity is which: from the entity registry (translation key, any language), else by entity ID ending
  _resolve() {
    const h = this._hass, ids = {};
    let prefix = this._config.entity ? String(this._config.entity).replace(/^[a-z_]+\./, "") : null;
    const reg = Object.values(h.entities || {}).filter(e => e.platform === "connectlife");
    let dev = null;
    if (prefix) dev = h.entities?.[`number.${prefix}_refrigerator_temperature`]?.device_id ?? null;
    else {
      const seed = reg.find(e => e.translation_key === "refrigerator_temperature" && e.entity_id.startsWith("number."))
        || Object.values(h.entities || {}).find(e => /^number\..+_refrigerator_temperature$/.test(e.entity_id))
        || { entity_id: Object.keys(h.states).find(id => /^number\..+_refrigerator_temperature$/.test(id)) || "" };
      dev = seed.device_id ?? null;
      const m = /^number\.(.+)_refrigerator_temperature$/.exec(seed.entity_id || ""); prefix = m ? m[1] : null;
    }
    const mine = dev ? reg.filter(e => e.device_id === dev) : [];
    for (const [k, d] of Object.entries(KEYS)) {
      let id = mine.find(e => d.tk.includes(e.translation_key) && e.entity_id.startsWith(d.domain + "."))?.entity_id;
      if (!id && prefix) id = d.ends.map(s => `${d.domain}.${prefix}_${s}`).find(x => h.states[x]);
      if (id) ids[k] = id;
    }
    this._prefix = prefix;
    return ids;
  }
  _id(k) { if (!this._ids || !this._ids.fridge_set) this._ids = this._resolve(); return this._ids[k]; }
  _s(k) { const id = this._id(k), s = id && this._hass.states[id]; return s && !["unknown", "unavailable", ""].includes(s.state) ? s : null; }
  _on(k) { const s = this._s(k); return s ? s.state === "on" : null; }

  _zonePos(z) {
    const v = this._config.variable_side, bottom = z === "fridge" ? null : (z === "var") === (v === "right") ? "br" : "bl";
    return z === "fridge" ? { door: [pct(DOORS.tl), pct(DOORS.tr)], x: 50, y: 25.5, w: 60 }
      : { door: [pct(DOORS[bottom])], x: bottom === "br" ? 72.83 : 27.17, y: 75.3, w: 38 };
  }

  _build() {
    const c = this._config, T = k => esc(this._tr(k)); this._lang = pickLang(c, this._hass);
    const r = this.shadowRoot || this.attachShadow({ mode: "open" });
    const zone = z => {
      const p = this._zonePos(z), Z = ZONES[z], name = z === "var" ? (c.variable_name || Z.name) : this._tr(Z.name);
      return `${p.door.map((d, i) => `<div class="at door" id="door-${z}-${i}" style="left:${d.x}%;top:${d.y}%;width:${d.w}%;height:${d.h}%"></div>`).join("")}
        <div class="at zone" id="z-${z}" style="--zc:${Z.colour};left:${p.x}%;top:${p.y}%;width:${p.w}%">
          <div class="lbl"><span class="dot"></span>${esc(name)}<span class="badge" id="b-${z}" hidden></span></div>
          <div class="real" id="r-${z}" title="${T("Real")}">—</div>
          <div class="stepper" title="${T("Set")}"><button id="m-${z}" aria-label="${T("Lower")}"><ha-icon icon="mdi:minus"></ha-icon></button><span class="val" id="s-${z}">–</span><button id="p-${z}" aria-label="${T("Raise")}"><ha-icon icon="mdi:plus"></ha-icon></button></div>
          <div class="st" id="st-${z}"></div>
        </div>`;
    };
    r.innerHTML = `<style>${CSS}</style>
    <ha-card>
      <div class="head"><span class="name">${esc(this._title())}</span><span class="pill" id="pill"></span></div>
      <div class="modes" id="modes"></div>
      <div class="ask" id="ask" hidden><span id="askT"></span><button id="askNo">${T("Cancel")}</button><button class="go" id="askYes">${T("Yes")}</button></div>
      <div class="err" id="err"></div>
      <div class="pic" id="pic" style="${c.max_width ? `--maxw:${esc(c.max_width)}` : ""}">
        ${fridgeSVG(c.finish)}
        ${zone("fridge")}${zone("freezer")}${zone("var")}
      </div>
      <div class="info" id="info"></div>
    </ha-card>`;
    for (const z of Object.keys(ZONES)) {
      r.getElementById(`m-${z}`).addEventListener("click", () => this._step(z, -1));
      r.getElementById(`p-${z}`).addEventListener("click", () => this._step(z, +1));
      r.getElementById(`r-${z}`).addEventListener("click", () => this._more(ZONES[z].real));
    }
    r.getElementById("askNo").addEventListener("click", () => this._ask(null));
    r.getElementById("askYes").addEventListener("click", () => { const k = this._asking; this._ask(null); if (k) this._toggle(k); });
    this._modesKey = null;
  }
  _more(k) { const id = this._id(k); if (id) this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: id }, bubbles: true, composed: true })); }

  _limits(z) {
    const Z = ZONES[z], set = this._s(Z.set);
    const lo = num(this._s(Z.min)) ?? set?.attributes?.min ?? Z.lo, hi = num(this._s(Z.max)) ?? set?.attributes?.max ?? Z.hi;
    // the integration's own number range can be wider than the fridge's: keep to the fridge's limits
    return [Math.max(lo, Z.lo - 6), Math.min(hi, Z.hi + 6), set?.attributes?.step || 1];
  }
  // − / +: change the shown value at once, send it when the taps stop
  _step(z, d) {
    const Z = ZONES[z], set = this._s(Z.set); if (!set) return;
    const [lo, hi, step] = this._limits(z);
    this._pending ??= {};
    const cur = this._pending[z]?.v ?? num(set);
    const v = Math.min(hi, Math.max(lo, (cur ?? lo) + d * step));
    clearTimeout(this._pending[z]?.t);
    this._pending[z] = { v, t: setTimeout(() => this._sendSet(z, v), 900) };
    this._render();
  }
  async _sendSet(z, v) {
    const id = this._id(ZONES[z].set), err = this.shadowRoot.getElementById("err");
    err.textContent = "";
    try { await this._hass.callService("number", "set_value", { entity_id: id, value: v }); }
    catch (e) { err.textContent = this._tr("send_err", e.message || e); }
    finally { setTimeout(() => { if (this._pending?.[z]?.v === v) { delete this._pending[z]; this._render(); } }, 4000); }
  }
  _ask(k) {
    const r = this.shadowRoot; this._asking = k; r.getElementById("ask").hidden = !k;
    if (k) r.getElementById("askT").textContent = this._tr("ask_off", this._tr(MODES.find(m => m.key === k).name));
  }
  async _toggle(k) {
    const err = this.shadowRoot.getElementById("err"); err.textContent = "";
    try { await this._hass.callService("switch", "toggle", { entity_id: this._id(k) }); }
    catch (e) { err.textContent = this._tr("send_err", e.message || e); }
  }

  _render() {
    const r = this.shadowRoot, h = this._hass, c = this._config; if (!r || !h || !r.getElementById("pill")) return;
    if (!this._ids?.fridge_set) this._ids = this._resolve();   // look the entities up once
    if (!this._ids.fridge_set && !this._ids.fridge_real) {
      r.getElementById("err").textContent = this._tr("not_found"); return;
    }
    let worst = 0, openAny = false;
    for (const [z, Z] of Object.entries(ZONES)) {
      const el = r.getElementById(`z-${z}`), set = this._s(Z.set), real = num(this._s(Z.real));
      const pend = this._pending?.[z], target = pend?.v ?? num(set), [lo, hi] = this._limits(z);
      el.style.display = set || this._s(Z.real) ? "" : "none";
      el.classList.toggle("pending", !!pend);
      r.getElementById(`r-${z}`).textContent = real == null ? "–" : fmtT(real);
      r.getElementById(`s-${z}`).textContent = target == null ? "–" : fmtT(target);
      r.getElementById(`m-${z}`).disabled = !set || target <= lo;
      r.getElementById(`p-${z}`).disabled = !set || target >= hi;
      // the compartment against its setting: more than 1.5° above = cooling down, way above = a warning
      const st = r.getElementById(`st-${z}`), diff = real != null && target != null ? real - target : null;
      let cls = "", txt = this._tr("no_reading"), icon = "mdi:help-circle-outline", level = 0;
      if (diff != null) {
        if (diff > (z === "fridge" ? 6 : 8)) { cls = "bad"; txt = this._tr("cooling"); icon = "mdi:alert"; level = 2; }
        else if (diff > 1.5) { cls = "cool"; txt = this._tr("cooling"); icon = "mdi:arrow-down-bold"; }
        else if (diff < -1.5) { cls = "warn"; txt = this._tr("warming"); icon = "mdi:arrow-up-bold"; }
        else { cls = "ok"; txt = this._tr("steady"); icon = "mdi:check-circle"; }
      }
      // door open (and the fridge's own "open too long" alarm)
      const open = this._on(Z.door), alarm = this._on(Z.alarm);
      if (open || alarm) {
        openAny = true; level = Math.max(level, alarm ? 2 : 1);
        cls = "bad"; icon = "mdi:door-open"; txt = this._tr(alarm ? "door_alarm" : "door_open");
        this._openSince ??= {}; this._openSince[z] ??= Date.now() - (num(this._s(Z.time)) || 0) * 1000;
      } else if (this._openSince) delete this._openSince[z];
      st.className = "st " + cls; st.dataset.txt = txt;
      st.innerHTML = `<ha-icon icon="${icon}"></ha-icon><span>${esc(txt)}</span>`;
      for (const d of r.querySelectorAll(`[id^="door-${z}-"]`)) { d.classList.toggle("open", !!open && !alarm); d.classList.toggle("alarm", !!alarm); }
      // Super cool / Super freeze running: a badge on its compartment
      const b = r.getElementById(`b-${z}`), m = Z.mode && this._on(Z.mode);
      b.hidden = !m; if (m) b.textContent = this._tr("Super");
      worst = Math.max(worst, level);
    }
    const pill = r.getElementById("pill");
    pill.className = "pill" + (worst === 2 || openAny ? " bad" : "");
    pill.textContent = this._tr(openAny ? "Doors_open" : worst === 2 ? "cooling" : "All_ok");

    // mode buttons: the ones the fridge says it has (existing_*), or your list
    const want = Array.isArray(c.modes) ? c.modes.map(String) : null;
    const modes = MODES.filter(m => this._id(m.key) && (want ? want.includes(m.key) : this._on(m.has) !== false));
    const mk = modes.map(m => m.key).join() + this._lang;
    const mbox = r.getElementById("modes");
    if (mk !== this._modesKey) {
      this._modesKey = mk;
      mbox.innerHTML = modes.map(m => `<button class="mode" data-k="${m.key}" style="--mc:${m.key === "super_freeze" ? ZONES.freezer.colour
        : m.key === "eco" ? "var(--green-color,#AFC0AC)" : m.key === "holiday" ? "var(--orange-color,#EABA89)" : ZONES.fridge.colour}"><ha-icon icon="${m.icon}"></ha-icon>${esc(this._tr(m.name))}</button>`).join("");
      mbox.querySelectorAll(".mode").forEach(b => b.addEventListener("click", () => {
        const k = b.dataset.k; if (this._on(k)) this._ask(k); else this._toggle(k);   // turning a mode off asks first
      }));
    }
    mbox.querySelectorAll(".mode").forEach(b => b.classList.toggle("on", !!this._on(b.dataset.k)));

    // under the fridge: ambient temperature, humidity, today's energy
    const info = Array.isArray(c.info) ? c.info.map(String) : ["ambient", "humidity", "energy"];
    const chips = [["ambient", "mdi:home-thermometer-outline", "Ambient", s => fmtT(num(s), " °C")],
      ["humidity", "mdi:water-percent", "Humidity", s => `${num(s)} %`],
      ["energy", "mdi:lightning-bolt-outline", "Energy today", s => `${(num(s) ?? 0).toLocaleString(this._lang, { maximumFractionDigits: 2 })} kWh`]]
      .filter(([k]) => info.includes(k) && this._s(k))
      .map(([k, i, n, f]) => `<span class="chip" data-k="${k}"><ha-icon icon="${i}"></ha-icon>${esc(this._tr(n))} <b>${esc(f(this._s(k)))}</b></span>`).join("");
    const ib = r.getElementById("info");
    if (ib.innerHTML !== chips) { ib.innerHTML = chips; ib.querySelectorAll(".chip").forEach(x => x.addEventListener("click", () => this._more(x.dataset.k))); }
    this._doorTimes();
  }
  // "Door open for 2 min", counting up
  _doorTimes() {
    const r = this.shadowRoot; if (!r || !this._openSince) return;
    for (const [z, t0] of Object.entries(this._openSince)) {
      const sp = r.querySelector(`#st-${z} span`), st = r.getElementById(`st-${z}`);
      if (sp && st) sp.textContent = `${st.dataset.txt} ${this._tr("for_t", dur((Date.now() - t0) / 1000))}`;
    }
  }
}
I18N.en.Super = "Super"; I18N.pt.Super = "Super"; I18N.en.Set = "Set";
Object.assign(I18N.pt, { Real: "Temperatura real", Set: "Temperatura definida", Lower: "Baixar", Raise: "Subir" });
Object.assign(I18N.en, { Real: "Real temperature", Set: "Set temperature", Lower: "Lower", Raise: "Raise" }); I18N.pt.Cancel = "Cancelar"; I18N.pt.Yes = "Sim";
Object.assign(I18N.fr, { Real: "Température réelle", Set: "Température réglée", Lower: "Diminuer", Raise: "Augmenter", Super: "Super", Cancel: "Annuler", Yes: "Oui" });
if (!customElements.get("connectlife-fridge-card")) customElements.define("connectlife-fridge-card", ConnectLifeFridgeCard);
window.customCards = window.customCards || [];
if (!window.customCards.some(c => c.type === "connectlife-fridge-card"))
  window.customCards.push({ type: "connectlife-fridge-card", name: "ConnectLife fridge", description: "Fridge, freezer and variable drawer: temperatures, set points, doors and modes" });

// ---------------------------------------------------------------------------------------------------------------
// Visual editor: title, language, entity, which lower door is the variable drawer, its name, finish, width.
const EDITOR_TXT = {
  en: { name: "Title", language: "Language of the card", entity: "Entity prefix (leave empty to find it)", variable_side: "Variable drawer (My Fresh Choice)",
        variable_name: "Variable drawer name", finish: "Fridge colour", max_width: "Maximum width (e.g. 380px)", auto: "Automatic (Home Assistant's language)",
        right: "Lower right", left: "Lower left", white: "White glass", inox: "Stainless steel", black: "Black" },
  pt: { name: "Título", language: "Língua da carta", entity: "Prefixo das entidades (vazio = encontrar sozinha)", variable_side: "Gaveta variável (My Fresh Choice)",
        variable_name: "Nome da gaveta variável", finish: "Cor do frigorífico", max_width: "Largura máxima (ex. 380px)", auto: "Automática (língua do Home Assistant)",
        right: "Em baixo à direita", left: "Em baixo à esquerda", white: "Vidro branco", inox: "Inox", black: "Preto" },
  fr: { name: "Titre", language: "Langue de la carte", entity: "Préfixe des entités (laisser vide pour le détecter)", variable_side: "Tiroir variable (My Fresh Choice)",
        variable_name: "Nom du tiroir variable", finish: "Couleur du réfrigérateur", max_width: "Largeur maximale (ex. 380px)", auto: "Automatique (langue de Home Assistant)",
        right: "En bas à droite", left: "En bas à gauche", white: "Verre blanc", inox: "Inox", black: "Noir" },
};
const DEFAULTS = { language: "auto", variable_side: "right", finish: "white" };
class ConnectLifeFridgeCardEditor extends HTMLElement {
  setConfig(c) { this._config = { ...c }; this._render(); }
  set hass(h) { this._hass = h; this._render(); }
  _schema(t) {
    const sel = (name, vals) => ({ name, selector: { select: { mode: "dropdown", options: vals.map(([v, l]) => ({ value: v, label: l })) } } });
    return [
      { name: "name", selector: { text: {} } },
      sel("language", [["auto", t.auto], ["pt", "Português"], ["fr", "Français"], ["en", "English"]]),
      { name: "entity", selector: { text: {} } },
      sel("variable_side", [["right", t.right], ["left", t.left]]),
      { name: "variable_name", selector: { text: {} } },
      sel("finish", [["white", t.white], ["inox", t.inox], ["black", t.black]]),
      { name: "max_width", selector: { text: {} } },
    ];
  }
  _render() {
    if (!this._hass || !this._config) return;
    const t = EDITOR_TXT[pickLang(this._config, this._hass)] || EDITOR_TXT.en;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", e => {
        const v = e.detail.value, out = { ...this._config };
        for (const { name } of this._schema(t)) {
          const x = v[name];
          if (x == null || x === "" || DEFAULTS[name] === x) delete out[name]; else out[name] = x;
        }
        this._config = out;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: out }, bubbles: true, composed: true }));
      });
      this.append(this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = this._schema(t);
    this._form.data = { ...DEFAULTS, ...this._config };
    this._form.computeLabel = f => t[f.name] || f.name;
  }
}
if (!customElements.get("connectlife-fridge-card-editor")) customElements.define("connectlife-fridge-card-editor", ConnectLifeFridgeCardEditor);
console.info(`%c CONNECTLIFE-FRIDGE-CARD %c v${CLF_VERSION} `, "background:#4fb3ff;color:#000;font-weight:700", "background:#222;color:#fff");
