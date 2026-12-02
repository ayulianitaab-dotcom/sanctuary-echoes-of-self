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

| Quest id | Mission | Character | Location | First illustration |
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

Every playable mission now carries an illustration on each of its frames.
`stills` is declared once per frame set and runs parallel to `frames`: entry 0
is frame 1's art, entry 1 is frame 2's, and an empty entry falls back to the
location plate plus a framed expression portrait. A variant set carries its own
`stills`, so a branch can open on different art — `lh_3` shows the lamp-room
illustration whether it plays the base two-frame scene or the shorter
here/honest branch. Only the daily board template (`__board`) stays plate-only,
because its frames are generated from the real objective text.

Branching is in the dialogue and in the stills list: `lh_letter_choice`
(read/sealed), `lh_lamp_choice` (here/honest), `gh_help_choice` (stay/space) and
`reframe_choice` (kind/dismiss/skip) select different frames, and each branch
declares the art that belongs to it.

## Assets

Thirty-seven 1392×752 JPEGs in `assets/scenes/missions/`, generated in the
game's painterly-anime style: both frames of most missions, one shared still for
the single-frame variant branches. The deploy build re-encodes mission art at
840 px, q50 — tighter than the 1280 px location plates so thirty-seven files
still fit the deploy budget. Staged bundle: 10,356,129 bytes of the 10,485,760
allowed (~129 KB spare).

Still unillustrated on purpose: daily board deliveries only.

## Verification performed

Local server (`php -S 127.0.0.1:8091`) and the game's own systems, driven in a
browser session:

- `main_arrive` turn-in: objectives complete → reward applied → scene opens on
  the cottage illustration (frame 1) and the square illustration (frame 2) →
  scene closes → "Mission complete — A Room With A Window" toast, no plain
  "Quest complete" toast → next chapter started.
- Secondary art: frame 1 of `main_arrive` now loads
  `assets/scenes/missions/main_arrive/scene_01.webp` (840 px) instead of the
  plate + portrait card; a journal replay of `lh_3` shows `scene_01` on the base
  set and `scene_02` on the honest branch, each from its own `stills` list.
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
  I can stay."; with `here` it shows "I am here.", each branch over its own
  still.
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

Not verified: the deployed preview after this asset change, the full quest-line
playthroughs by hand, and the untouched friendship/romance/intimacy scenes
(they were not modified by this work). The WebP output itself was checked from
`deploy/public` on a local server (840 px files, all 200, console empty), but it
has not been deployed since the secondary frames were added.

## Cast replacement pass (2026-12-02)

All scene art whose frame shows a character was regenerated against the new
cast, so the plates and the dialogue portraits now agree. Paths and ids were not
changed; `js/data/mission-scenes.js` and `js/data/scene-scripts.js` still point at
the same `stills` / `art` entries, so Journal replay, mission branches,
illustration lightboxes and the pending-scene resume all resolve as before.

- Regenerated: 33 mission plates (`missions/**`) and 16 non-mission plates —
  `chance_meeting/scene_02–07`, the six `*_meeting` plates,
  `romance/lighthouse_dusk/scene_01–02`, `friendship/greenhouse_afternoon`,
  `intimate/cottage_dawn`.
- Kept: the nine location backdrops, `chance_meeting/scene_01`,
  `main_arrive/scene_01`, `side_cat/scene_01–02` and `side_memory/scene_01` —
  these are pure environment (or cat) plates with no old character in them.
- Superseded files are archived in `archive/scenes-v1/` (not under `assets/`, so
  they are never packaged).
- `V.VERSION` was bumped to `cvr-2026-12-02-4`, which also versions the scene
  URLs, so browsers request the new plates instead of cached ones.
- `./build.sh` passes: 63 plates packaged (mission 840 px q50, others 1280 px
  q78), `deploy/public` 8.4 MB of the 10.5 MB budget.
- Checked locally: a replayed mission scene loads `scene_01` then `scene_02` at
  `?v=cvr-2026-12-02-4` with an empty console. A contact sheet of all 49
  generated plates was reviewed for identity and story fit.

Still not verified: the published WebP build of these new plates (not deployed
since the change), and a hand-played pass through every mission branch.
