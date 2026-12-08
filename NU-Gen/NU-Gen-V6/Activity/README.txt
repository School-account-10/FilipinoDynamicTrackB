NU-Gen activities
=================
All six open from the "Learn. Recognize. Respond." cards on the homepage.

Dont_get_scammed/            Spot the Scam (4 levels, fake inbox)
think_before_you_share/      Think Before You Share (feed simulation)
ai_or_real_nu/               AI or Not AI? (image challenge, 10 rounds, images/ folder)
breach_checker/              Digital Footprint Check (username, email, password checks)
OEC_chal/                    Online Etiquette Challenge (chat + feed simulation)
CyberSecurityBasic_Pracs/    Cyber Safety Basics (5 levels, fake inbox)

Keep the Activity folder next to index.html. The activities link back to ../../index.html
and ../../Lessons/.

Digital Footprint Check helper (breach_checker)
-----------------------------------------------
- Email and password checks work without it.
- Username search needs the helper: double-click start.bat (Windows) or run start.sh.
  Needs Node.js 18 or newer (https://nodejs.org). Your browser opens the page by itself.
  Keep the black window open while you search, and close it to stop the helper.
- If port 3000 is busy, the helper uses the next free port automatically.

Online Etiquette Challenge (OEC_chal)
-------------------------------------
- Questions live in db.json. After editing db.json, run:  node make-fallback.js
  (this refreshes db-fallback.js, which lets the activity work when opened by double-click).
