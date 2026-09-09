<?php

declare(strict_types=1);

require __DIR__ . '/../src/Config.php';
require __DIR__ . '/../src/Navigator.php';

use Navigator\Config;
use Navigator\Navigator;

$roots = Config::roots();
$navigator = new Navigator($roots);

/** @var ?string $path Current directory being browsed, or null for the home screen. */
$path = null;
if (isset($_GET['f']) && $_GET['f'] !== '') {
    $path = $navigator->resolve((string) $_GET['f']);
    if ($path === null) {
        http_response_code(403);
        echo 'Forbidden';
        return;
    }
}

$listing = $path !== null ? $navigator->listDir($path) : ['folders' => [], 'files' => []];
$breadcrumbs = $path !== null ? $navigator->breadcrumbs($path) : [];
$title = $path !== null
    ? ($breadcrumbs[count($breadcrumbs) - 1]['name'] ?? 'Navigator')
    : 'Navigator';

/** Escapes a string for safe HTML output. */
function e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <title><?= e($title) ?></title>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <script>
        try {
            if (localStorage.getItem('navigator.view') === 'gallery') {
                document.documentElement.className = 'galleryView';
            }
        } catch (e) {}
    </script>
    <script type="module" src="./js/navigator.js"></script>
    <link rel="stylesheet" type="text/css" href="./css/navigator.css">
</head>
<body>
    <h1><?= e($title) ?></h1>

    <?php if ($path === null): ?>
        <div class="list">
            <?php if ($roots === []): ?>
                <p>Nenhuma pasta configurada. Defina <code>NAVIGATOR_ROOTS</code> no <code>.env</code>.</p>
            <?php endif; ?>
            <?php foreach ($roots as $root): ?>
                <a class="folder" href="?f=<?= e(Navigator::base64UrlEncode($root['path'])) ?>"><?= e($root['label']) ?></a>
            <?php endforeach; ?>
        </div>
    <?php else: ?>
        <div id="topBar">
            <div id="breadcrumbs">
                <a href="./">home</a>
                <?php foreach ($breadcrumbs as $crumb): ?>
                    <?php if ($crumb['url'] !== null): ?>
                        <a href="?f=<?= e($crumb['url']) ?>"><?= e($crumb['name']) ?></a>
                    <?php else: ?>
                        <span><?= e($crumb['name']) ?></span>
                    <?php endif; ?>
                <?php endforeach; ?>
            </div>
            <span id="viewToggle" role="button" title="Ver em galeria" aria-label="Ver em galeria"></span>
        </div>

        <div class="list">
            <?php foreach ($listing['folders'] as $folder): ?>
                <a class="folder" href="?f=<?= e($folder['url']) ?>"><?= e($folder['name']) ?></a>
            <?php endforeach; ?>
            <?php foreach ($listing['files'] as $file): ?>
                <div class="<?= e($file['type']) ?>" data-path="./download.php?d=<?= e($file['url']) ?>&amp;inline=1" data-id="<?= e($file['url']) ?>" data-name="<?= e($file['name']) ?>" data-ext="<?= e($file['ext']) ?>"<?= $file['thumb'] ? ' data-thumb="1"' : '' ?>>
                    <div class="meta">
                        <div class="name"><?= e($file['name']) ?></div>
                        <div class="actions">
                            <a class="ico download" href="./download.php?d=<?= e($file['url']) ?>" target="download"></a>
                        </div>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>

    <div id="popShow">
        <div><span id="fecharPopShow" role="button" aria-label="Fechar"></span></div>
        <span id="prevMedia" class="navMedia" aria-label="Anterior">&#10094;</span>
        <div id="popContent"></div>
        <span id="nextMedia" class="navMedia" aria-label="Próximo">&#10095;</span>
        <div id="zoomControls">
            <span id="zoomOut" class="zoomBtn" aria-label="Diminuir zoom">&minus;</span>
            <span id="zoomIn" class="zoomBtn" aria-label="Aumentar zoom">&plus;</span>
        </div>
    </div>
    <iframe name="download" id="download"></iframe>
</body>
</html>
