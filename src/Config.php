<?php

declare(strict_types=1);

namespace Navigator;

/**
 * Reads configuration from the environment.
 */
final class Config
{
    /**
     * Parses NAVIGATOR_ROOTS into a list of roots.
     *
     * Format: comma-separated entries, each either "path" or "Label=path".
     * Missing label defaults to the folder's basename. Non-existent or
     * non-directory paths are discarded.
     *
     * @return list<array{label: string, path: string}>
     */
    public static function roots(): array
    {
        $raw = getenv('NAVIGATOR_ROOTS');
        if ($raw === false || trim($raw) === '') {
            return [];
        }

        $roots = [];
        foreach (explode(',', $raw) as $entry) {
            $entry = trim($entry);
            if ($entry === '') {
                continue;
            }

            $label = null;
            $path = $entry;
            if (str_contains($entry, '=')) {
                [$label, $path] = array_map('trim', explode('=', $entry, 2));
            }

            $real = realpath($path);
            if ($real === false || !is_dir($real)) {
                continue;
            }

            $roots[] = [
                'label' => ($label !== null && $label !== '') ? $label : basename($real),
                'path' => $real,
            ];
        }

        return $roots;
    }
}
