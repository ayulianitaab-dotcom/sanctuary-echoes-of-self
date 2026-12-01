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
};
