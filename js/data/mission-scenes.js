/* Sanctuary — mission completion scenes.
   One entry per quest id. A mission scene is a short illustrated sequence that
   plays after the last objective is validated, before the reward banner. The
   frames reuse the same shape as window.SAN_SCENE_SCRIPTS:
     shot   wide | medium | close | ots | side | low
     light  dawn | day | dusk | night | warm | forest
     lines  [{ who: 'narrator' | 'player' | npcId, text, choices? }]
   A mission declares `stills`, one entry per frame of its base set (parallel to
   `frames`): each is an illustration in assets/scenes/missions/<quest>/scene_NN
   or empty for the plate plus portrait fallback. A variant set carries its own
   `stills`, so a branch can show different art.
   An entry may carry `variants`; the first variant whose flag matches the save
   is played instead of the base frames, so a choice made earlier in the quest
   changes what the player sees. Mission scenes never touch gameplay state:
   rewards and completion already happened when the scene opens. */
(function () {
  const M = (window.SAN_MISSION_SCENES = window.SAN_MISSION_SCENES || {});

  /* ---------------- main story ---------------- */
  M.main_arrive = {
    mission: 'A Room With A Window',
    title: 'The First Morning',
    npc: 'nyssa',
    location: 'Your Cottage',
    backdrop: 'cottage_day',
    summary: 'You look around the cottage you inherited, then walk down to the fountain and tell Nyssa you are staying.',
    stills: ['missions/main_arrive/scene_01', 'missions/main_arrive/scene_02'],
    frames: [
      {
        shot: 'wide', light: 'dawn',
        lines: [
          { who: 'narrator', text: 'The cottage is smaller than the letter made it sound, and warmer. Dust turns slowly in the window light.' },
          { who: 'narrator', text: 'A chair, a desk, a stove that has been waiting a long time to be useful again.' },
        ],
      },
      {
        shot: 'medium', light: 'day',
        lines: [
          { who: 'narrator', text: 'Down in the square the fountain is talking to itself. Nyssa is sitting on the rim with her hands folded, as if she had an appointment with you.' },
          { who: 'nyssa', text: 'You looked around. Properly, I mean. Most people only look at the door and the roof and decide.' },
          { who: 'player', text: 'The roof needs work.' },
          { who: 'nyssa', text: 'Good. That means you are staying long enough to notice.' },
        ],
      },
    ],
  };

  M.main_first_plant = {
    mission: 'Something Small and Green',
    title: 'The Garden Wakes Up',
    npc: 'nyssa',
    location: 'The Garden',
    backdrop: 'garden',
    summary: 'You till the old beds, plant three seeds, water them and harvest the first crop. Nyssa comes to look at the soil on your hands.',
    stills: ['missions/main_first_plant/scene_01', 'missions/main_first_plant/scene_02'],
    frames: [
      {
        shot: 'medium', light: 'day',
        lines: [
          { who: 'narrator', text: 'The soil is heavier than you expected and cold under the surface. You work in rows because rows feel like a plan.' },
          { who: 'narrator', text: 'Three small hollows. Three seeds. Water, darkening the earth in a slow ring.' },
        ],
      },
      {
        shot: 'medium', light: 'warm',
        lines: [
          { who: 'nyssa', text: 'You have dirt under every nail. I am not going to pretend that is not the best part.' },
          { who: 'player', text: 'It grew. I did not really believe it would.' },
          { who: 'nyssa', text: 'It did. Things grow back. Even gardens. Even people, given a bit of weather and someone who keeps showing up.' },
        ],
      },
    ],
  };

  M.main_journal = {
    mission: 'A Page Of Your Own',
    title: 'For Whatever You Cannot Say',
    npc: 'nyssa',
    location: 'Your Cottage',
    backdrop: 'cottage_night',
    summary: 'You open the journal that was left on your desk and write the first honest page. Nyssa tells you what the forest stones are for.',
    stills: ['missions/main_journal/scene_01', 'missions/main_journal/scene_02'],
    frames: [
      {
        shot: 'close', light: 'warm',
        lines: [
          { who: 'narrator', text: 'The ribbon marks a page nobody has written on. The pen is where you left it, which is where you found it.' },
          { who: 'narrator', text: 'You write one sentence. Then another. The room does not react, which is exactly what you needed it to do.' },
        ],
      },
      {
        shot: 'medium', light: 'warm',
        lines: [
          { who: 'nyssa', text: 'You wrote it. Good. That page belongs to you now — not to the village, not to whoever left the book.' },
          { who: 'nyssa', text: 'The stones in the forest will open to you. They hold what people could not carry. You only have to visit one.' },
        ],
      },
    ],
  };

  M.main_meet = {
    mission: 'The People Here',
    title: 'Four Names, One Village',
    npc: 'nyssa',
    location: 'Sanctuary Village',
    backdrop: 'village',
    summary: 'You introduce yourself to four villagers and come back to the square with their names in your head.',
    stills: ['missions/main_meet/scene_01', 'missions/main_meet/scene_02'],
    frames: [
      {
        shot: 'wide', light: 'day',
        lines: [
          { who: 'narrator', text: 'By afternoon you have said your name so many times it has started to sound like a word in another language.' },
          { who: 'narrator', text: 'The baker. The keeper of the light. The gardener who does not know where to put his hands. The fisherman who laughs at his own jokes first.' },
        ],
      },
      {
        shot: 'medium', light: 'dusk',
        lines: [
          { who: 'nyssa', text: 'Four names. You are becoming a person of this village.' },
          { who: 'player', text: 'I will forget at least one by tomorrow.' },
          { who: 'nyssa', text: 'You will. Then you will use their name anyway and they will pretend not to notice how much it matters. That is how it works here.' },
        ],
      },
    ],
  };

  /* ---------------- questline: the lighthouse ---------------- */
  M.lh_1 = {
    mission: 'The Light That Waits',
    title: 'Two Shells and a Silent Chime',
    npc: 'lucien',
    location: 'The Lighthouse',
    backdrop: 'lighthouse',
    summary: 'You bring two spiral shells back from the shore. Lucien restrings the wind chime on his porch and lets it speak again.',
    stills: ['missions/lh_1/scene_01', 'missions/lh_1/scene_02'],
    frames: [
      {
        shot: 'wide', light: 'dusk',
        lines: [
          { who: 'narrator', text: 'The tide has left a line of small things along the shingle. Two spiral shells, whole, the colour of old teeth.' },
          { who: 'narrator', text: 'The lighthouse is already lit when you climb the path. It is always already lit. That is the whole of Lucien, in one sentence.' },
        ],
      },
      {
        shot: 'close', light: 'warm',
        lines: [
          { who: 'lucien', text: "You brought them. Two whole ones. He turns them over in his palm like they might be worth something." },
          { who: 'narrator', text: 'He threads them onto the chime with the concentration of a man defusing something. Then he steps back and lets the wind do the rest.' },
          { who: 'lucien', text: 'There. Four years of silence and it was two shells and ten minutes.' },
          { who: 'lucien', text: 'Thank you. I am not good at this part, so — thank you, and then we can talk about the weather.' },
        ],
      },
    ],
  };

  M.lh_2 = {
    mission: 'Letters Never Sent',
    title: 'The Drawer',
    npc: 'lucien',
    location: 'The Lighthouse',
    backdrop: 'lighthouse',
    summary: 'You show Lucien the photograph from the shore. He opens the drawer of unsent letters, and you decide together what to do with them.',
    stills: ['missions/lh_2/scene_01'],
    frames: [
      {
        shot: 'medium', light: 'night',
        lines: [
          { who: 'narrator', text: 'He does not take the photograph. His hands stay very still at his sides, the way hands do when they are being carefully managed.' },
          { who: 'lucien', text: 'That is my mother. And me, before. I was eight. I remember the wind that day and nothing else about it.' },
          { who: 'narrator', text: 'The drawer is shallow and full of envelopes. Four years of letters, all addressed, none sent.' },
        ],
      },
    ],
    variants: [
      {
        flag: 'lh_letter_choice', value: 'read',
        stills: ['missions/lh_2/scene_01'],
        frames: [
          {
            shot: 'close', light: 'warm',
            lines: [
              { who: 'narrator', text: 'You read them together, out loud, taking turns. Weather. A recipe for plum cake. An apology that arrives three sentences later than it should.' },
              { who: 'lucien', text: "She says she is sorry she was not braver. He laughs once, wetly. \"She sounds exactly like me.\"" },
              { who: 'lucien', text: 'I have been waiting four years for a sentence that was never written. This is not that sentence. But it is something I can hold.' },
            ],
          },
        ],
      },
      {
        flag: 'lh_letter_choice', value: 'sealed',
        stills: ['missions/lh_2/scene_01'],
        frames: [
          {
            shot: 'medium', light: 'night',
            lines: [
              { who: 'narrator', text: 'You close the drawer together, gently, the way you close a door on a room someone is sleeping in.' },
              { who: 'lucien', text: 'Not today. Maybe not ever. I do not have to open a thing to be allowed to move on from it.' },
              { who: 'lucien', text: 'Thank you for not pushing. People always push. They think it is helping.' },
            ],
          },
        ],
      },
    ],
  };

  M.lh_3 = {
    mission: 'A Light You Keep',
    title: 'The Lamp Room',
    npc: 'lucien',
    location: 'The Lighthouse, Lamp Room',
    backdrop: 'lighthouse',
    summary: 'You light the great lamp with Lucien at dusk. The light goes out over the water, and he says the thing he has never said.',
    stills: ['missions/lh_3/scene_01', 'missions/lh_3/scene_02'],
    frames: [
      {
        shot: 'wide', light: 'night',
        lines: [
          { who: 'narrator', text: 'The lamp room is all brass and glass and the sound of the sea trying to get in. Lucien hands you the long lighter without a word.' },
          { who: 'lucien', text: 'Your turn. If you want. You can hand it back — that is allowed.' },
        ],
      },
      {
        shot: 'close', light: 'warm',
        lines: [
          { who: 'narrator', text: 'The wick catches. The room goes gold, then white, then gold again, and a long path of light unrolls across the water.' },
          { who: 'lucien', text: 'I have been the one who keeps the light for everyone. I did not think anyone would ever keep one for me.' },
          { who: 'lucien', text: 'You do not have to promise anything. I am trying to learn that people can be here without promising.' },
        ],
      },
    ],
    variants: [
      {
        flag: 'lh_lamp_choice', value: 'here',
        stills: ['missions/lh_3/scene_02'],
        frames: [
          { shot: 'close', light: 'warm', lines: [
            { who: 'narrator', text: 'The wick catches. Gold, white, gold. The sea takes the light and carries it out past the point.' },
            { who: 'player', text: 'I am here.' },
            { who: 'narrator', text: 'He nods, once, and looks out at the water instead of at you, which is how you know it landed.' },
            { who: 'lucien', text: 'That is enough. That is actually enough.' },
          ] },
        ],
      },
      {
        flag: 'lh_lamp_choice', value: 'honest',
        stills: ['missions/lh_3/scene_02'],
        frames: [
          { shot: 'close', light: 'warm', lines: [
            { who: 'narrator', text: 'The wick catches. Gold, white, gold. Below, the village windows answer one by one.' },
            { who: 'player', text: 'I do not know how long I can stay.' },
            { who: 'lucien', text: "That is the most honest thing anyone has said to me in years. He smiles. \"I can work with honest.\"" },
          ] },
        ],
      },
    ],
  };

  /* ---------------- questline: the greenhouse ---------------- */
  M.gh_1 = {
    mission: 'The Door Left Open',
    title: 'The Pile of Weeds',
    npc: 'elowen',
    location: 'The Shared Greenhouse',
    backdrop: 'greenhouse',
    summary: 'Elowen insists he is nearly done. You find a way to help without taking the work out of his hands.',
    stills: ['missions/gh_1/scene_02'],
    frames: [
      {
        shot: 'wide', light: 'day',
        lines: [
          { who: 'narrator', text: 'The greenhouse is hot and green and full of things breathing. Elowen is on his knees in the middle of it, surrounded by a heap of pulled weeds.' },
          { who: 'elowen', text: 'I am nearly done. It is fine. You do not have to — I have it.' },
          { who: 'narrator', text: 'His hands are shaking slightly. The heap is not nearly done. Neither of you says so.' },
        ],
      },
    ],
    variants: [
      {
        flag: 'gh_help_choice', value: 'stay',
        stills: ['missions/gh_1/scene_02'],
        frames: [
          { shot: 'medium', light: 'day', lines: [
            { who: 'narrator', text: 'You kneel down and start pulling weeds beside him. Neither of you speaks for ten minutes. It is not uncomfortable.' },
            { who: 'elowen', text: "...This is okay,\" he says, as if checking the words for holes. \"This is okay.\"" },
            { who: 'elowen', text: 'Thank you. I hated that. I might do it again.' },
          ] },
        ],
      },
      {
        flag: 'gh_help_choice', value: 'space',
        stills: ['missions/gh_1/scene_02'],
        frames: [
          { shot: 'medium', light: 'day', lines: [
            { who: 'narrator', text: 'You stack the soft fibre by the door where he can reach it, then step back out into the cool of the yard.' },
            { who: 'elowen', text: 'He looks at the stack. Then at you. "...That is the right amount of help," he says. "How did you know?"' },
            { who: 'elowen', text: 'People usually take the trowel out of my hand and then act surprised when I do not thank them.' },
          ] },
        ],
      },
    ],
  };

  M.gh_2 = {
    mission: 'Two Pairs Of Hands',
    title: 'Planting the Beds',
    npc: 'elowen',
    location: 'The Shared Greenhouse',
    backdrop: 'greenhouse',
    summary: 'You plant and water the shared beds together. Elowen says the sentence he practised, and means it.',
    stills: ['missions/gh_2/scene_01', 'missions/gh_2/scene_02'],
    frames: [
      {
        shot: 'medium', light: 'day',
        lines: [
          { who: 'narrator', text: 'Two pairs of hands make the work strange and quick. He digs, you plant, he waters what you planted, and neither of you says who is in charge.' },
          { who: 'elowen', text: 'I practised asking you. In the shed. Out loud. I want you to know the effort was not casual.' },
          { who: 'player', text: 'It did not sound practised.' },
          { who: 'elowen', text: 'Good. It felt like asking for a kidney.' },
        ],
      },
      {
        shot: 'close', light: 'warm',
        lines: [
          { who: 'narrator', text: 'The last bed is watered. The light through the glass turns everything the colour of weak tea.' },
          { who: 'elowen', text: 'I keep waiting for you to be annoyed with me. You keep not being.' },
          { who: 'narrator', text: 'He says it plainly, without apologising for it, which is new.' },
        ],
      },
    ],
  };

  M.gh_3 = {
    mission: 'What We Grew',
    title: 'The Starflower',
    npc: 'elowen',
    location: 'The Shared Greenhouse',
    backdrop: 'greenhouse',
    summary: 'The first starflower opens in the shared greenhouse. Elowen sits with you among the flowers and admits he is proud.',
    stills: ['missions/gh_3/scene_01', 'missions/gh_3/scene_02'],
    frames: [
      {
        shot: 'close', light: 'warm',
        lines: [
          { who: 'narrator', text: 'It opens over the course of an afternoon, which is impatient for a flower and an eternity for a person watching one.' },
          { who: 'elowen', text: 'The starflower. I did not think it would take. I have been waiting for it to be a mistake.' },
          { who: 'narrator', text: 'It keeps just being a flower.' },
        ],
      },
      {
        shot: 'wide', light: 'dusk',
        lines: [
          { who: 'narrator', text: 'You sit on the bench among the beds. His sleeve is muddy at the cuff. He does not seem to notice.' },
          { who: 'elowen', text: 'I grew this. We grew this. I do not know which one to be proud of.' },
          { who: 'player', text: 'Both, I think.' },
          { who: 'elowen', text: 'I am told you are allowed to have both. I am choosing to believe it.' },
        ],
      },
    ],
  };

  /* ---------------- questline: the windmill ---------------- */
  M.wm_1 = {
    mission: 'The Loop',
    title: 'A Smaller Story',
    npc: 'rowan',
    location: 'The Windmill Yard',
    backdrop: 'windmill',
    summary: 'You sit with Rowan on the mill steps and help him reframe one thought. Which thought you choose decides what he carries away.',
    stills: ['missions/wm_1/scene_02'],
    frames: [
      {
        shot: 'medium', light: 'day',
        lines: [
          { who: 'narrator', text: 'Rowan is on the mill steps with his elbows on his knees, watching the sails turn as if they were a conversation he keeps losing.' },
          { who: 'rowan', text: 'They invited me to the tea gathering. I have decided it is out of pity. I have a whole case built for this.' },
          { who: 'rowan', text: 'Say something. Anything. I will be reasonable about it. Probably.' },
        ],
      },
    ],
    variants: [
      {
        flag: 'reframe_choice', value: 'kind',
        stills: ['missions/wm_1/scene_02'],
        frames: [
          { shot: 'close', light: 'warm', lines: [
            { who: 'player', text: 'Or maybe they just like you.' },
            { who: 'narrator', text: 'He blinks. The sails turn twice before he says anything.' },
            { who: 'rowan', text: '...Huh. That is a much smaller story than the one I built.' },
            { who: 'rowan', text: 'The fog version is always bigger. That is how you know it is fog. I am going to write that on the mill wall.' },
          ] },
        ],
      },
      {
        flag: 'reframe_choice', value: 'dismiss',
        stills: ['missions/wm_1/scene_02'],
        frames: [
          { shot: 'close', light: 'day', lines: [
            { who: 'player', text: 'You are overthinking it.' },
            { who: 'rowan', text: "I know. That is the problem. He rubs his eyes. \"Gently, though. Gently is better.\"" },
            { who: 'rowan', text: 'But you stayed. That helps more than being right.' },
          ] },
        ],
      },
      {
        flag: 'reframe_choice', value: 'skip',
        stills: ['missions/wm_1/scene_02'],
        frames: [
          { shot: 'wide', light: 'dusk', lines: [
            { who: 'player', text: 'We do not have to talk about it.' },
            { who: 'rowan', text: "Thank you. He sags with relief. \"I can be quiet with someone. I forgot that was allowed.\"" },
            { who: 'narrator', text: 'You sit on the mill steps and watch the sails turn. It is enough, and neither of you has to name it.' },
          ] },
        ],
      },
    ],
  };

  M.wm_2 = {
    mission: 'A Smaller Story',
    title: 'Eleven Pages of Fog',
    npc: 'rowan',
    location: 'The Windmill',
    backdrop: 'windmill',
    summary: 'You gather Rowan\'s scattered notes and lay them out on the mill table. He puts them in a drawer and opens a window.',
    stills: ['missions/wm_2/scene_01', 'missions/wm_2/scene_02'],
    frames: [
      {
        shot: 'medium', light: 'day',
        lines: [
          { who: 'narrator', text: 'You lay the pages out on the mill table in the order you found them, which is not an order at all.' },
          { who: 'narrator', text: 'Eleven pages of "it is fine, probably." One of them has a small drawing of a cloud with a face.' },
          { who: 'rowan', text: "\"That is a lot of fog,\" he says. \"But it is just fog. It is not a verdict.\"" },
        ],
      },
      {
        shot: 'wide', light: 'warm',
        lines: [
          { who: 'narrator', text: 'He puts them in the drawer, closes it, and opens the window. The sails creak. The room smells of wheat and dust and outside.' },
          { who: 'rowan', text: 'You did not read them. I know you did not. I keep checking and you keep having not read them.' },
          { who: 'player', text: 'They are yours.' },
          { who: 'rowan', text: 'Yes. That is — yes. Thank you for understanding the shape of that.' },
        ],
      },
    ],
  };

  M.wm_3 = {
    mission: 'The Quiet After',
    title: 'An Evening Without Fixing',
    npc: 'rowan',
    location: 'The Windmill, Evening',
    backdrop: 'windmill',
    summary: 'You go to the windmill at dusk. Rowan has made tea, and nobody analyses anything.',
    stills: ['missions/wm_3/scene_01', 'missions/wm_3/scene_02'],
    frames: [
      {
        shot: 'wide', light: 'dusk',
        lines: [
          { who: 'narrator', text: 'Evening at the windmill. The sails turn slowly. Rowan is sitting on the step with two cups of tea he did not mention making.' },
          { who: 'rowan', text: 'I have not analysed anything for an hour. It is very loud in a completely different way.' },
          { who: 'rowan', text: 'I keep almost saying something self-critical. Can we just — not? For a bit?' },
        ],
      },
      {
        shot: 'close', light: 'night',
        lines: [
          { who: 'narrator', text: 'You sit. The wind moves through the wheat. Somewhere behind the mill a cat is being extremely judgmental about a beetle.' },
          { who: 'rowan', text: 'This is the quiet I have been trying to reach for years. Turns out it is not a place. It is a permission.' },
          { who: 'narrator', text: 'Neither of you says anything for a long time. It is the good kind of long time.' },
        ],
      },
    ],
  };

  /* ---------------- side quests ---------------- */
  M.side_mira = {
    mission: 'Bread For The Baker',
    title: 'Five Minutes, With A Witness',
    npc: 'mira',
    location: "Mira's Bakery",
    backdrop: 'bakery',
    summary: 'You bring Mira something she did not bake herself. She sits down in her own shop for the first time all day.',
    stills: ['missions/side_mira/scene_01', 'missions/side_mira/scene_02'],
    frames: [
      {
        shot: 'medium', light: 'warm',
        lines: [
          { who: 'narrator', text: 'The bakery is loud with itself: the oven ticking, the trays settling, flour hanging in the light like weather.' },
          { who: 'mira', text: "You brought me something. And it is not bread. She holds it like it might dissolve." },
          { who: 'mira', text: 'I am going to sit down. For five minutes. In front of a witness.' },
        ],
      },
      {
        shot: 'close', light: 'warm',
        lines: [
          { who: 'narrator', text: 'She sits. She takes one bite and closes her eyes, and the whole shop seems to wait for her verdict.' },
          { who: 'mira', text: 'Oh, that is good. That is very good. Do not tell anyone I said that about someone else\'s baking.' },
          { who: 'player', text: 'Your secret is safe with the entire village.' },
          { who: 'mira', text: 'You are terrible. Stay for a cup of tea.' },
        ],
      },
    ],
  };

  M.side_finn = {
    mission: 'The Star Hook',
    title: 'What the Sea Gave Back',
    npc: 'finn',
    location: 'The Pier',
    backdrop: 'beach_sunset',
    summary: 'You find Finn\'s grandfather\'s star-shaped hook on the pier. He holds the last of his grandfather that he actually used.',
    stills: ['missions/side_finn/scene_01', 'missions/side_finn/scene_02'],
    frames: [
      {
        shot: 'medium', light: 'dusk',
        lines: [
          { who: 'narrator', text: 'It was caught between two planks at the end of the pier, glinting like it had been waiting to be noticed.' },
          { who: 'finn', text: "My grandfather's hook. Finn is quiet for a long moment. \"I told everyone it was not important.\"" },
        ],
      },
      {
        shot: 'close', light: 'warm',
        lines: [
          { who: 'finn', text: "You know what he used to say? The sea gives you what it gives you. He smiles. \"It gave me this back.\"" },
          { who: 'player', text: 'It was under the fourth plank.' },
          { who: 'finn', text: 'Of course it was. He always stood on the fourth plank. I am going to have to stop saying I do not care about things.' },
        ],
      },
    ],
  };

  M.side_aria = {
    mission: 'Margins',
    title: 'Filed Under Things Worth Keeping',
    npc: 'aria',
    location: 'The Library',
    backdrop: 'library',
    summary: 'You give Aria two pages of your journal for the village ledger. She files them without reading them, mostly.',
    stills: ['missions/side_aria/scene_01', 'missions/side_aria/scene_02'],
    frames: [
      {
        shot: 'medium', light: 'warm',
        lines: [
          { who: 'narrator', text: 'The library smells of old paper and the small heat of a lamp left on. Aria clears a space on the desk as if it were a ceremony.' },
          { who: 'aria', text: 'Two pages. I am filing them under "things that arrived and were worth keeping".' },
          { who: 'narrator', text: 'She slides them into the ledger without reading them. Her hands are very careful.' },
        ],
      },
      {
        shot: 'close', light: 'warm',
        lines: [
          { who: 'aria', text: 'I did not read them. I wanted to. I did not. I would like it noted that I am a professional.' },
          { who: 'player', text: 'Noted.' },
          { who: 'aria', text: 'The ledger has births, storms and the price of onions. Now it has you. Onions have been the same price for nine years; you are the more interesting entry.' },
        ],
      },
    ],
  };

  M.side_celeste = {
    mission: 'A Language Of Flowers',
    title: 'Lavender, Bluebell, Marigold',
    npc: 'celeste',
    location: 'The Flower Shop',
    backdrop: 'flower',
    summary: 'Celeste arranges your three flowers into a bouquet for the lighthouse and refuses to say who it is for.',
    stills: ['missions/side_celeste/scene_01', 'missions/side_celeste/scene_02'],
    frames: [
      {
        shot: 'close', light: 'day',
        lines: [
          { who: 'narrator', text: 'She arranges them without a word: lavender for steadiness, bluebell for constancy, marigold for warmth.' },
          { who: 'narrator', text: 'The bouquet comes out slightly asymmetrical and very alive, which is the best possible result.' },
          { who: 'celeste', text: "\"He will know,\" she says. \"But he will not have to say it. That is the whole art.\"" },
        ],
      },
      {
        shot: 'medium', light: 'warm',
        lines: [
          { who: 'player', text: 'You could just tell him.' },
          { who: 'celeste', text: "I could. I have had years to do that. She trims a stem. \"Flowers do not require you to explain yourself. That is their whole value.\"" },
          { who: 'celeste', text: 'Take them up at dusk. Put them where the lamp light will find them. Then come back and tell me what he did not say.' },
        ],
      },
    ],
  };

  M.side_theo = {
    mission: 'A Fair Trade',
    title: 'Three Notes, Then Silence',
    npc: 'theo',
    location: 'The Tea Shop',
    backdrop: 'teashop',
    summary: 'You show Theo the broken music box. He recognises it, and decides what to do with the thing he sold years ago.',
    stills: ['missions/side_theo/scene_01', 'missions/side_theo/scene_02'],
    frames: [
      {
        shot: 'medium', light: 'warm',
        lines: [
          { who: 'narrator', text: 'Theo turns the music box over three times. Three notes, then silence, then a brave attempt at starting again.' },
          { who: 'narrator', text: 'His face does something complicated and then settles into being a merchant\'s face again, badly.' },
          { who: 'theo', text: 'This was mine. A long time ago. I sold it in a town I have been trying to forget.' },
        ],
      },
      {
        shot: 'close', light: 'warm',
        lines: [
          { who: 'theo', text: 'Keep it. Or throw it in the sea. Either is a decision. That is the important part.' },
          { who: 'player', text: 'You could keep it.' },
          { who: 'theo', text: "I could. He closes the lid gently. \"No. Some things you carry by putting them down properly. Take it. Play it badly. It was always meant to be played badly.\"" },
        ],
      },
    ],
  };

  M.side_cat = {
    mission: 'A Small Warm Thing',
    title: 'A Very Good Bed',
    npc: null,
    location: 'Your Cottage',
    backdrop: 'cottage_day',
    summary: 'You build a cat bed and put it in the sunbeam. Your cat investigates it with deep suspicion, then claims it.',
    stills: ['missions/side_cat/scene_01', 'missions/side_cat/scene_02'],
    frames: [
      {
        shot: 'medium', light: 'warm',
        lines: [
          { who: 'narrator', text: 'You set the bed down in the square of afternoon light. Your cat watches from the windowsill with the expression of an inspector.' },
          { who: 'narrator', text: 'It investigates with deep suspicion. It circles once. Twice. It lies down and is asleep in four seconds.' },
        ],
      },
      {
        shot: 'close', light: 'warm',
        lines: [
          { who: 'narrator', text: 'The cottage is quiet. The sunbeam moves slowly across the floor and the cat moves with it, in its sleep, without waking.' },
          { who: 'narrator', text: 'You sit down on the floor beside the bed. It is not an urgent thing, this. It is just a small warm thing, in a room, with you in it.' },
        ],
      },
    ],
  };

  M.side_memory = {
    mission: 'A Garden In Stone',
    title: 'The Stones That Hold',
    npc: 'nyssa',
    location: 'The Memory Forest',
    backdrop: 'forest',
    summary: 'You care for three memory stones. Nyssa finds you on the path and tells you that visiting counts.',
    stills: ['missions/side_memory/scene_01', 'missions/side_memory/scene_02'],
    frames: [
      {
        shot: 'wide', light: 'forest',
        lines: [
          { who: 'narrator', text: 'Three stones, ringed by smaller stones, in a clearing that keeps its own kind of quiet.' },
          { who: 'narrator', text: 'You water one. You set flowers at the second. At the third you simply sit, which turns out to be the hardest of the three.' },
        ],
      },
      {
        shot: 'medium', light: 'forest',
        lines: [
          { who: 'nyssa', text: 'You watered a stone. It sounds foolish. It is not.' },
          { who: 'nyssa', text: 'Some things only need to be visited. You have visited.' },
          { who: 'player', text: 'I did not fix anything.' },
          { who: 'nyssa', text: 'No. You carried it company. That is a different verb, and it is the one that works.' },
        ],
      },
    ],
  };

  /* ---------------- shared fallback: daily board deliveries ----------------
     Board quests are generated at runtime from D.boardQuests, so they share one
     scene that reads the real objective text instead of inventing a story. */
  M.__board = {
    mission: 'Village Board Delivery',
    title: 'Delivered',
    cat: 'daily',
    npc: null,
    location: 'The Village Bulletin Board',
    backdrop: 'village',
    summary: 'You deliver what the board asked for and pin the receipt back where it belongs.',
    frames: [
      {
        shot: 'wide', light: 'day',
        lines: [
          { who: 'narrator', text: 'The board is crowded with paper: requests, notices, one drawing of a cat that has been there for months.' },
          { who: 'narrator', text: 'You pin the delivery slip where the request used to be. Somewhere behind you, a door opens and someone says your name.' },
          { who: 'narrator', text: 'By the time you turn around, the basket on the step is already lighter. Sanctuary does not make a ceremony of being helped.' },
        ],
      },
    ],
  };
})();
