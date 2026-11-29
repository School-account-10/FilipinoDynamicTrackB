const SCrpurl =
  "https://script.google.com/macros/s/AKfycbyv5UisqwG0UEo3ZflhQ7VHEPdAKiOAvfxp7wI85Mt1X_3723gB_CGlNzlSlRmyt2eK/exec";

document.getElementById("send-btn").addEventListener("click", function () {
  const btn = this;
  const name = document.getElementById("n").value.trim();
  const category = document.getElementById("c").value.trim();
  const subject = document.getElementById("s").value.trim();
  const message = document.getElementById("m").value.trim();

  if (category === "Choose a category") {
    alert("Please choose a category.");
    return;
  }

  if (subject === "") {
    alert("Please enter a subject.");
    return;
  }

  if (message === "") {
    alert("Please enter a message.");
    return;
  }

  btn.disabled = true;
  btn.textContent = "Sending...";

  fetch(SCrpurl, {
    method: "POST",
    mode: "no-cors",
    body: JSON.stringify({ name, category, subject, message }),
  })
    .then(function () {
      alert("Thank you! Your suggestion has been received.");
      document.getElementById("n").value = "";
      document.getElementById("c").selectedIndex = 0;
      document.getElementById("s").value = "";
      document.getElementById("m").value = "";
    })
    .catch(function () {
      alert("Something went wrong. Please try again.");
    })
    .finally(function () {
      btn.disabled = false;
      btn.textContent = "Send suggestion";
    });
});
