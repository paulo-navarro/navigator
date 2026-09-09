<?php

declare(strict_types=1);

require __DIR__ . '/../src/Config.php';
require __DIR__ . '/../src/Navigator.php';

use Navigator\Config;
use Navigator\Navigator;

/** Longest side of the generated thumbnail, in pixels. */
const THUMB_MAX = 320;
const THUMB_QUALITY = 82;

/** Above this, refuse rather than exhaust memory_limit while decoding. */
const MAX_MEGAPIXELS = 40;

/** Readers for the formats GD handles. */
const READERS = [
    IMAGETYPE_JPEG => 'imagecreatefromjpeg',
    IMAGETYPE_PNG => 'imagecreatefrompng',
    IMAGETYPE_GIF => 'imagecreatefromgif',
    IMAGETYPE_WEBP => 'imagecreatefromwebp',
    IMAGETYPE_BMP => 'imagecreatefrombmp',
];

/** Sends a bare status code and stops. */
function fail(int $status): never
{
    http_response_code($status);
    exit;
}

$navigator = new Navigator(Config::roots());

$encoded = (string) ($_GET['d'] ?? '');
$file = $encoded !== '' ? $navigator->resolve($encoded) : null;

if ($file === null || !is_file($file)) {
    fail(403);
}

$info = @getimagesize($file);
if ($info === false || !isset(READERS[$info[2]])) {
    fail(415);
}

[$width, $height, $type] = $info;
if ($width * $height > MAX_MEGAPIXELS * 1000000) {
    fail(413);
}

$mtime = filemtime($file);
$etag = '"' . sha1($file . '|' . $mtime . '|' . filesize($file) . '|' . THUMB_MAX) . '"';

header('ETag: ' . $etag);
header('Last-Modified: ' . gmdate('D, d M Y H:i:s', $mtime) . ' GMT');
header('Cache-Control: private, max-age=604800');
header('X-Content-Type-Options: nosniff');

$since = strtotime((string) ($_SERVER['HTTP_IF_MODIFIED_SINCE'] ?? '')) ?: 0;
if (trim((string) ($_SERVER['HTTP_IF_NONE_MATCH'] ?? '')) === $etag || $since >= $mtime) {
    http_response_code(304);
    exit;
}

$source = @(READERS[$type])($file);
if ($source === false) {
    fail(415);
}

if ($type === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
    $exif = @exif_read_data($file);
    $angle = [3 => 180, 6 => -90, 8 => 90][$exif['Orientation'] ?? 1] ?? 0;
    if ($angle !== 0) {
        $rotated = imagerotate($source, $angle, 0);
        if ($rotated !== false) {
            imagedestroy($source);
            $source = $rotated;
        }
    }
}

$width = imagesx($source);
$height = imagesy($source);

$scale = min(1, THUMB_MAX / max($width, $height));
$targetWidth = max(1, (int) round($width * $scale));
$targetHeight = max(1, (int) round($height * $scale));

$thumb = imagecreatetruecolor($targetWidth, $targetHeight);
imagefilledrectangle(
    $thumb,
    0,
    0,
    $targetWidth,
    $targetHeight,
    imagecolorallocate($thumb, 255, 255, 255)
);
imagecopyresampled($thumb, $source, 0, 0, 0, 0, $targetWidth, $targetHeight, $width, $height);
imagedestroy($source);

header('Content-Type: image/jpeg');
imagejpeg($thumb, null, THUMB_QUALITY);
imagedestroy($thumb);
