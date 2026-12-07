/* ============================================================
   CyberBirdies — booking page logic
   Runs entirely in the browser against the availability API.
   ============================================================ */

const el = (id) => document.getElementById(id);

const state = {
  packageId: "corporate",
  hours: 0,
  players: 4,
  total: 0,
  generator: false,
  slots: [],
  checkoutUrl: null,
  invoiceId: null,
  quote: null,
};

function currentPackage() {
  const id = state.packageId;
  return (window.CONFIG.bookingPackages || {})[id] || null;
}

/* The deposit only unlocks once the customer has chosen a date and a
   length, answered the setup questions, and given us a venue. */
function depositReady() {
  const date = el("event-date").value;
  const start = el("start-time").value;
  const city = el("venue-city").value.trim();
  if (!date || !start || !city) return false;

  const answered = ["chk-space", "chk-level", "chk-power", "chk-wifi"].every((id) => {
    const e = el(id);
    return e && e.value && e.value.length > 0;
  });
  if (!answered) return false;

  /* A hard block means the booth can't go there at all. */
  const blocked = setupChecks().some((c) => c.blocks);
  return !blocked;
}

/* The Square package for a given length, or null if there isn't one. */
function packageFor(hours) {
  const table = (((window.CONFIG.bookingPackages || {}).corporate || {}).squareByHours) || {};
  return table[hours] || table[String(hours)] || null;
}

/* Square charges the total (rental + 7% tax). Shown, never recalculated. */
function packageTotal(hours) {
  const p = packageFor(hours);
  return p ? p.total : 0;
}

/* ---------- Money ---------- */

function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

/* For amounts that can have cents — tax and the Square totals. */
function money2(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fillHours() {
  const cfg = window.CONFIG;
  const pkg = (cfg.bookingPackages || {})[selectedPackageId()] || cfg.bookingPackages.corporate;
  const sel = el("hours");
  sel.innerHTML = "";
  if (pkg.fixedHours) {
    const o = document.createElement("option");
    o.value = String(pkg.fixedHours);
    o.textContent = pkg.fixedHours + " hours";
    sel.appendChild(o);
    sel.disabled = true;
    return;
  }
  sel.disabled = false;
  const min = pkg.minimumHours > 0 ? pkg.minimumHours : 1;
  const max = pkg.maxHours || cfg.booking.defaultMaxHours;
  for (let h = min; h <= max; h++) {
    const o = document.createElement("option");
    o.value = String(h);
    o.textContent = h + (h === 1 ? " hour" : " hours");
    sel.appendChild(o);
  }
}

function selectedPackageId() {
  const r = document.querySelector('input[name="package"]:checked');
  return r ? r.value : state.packageId;
}

function recalc() {
  const cfg = window.CONFIG;
  const pkg = (cfg.bookingPackages || {})[selectedPackageId()];
  state.packageId = pkg ? pkg.id : "";
  if (pkg && !pkg.allowGenerator && el("generator") && el("generator").checked) {
    el("generator").checked = false;
  }
  const wantsGenerator = !!(el("generator") && el("generator").checked && pkg && pkg.allowGenerator);
  state.generator = wantsGenerator;
  state.players = el("players") ? parseInt(el("players").value, 10) || 0 : 0;

  const hoursInput = parseFloat(el("hours").value) || 0;
  const minHours = pkg && pkg.minimumHours ? pkg.minimumHours : 0;
  const belowMin = pkg && !pkg.fixedHours && hoursInput > 0 && hoursInput < minHours;
  el("min-warn").classList.toggle("hidden", !belowMin);
  if (belowMin) {
    el("min-warn").textContent = `The minimum for this package is ${minHours} hours.`;
  }

  const quote = cfg.quoteBooking({
    packageId: state.packageId,
    hours: hoursInput,
    players: state.players,
    generator: wantsGenerator,
  });
  state.quote = quote.ok ? quote : null;
  state.hours = quote.ok ? quote.hours : 0;
  state.total = quote.ok ? quote.total : 0;

  const pkgEl = el("sum-package");
  if (pkgEl) pkgEl.textContent = pkg ? pkg.label : "—";
  const rateEl = el("sum-rate");
  if (rateEl) {
    if (!pkg) rateEl.textContent = "—";
    else if (pkg.flat != null) rateEl.textContent = money(pkg.flat) + " flat";
    else if (pkg.perPlayer) rateEl.textContent = money(pkg.rate) + " / player / hour";
    else rateEl.textContent = money(pkg.rate) + " / hour";
  }
  el("sum-hours").innerHTML = state.hours
    ? "<strong>" + state.hours + (Number(state.hours) === 1 ? " hour" : " hours") + "</strong>"
    : "<strong>—</strong>";
  const rentalEl = el("sum-rental");
  if (rentalEl) rentalEl.textContent = quote.ok ? money2(quote.subtotal) : "—";
  const taxEl = el("sum-tax");
  if (taxEl) taxEl.textContent = "—";
  el("sum-total").textContent = quote.ok ? money(quote.total) : "$0";
  const genEl = el("sum-generator");
  if (genEl) genEl.textContent = wantsGenerator ? money(cfg.pricing.generatorFee) : "—";

  applyPackageChrome(pkg);
  renderPaymentChoice();

  const driveHours = parseFloat(el("drive-hours").value) || 0;
  if (driveHours > cfg.serviceArea.maxDriveHours) {
    el("drive-warn").classList.remove("hidden");
  } else {
    el("drive-warn").classList.add("hidden");
  }

  validate();
}

/* ---------- Payment method choice ---------- */

function applyPackageChrome(pkg) {
  const lessons = pkg && pkg.id === "lessons";
  const addon = el("addon-fieldset");
  if (addon) addon.classList.toggle("hidden", !pkg || !pkg.allowGenerator);
  const drive = el("drive-field");
  if (drive) drive.classList.toggle("hidden", lessons);
  const homeNote = el("lesson-home-note");
  if (homeNote) homeNote.classList.toggle("hidden", !lessons);
  const players = el("players-wrap");
  if (players) players.classList.toggle("hidden", !lessons);
}

function renderPaymentChoice() {
  const cfg = window.CONFIG;
  const box = el("pay-methods");
  if (!box) return;

  const quote = state.quote;
  const pkgDef = currentPackage();
  if (!quote) {
    box.innerHTML = '<p class="slot-empty">Choose a package and a length to see the total.</p>';
    updatePayButton();
    return;
  }

  const square = quote.square;
  const gen = cfg.payment.generator;
  const wantsGenerator = state.generator;
  const ready = depositReady();

  if (!square) {
    box.innerHTML = `
      <div class="alert alert-ok">
        <strong>${quote.invoiceNote}</strong>
      </div>
      <p class="pkg-pay-note">There is no deposit. Tax, if any, is added on the Square invoice.</p>`;
    updatePayButton();
    return;
  }

  let html = `
    <div class="pkg-pay">
      <div class="pkg-pay-row">
        <span>${quote.hours} hour ${pkgDef.label}</span><strong>${money2(square.price)}</strong>
      </div>
      <div class="pkg-pay-row">
        <span>Sales tax (7%)</span><strong>${money2(square.tax)}</strong>
      </div>
      <div class="pkg-pay-total">
        <span>Square charges</span><strong>${money2(square.total)}</strong>
      </div>
      <p class="pkg-pay-note">
        Tax is added by Square. This corporate checkout is due 48 hours before your event. There is no deposit.
      </p>
      <div class="alert alert-warn noreserve">
        <strong>Paid by Square invoice.</strong>
        ${cfg.payment.noReserveWarning}
      </div>
      <a class="btn btn-primary btn-lg ${ready ? "" : "btn-disabled"}"
         href="${ready ? square.url : "#"}"
         ${ready ? 'target="_blank" rel="noopener"' : 'aria-disabled="true"'}
         style="width:100%;text-align:center">
        Pay ${money2(square.total)} with Square
      </a>
      ${ready ? "" : `<p class="pkg-pay-note" style="margin-top:12px">
        Payment unlocks only after you confirm the site meets the space, power, and setup requirements above.
      </p>`}
    </div>`;

  /* Generator stays a separate Square checkout only on corporate bookings. */
  const grand = square.total + (wantsGenerator ? gen.total : 0);
  if (wantsGenerator && pkgDef.id === "corporate") {
    html += `
    <div class="pkg-pay pkg-pay-second">
      <div class="two-pay-banner">
        <strong>This requires two payments.</strong>
        ${gen.twoPaymentNote}
      </div>

      <h4 class="step-head">${gen.label}</h4>

      <div class="pkg-pay-row">
        <span>${gen.label}</span><strong>${money2(gen.price)}</strong>
      </div>
      <div class="pkg-pay-row">
        <span>Sales tax (7%)</span><strong>${money2(gen.tax)}</strong>
      </div>
      <div class="pkg-pay-total">
        <span>Square charges</span><strong>${money2(gen.total)}</strong>
      </div>
      <p class="pkg-pay-note">
        Tax is added by Square at checkout. Pay this after your rental checkout above.
      </p>
      <a class="btn btn-primary btn-lg" href="${gen.url}"
         target="_blank" rel="noopener" style="width:100%;text-align:center">
        Pay ${money2(gen.total)} for generator with Square
      </a>

      <div class="pkg-pay-row grand">
        <span>Total across both payments</span><strong>${money2(grand)}</strong>
      </div>
      <p class="pkg-pay-note">
        Two separate Square receipts will be emailed to you — one for the rental,
        one for the generator.
      </p>
    </div>`;
  }

  box.innerHTML = html;
  updatePayButton();
}

function selectedMethod() {
  const r = document.querySelector('input[name="paymethod"]:checked');
  return r ? r.value : null;
}

function updatePayButton() {
  const btn = el("pay-btn");
  if (!btn) return;
  const m = selectedMethod();
  btn.textContent =
    m === "square"
      ? `Reserve & pay ${money2(state.total)} with Square`
      : `Request this date`;
}

/* ---------- Date + slot loading ---------- */

async function loadSlots() {
  const date = el("event-date").value;
  if (!date) return;

  const hours = state.hours;
  const list = el("slot-list");
  list.innerHTML = '<p class="slot-empty">Checking availability…</p>';

  try {
    const res = await fetch(`/api/availability?date=${date}&hours=${hours}`);
    const data = await res.json();
    state.slots = data.slots || [];

    if (!state.slots.length) {
      list.innerHTML = '<p class="slot-empty">No open start times for that date with the length you selected.</p>';
      return;
    }

    list.innerHTML = "";
    state.slots.forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-ghost";
      btn.style.width = "100%";
      btn.textContent = s.label;
      btn.addEventListener("click", () => {
        [...list.querySelectorAll("button")].forEach((b) => {
          b.classList.remove("btn-primary");
          b.classList.add("btn-ghost");
        });
        btn.classList.remove("btn-ghost");
        btn.classList.add("btn-primary");
        el("start-time").value = s.start;
        el("sum-start").textContent = s.label;
        validate();
      });
      list.appendChild(btn);
    });
  } catch (err) {
    list.innerHTML = '<p class="slot-empty">Could not load availability. Try again in a moment.</p>';
  }
}

/* ---------- Validation ---------- */

function validate() {
  const cfg = window.CONFIG;
  const problems = [];

  const pkg = currentPackage();
  if (!pkg) problems.push("Choose a package.");
  if (pkg && pkg.perPlayer && state.players < pkg.minimumPlayers) {
    problems.push(`Youth lessons need at least ${pkg.minimumPlayers} players.`);
  }
  if (pkg && !pkg.fixedHours && parseFloat(el("hours").value) < (pkg.minimumHours || 0)) {
    problems.push(`The minimum for this package is ${pkg.minimumHours} hours.`);
  }
  if (!state.quote) problems.push("That package and length can't be priced.");
  if (el("event-date").value && !el("start-time").value) {
    problems.push("Choose a start time.");
  }
  if (pkg && pkg.allowTravel && parseFloat(el("drive-hours").value) > cfg.serviceArea.maxDriveHours) {
    problems.push(`We travel up to a ${cfg.serviceArea.maxDriveHours} hour drive from Welcome, NC.`);
  }
  const requiredFields = pkg && pkg.allowTravel ? ["name", "email", "venue-city"] : ["name", "email"];
  requiredFields.forEach((f) => {
    if (!el(f).value.trim()) problems.push("Fill in " + f.replace("-", " ") + ".");
  });

  /* Terms must be agreed before any payment can be made. */
  const agreed = el("agree-terms") && el("agree-terms").checked;
  if (!agreed) problems.push("Agree to the Terms & Conditions before you pay.");
  el("terms-warn").classList.toggle("hidden", agreed);

  /* --- Setup checklist ---
     A hard "no" blocks the booking outright. Anything uncertain is
     allowed through, but flagged so it lands on the owner's desk
     before a payment link is ever sent. */
  const checks = setupChecks();
  checks.forEach((c) => {
    if (c.blocks) problems.push(c.message);
  });

  const warnBox = el("setup-warn");
  const blockBox = el("setup-block");

  const blocked = checks.filter((c) => c.blocks);
  const flagged = checks.filter((c) => c.review);

  blockBox.classList.toggle("hidden", blocked.length === 0);
  if (blocked.length) {
    blockBox.innerHTML = "<strong>We can't set up with this:</strong> " +
      blocked.map((c) => c.message).join(" ");
  }

  warnBox.classList.toggle("hidden", flagged.length === 0);
  if (flagged.length) {
    warnBox.innerHTML = "<strong>We'll confirm these with you before you pay:</strong> " +
      flagged.map((c) => c.note).join(" ");
  }

  el("pay-btn").disabled = problems.length > 0;
  el("validation-msg").textContent = problems.length ? problems[0] : "";
}

/* ---------- Checkout ---------- */

async function startCheckout() {
  const btn = el("pay-btn");
  const method = selectedMethod();

  btn.disabled = true;
  btn.textContent = !method || method === "square" ? "Reserving your date…" : "Creating your invoice…";

  const payload = {
    paymentMethod: method,
    packageId: state.packageId,
    hours: state.hours,
    players: state.players,
    date: el("event-date").value,
    startTime: el("start-time").value,
    customer: {
      name: el("name").value.trim(),
      email: el("email").value.trim(),
      phone: el("phone").value.trim(),
    },
    venue: {
      city: el("venue-city").value.trim(),
      address: el("venue-address").value.trim(),
      type: el("venue-type").value,
      ceilingHeight: el("ceiling").value,
      driveTimeHours: parseFloat(el("drive-hours").value) || 0,
    },
    notes: el("notes").value.trim(),
    generator: state.generator,
    subtotal: state.total,
    deposit: state.deposit,
  };

  try {
    const res = await fetch("/api/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Booking could not be created.");
    }

    el("checkout-box").classList.remove("hidden");
    el("invoice-ref").textContent = data.reference;
    el("square-box").classList.add("hidden");
    el("crypto-box").classList.add("hidden");

    if (data.checkoutUrl) {
      el("square-link").classList.remove("hidden");
      el("square-link").href = data.checkoutUrl;
      el("square-amount").textContent = money(data.total);
      el("square-box").classList.remove("hidden");
      btn.textContent = "Date reserved — finish payment";
    } else if (!method || method === "square") {
      el("square-box").classList.remove("hidden");
      el("square-link").classList.add("hidden");
      el("square-box").querySelector(".pay-lead").textContent = data.invoiceNote || data.message;
      btn.textContent = "Date reserved";
    } else {
      el("checkout-link").href = data.checkoutUrl;
      el("crypto-box").classList.remove("hidden");
      btn.textContent = "Date reserved — finish payment";
    }

    el("checkout-box").scrollIntoView({ behavior: "smooth" });
  } catch (err) {
    const box = el("form-alert");
    box.className = "alert alert-err";
    box.textContent = err.message;
    box.classList.remove("hidden");
    btn.disabled = false;
    updatePayButton();
    return;
  }
}

/* ---------- Wire up ---------- */

document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.CONFIG;

  el("rate-line").textContent =
    "Corporate $250/hour. Private events and instructor setups $150/hour. Group outing $400. Youth lessons $50 per player per hour.";
  const note = el("deposit-note");
  if (note) {
    note.textContent =
      "No deposit. After we confirm your date, we email a Square invoice for the full amount, due 48 hours before the event.";
  }
  el("drive-max").textContent = cfg.serviceArea.maxDriveHours;
  el("area-label").textContent = cfg.serviceArea.centerLabel;

  const picker = el("package-picker");
  const packages = cfg.bookingPackages || {};
  Object.keys(packages).forEach((id, i) => {
    const pkg = packages[id];
    const label = document.createElement("label");
    label.className = "package-option";
    label.innerHTML =
      `<input type="radio" name="package" value="${pkg.id}" ${i === 0 ? "checked" : ""}>` +
      `<span><strong>${pkg.label}</strong><span>${pkg.blurb}</span></span>`;
    picker.appendChild(label);
  });
  picker.addEventListener("change", () => {
    fillHours();
    el("start-time").value = "";
    el("sum-start").textContent = "—";
    recalc();
    loadSlots();
  });
  if (el("players")) {
    el("players").addEventListener("input", () => { recalc(); });
  }

  fillHours();

  const today = new Date();
  const min = new Date(today.getTime() + cfg.booking.leadTimeHours * 3600 * 1000);
  el("event-date").min = min.toISOString().split("T")[0];

  ["hours", "event-date", "start-time", "drive-hours", "name", "email", "venue-city"]
    .forEach((id) => el(id).addEventListener("input", validate));

  el("hours").addEventListener("change", () => { recalc(); loadSlots(); });
  el("event-date").addEventListener("change", () => { recalc(); loadSlots(); });
  el("drive-hours").addEventListener("change", recalc);
  if (el("generator")) el("generator").addEventListener("change", recalc);
  ["agree-terms", "chk-space", "chk-level", "chk-power", "chk-wifi", "ceiling"].forEach((id) => {
    if (el(id)) el(id).addEventListener("change", recalc);
  });

  el("pay-btn").addEventListener("click", startCheckout);

  recalc();
});
