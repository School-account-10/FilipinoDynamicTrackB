// NU-Gen: design-only prototype.
// No functionality is implemented yet (no forms, quizzes, audio, search, or data collection).
// Future work could go here: FAQ behavior, hymn audio player, suggestion form handling.

// Keep placeholder links and the demo form from jumping or submitting anywhere.
document.querySelectorAll('a[href="#"], form').forEach(function (el) {
  el.addEventListener(el.tagName === 'FORM' ? 'submit' : 'click', function (e) { e.preventDefault(); });
});

// Hymn video lightbox: just the video over a dark backdrop. Esc, the X, or a click outside closes it.
// The player's own controls include full screen.
(function () {
  var trigger = document.querySelector('.video-poster[data-yt]');
  var modalEl = document.getElementById('hymnModal');
  var video = document.getElementById('hymnVideo');
  var msg = document.getElementById('hymnMsg');
  if (!trigger || !modalEl || !video) return;
  var modal = new bootstrap.Modal(modalEl);

  trigger.addEventListener('click', function (e) {
    e.preventDefault();
    msg.hidden = true;
    modal.show();
  });
  modalEl.addEventListener('shown.bs.modal', function () {
    var p = video.play();
    if (p && p.catch) p.catch(function () {}); // autoplay may be blocked; the controls still work
  });
  modalEl.addEventListener('hidden.bs.modal', function () { video.pause(); video.currentTime = 0; });

  // Friendly message if the file has not been added yet.
  video.querySelector('source').addEventListener('error', function () {
    msg.innerHTML = 'Video file not found. Put <b>nu-hymn.mp4</b> in the same folder as index.html, or <a href="https://www.youtube.com/watch?v=mtnyFP46MMM" target="_blank" rel="noopener">watch it on YouTube</a>.';
    msg.hidden = false;
  });
})();
