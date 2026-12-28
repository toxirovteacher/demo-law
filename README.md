# DEMO-LAW · Huquqshunoslik

A learning platform for a law teacher's centre (Huquq va davlat asoslari). Students study lessons that keep the
law text unchanged, use flashcards and exercises, sit timed mock exams, and follow journey maps where every finished
step adds kilometres, with a class race and certificates. The teacher has a panel for students, assignments and results, plus a phone-camera scanner for
printed answer sheets.

- **Static site** (this repo, served by GitHub Pages) + **Supabase** (Postgres) backend.
- `index.html`, `js/`, `css/`, `img/`: the app (Uzbek UI).
  - `js/landing.js`: the front pages (first page, for teachers, for students), 1-minute quiz, study guide.
  - `js/auth.js`: student, guest and teacher sign-in.
  - `js/student.js`, `js/player.js`: student cabinet, maps, lessons, cards, exercises, mock exams, profile, certificate.
  - `js/teacher.js`, `js/scan.js`: teacher panel, paper tests and the sheet scanner.
  - `js/cards.js`, `js/qr.js`: printed login cards (A4, four per sheet, crop marks) with a QR code that opens
    sign-in with the student's ID filled in (`#/kirish/<ID>`). The QR encoder is our own, no outside library.
- `omr.js`, `worker.js`: the answer-sheet reader. It runs on the phone, off the main thread.
- `javoblar-varaqasi.pdf`: the blank A4 answer sheet to print (35 bubbles + 10 written answers).
- `config.js`: Supabase URL and publishable key. Both are public by design.
- `sql/`: database tables and API functions, applied in order (`001`, `002`, `003`).

## Security model
Every table has row-level security on and no policies, so the browser cannot read or write any table directly.
It can only call the functions granted in `sql/`, and each one checks a session token first.

- Teacher: one password. The session stays signed in for 90 days on that device.
- Students: 5-digit ID plus their own 4–8 digit password, set at the first sign-in. 5 wrong tries lock the ID for 15 minutes.
- Guests: 3 days of access with a phone number and the teacher's guest code.
- Nothing reaches students until the teacher publishes it in a map. Materials stay marked as drafts until he approves them.
- Mock exams are scored on the server. The answers reach the browser only after the student submits.

## Not in this repo on purpose
Lesson texts, test booklets, answer keys and the teacher's own materials. They live only in the database.
