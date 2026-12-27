# MediBook — Online Doctor Appointment System

A complete online doctor appointment system built with **PHP 8** and **MySQL / MariaDB**, designed to run
on **XAMPP** with no build step and no Composer dependencies.

Patients find a doctor and book a real time slot. Doctors manage their weekly availability, confirm
appointments and get reviewed. Administrators approve doctor applications and run the whole directory.

---

## 1. Requirements

| Component | Version used | Notes |
|-----------|--------------|-------|
| PHP       | 8.0+ (tested on 8.2) | Needs `pdo_mysql` and `mbstring` |
| MySQL     | 5.7+ / MariaDB 10.4+ | Any InnoDB server works |
| Web server| Apache 2.4 (XAMPP)   | Built-in PHP server also works |

## 2. Installation on XAMPP

1. Copy the project folder into your XAMPP web root, e.g. `C:\xampp\htdocs\medibook`.
2. Start **Apache** and **MySQL** from the XAMPP control panel.
3. Create an empty database (the installer can also do this for you):
   ```sql
   CREATE DATABASE odas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
4. Open `http://localhost/medibook/`. You are redirected to `/index.php/install`.
5. Press **Run installer**. Tick *Load demo data* to populate the system with
   10 doctors, 6 patients and 160 appointments so every screen has something to show.
6. You are signed in as the administrator. Done.

### Database configuration

Defaults live in `config.php` and can be overridden with environment variables, so you rarely need to
edit the file:

| Constant | Env var | Default |
|----------|---------|---------|
| `DB_HOST` | `ODAS_DB_HOST` | `127.0.0.1` |
| `DB_PORT` | `ODAS_DB_PORT` | `3306` |
| `DB_NAME` | `ODAS_DB_NAME` | `odas` |
| `DB_USER` | `ODAS_DB_USER` | `root` |
| `DB_PASS` | `ODAS_DB_PASS` | *(empty)* |

### Pretty URLs (optional)

`/.htaccess` is included. If `mod_rewrite` is enabled every link becomes `/medibook/doctors` instead of
`/medibook/index.php/doctors`. Without mod_rewrite everything still works through `index.php`.

---

## 3. Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Administrator | `admin@medibook.test` | `Admin@123` |
| Patient | `ravi@patient.test` | `Patient@123` |
| Approved doctor | `dr.ananya@medibook.test` | `Doctor@123` |
| Pending doctor | `dr.neha@medibook.test` | `Doctor@123` |

All demo doctors use `Doctor@123` and all other patients use `Patient@123`.

> Change `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `config.php` before using this anywhere real, and set
> `DEV_MODE` to `false` in production.

---

## 4. Features

### Public
- Home page with featured doctors, specialties and recent reviews
- Doctor directory with live search, specialty filter, experience / fee range filters and sorting
- Public doctor profile: bio, qualifications, clinic, weekly availability, next free dates and reviews
- "Join as doctor" button on the login screen

### Patients
- Self-registration with validation (email format, 8+ character password, confirmation, terms)
- Booking flow: pick a date → see the doctor's real free slots → request the appointment
- Appointment history with status, doctor details and reference number
- Cancel within the lead time; the slot is released for somebody else immediately
- Leave one review per completed appointment
- Edit profile and change password

### Doctors
- **Approval workflow** — a new doctor signs in to a status page only. The portal stays locked until an
  administrator approves the application.
- Weekly availability with **multiple time blocks per day** (e.g. a morning and an evening clinic),
  a per-block slot length, and a live "slots per week" count
- The system refuses overlapping blocks, a schedule with no working day, or any change that would
  strand an appointment a patient already holds
- Dashboard with today's clinic, trends, earnings and upcoming visits
- Appointment list with filters, calendar view, and confirm / complete / decline actions
- Public availability toggle (hide yourself from search and stop new bookings)

### Administrators
- Overview with counters, pending-application alerts and recent activity
- **View every appointment** with full detail, status changes, notes and deletion
- **Add doctors directly** — a one-step form that creates an active account and shows the generated
  temporary password
- **Remove / restore / delete** doctors, with a typed confirmation on destructive actions
- Approve, or reject with a reason that the applicant can read and then fix
- Manage patients (view, suspend, restore) and the specialty catalogue
- CSV export of appointments and a full SQL dump

---

## 5. How double booking is prevented

`appointments.slot_key` holds `"<doctor_id>|<date> <time>"` and carries a **UNIQUE** index, so the
database itself rejects a second booking of the same slot. Different doctors can still be seeing
patients at the same clock time. When a slot is cancelled or completed the key is set back to `NULL`,
which frees the slot without touching history.

Booking also runs inside a transaction and re-checks the slot immediately before inserting, so two
people clicking "Book" at the same moment cannot both win.

---

## 6. Security

- **PDO prepared statements everywhere** — no string-concatenated SQL
- **CSRF token** required on every non-GET request, verified in `index.php` before routing
- `htmlspecialchars` on all user-supplied output through the `e()` helper
- Passwords stored with `password_hash()` / `password_verify()` (bcrypt)
- Role guards on every protected route (`Auth::requireRole`, `Auth::requireDoctor`)
- Destructive actions require a matching `confirm_id` field
- `X-Content-Type-Options`, `X-Frame-Options` and `Referrer-Policy` headers
- Password reset uses single-use, expiring tokens stored in the database
- Direct access to `app/`, `views/`, `storage/` and `config.php` is blocked by `.htaccess`

---

## 7. Project layout

```
config.php              Settings, DB credentials, app constants
index.php               Front controller (routes, CSRF, error handling)
router.php              Router for PHP's built-in development server
app/
  bootstrap.php         Autoloader + config
  Database.php          PDO connection, query helpers, transactions
  Schema.php            Table DDL, default weekly schedule, SQL export
  Seeder.php            Admin, specialties, demo doctors/patients/appointments/reviews
  Auth.php              Sessions, roles, guards
  Repo.php              All database queries
  Router.php            Route table and dispatch
  helpers.php           e(), money(), flash(), csrf_*, build_slots(), slot_key() …
  Controllers/          Install, Public, Auth, Patient, Doctor, Admin
views/                  32 templates + layouts and partials
assets/                 app.css (design system) and app.js (interactions)
storage/                SQL dump output (web-inaccessible)
```

Routing uses `index.php/<route>`, for example `index.php/patient/book/12`.

---

## 8. Running without Apache

```bash
C:\xampp\php\php.exe -S 127.0.0.1:8000 router.php
```

Then open <http://127.0.0.1:8000/>.

---

## 9. Troubleshooting

| Symptom | Fix |
|---------|-----|
| "We could not reach the database" | Start MySQL in XAMPP; check `DB_USER` / `DB_PASS` in `config.php` |
| Every page redirects to `/install` | The schema is missing. Run the installer. |
| 404 on all links | Apache is serving the wrong folder — point it at the project root |
| Port 80 already in use | Change the XAMPP Apache port, or use the built-in server from section 8 |
| Reinstall / wipe data | `/index.php/install/reset` as an administrator (admin only) |

## 10. Licence

Provided as-is for educational and demonstration use.
