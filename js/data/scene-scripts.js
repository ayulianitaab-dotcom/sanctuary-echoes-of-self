/* Sanctuary — cinematic scene scripts.
   A script is a sequence of illustrated shots with the lines spoken over each
   one. The images are generated at build time and cached in assets/scenes/;
   the game never asks an image API for anything while playing.

   Frame fields:
     art    scene asset id, resolved to assets/scenes/<art>.<ext>
            (omit it to reuse the location plate with the official artwork)
     shot   wide | medium | close | ots | side | low — camera framing
     light  dawn | day | dusk | night | warm | forest
     lines  [{ who: 'narrator' | 'player' | npcId, text, choices? }]

   A choice may jump to another frame (`frame`) so one scene can end two ways
   without touching gameplay state. */
window.SAN_SCENE_SCRIPTS = {
  /* ------------- main story: meeting Mira for the first time ------------- */
  'mira-chat-first': {
    cat: 'conversations',
    title: 'A Chance Meeting',
    location: 'Sanctuary Village',
    frames: [
      {
        art: 'main_story/chance_meeting/scene_01', shot: 'wide', light: 'dawn',
        lines: [
          { who: 'narrator', text: 'Sanctuary wakes slowly. Smoke climbs from the bakery chimney, and the square smells of warm bread and wet stone.' },
        ],
      },
      {
        art: 'main_story/chance_meeting/scene_02', shot: 'side', light: 'dawn',
        lines: [
          { who: 'narrator', text: 'You take the long way round, the way you always do, and let the morning settle on your shoulders.' },
        ],
      },
      {
        art: 'main_story/chance_meeting/scene_03', shot: 'medium', light: 'warm',
        lines: [
          { who: 'narrator', text: 'At the bakery door, someone is balancing a basket of bread against the frame — and losing.' },
          { who: 'mira', text: 'Oh — hold on. Don\'t move. If this tips, I\'m blaming the weather.' },
        ],
      },
      {
        art: 'main_story/chance_meeting/scene_04', shot: 'wide', light: 'day',
        lines: [
          { who: 'narrator', text: 'She looks up. You are already halfway across the square, and neither of you pretends not to have noticed.' },
          {
            who: 'narrator',
            text: 'The bread settles. So does the morning.',
            choices: [
              { label: 'Steady the basket before it tips', frame: 4 },
              { label: 'Wait, and let her ask for help', frame: 5 },
            ],
          },
        ],
      },
      {
        art: 'main_story/chance_meeting/scene_05', shot: 'close', light: 'warm',
        lines: [
          { who: 'mira', text: 'There. Thank you. You have the look of someone who hasn\'t eaten yet.' },
          { who: 'player', text: 'Is it that obvious?' },
          { who: 'mira', text: 'Only to people who feed strangers for a living.' },
        ],
      },
      {
        art: 'main_story/chance_meeting/scene_06', shot: 'ots', light: 'warm',
        lines: [
          { who: 'narrator', text: 'She turns back to the counter, then thinks better of it and turns around again.' },
          { who: 'mira', text: 'Mira. I run this place. Well — I run the oven. The oven runs me.' },
          { who: 'player', text: 'Then I\'ll come back when the oven is in charge.' },
        ],
      },
      {
        art: 'main_story/chance_meeting/scene_07', shot: 'wide', light: 'day',
        lines: [
          { who: 'narrator', text: 'She tucks a roll into your hands before you can argue, and walks you to the corner like it is the most ordinary thing in the world.' },
          { who: 'narrator', text: 'The morning is suddenly much warmer.' },
        ],
      },
    ],
  },

  /* ------------- romance: a date with Lucien on the shore ------------- */
  'lucien-date': {
    cat: 'romance',
    title: 'The First Date',
    location: 'The Shore at Sunset',
    frames: [
      {
        art: 'romance/lighthouse_dusk/scene_01', shot: 'wide', light: 'dusk',
        lines: [
          { who: 'narrator', text: 'The tide goes out slowly, as if it is being polite about it.' },
          { who: 'lucien', text: 'I come down here when the lamp is lit and there is nothing left to do. It is the only hour that does not ask anything of me.' },
        ],
      },
      {
        art: 'romance/lighthouse_dusk/scene_01', shot: 'medium', light: 'dusk',
        lines: [
          { who: 'narrator', text: 'He says it to the sea, not to you. Then, carefully, he turns.' },
          { who: 'player', text: 'And now?' },
        ],
      },
      {
        art: 'romance/lighthouse_dusk/scene_02', shot: 'close', light: 'night',
        lines: [
          { who: 'lucien', text: 'Now it asks whether you would stay a little longer. Politely. It is a very polite hour.' },
        ],
      },
      {
        art: 'romance/lighthouse_dusk/scene_01', shot: 'side', light: 'dusk',
        lines: [
          { who: 'narrator', text: 'The sun slips under the water. Neither of you moves to leave.' },
        ],
      },
    ],
  },

  /* ------------- romance: the confession in the lamp room ------------- */
  'lucien-confession': {
    cat: 'romance',
    title: 'The Confession',
    location: 'The Lighthouse',
    frames: [
      {
        art: 'romance/lighthouse_dusk/scene_02', shot: 'medium', light: 'night',
        lines: [
          { who: 'narrator', text: 'The lamp room is warm with brass light, and the sea is a dark cloth beyond the glass.' },
          { who: 'lucien', text: 'I have been trying to find a way to say this that does not sound like a warning.' },
        ],
      },
      {
        art: 'romance/lighthouse_dusk/scene_02', shot: 'ots', light: 'night',
        lines: [
          { who: 'player', text: 'Try the plain way.' },
          { who: 'narrator', text: 'He sets the lantern down, so he has both hands free to be honest with.' },
        ],
      },
      {
        art: 'romance/lighthouse_dusk/scene_02', shot: 'close', light: 'night',
        lines: [
          { who: 'lucien', text: 'I would like to be someone you come back to. Not the light. Me.' },
        ],
      },
    ],
  },

  /* ------------- conversation: meeting Elowen in the greenhouse ------------- */
  'elowen-chat-first': {
    cat: 'conversations',
    title: 'A First Meeting',
    location: 'The Shared Greenhouse',
    frames: [
      {
        art: 'friendship/greenhouse_afternoon/scene_01', shot: 'wide', light: 'day',
        lines: [
          { who: 'narrator', text: 'The greenhouse door sticks. You lift it, and the air inside is green and warm.' },
        ],
      },
      {
        art: 'friendship/greenhouse_afternoon/scene_01', shot: 'medium', light: 'day',
        lines: [
          { who: 'elowen', text: 'Oh. Hello. Sorry — I did not hear you over the watering.' },
          { who: 'narrator', text: 'He wipes his hands twice on his apron, then a third time, for luck.' },
        ],
      },
      {
        art: 'friendship/greenhouse_afternoon/scene_01', shot: 'side', light: 'day',
        lines: [
          { who: 'player', text: 'I can come back.' },
        ],
      },
      {
        art: 'friendship/greenhouse_afternoon/scene_01', shot: 'close', light: 'day',
        lines: [
          { who: 'elowen', text: 'No. Stay. I mean — you can stay. The seedlings do not mind company.' },
        ],
      },
    ],
  },

  /* ------------- intimate: the morning after, told in light and objects ------------- */
  'mira-night': {
    cat: 'intimate',
    title: 'Morning After',
    location: 'Your Cottage',
    frames: [
      {
        art: 'intimate/cottage_dawn/scene_01', shot: 'wide', light: 'dawn',
        lines: [
          { who: 'narrator', text: 'Dawn comes in through the lace, thin and gold.' },
        ],
      },
      {
        art: 'intimate/cottage_dawn/scene_01', shot: 'medium', light: 'dawn',
        lines: [
          { who: 'narrator', text: 'Two cups on the table. One of them is still warm.' },
        ],
      },
      {
        art: 'intimate/cottage_dawn/scene_01', shot: 'close', light: 'dawn',
        lines: [
          { who: 'narrator', text: 'You leave the quilt where it fell, and let the morning be ordinary.' },
        ],
      },
    ],
  },

  /* ------------- first meetings with the other villagers ------------- */
  'nyssa-chat-first': {
    cat: 'conversations',
    title: 'The Light by the Well',
    location: 'Sanctuary Village',
    frames: [
      {
        art: 'backdrops/village-square', shot: 'wide', light: 'dusk',
        lines: [
          { who: 'narrator', text: 'The square is empty, the way it is only before the baker wakes. Then the light by the well gathers itself into a shape.' },
        ],
      },
      {
        art: 'main_story/nyssa_meeting/scene_01', shot: 'medium', light: 'dusk',
        lines: [
          { who: 'narrator', text: 'She is made of the kind of light that falls through church windows.' },
          { who: 'nyssa', text: 'You came back. I hoped you would.' },
        ],
      },
      {
        art: 'main_story/nyssa_meeting/scene_01', shot: 'close', light: 'dusk',
        lines: [
          { who: 'player', text: 'I do not remember leaving.' },
          { who: 'nyssa', text: 'That is how it feels when a place keeps a seat for you.' },
        ],
      },
      {
        art: 'backdrops/village-square', shot: 'wide', light: 'night',
        lines: [
          { who: 'narrator', text: 'The well water is warm. Somewhere behind you, a shutter opens.' },
        ],
      },
    ],
  },

  'rowan-chat-first': {
    cat: 'conversations',
    title: 'The Mill Turns Anyway',
    location: 'The Windmill Yard',
    frames: [
      {
        art: 'backdrops/village-square', shot: 'wide', light: 'day',
        lines: [
          { who: 'narrator', text: 'The mill is already turning when you reach the gate, though there is no wind to speak of.' },
        ],
      },
      {
        art: 'main_story/rowan_meeting/scene_01', shot: 'medium', light: 'day',
        lines: [
          { who: 'narrator', text: 'Rowan is hauling a sack twice his width, and losing the argument.' },
          { who: 'rowan', text: 'Do not help. I have nearly got it. I have nearly got it in the way that means I have not.' },
        ],
      },
      {
        art: 'main_story/rowan_meeting/scene_01', shot: 'close', light: 'day',
        lines: [
          { who: 'player', text: 'You could put it down.' },
          { who: 'rowan', text: 'If I put it down I have to think about why I am carrying it. That is the real weight.' },
        ],
      },
      {
        art: 'main_story/rowan_meeting/scene_01', shot: 'side', light: 'day',
        lines: [
          { who: 'narrator', text: 'He laughs at his own sentence, and the sack finally gives up.' },
        ],
      },
    ],
  },

  'celeste-chat-first': {
    cat: 'conversations',
    title: 'What the Bouquet Meant',
    location: 'The Flower Shop',
    frames: [
      {
        art: 'backdrops/garden', shot: 'wide', light: 'day',
        lines: [
          { who: 'narrator', text: 'The flower shop smells like rain before rain does.' },
        ],
      },
      {
        art: 'main_story/celeste_meeting/scene_01', shot: 'medium', light: 'warm',
        lines: [
          { who: 'celeste', text: 'Careful — that one closes if you look at it too directly.' },
        ],
      },
      {
        art: 'main_story/celeste_meeting/scene_01', shot: 'close', light: 'warm',
        lines: [
          { who: 'player', text: 'Then I will look at the floor.' },
          { who: 'celeste', text: 'Better. Now she will open.' },
        ],
      },
      {
        art: 'main_story/celeste_meeting/scene_01', shot: 'side', light: 'warm',
        lines: [
          { who: 'narrator', text: 'She tucks a sprig into your basket without asking, the way a grandmother signs a letter.' },
        ],
      },
    ],
  },

  'theo-chat-first': {
    cat: 'conversations',
    title: 'Nothing You Needed',
    location: 'Sanctuary Village',
    frames: [
      {
        art: 'backdrops/village-square', shot: 'wide', light: 'dawn',
        lines: [
          { who: 'narrator', text: 'The cart arrives before the square is awake, which is the closest Theo comes to admitting he sleeps somewhere.' },
        ],
      },
      {
        art: 'main_story/theo_meeting/scene_01', shot: 'medium', light: 'day',
        lines: [
          { who: 'theo', text: 'Ah! A customer. Or a curious person. Curious is better — customers haggle.' },
        ],
      },
      {
        art: 'main_story/theo_meeting/scene_01', shot: 'close', light: 'day',
        lines: [
          { who: 'player', text: 'Do you always talk like this?' },
          { who: 'theo', text: 'Only when I like someone. It is a terrible business habit.' },
        ],
      },
      {
        art: 'main_story/theo_meeting/scene_01', shot: 'side', light: 'day',
        lines: [
          { who: 'narrator', text: 'He sells you nothing, and somehow you leave with something.' },
        ],
      },
    ],
  },

  'aria-chat-first': {
    cat: 'conversations',
    title: 'The Shelves Remember',
    location: 'The Library',
    frames: [
      {
        art: 'backdrops/library', shot: 'wide', light: 'warm',
        lines: [
          { who: 'narrator', text: 'The library keeps its own weather: warm, dusty, and slightly disapproving of sunlight.' },
        ],
      },
      {
        art: 'main_story/aria_meeting/scene_01', shot: 'medium', light: 'warm',
        lines: [
          { who: 'aria', text: 'You may lend yourself a book. I will write it down, so the shelves remember.' },
        ],
      },
      {
        art: 'main_story/aria_meeting/scene_01', shot: 'close', light: 'warm',
        lines: [
          { who: 'player', text: 'You name the shelves?' },
          { who: 'aria', text: 'Only the important ones. And the ones that bite.' },
        ],
      },
      {
        art: 'main_story/aria_meeting/scene_01', shot: 'side', light: 'warm',
        lines: [
          { who: 'narrator', text: 'She hands you a small, battered volume with the air of someone passing a secret badly.' },
        ],
      },
    ],
  },

  'finn-chat-first': {
    cat: 'conversations',
    title: 'Good Morning, Water',
    location: 'The Shore',
    frames: [
      {
        art: 'backdrops/beach-sunset', shot: 'wide', light: 'dawn',
        lines: [
          { who: 'narrator', text: 'The harbour is silver this early. A gull is arguing with someone who is not there.' },
        ],
      },
      {
        art: 'main_story/finn_meeting/scene_01', shot: 'medium', light: 'dawn',
        lines: [
          { who: 'finn', text: 'Morning! Mind the wet plank. Or do not — it is how I met my best customer.' },
        ],
      },
      {
        art: 'main_story/finn_meeting/scene_01', shot: 'close', light: 'dawn',
        lines: [
          { who: 'player', text: 'Did he fall in?' },
          { who: 'finn', text: 'Headfirst. Bought a whole basket of fish to apologise to me.' },
        ],
      },
      {
        art: 'main_story/finn_meeting/scene_01', shot: 'side', light: 'dawn',
        lines: [
          { who: 'narrator', text: 'He cuts the line and hands it over without asking what you mean to do with it.' },
        ],
      },
    ],
  },
};
