NU-Gen activities
=================
breach_checker/  Digital Footprint Check (username search, email breach check, password breach check)
OEC_chal/        Online Etiquette Challenge (chat + Facebook simulation)

Both open from the "Learn. Recognize. Respond." cards on the homepage.

Digital Footprint Check
- Email and password checks work when opened by double-click or from the website.
- Username search needs the helper: double-click start.bat (Windows) or run start.sh,
  then use http://localhost:3000.

Online Etiquette Challenge
- Questions live in db.json. After editing db.json, run:  node make-fallback.js
  (this refreshes db-fallback.js, which lets the activity work when opened by double-click).
