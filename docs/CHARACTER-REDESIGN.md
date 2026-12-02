# Character Redesign — shipped visual replacement

Status: **complete and live in the local build** (`V.VERSION = 'cvr-2026-12-02-4'`).
Every character face in the game now comes from the new artwork; the old PNGs are
kept only in `archive/characters-v1/` (not in `assets/`, so they never ship).

## Visual anchor

`assets/scenes/main_story/celeste_meeting/scene_01.jpg` — Celeste and the Main
Character in the flower shop. Premium anime fantasy, detailed faces, natural
proportions, soft realistic light, painted hair, Victorian lace/velvet, muted
warm palette. The new art was generated against that rendering, not a new style.

## Cast (1 MC + 9 NPC)

| id | character | identity held in every asset |
|----|-----------|------------------------------|
| `main` (Elara) | Main Character | adult woman, mid-twenties; long wavy pale champagne-blonde hair, lavender eyes, lavender flower above the ear, deep purple ribbon, lace-sleeved lavender-and-white Victorian gown, purple waist ribbon, white Mary Janes |
| `nyssa` | Village Guardian | lavender hair with braid, violet eyes, cream/purple dress, dark purple capelet, ring of cottage keys |
| `lucien` | Lighthouse Keeper | navy hair tied back, navy coat with gold embroidery and compass rose, tall boots |
| `elowen` | Greenhouse Gardener | short wavy brown hair, white ruffled shirt, olive waistcoat, embroidered apron |
| `rowan` | Windmill Keeper | dark curly hair, green-brown long coat, waistcoat, patterned tie |
| `mira` | Village Baker | brown hair in a soft updo with a white flower pin, cream blouse, brown lace-trimmed pinafore apron |
| `celeste` | Flower Shop Owner | wheat-blonde hair, large daisy pin, green eyes, cream lace dress with green ribbon |
| `theo` | Traveling Merchant | pale lavender hair, round glasses, purple hooded coat with gold trim, satchel |
| `aria` | Village Librarian | navy-blue bob, blue flower pin, glasses, cream lace blouse, long blue skirt |
| `finn` | Fisherman | auburn hair, straw hat, cream knit vest, suspenders |

## What ships per character

- **Full body**, head to feet, transparent background:
  `assets/portraits/<id>/fullbody.png` (MC: `assets/characters/main/fullbody.png`).
- **Eight expressions** per NPC — `neutral, happy, sad, smile, serious, thinking,
  concerned, gentle` — at 342 px: `assets/portraits/<id>/<mood>.png`.
  `neutral.png` is the close-up portrait and doubles as the neutral mood.
- **Twelve MC expressions** in `assets/characters/main/expressions/`; the eight
  the game plays are declared in `js/data/character.js` (`neutral, happy, sad,
  surprised, embarrassed, thinking, angry, thanking`). The extra `smile,
  serious, concerned, gentle` files are available for future dialogue contexts.
- NPCs have no `surprised` art; `NPC_ART_GAPS` in `js/data/npcs.js` lists
  `surprised` for all nine so the renderer falls back to `neutral` instead of
  requesting a missing file.

## Pipeline

1. One master full-body sheet per character (832×1248, plain background).
2. Expression sheets generated from the master URL and cut into cells, so the
   face, hair, accessory and outfit stay conditioned rather than re-invented.
3. `tools/character-cutout.php` flood-fills only the background connected to the
   border and feathers the edge:
   `php -d memory_limit=512M tools/character-cutout.php in.jpg out.png 26`
4. Resize and install into `assets/portraits/<id>/`; bump `V.VERSION` in
   `js/data/visual-registry.js` so portrait URLs cache-bust.
5. `./build.sh` packages them; `tools/build-deploy-assets.php` writes WebP q82
   copies (81 portrait files, 12.0 MB → 1.5 MB) for the published build.

## Where it is used

Title screen heroine medallion and character lineup, character creation,
profile, dialogue busts and expression changes, NPC interaction, People /
relationship journal, romance scenes, memory journal, cinematic fallback cards,
event illustrations and the loading art all read the same registry
(`SAN.visual`) or `SAN.data.mainCharacter`, so replacing the files replaced the
art everywhere with no per-screen asset lists.

## Cinematic plates

Character-bearing scene art was regenerated against the new cast: 16 non-mission
plates (`main_story/*_meeting`, `chance_meeting/scene_02–07`,
`romance/lighthouse_dusk`, `friendship/greenhouse_afternoon`,
`intimate/cottage_dawn`) and 33 mission plates. Environment-only plates and the
nine location backdrops were kept as they were, since no character appears in
them. Superseded plates are archived in `archive/scenes-v1/`.

## Verification

- `./build.sh` succeeds: 81 portraits, 63 cinematic plates, `deploy/public`
  8.4 MB (limit 10.5 MB).
- Browser, local `127.0.0.1:8091`: title medallion, People panel (9 new
  portraits), dialogue bust (Nyssa) and a replayed mission scene all load the
  new art at the `cvr-2026-12-02-4` version with no console errors.
- Contact sheets of the full cast (8 moods each) and of all 49 regenerated
  plates were reviewed for identity, framing and story fit.
