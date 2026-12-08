/* Havron Technology: pricing calculator.
   Prices live in index.html (data-rate / data-addon). This file only does the math. */
(function () {
  "use strict";
  var calc = document.querySelector("[data-calc]");
  if (!calc) return;

  var MAX = 999;
  var EMAIL = "support@havrontechnology.com";
  var number = document.getElementById("device-count");
  var range = document.getElementById("device-range");
  var plans = Array.prototype.slice.call(document.querySelectorAll("[data-plan]"));
  var fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  function num(el) { return el ? parseFloat(el.textContent) || 0 : 0; }

  function clamp(n) {
    n = Math.round(Number(n));
    if (!isFinite(n) || n < 1) return 1;
    return Math.min(n, MAX);
  }

  function render(count) {
    var label = count + (count === 1 ? " computer" : " computers");
    plans.forEach(function (plan) {
      var rate = num(plan.querySelector("[data-rate]"));
      var toggle = plan.querySelector("[data-addon-toggle]");
      var withBackup = !!(toggle && toggle.checked);
      if (withBackup) rate += num(plan.querySelector("[data-addon]"));
      var name = plan.getAttribute("data-plan") + (withBackup ? " + Backup" : "");

      plan.querySelector("[data-count]").textContent = label;
      plan.querySelector("[data-total]").textContent = fmt.format(rate * count);

      var subject = "Quote request: " + name + ", " + label;
      plan.querySelector("[data-quote]").href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject);
    });
  }

  function set(count, from) {
    count = clamp(count);
    if (from !== number) number.value = count;
    range.value = Math.min(count, Number(range.max));
    render(count);
  }

  number.addEventListener("input", function () {
    if (number.value === "") return; // let the person finish typing
    set(number.value, number);
  });
  number.addEventListener("change", function () { set(number.value); });
  range.addEventListener("input", function () { set(range.value, range); });

  Array.prototype.forEach.call(calc.querySelectorAll("[data-pick]"), function (btn) {
    btn.addEventListener("click", function () { set(btn.getAttribute("data-pick")); });
  });

  plans.forEach(function (plan) {
    var toggle = plan.querySelector("[data-addon-toggle]");
    if (toggle) toggle.addEventListener("change", function () { render(clamp(number.value)); });
  });

  // Reveal the interactive parts only once the script is running.
  calc.hidden = false;
  document.documentElement.classList.add("js-pricing");
  Array.prototype.forEach.call(document.querySelectorAll("[data-est]"), function (el) { el.hidden = false; });
  set(number.value);
})();
