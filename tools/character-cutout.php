<?php
/* Remove a flat, light studio background from generated character art and
 * write a PNG with real alpha, the way the game's portrait system expects.
 *
 * Only the background region connected to the image border is removed, so
 * white clothing inside the silhouette (dresses, shirts) is never punched
 * through. Edge pixels get partial alpha based on how close they are to the
 * background colour, which keeps hair and lace from looking cut with scissors.
 *
 * Usage: php tools/character-cutout.php <in.jpg> <out.png> [tolerance]
 */

if ($argc < 3) {
    fwrite(STDERR, "usage: php tools/character-cutout.php <in.jpg> <out.png> [tolerance]\n");
    exit(2);
}
$in = $argv[1];
$out = $argv[2];
$tol = isset($argv[3]) ? (int) $argv[3] : 26;

$src = @imagecreatefromstring(file_get_contents($in));
if (!$src) {
    fwrite(STDERR, "ERROR: cannot read $in\n");
    exit(1);
}
$w = imagesx($src);
$h = imagesy($src);

/* background colour = median of the four corners */
$corners = array(array(2, 2), array($w - 3, 2), array(2, $h - 3), array($w - 3, $h - 3));
$rs = array();
$gs = array();
$bs = array();
foreach ($corners as $c) {
    $rgb = imagecolorat($src, $c[0], $c[1]);
    $rs[] = ($rgb >> 16) & 0xFF;
    $gs[] = ($rgb >> 8) & 0xFF;
    $bs[] = $rgb & 0xFF;
}
/* some generated busts put clothing in the bottom corners, so the background
 * sample is the brightest corner, not the median of all four. */
$best = 0;
$bestSum = -1;
foreach ($rs as $i => $r) {
    $sum = $r + $gs[$i] + $bs[$i];
    if ($sum > $bestSum) { $bestSum = $sum; $best = $i; }
}
$br = $rs[$best];
$bg = $gs[$best];
$bb = $bs[$best];

$close = function ($r, $g, $b) use ($br, $bg, $bb, $tol) {
    return abs($r - $br) <= $tol && abs($g - $bg) <= $tol && abs($b - $bb) <= $tol;
};

/* flood fill from the border over pixels close to the background colour.
 * A byte map + explicit stack keeps memory predictable on 1 MP images. */
$mask = new SplFixedArray($w * $h);
$stack = new SplFixedArray($w * $h);
$top = 0;
for ($x = 0; $x < $w; $x++) {
    foreach (array(0, $h - 1) as $y) {
        $i = $y * $w + $x;
        if ($mask[$i]) continue;
        $rgb = imagecolorat($src, $x, $y);
        if (!$close(($rgb >> 16) & 0xFF, ($rgb >> 8) & 0xFF, $rgb & 0xFF)) continue;
        $mask[$i] = 1;
        $stack[$top++] = $i;
    }
}
for ($y = 0; $y < $h; $y++) {
    foreach (array(0, $w - 1) as $x) {
        $i = $y * $w + $x;
        if ($mask[$i]) continue;
        $rgb = imagecolorat($src, $x, $y);
        if (!$close(($rgb >> 16) & 0xFF, ($rgb >> 8) & 0xFF, $rgb & 0xFF)) continue;
        $mask[$i] = 1;
        $stack[$top++] = $i;
    }
}
while ($top > 0) {
    $i = $stack[--$top];
    $x = $i % $w;
    $y = (int) ($i / $w);
    foreach (array(array($x - 1, $y), array($x + 1, $y), array($x, $y - 1), array($x, $y + 1)) as $n) {
        $nx = $n[0];
        $ny = $n[1];
        if ($nx < 0 || $ny < 0 || $nx >= $w || $ny >= $h) continue;
        $j = $ny * $w + $nx;
        if ($mask[$j]) continue;
        $rgb = imagecolorat($src, $nx, $ny);
        if (!$close(($rgb >> 16) & 0xFF, ($rgb >> 8) & 0xFF, $rgb & 0xFF)) continue;
        $mask[$j] = 1;
        $stack[$top++] = $j;
    }
}

$dst = imagecreatetruecolor($w, $h);
imagealphablending($dst, false);
imagesavealpha($dst, true);
$cleared = 0;
for ($y = 0; $y < $h; $y++) {
    for ($x = 0; $x < $w; $x++) {
        $i = $y * $w + $x;
        $rgb = imagecolorat($src, $x, $y);
        $r = ($rgb >> 16) & 0xFF;
        $g = ($rgb >> 8) & 0xFF;
        $b = $rgb & 0xFF;
        if ($mask[$i]) {
            $cleared++;
            $alpha = 127;
        } else {
            /* a pixel just inside the edge keeps a soft, partial alpha */
            $edge = false;
            foreach (array(array($x - 1, $y), array($x + 1, $y), array($x, $y - 1), array($x, $y + 1)) as $n) {
                if ($n[0] < 0 || $n[1] < 0 || $n[0] >= $w || $n[1] >= $h) continue;
                if ($mask[$n[1] * $w + $n[0]]) { $edge = true; break; }
            }
            if ($edge) {
                /* close to the background colour means mostly background, so the
                   feather fades out as the pixel becomes more unlike it */
                $d = max(abs($r - $br), abs($g - $bg), abs($b - $bb));
                $keep = max(0, min(1, ($d - 6) / 40));
                $alpha = (int) round(127 * (1 - $keep));
            } else {
                $alpha = 0;
            }
        }
        $color = imagecolorallocatealpha($dst, $r, $g, $b, $alpha);
        imagesetpixel($dst, $x, $y, $color);
    }
}

if (!is_dir(dirname($out))) mkdir(dirname($out), 0777, true);
imagepng($dst, $out);
imagedestroy($src);
imagedestroy($dst);

printf(
    "%s -> %s (%dx%d, background %.1f%%, tolerance %d)\n",
    basename($in),
    basename($out),
    $w,
    $h,
    100 * $cleared / ($w * $h),
    $tol
);
