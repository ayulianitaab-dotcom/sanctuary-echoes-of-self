<?php
/**
 * Sanctuary — controlled cinematic illustration generator.
 *
 * This is a BUILD-TIME tool. The game never calls an image API: it only reads
 * assets that already exist, so it keeps working offline.
 *
 * Two things it can produce:
 *   1. location plates (default)  -> assets/scenes/backdrops/<key>.png
 *      environments only, no characters, safe for any scene.
 *   2. full scene illustrations   -> assets/scenes/<category>/<scene>/<shot>.png
 *      only with a provider that accepts reference images, because the
 *      characters must match the official artwork exactly.
 *
 * Usage:
 *   php tools/scene-generate.php --dry-run          # print every prompt, generate nothing
 *   php tools/scene-generate.php --plates           # generate missing location plates
 *   php tools/scene-generate.php --scenes           # generate every missing scene shot
 *   php tools/scene-generate.php --scene romance/lighthouse_dusk
 *
 * Configuration (environment, never committed):
 *   SCENE_PROVIDER   openai | gemini    (default: unset -> dry run)
 *   OPENAI_API_KEY   for provider=openai (images/edits accepts reference images)
 *   OPENAI_IMAGE_MODEL  default gpt-image-1
 *   GEMINI_API_KEY   for provider=gemini
 *   GEMINI_IMAGE_MODEL  default gemini-2.5-flash-image
 *
 * Reference images passed to the provider, in this order:
 *   1. assets/characters/main/fullbody.png   (the official Main Character)
 *   2. assets/portraits/<npc>/fullbody.png   (NPC identity)
 *   3. assets/portraits/<npc>/<mood>.png     (expression)
 *   4. assets/scenes/backdrops/<plate>.jpg   (location + style)
 * Generated files are cached: an existing file is never regenerated unless
 * --force is passed. Nothing here runs during gameplay.
 */

$root = dirname(__DIR__);
chdir($root);

$args = $argv;
$dry = in_array('--dry-run', $args, true);
$force = in_array('--force', $args, true);
$platesMode = in_array('--plates', $args, true);
$sceneArg = null;
foreach ($args as $i => $a) {
    if ($a === '--scene' && isset($args[$i + 1])) $sceneArg = $args[$i + 1];
}

/* ---------------- what exists ---------------- */
$backdrops = [
    'cottage-day' => 'A cozy Victorian cottage interior in daylight: oak panel walls, cream plaster, long plank floor, lavender sofa, stone fireplace, lace table runner, potted lavender, warm morning light through lace-curtained windows.',
    'cottage-night' => 'The same cozy Victorian cottage at night: fireplace glowing amber, candles, lavender quilt, deep blue dusk outside the lace-curtained windows, quiet and intimate.',
    'beach-sunset' => 'A quiet pebble shore at sunset in a fantasy coastal village, lighthouse silhouette far off, warm rose and gold sky, gentle surf, weathered wooden pier.',
    'greenhouse' => 'The interior of a Victorian glass greenhouse: iron arches, ferns and seedlings on wooden benches, watering cans, soft diffused daylight through misted panes.',
    'garden' => 'A cottage garden in full bloom: lavender and sage beds, stone path, low stone wall, climbing roses, soft morning haze.',
    'village-square' => 'A small fantasy village square with timber-framed cottages, a stone well, flower carts and bunting, golden afternoon light.',
    'library' => 'A Victorian village library interior: tall oak shelves, brass lamps, reading table with books, rolling ladder, dust motes in window light.',
    'lighthouse-night' => 'The lamp room of a lighthouse at night: brass lens glowing gold, iron spiral stairs, sea and stars beyond the glass, quiet.',
    'bakery' => 'A warm village bakery interior at dawn: wooden counter, fresh bread loaves, flour dust in the light, copper pots, tiled wall.',
];

$style = 'High-quality anime visual novel key illustration, painterly cel-shaded anime art, '
    . 'romantic Victorian fantasy, cinematic composition, soft volumetric light, rich detail, '
    . 'lavender, cream, dusty rose, sage green and antique gold palette with dark plum shadows, '
    . 'shallow depth of field, no text, no watermark, no logo, 16:9 widescreen.';

/* full illustrations: asset path => [prompt, npc id or null, mood, backdrop plate] */
$scenes = [
    'main_story/chance_meeting/scene_01' => [
        'Wide establishing shot of a small Victorian fantasy village square at early morning, empty of people: timber-framed cottages with flower boxes and hanging bunting, wet cobblestones, a stone well, a covered bread cart, distant hills and a windmill, gold sunrise light and long shadows, thin lavender mist.',
        null, null, 'village-square',
    ],
    'main_story/chance_meeting/scene_02' => [
        'Medium-wide side shot: the Main Character walking along a cobblestone village lane at early morning with a small woven basket, one hand lifting her skirt hem, calm curious expression; timber cottages, a bread cart and flower boxes behind her, warm gold light through rooftops, floating dust motes.',
        'mira', 'neutral', 'village-square',
    ],
    'main_story/chance_meeting/scene_03' => [
        'Mira the baker standing in the open doorway of a bakery at dawn, lifting a wicker basket overflowing with golden bread loaves, slightly off balance, warm amber interior glow behind her, flour dust in a sunbeam, soft smile.',
        'mira', 'happy', 'bakery',
    ],
    'main_story/chance_meeting/scene_04' => [
        'Medium-wide two-character shot across a cobblestone village square at morning: the Main Character stops mid-step and turns her head with a surprised half-smile while Mira looks up from her bread basket; their eyes meet across the square, morning light streaming between them, cottages and a stone well behind.',
        'mira', 'surprised', 'village-square',
    ],
    'main_story/chance_meeting/scene_05' => [
        'Close-up emotional shot of Mira offering a warm golden bread roll toward the viewer with both hands, cheeks faintly flushed, soft bright smile, warm bakery interior blurred behind her, gold rim light on her hair.',
        'mira', 'smile', 'bakery',
    ],
    'main_story/chance_meeting/scene_06' => [
        'Over-the-shoulder cinematic shot from behind Mira toward the Main Character at a wooden bakery counter, mid-conversation, a basket of bread between them, copper pots, flour sacks and hanging herbs, gold window light.',
        'mira', 'gentle', 'bakery',
    ],
    'main_story/chance_meeting/scene_07' => [
        'Closing wide shot from behind: the Main Character and Mira walk side by side away down a cobblestone village lane, Mira carrying a wicker basket of bread, their shoulders close, warm late-morning light and long shadows, the bakery behind them.',
        'mira', 'gentle', 'village-square',
    ],
    'romance/lighthouse_dusk/scene_01' => [
        'Wide cinematic shot at sunset on a pebble shore beneath a tall lighthouse: the Main Character and Lucien stand a careful step apart on the west stone steps, both facing the sea, warm rose-gold sky, gentle surf, lighthouse silhouette above.',
        'lucien', 'neutral', 'beach-sunset',
    ],
    'romance/lighthouse_dusk/scene_02' => [
        'Medium close-up two-shot inside the lighthouse lamp room at night: Lucien turned toward the Main Character, his expression earnest and vulnerable, hers attentive and soft; the brass lens glows warm gold between them, indigo and plum shadows, dust motes in the light, sea and stars beyond the glass.',
        'lucien', 'gentle', 'lighthouse-night',
    ],
    'intimate/cottage_dawn/scene_01' => [
        'Quiet cottage interior at dawn after a night: an oak bed with a rumpled lavender quilt and cream linen, two porcelain teacups on a bedside table beside a vase of lavender, one golden sunbeam through lace curtains, dust motes, empty of people, tasteful and warm.',
        null, null, 'cottage-day',
    ],
    'friendship/greenhouse_afternoon/scene_01' => [
        'Side-view medium shot inside a Victorian glass greenhouse: Elowen crouches repotting a seedling at a wooden bench while the Main Character kneels beside him holding a terracotta pot, both looking at the plant, soft green-gold light through misted panes, ferns and seedlings all around.',
        'elowen', 'gentle', 'greenhouse',
    ],
    'main_story/nyssa_meeting/scene_01' => [
        'Cinematic medium shot in the village square at dusk: Nyssa, a luminous guardian spirit with long wavy silver-lavender hair, violet eyes and a dusty blue gown, stands by the stone well with light pooling at her feet while the Main Character stops a few steps away, looking up in wonder.',
        'nyssa', 'gentle', 'village-square',
    ],
    'main_story/rowan_meeting/scene_01' => [
        'Cinematic medium shot in a windmill yard on a bright morning: Rowan, a windmill keeper with short sandy-brown hair, amber eyes and a tan work jacket over a cream shirt dusted with flour, hefts a sack of grain beside the mill mechanism while the Main Character approaches with a basket.',
        'rowan', 'happy', 'village-square',
    ],
    'main_story/celeste_meeting/scene_01' => [
        'Cinematic medium shot inside a flower shop: Celeste, a graceful woman with soft wavy blonde hair, green eyes and a cream and sage floral dress, arranges lavender and wild roses at a wooden counter while the Main Character holds a single stem across from her.',
        'celeste', 'gentle', 'garden',
    ],
    'main_story/theo_meeting/scene_01' => [
        'Cinematic medium-wide shot at a village gate in the morning: Theo, a traveling merchant with dark plum-grey hair in a low ponytail, olive-hazel eyes, a deep violet coat and cream scarf, gestures over an open cart of curios while the Main Character inspects a small brass object.',
        'theo', 'smile', 'village-square',
    ],
    'main_story/aria_meeting/scene_01' => [
        'Cinematic medium shot inside a Victorian library: Aria, a librarian with a dark bob, round glasses and a soft lavender-blue dress, hugs a stack of books on a rolling ladder and looks down at the Main Character, who holds an open book below.',
        'aria', 'thinking', 'library',
    ],
    'main_story/finn_meeting/scene_01' => [
        'Cinematic medium-wide shot on a wooden pier at sunrise: Finn, a weathered friendly fisherman with short grey-brown hair under a worn cap, teal eyes, a sea-green knit sweater and cream apron, looks up from mending a net while the Main Character stands at the end of the pier with the wind in her skirt.',
        'finn', 'happy', 'beach-sunset',
    ],
];

/* ---------------- prompts ---------------- */
function plate_prompt($subject, $style)
{
    return $subject . ' ' . $style;
}

function scene_prompt($line, $style, $npc)
{
    return $line . ' Keep every character identical to the supplied official reference art: '
        . 'same face shape, hair colour and style, eye colour, outfit, accessories and body proportions. '
        . 'Do not redesign, restyle or replace anyone. Compose them naturally into the environment, '
        . 'not as a character sheet on a plain background. ' . $style;
}

/* ---------------- provider adapters ---------------- */
function provider()
{
    $p = getenv('SCENE_PROVIDER') ?: '';
    if ($p === 'openai' && getenv('OPENAI_API_KEY')) return 'openai';
    if ($p === 'gemini' && getenv('GEMINI_API_KEY')) return 'gemini';
    return null;
}

function save_image($bytes, $dest, $ext)
{
    if (!is_dir(dirname($dest)) && !mkdir(dirname($dest), 0777, true)) return false;
    if ($ext === 'png') return file_put_contents($dest, $bytes) !== false;
    $im = @imagecreatefromstring($bytes);
    if (!$im) return false;
    $ok = imagewebp($im, $dest, 86);
    imagedestroy($im);
    return $ok;
}

function openai_image($prompt, $refs, $model)
{
    $fields = ['model' => $model, 'prompt' => $prompt, 'size' => '1536x1024', 'n' => '1'];
    $files = [];
    foreach ($refs as $i => $ref) {
        if (!is_file($ref)) continue;
        $files['image[' . $i . ']'] = new CURLFile($ref, mime_content_type($ref), basename($ref));
    }
    $ch = curl_init('https://api.openai.com/v1/images/edits');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_TIMEOUT => 300,
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . getenv('OPENAI_API_KEY')],
        CURLOPT_POSTFIELDS => array_merge($fields, $files),
    ]);
    $res = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($res === false || $code >= 300) {
        fwrite(STDERR, "openai error ($code): " . substr((string) $res, 0, 400) . "\n");
        return null;
    }
    $json = json_decode($res, true);
    $b64 = $json['data'][0]['b64_json'] ?? null;
    return $b64 ? base64_decode($b64) : null;
}

function gemini_image($prompt, $refs, $model)
{
    $parts = [['text' => $prompt]];
    foreach ($refs as $ref) {
        if (!is_file($ref)) continue;
        $parts[] = ['inline_data' => ['mime_type' => mime_content_type($ref), 'data' => base64_encode(file_get_contents($ref))]];
    }
    $body = json_encode(['contents' => [['parts' => $parts]]]);
    $url = 'https://generativelanguage.googleapis.com/v1beta/models/' . $model . ':generateContent?key=' . getenv('GEMINI_API_KEY');
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_TIMEOUT => 300,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS => $body,
    ]);
    $res = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($res === false || $code >= 300) {
        fwrite(STDERR, "gemini error ($code): " . substr((string) $res, 0, 400) . "\n");
        return null;
    }
    $json = json_decode($res, true);
    foreach (($json['candidates'][0]['content']['parts'] ?? []) as $part) {
        if (!empty($part['inlineData']['data'])) return base64_decode($part['inlineData']['data']);
    }
    return null;
}

/* ---------------- run ---------------- */
$prov = provider();
$made = 0;
$skipped = 0;

if ($dry || !$prov) {
    echo "Provider: " . ($prov ?: 'none configured (dry run)') . "\n\n";
}

foreach ($backdrops as $key => $subject) {
    if ($sceneArg || in_array('--scenes', $args, true)) break;  // scenes only
    $dest = 'assets/scenes/backdrops/' . $key . '.png';
    $prompt = plate_prompt($subject, $style);
    if (is_file($dest) && !$force) { $skipped++; continue; }
    if ((is_file('assets/scenes/backdrops/' . $key . '.jpg') || is_file('assets/scenes/backdrops/' . $key . '.webp')) && !$force) { $skipped++; continue; }
    echo "[plate] $key\n  $prompt\n\n";
    if ($dry || !$prov) continue;
    $bytes = $prov === 'openai'
        ? openai_image($prompt, [], getenv('OPENAI_IMAGE_MODEL') ?: 'gpt-image-1')
        : gemini_image($prompt, [], getenv('GEMINI_IMAGE_MODEL') ?: 'gemini-2.5-flash-image');
    if ($bytes && save_image($bytes, $dest, 'png')) { $made++; echo "  -> $dest\n"; }
}

if ($sceneArg || in_array('--scenes', $args, true)) {
    foreach ($scenes as $id => $spec) {
        list($line, $npc, $mood, $plate) = $spec;
        if ($sceneArg && strpos($id, $sceneArg) !== 0) continue;
        $dest = 'assets/scenes/' . $id . '.png';
        if (is_file($dest) && !$force) { $skipped++; continue; }
        if ((is_file('assets/scenes/' . $id . '.jpg') || is_file('assets/scenes/' . $id . '.webp')) && !$force) { $skipped++; continue; }
        $refs = ['assets/characters/main/fullbody.png'];
        if ($npc) {
            $refs[] = 'assets/portraits/' . $npc . '/fullbody.png';
            $refs[] = 'assets/portraits/' . $npc . '/' . $mood . '.png';
        }
        $refs[] = 'assets/scenes/backdrops/' . $plate . '.jpg';
        $prompt = scene_prompt($line, $style, $npc);
        echo "[scene] $id\n  refs: " . implode(', ', $refs) . "\n  $prompt\n\n";
        if ($dry || !$prov) continue;
        $bytes = $prov === 'openai'
            ? openai_image($prompt, $refs, getenv('OPENAI_IMAGE_MODEL') ?: 'gpt-image-1')
            : gemini_image($prompt, $refs, getenv('GEMINI_IMAGE_MODEL') ?: 'gemini-2.5-flash-image');
        if ($bytes && save_image($bytes, $dest, 'png')) { $made++; echo "  -> $dest\n"; }
    }
}

printf("done: %d generated, %d cached\n", $made, $skipped);
