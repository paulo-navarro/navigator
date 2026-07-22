<?php

declare(strict_types=1);

require __DIR__ . '/../src/Config.php';
require __DIR__ . '/../src/Navigator.php';

use Navigator\Config;
use Navigator\Navigator;

$navigator = new Navigator(Config::roots());

$encoded = (string) ($_GET['d'] ?? '');
$file = $encoded !== '' ? $navigator->resolve($encoded) : null;

if ($file === null || !is_file($file)) {
    http_response_code(403);
    echo 'Forbidden';
    return;
}

$mime = mime_content_type($file) ?: 'application/octet-stream';
$inline = isset($_GET['inline']);

header('Content-Type: ' . ($inline ? $mime : 'application/octet-stream'));
header('Content-Length: ' . filesize($file));
header(sprintf(
    'Content-Disposition: %s; filename="%s"',
    $inline ? 'inline' : 'attachment',
    basename($file)
));
if (!$inline) {
    header('Content-Transfer-Encoding: Binary');
}

readfile($file);
