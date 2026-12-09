/* Havron Technology: contact form helpers.
   Pre-selects the reason (and quote details) from links like
   /contact/?reason=quote&plan=Managed+Complete&computers=12#contact-form.
   The form works without this file; it only saves the visitor some typing. */
(function () {
  "use strict";
  var form = document.getElementById("contact-form");
  if (!form) return;
  var params = new URLSearchParams(window.location.search);

  var reason = params.get("reason");
  var select = form.elements.reason;
  if (reason && select) {
    for (var i = 0; i < select.options.length; i++) {
      if (select.options[i].value === reason) { select.value = reason; break; }
    }
  }

  var plan = (params.get("plan") || "").slice(0, 60);
  var computers = parseInt(params.get("computers"), 10);
  var message = form.elements.message;
  if (plan && message && !message.value) {
    var text = "I'd like a quote for " + plan;
    if (computers > 0 && computers < 10000) text += " for " + computers + (computers === 1 ? " computer" : " computers");
    message.value = text + ".\n\n";
  }

  form.addEventListener("submit", function () {
    var button = form.querySelector('button[type="submit"]');
    if (button) { button.disabled = true; button.textContent = "Sending..."; }
  });
  // If the visitor comes back with the browser's back button, re-enable the button.
  window.addEventListener("pageshow", function () {
    var button = form.querySelector('button[type="submit"]');
    if (button) { button.disabled = false; button.textContent = "Send message"; }
  });
})();
