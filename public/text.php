<?php

declare(strict_types=1);

require __DIR__ . '/../src/Config.php';
require __DIR__ . '/../src/Navigator.php';

use Navigator\Config;
use Navigator\Navigator;

/** Never send more than this to the browser; bigger files come back truncated. */
const MAX_BYTES = 2 * 1024 * 1024;

$navigator = new Navigator(Config::roots());

$encoded = (string) ($_GET['d'] ?? '');
$file = $encoded !== '' ? $navigator->resolve($encoded) : null;

header('Content-Type: application/json; charset=UTF-8');

if ($file === null || !is_file($file)) {
    http_response_code(403);
    echo json_encode(['error' => 'forbidden']);
    return;
}

$size = filesize($file);
$content = (string) file_get_contents($file, false, null, 0, MAX_BYTES);

// A NUL byte means binary: refuse instead of dumping garbage on the screen.
if (str_contains($content, "\0")) {
    http_response_code(415);
    echo json_encode(['error' => 'binary']);
    return;
}

// json_encode() bails out on invalid UTF-8, so scrub it first.
if (!mb_check_encoding($content, 'UTF-8')) {
    $content = mb_convert_encoding($content, 'UTF-8', 'UTF-8');
}

echo json_encode([
    'name' => basename($file),
    'ext' => strtolower(pathinfo($file, PATHINFO_EXTENSION)),
    'truncated' => $size !== false && $size > MAX_BYTES,
    'content' => $content,
]);
