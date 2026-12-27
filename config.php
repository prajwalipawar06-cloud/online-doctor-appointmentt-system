<?php
/**
 * MediBook - Online Doctor Appointment System
 * Central configuration. Edit the DB_* values to match your server.
 */
declare(strict_types=1);

/* ---------------------------------------------------------------- Branding */
define('APP_NAME', 'MediBook');
define('APP_TAGLINE', 'Book trusted doctors in minutes');
define('APP_DESCRIPTION', 'Find a verified doctor, pick a time slot, and book your appointment online.');
/** Bump to bust browser caches for CSS/JS. */
define('APP_VERSION', '1.0.0');

/* -------------------------------------------------------------- Appearance */
define('CURRENCY', "\u{20B9}"); // ₹
define('CURRENCY_CODE', 'INR');
define('DATE_FORMAT', 'd M Y');
define('TIME_FORMAT', 'g:i A');

/* ---------------------------------------------------------------- Database */
/* XAMPP defaults: host 127.0.0.1, user root, empty password.               */
define('DB_HOST', getenv('ODAS_DB_HOST') ?: '127.0.0.1');
define('DB_PORT', (int) (getenv('ODAS_DB_PORT') ?: 3306));
define('DB_NAME', getenv('ODAS_DB_NAME') ?: 'odas');
define('DB_USER', getenv('ODAS_DB_USER') ?: 'root');
define('DB_PASS', getenv('ODAS_DB_PASS') !== false ? getenv('ODAS_DB_PASS') : '');
define('DB_CHARSET', 'utf8mb4');

/* ------------------------------------------------------------------ Locale */
define('APP_TIMEZONE', 'Asia/Kolkata');

/* ----------------------------------------------------------------- Session */
define('SESSION_NAME', 'medibook_session');
define('REMEMBER_COOKIE', 'medibook_remember');

/* ------------------------------------------------------------------- Rules */
/** Slot length used when a doctor has no custom schedule yet. */
define('DEFAULT_SLOT_MINUTES', 30);
/** Patients must cancel at least this many hours before the start time. */
define('PATIENT_CANCEL_LEAD_HOURS', 4);
/** How far ahead (days) patients may book. */
define('BOOKING_WINDOW_DAYS', 60);
/** Hide the "on-screen reset link" outside local/dev environments. */
define('DEV_MODE', true);

/* ------------------------------------------------------------------- Paths */
define('ROOT_PATH', __DIR__);
define('APP_PATH', ROOT_PATH . DIRECTORY_SEPARATOR . 'app');
define('VIEWS_PATH', ROOT_PATH . DIRECTORY_SEPARATOR . 'views');
define('ASSETS_PATH', ROOT_PATH . DIRECTORY_SEPARATOR . 'assets');
define('STORAGE_PATH', ROOT_PATH . DIRECTORY_SEPARATOR . 'storage');
define('DB_DUMP_PATH', STORAGE_PATH . DIRECTORY_SEPARATOR . 'medibook.sql');

/* ----------------------------------------------------------------- Account */
define('ADMIN_EMAIL', 'admin@medibook.test');
define('ADMIN_PASSWORD', 'Admin@123');
