<?php

declare(strict_types=1);

namespace Navigator;

/**
 * Directory listing and, most importantly, path resolution that keeps every
 * request confined to the configured roots (prevents path traversal).
 */
final class Navigator
{
    private const VIDEO_EXTENSIONS = ['mp4', 'webm', 'mov', 'm4v'];
    private const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'tif', 'bmp'];
    private const AUDIO_EXTENSIONS = ['mp3', 'wav', 'ogg', 'flac', 'm4a', 'aac'];
    private const PDF_EXTENSIONS = ['pdf'];
    private const TEXT_EXTENSIONS = [
        'txt', 'log', 'md', 'markdown', 'csv', 'tsv', 'json', 'xml', 'yml', 'yaml',
        'toml', 'ini', 'conf', 'cfg', 'env', 'sql', 'sh', 'bash', 'zsh', 'php',
        'js', 'mjs', 'ts', 'jsx', 'tsx', 'css', 'scss', 'less', 'html', 'htm',
        'py', 'rb', 'go', 'rs', 'java', 'kt', 'c', 'h', 'cpp', 'hpp', 'cs',
        'swift', 'lua', 'pl', 'r', 'dart', 'vue', 'svelte', 'diff', 'patch',
        'gitignore', 'dockerignore',
    ];

    /** Raster formats GD can turn into a thumbnail. SVG is out: GD can't read it. */
    private const THUMBNAIL_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'];

    /** Extensionless files whose name alone identifies them as text. */
    private const TEXT_BASENAMES = [
        'dockerfile', 'makefile', 'license', 'readme', 'changelog', 'procfile',
        '.env', '.gitignore', '.dockerignore',
    ];

    /** @param list<array{label: string, path: string}> $roots */
    public function __construct(private array $roots)
    {
    }

    public static function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    public static function base64UrlDecode(string $data): string
    {
        $data = strtr($data, '-_', '+/');
        $pad = strlen($data) % 4;
        if ($pad > 0) {
            $data .= str_repeat('=', 4 - $pad);
        }

        return (string) base64_decode($data, true);
    }

    /**
     * Resolves an encoded path and returns its real path only when it lives
     * inside one of the configured roots. Returns null otherwise (=> 403).
     */
    public function resolve(string $encoded): ?string
    {
        $decoded = self::base64UrlDecode($encoded);
        if ($decoded === '') {
            return null;
        }

        $real = realpath($decoded);
        if ($real === false) {
            return null;
        }

        return $this->contains($real) ? $real : null;
    }

    /** Is $real inside (or equal to) one of the configured roots? */
    public function contains(string $real): bool
    {
        foreach ($this->roots as $root) {
            if ($real === $root['path'] || str_starts_with($real, $root['path'] . DIRECTORY_SEPARATOR)) {
                return true;
            }
        }

        return false;
    }

    /** Returns the root that owns $real, or null. */
    public function rootOf(string $real): ?array
    {
        foreach ($this->roots as $root) {
            if ($real === $root['path'] || str_starts_with($real, $root['path'] . DIRECTORY_SEPARATOR)) {
                return $root;
            }
        }

        return null;
    }

    /**
     * Lists a directory, split into folders and files.
     *
     * @return array{folders: list<array{url: string, name: string}>, files: list<array{path: string, url: string, name: string, ext: string, type: string, thumb: bool}>}
     */
    public function listDir(string $path): array
    {
        $folders = [];
        $files = [];

        $entries = scandir($path);
        if ($entries === false) {
            return ['folders' => [], 'files' => []];
        }

        foreach ($entries as $name) {
            if ($name === '.' || $name === '..') {
                continue;
            }

            $full = $path . DIRECTORY_SEPARATOR . $name;
            if (is_dir($full)) {
                $folders[] = [
                    'url' => self::base64UrlEncode($full),
                    'name' => $name,
                ];
                continue;
            }

            $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
            $type = 'file';
            if (in_array($ext, self::VIDEO_EXTENSIONS, true)) {
                $type = 'video';
            } elseif (in_array($ext, self::IMAGE_EXTENSIONS, true)) {
                $type = 'image';
            } elseif (in_array($ext, self::AUDIO_EXTENSIONS, true)) {
                $type = 'audio';
            } elseif (in_array($ext, self::PDF_EXTENSIONS, true)) {
                $type = 'pdf';
            } elseif (self::isText($name, $ext, $full)) {
                $type = 'text';
            }

            $files[] = [
                'path' => $full,
                'url' => self::base64UrlEncode($full),
                'name' => $name,
                'ext' => $ext,
                'type' => $type,
                'thumb' => in_array($ext, self::THUMBNAIL_EXTENSIONS, true),
            ];
        }

        // Natural, case-insensitive ordering for a predictable listing.
        usort($folders, static fn ($a, $b) => strnatcasecmp($a['name'], $b['name']));
        usort($files, static fn ($a, $b) => strnatcasecmp($a['name'], $b['name']));

        return ['folders' => $folders, 'files' => $files];
    }

    /**
     * Text/source files: known extension, known extensionless name, or — only
     * as a last resort for files with no extension — a text/* mime sniff.
     */
    private static function isText(string $name, string $ext, string $full): bool
    {
        if (in_array($ext, self::TEXT_EXTENSIONS, true)) {
            return true;
        }

        if (in_array(strtolower($name), self::TEXT_BASENAMES, true)) {
            return true;
        }

        if ($ext !== '') {
            return false;
        }

        $mime = @mime_content_type($full);

        return $mime !== false && str_starts_with($mime, 'text/');
    }

    /**
     * Breadcrumbs from the owning root's label down to $path, using paths
     * relative to the root (never exposes the absolute host prefix).
     *
     * @return list<array{name: string, url: ?string}>
     */
    public function breadcrumbs(string $path): array
    {
        $root = $this->rootOf($path);
        if ($root === null) {
            return [];
        }

        $crumbs = [['name' => $root['label'], 'url' => self::base64UrlEncode($root['path'])]];

        $relative = trim(substr($path, strlen($root['path'])), DIRECTORY_SEPARATOR);
        if ($relative !== '') {
            $accum = $root['path'];
            foreach (explode(DIRECTORY_SEPARATOR, $relative) as $segment) {
                $accum .= DIRECTORY_SEPARATOR . $segment;
                $crumbs[] = ['name' => $segment, 'url' => self::base64UrlEncode($accum)];
            }
        }

        // Last crumb is the current location: no link.
        $crumbs[count($crumbs) - 1]['url'] = null;

        return $crumbs;
    }
}
