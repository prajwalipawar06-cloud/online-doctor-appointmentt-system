<?php
/**
 * Router for PHP's built-in development server.
 *
 *   C:\xampp\php\php.exe -S 127.0.0.1:8000 router.php
 *
 * Existing files (CSS / JS / index.php) are served straight from disk by
 * returning false. Everything else is forwarded to the front controller using
 * the exact same /index.php/<route> convention Apache uses, so generated links
 * are identical in both environments.
 */
declare(strict_types=1);

$root = __DIR__;
$path = (string) (parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH) ?: '/');
$path = urldecode($path);

// Drop a leading /index.php so both http://host/ and http://host/index.php/x work.
if (stripos($path, '/index.php') === 0) {
    $path = substr($path, strlen('/index.php'));
}

// Serve real files (assets, index.php, .htaccess-less reads) from disk.
if ($path !== '' && $path !== '/') {
    $candidate = realpath($root . $path);
    if ($candidate !== false
        && is_file($candidate)
        && str_starts_with(str_replace('\\', '/', $candidate), str_replace('\\', '/', $root))
        && !str_ends_with(strtolower($candidate), '.php')
    ) {
        return false;
    }
}

// Rebuild the request so current_route() sees a clean PATH_INFO.
$route            = $path === '/' ? '' : $path;
$_SERVER['SCRIPT_NAME']     = '/index.php';
$_SERVER['SCRIPT_FILENAME'] = $root . '/index.php';
$_SERVER['PHP_SELF']        = '/index.php';
$_SERVER['REQUEST_URI']     = '/index.php' . $route;

require $root . '/index.php';
