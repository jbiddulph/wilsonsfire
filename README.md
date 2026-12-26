# wilsonsfire

A third-person survival game set in nine fictionalised Brighton locations. Survive 45 seconds per stage. Follow the gold beams for weapons. A coloured arrow around the crosshair points towards a nearby pursuer.

## Play

Run `npm start` with Python 3 installed and open http://127.0.0.1:8094 in a WebGL 2 browser. Alternatively run `npm run build` with Node.js and open the resulting standalone WilsonsFire.html. No package install is required.

Move with WASD, sprint with Shift and turn with the mouse or arrow keys. Right-click to aim, left-click or press Space to attack, use 1–3 to switch weapons and R to reload. F toggles fullscreen, M toggles sound and Escape pauses.

On touchscreens use the left stick, swipe to look and tap the onscreen action buttons. Landscape orientation is recommended.

## Development

Run `npm test` for the headless gameplay checks. They use Three.js geometry with mocked browser controls and rendering. The bundled Three.js r188 files are distributed under the MIT licence in vendor/LICENSE.

## Online leaderboard

Vercel builds the static game into dist and serves api/scores.js separately. Set SUPABASE_APP_URL (or SUPABASE_PROJECT_ID) and SUPABASE_SECRET_KEY in Vercel's production environment and redeploy. Keep the key server-side. For a new database, run the migrations in order in supabase/migrations first. The standalone file and Python server support offline play only.

All finished online runs are saved automatically with an optional public nickname of up to 18 characters. Blank names appear as Guest. The final stage is a shoot-out at the Amex. Move out of the red rings to dodge shots. The top 100 runs are ordered by score, then earliest submission, and shown ten at a time. Run tokens expire after 24 hours. Server checks limit implausible scores but do not verify gameplay. Run npm test for simulation and mocked API tests.
