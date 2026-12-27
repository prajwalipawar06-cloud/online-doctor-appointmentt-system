<?php
/**
 * MediBook - front controller.
 * Every request is handled here: /index.php/<route>
 */
declare(strict_types=1);

require __DIR__ . '/app/bootstrap.php';

use App\Auth;
use App\Database;
use App\Router;
use App\Controllers\AdminController;
use App\Controllers\AuthController;
use App\Controllers\DoctorController;
use App\Controllers\InstallController;
use App\Controllers\PatientController;
use App\Controllers\PublicController;

header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');

// Uncaught errors -> friendly page instead of a stack trace.
set_exception_handler(static function (Throwable $e): void {
    error_log('[MediBook] ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());

    if (PHP_SAPI === 'cli') {
        exit(1);
    }
    while (ob_get_level() > 0) {
        ob_end_clean();
    }
    http_response_code(500);

    $isDbError = str_contains(strtolower($e->getMessage()), 'database')
        || str_contains(strtolower($e->getMessage()), 'sqlstate');

    try {
        layout('site', 'errors/error', [
            'pageTitle' => 'Something went wrong',
            'code'      => 500,
            'heading'   => 'Something went wrong',
            'message'   => $isDbError
                ? 'We could not reach the database. Check that MySQL is running in XAMPP and that the details in config.php are correct.'
                : 'An unexpected error occurred while handling your request.',
            'details'   => DEV_MODE ? $e->getMessage() : null,
            'activeNav' => '',
        ]);
    } catch (Throwable) {
        echo '<h1>Something went wrong</h1><p>An unexpected error occurred.</p>';
    }
    exit;
});

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
if (!in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
    csrf_check();
}

$router = new Router();
(new InstallController())->register($router);

// Until the schema is in place every other route redirects to the installer.
if (!Database::isInstalled()) {
    $path = current_route();
    if ($path !== 'install' && $path !== 'install/run') {
        redirect('install');
    }
    $router->dispatch($method, $path);
    exit;
}

(new PublicController())->register($router);
(new AuthController())->register($router);
(new PatientController())->register($router);
(new DoctorController())->register($router);
(new AdminController())->register($router);

$router->dispatch($method, current_route());
