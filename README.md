# Carta de Frigorífico ConnectLife (Home Assistant)

Uma carta para frigoríficos **Hisense** (e outros ConnectLife: Gorenje, ASKO, ATAG) ligados ao Home Assistant pela integração **ConnectLife** ([oyvindwe/connectlife-ha](https://github.com/oyvindwe/connectlife-ha)), no mesmo estilo da [carta hOn para máquina da loiça](https://github.com/gold01pt/ha-hon-dishwasher-card).

<p align="center"><img src="https://raw.githubusercontent.com/gold01pt/ha-connectlife-fridge-card/main/images/screenshot.png" alt="A carta em modo escuro e com o tema Origami claro (Super frio ligado e porta do frigorífico aberta)" width="640"></p>

O desenho segue o **Hisense RQ5P470SETE** (Cross Door, vidro branco, 483 L): frigorífico em cima, congelador e gaveta **My Fresh Choice** em baixo.

## O que mostra

- **As três zonas no próprio frigorífico:** Frigorífico, Congelador e My Fresh Choice, cada uma com:
  - a **temperatura real** em grande;
  - a **temperatura definida** com botões **− / +** (dentro dos limites que o frigorífico indica; vários toques seguidos enviam um só pedido);
  - o estado: **No ponto**, **A arrefecer** (real acima do definido), **Abaixo do definido**, ou aviso a vermelho se estiver muito acima.
- **Portas abertas:** a porta aberta fica pintada num **vermelho suave** no desenho e a zona mostra há quanto tempo está aberta. Com o alarme de porta do frigorífico, o vermelho fica mais forte e pulsa devagar.
- **Modos** como botões: **Super frio**, **Super congelação**, **Eco** e **Férias** — só os que o seu frigorífico tem. Desligar um modo pede confirmação. Com Super frio ou Super congelação ligados, a zona mostra "Super".
- **Por baixo:** temperatura e humidade ambiente e a energia gasta hoje. Toque num valor para ver o histórico.

## Estilo

A carta segue o estilo **[Origami](https://github.com/hazymorning/origami)**: letra Montserrat, cantos a 35% da altura de cada controlo, a temperatura definida numa cápsula com botões **− / +** e o valor a negrito, os modos como os sub-botões da Origami (preenchidos com a cor ativa quando ligados), o estado e os valores por baixo como os chips dos cabeçalhos. Com o tema Origami ativo, a carta usa as cores, a letra e os cantos do tema, em modo claro e escuro. Sem ele, usa os tons escuros da Origami.

## Instalação

### HACS / Marketplace

1. Abra o HACS e escolha **⋮ → Custom repositories** (nas versões 2026.11 ou mais recentes: **Definições → Marketplace → Add from link**).
2. Cole `https://github.com/gold01pt/ha-connectlife-fridge-card` e escolha o tipo **Dashboard**.
3. Procure **ConnectLife Fridge Card**, instale e recarregue o browser.

### Manual

1. Copie `connectlife-fridge-card.js` para `config/www/`.
2. Em **Definições → Painéis → ⋮ → Recursos**, adicione `/local/connectlife-fridge-card.js?v=1.0.0` como **Módulo JavaScript**.
3. Recarregue o browser.

## Utilização

```yaml
type: custom:connectlife-fridge-card
name: Frigorífico
language: pt
```

A carta **encontra o frigorífico sozinha**. Se tiver mais do que um, ou se não o encontrar, indique o início dos IDs das entidades. Por exemplo, se tem `number.cozinha_frigorifico_refrigerator_temperature`:

```yaml
type: custom:connectlife-fridge-card
entity: cozinha_frigorifico
```

Também tem **editor visual**: título, língua, prefixo, de que lado fica a gaveta variável, o nome dela, cor e largura.

### Opções

| Opção | O que faz |
|---|---|
| `entity` | Início dos IDs das entidades (por omissão: encontrado automaticamente) |
| `name` | Título |
| `language` | `pt` ou `en`, seja qual for a língua do Home Assistant (por omissão `auto`) |
| `variable_side` | Porta da gaveta variável (My Fresh Choice): `right` (omissão) ou `left` |
| `variable_name` | Nome da gaveta variável (por omissão "My Fresh Choice") |
| `finish` | Cor do frigorífico: `white` (vidro branco, omissão), `inox` ou `black` |
| `max_width` | Largura máxima, ex. `380px` |
| `modes` | Botões de modo a mostrar: `super_cool`, `super_freeze`, `eco`, `holiday` (por omissão os que o frigorífico tem) |
| `info` | Valores por baixo: `ambient`, `humidity`, `energy` (por omissão todos) |

## Entidades usadas

Para `entity: cozinha_frigorifico` (a carta também as encontra pela chave de tradução da integração, por isso funciona com o Home Assistant em qualquer língua):

| Entidade | Para quê |
|---|---|
| `number.…_refrigerator_temperature`, `_freezer_temperature`, `_variation_temperature` | Temperaturas definidas (− / +) |
| `sensor.…_refrigerator_real_temperature`, `_freezer_real_temperature`, `_variation_real_temperature` | Temperaturas reais |
| `sensor.…_refrigerator_min/max_temperature`, `_freeze_min/max_temperature`, `_variation_min/max_temperature` | Limites dos botões |
| `binary_sensor.…_refrigerator_room_open`, `_free_room_open`, `_variable_room_open` | Portas abertas |
| `binary_sensor.…_open_refrigerator_door_alarm`, `_open_freeze_door_alarm`, `_open_variation_door_alarm` | Alarmes de porta |
| `sensor.…_refrigerator_door_open_time`, `_freeze_door_open_time`, `_variation_door_open_time` | Há quanto tempo está aberta |
| `switch.…_super_cool`, `_super_freeze`, `_eco_mode`, `_holiday_mode` | Modos |
| `binary_sensor.…_existing_sr_mode`, `_existing_sf_mode`, `_existing_save_mode`, `_existing_holiday_mode` | Que modos o frigorífico tem |
| `sensor.…_environment_real_temperature`, `_environment_humidity`, `_daily_energy` | Ambiente e energia |

Faltando alguma, a carta simplesmente não mostra essa parte.

## Notas

- No RQ5P470SETE, a integração ConnectLife ainda não tem um mapeamento próprio (código `026-1b0470z0065j`), por isso o controlo da My Fresh Choice vem **escondido** por omissão. A carta usa-o na mesma.
- `preview.html` é uma pré-visualização com os valores de um RQ5P470SETE real (abra-a através de um servidor local, ex. `python3 -m http.server`).

MIT. Sem afiliação com Hisense ou ConnectLife.
