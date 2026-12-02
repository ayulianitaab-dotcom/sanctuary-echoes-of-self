# Scene Audit — mission completion cinematics

Scope: why story scenes stopped appearing at quest completion, what was restored,
which missions now carry a cinematic, and what art exists for them.

## What was actually lost

Nothing was deleted. `js/data/scenes.js` (the old catalogue, backdrop plates,
time tints, `sceneId`, `ILLUSTRATED`) and `js/data/scene-scripts.js`
(`mira-chat-first`, the legacy ids) are byte-identical to the state before the
cinematic work. All public `SAN.scenes` triggers that existed then still exist.

What broke is narrower: `SAN.quests.turnIn()` validated the last objective,
paid the rewards, and then showed a toast reading "Quest complete" — it never
called a scene. The story beats that used to arrive as ordinary dialogue (the
lamp, the letters, the windmill evening, the starflower) were written as quest
lines, not as cinematics, so the scene layer never received them.

## What was restored / added

- `js/data/mission-scenes.js` (`window.SAN_MISSION_SCENES`) — one entry per quest
  id, plus a shared `__board` entry for generated daily board deliveries.
  Mission scene id = `mission-<questId>`.
- `js/systems/scenes.js` — mission lookup, branch selection by save flag,
  `completeMission` (plays once, marks pending, autosaves), `resumePending`
  (offers an interrupted scene after loading), `showMission`, transcript
  capture, `openArt` lightbox, and mission-aware `replay`.
- `js/systems/quests.js` — `turnIn` plays the mission cinematic before the
  banner, suppresses the plain toast when a scene exists, `onMissionSeen`
  reports "Mission complete — <title>" afterwards, and `startNext` is shared
  so the next chapter also starts when a scene is finished after a reload.
- `js/systems/actions.js` — one lead-in line per giver when a scene follows, so
  the hand-in conversation no longer repeats the story.
- `js/ui/panels.js` — Scene Journal cards (mission name, location, day/season,
  thumbnail) with Replay / Illustration / Dialogue. Board hand-in closes the
  panel before the cinematic.
- `js/systems/state.js` — `scenes.played` and `scenes.pending` defaults, merged
  into older saves on load.
- `js/ui/screens.js` — continuing from the title screen also offers an
  interrupted mission scene.
- `build.sh`, `css/style.css`, `tools/build-deploy-assets.php` — data file in the
  build list, journal/lightbox styling, and a lighter WebP profile (`960 px`,
  `q62`) for `assets/scenes/missions/` so twenty stills fit the deploy budget.

Quest ids, quest text, rewards, relationship progress, memories, unlocked
content and save data are untouched; no migration renames anything.

## Missions with a completion scene

| Quest id | Mission | Character | Location | Illustration |
|---|---|---|---|---|
| `main_arrive` | A Room With A Window | Nyssa | Your Cottage | `missions/main_arrive/scene_02` |
| `main_first_plant` | Something Small and Green | Nyssa | The Garden | `missions/main_first_plant/scene_01` |
| `main_journal` | A Page Of Your Own | Nyssa | Your Cottage | `missions/main_journal/scene_01` |
| `main_meet` | The People Here | Nyssa | Sanctuary Village | `missions/main_meet/scene_01` |
| `lh_1` | The Light That Waits | Lucien | Lighthouse | `missions/lh_1/scene_02` |
| `lh_2` | Letters Never Sent | Lucien | Lighthouse | `missions/lh_2/scene_01` |
| `lh_3` | A Light You Keep | Lucien | Lamp Room | `missions/lh_3/scene_02` |
| `gh_1` | The Door Left Open | Elowen | Greenhouse | `missions/gh_1/scene_02` |
| `gh_2` | Two Pairs Of Hands | Elowen | Greenhouse | `missions/gh_2/scene_01` |
| `gh_3` | What We Grew | Elowen | Greenhouse | `missions/gh_3/scene_01` |
| `wm_1` | The Loop | Rowan | Windmill Yard | `missions/wm_1/scene_02` |
| `wm_2` | A Smaller Story | Rowan | Windmill | `missions/wm_2/scene_01` |
| `wm_3` | The Quiet After | Rowan | Windmill, Evening | `missions/wm_3/scene_01` |
| `side_mira` | Bread For The Baker | Mira | Bakery | `missions/side_mira/scene_01` |
| `side_finn` | The Star Hook | Finn | Pier | `missions/side_finn/scene_01` |
| `side_aria` | Margins | Aria | Library | `missions/side_aria/scene_01` |
| `side_celeste` | A Language Of Flowers | Celeste | Flower Shop | `missions/side_celeste/scene_01` |
| `side_theo` | A Fair Trade | Theo | Tea Shop | `missions/side_theo/scene_01` |
| `side_cat` | A Small Warm Thing | — | Your Cottage | `missions/side_cat/scene_01` |
| `side_memory` | A Garden In Stone | Nyssa | Memory Forest | `missions/side_memory/scene_01` |
| `board_*` | Village Board Delivery | — | Bulletin Board | plate only (`__board`) |

One illustration per mission. It is declared once on the mission entry as
`still` (plus `stillOn`, the frame that carries the moment); the scene engine
attaches it to the frame actually played, clamping the index when a variant set
is shorter than the base set. The 27 scattered per-frame `art:` refs were
removed, so no mission can drift back to two files. Every other frame
deliberately uses the approved fallback: location plate plus a single framed
expression portrait of the character (or the plate alone where no character is
present — daily board deliveries and `side_cat`).

Branching is in the dialogue, not in extra art: `lh_letter_choice` (read/sealed),
`lh_lamp_choice` (here/honest), `gh_help_choice` (stay/space) and
`reframe_choice` (kind/dismiss/skip) select different frames; the mission's one
still is shared by those branches.

## Assets

Twenty 1392×752 JPEGs in `assets/scenes/missions/`, generated in the game's
painterly-anime style. The deploy build re-encodes them to WebP at 960 px, q62.
Published bundle: 10,085,588 bytes of the 10,485,760 allowed (~400 KB spare).

Not yet illustrated (falls back to plate + portrait on purpose): daily board
deliveries, and every secondary frame of the twenty missions above.

## Verification performed

Local server (`php -S 127.0.0.1:8091`) and the game's own systems, driven in a
browser session:

- `main_arrive` turn-in: objectives complete → reward applied → scene opens with
  the location plate on frame 1 and `missions/main_arrive/scene_02.jpg` on
  frame 2 → scene closes → "Mission complete — A Room With A Window" toast, no
  plain "Quest complete" toast → next chapter started.
- Scene Journal: card shows mission title, location, day/season and the mission
  thumbnail; Replay reopens the scene with its illustration; Illustration opens
  the lightbox; Dialogue lists the saved transcript with speaker names. Replay
  adds no new journal entry.
- Quit mid-scene: reload while the scene was open → slot 1 still held
  `scenes.pending`; loading it offered "A moment is still waiting for you…";
  "Watch it now" resumed the same journal entry, and finishing it marked the
  mission watched, cleared pending and started the next chapter (`main_meet`).
- Duplicate guard: `completeMission` on an already-played mission returns false;
  `played` is keyed by quest id and persisted in the save.
- Branching: `lh_3` with `lh_lamp_choice = honest` shows "I do not know how long
  I can stay."; with `here` it shows "I am here.", both over the same still.
- Board quests resolve through `__board` and use the village plate.
- Rapid clicks during a frame cross-fade are now ignored; before that fix a
  second transition could step past the last frame and overwrite the last
  transcript line with the mission summary.

After a review pass the closing logic lives in one place (`finishMission`), used
both by a freshly watched scene and by a scene resumed from a save; the quest
layer only decides whether a scene played, and quests without a scene keep a
single banner. The duplicated `hasMission` guard in `turnIn`, the third
`showMission` argument, and the unused `markPending`/`clearPending`/`pending`
exports were removed. Re-checked after that pass: scene turn-in (one "Mission
complete" toast, next chapter, no duplicate log), quest without a scene (one
"Quest complete" toast, no journal entry), quit-mid-scene resume (offer, watch,
watched state, next chapter, same journal entry), and journal replay (no new
entry, illustration and transcript intact).

The two `resumePending` timers in the HUD and title-screen load paths are now
`SAN.scenes.offerPending(900)`, which replaces a pending offer instead of
stacking a second dialogue.

Not verified: the published (WebP) build on the live site, the full quest-line
playthroughs by hand, and the untouched friendship/romance/intimacy scenes
(they were not modified by this work).
