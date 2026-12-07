/* ============================================================
   CyberBirdies — SITE CONFIGURATION
   Edit the values in this file. Nothing else needs to change.
   ============================================================ */

const CONFIG = {

  /* ---- BUSINESS IDENTITY ---- */
  business: {
    name: "CyberBirdies",
    legalName: "CyberBirdies",
    tagline: "golf simulators",
    domain: "cyberbirdies.com",
    email: "cyberbirdiesgolf@gmail.com",     // primary contact inbox
    phone: "409-224-9765",
    homeBase: "Welcome, NC",
  },

  /* ---- PRICING ---- */
  pricing: {
    hourlyRate: 250,          // corporate rate; package rates live in bookingPackages
    minimumHours: 2,          // default rental minimum; youth lessons are the exception
    travelFeePerMile: 0,
    freeRadiusMiles: 0,
    generatorFee: 50,
    invoiceDueHoursBefore: 48,
  },

  /* Rates live here. squareByHours urls are optional; an empty url means
     we invoice instead of linking out. Paste a Square link later like:
       2: { url: "https://square.link/u/...", price: 300, tax: 21, total: 321 }
     Only corporate 2–8 hour links are filled in today. */
  bookingPackages: {
    corporate: {
      id: "corporate",
      label: "Corporate event",
      blurb: "Company parties, team outings, and corporate events. $250 an hour.",
      rate: 250,
      minimumHours: 2,
      maxHours: 8,
      allowGenerator: true,
      allowTravel: true,
      squareByHours: {
        2: { url: "https://square.link/u/VFGkEzgN", price: 500,  tax: 35,    total: 535    },
        3: { url: "https://square.link/u/MVIMOCb5", price: 750,  tax: 52.50, total: 802.50 },
        4: { url: "https://square.link/u/l5J5kMnF", price: 1000, tax: 70,    total: 1070   },
        5: { url: "https://square.link/u/LJ4Bm7u3", price: 1250, tax: 87.50, total: 1337.50 },
        6: { url: "https://square.link/u/5RtWRCCj", price: 1500, tax: 105,   total: 1605   },
        7: { url: "https://square.link/u/Vwclowhw", price: 1750, tax: 122.50, total: 1872.50 },
        8: { url: "https://square.link/u/amxHcpwM", price: 2000, tax: 140,   total: 2140   },
      },
    },
    private: {
      id: "private",
      label: "Private event or golf instructor",
      blurb: "A private event at home, or a simulator set up at a home course for a pro, instructor, or coach. $150 an hour.",
      rate: 150,
      minimumHours: 2,
      maxHours: 8,
      allowGenerator: true,
      allowTravel: true,
      squareByHours: {},
    },
    outing: {
      id: "outing",
      label: "Group golf outing",
      blurb: "Eight players. 30 minutes on the range, then two 18-hole courses. $400.",
      flat: 400,
      perPerson: 50,
      fixedPlayers: 8,
      fixedHours: 3.5,
      allowGenerator: true,
      allowTravel: true,
      squareByHours: {},
    },
    lessons: {
      id: "lessons",
      label: "Youth golf lessons",
      blurb: "At our home in the Welcome, NC area. $50 per player, per hour. Minimum 4 players.",
      rate: 50,
      perPlayer: true,
      minimumPlayers: 4,
      minimumHours: 0,
      maxHours: 8,
      allowGenerator: false,
      allowTravel: false,
      squareByHours: {},
    },
  },

  /* ---- SERVICE AREA
     You said: no further than a 2 hour drive from Welcome, NC.
     The radius below is only used to draw the map circle and to
     reject obviously out-of-range bookings. The real gate is the
     booking form's drive-time question. ---- */
  serviceArea: {
    centerLabel: "Welcome, NC",
    centerLat: 35.9029,
    centerLng: -80.2548,
    maxDriveHours: 2,
    // Rough straight-line radius equivalent of a 2-hour drive.
    // Rural interstate ~65 mph, county roads slower. 80 miles is
    // a conservative straight-line approximation; tune if needed.
    maxRadiusMiles: 80,
    driveTimeDisclaimer:
      "Drive time is measured from Welcome, NC by the fastest road route. " +
      "We travel up to a 2 hour drive. A venue more than 2 hours away " +
      "cannot be accepted, even if the address falls inside the radius shown.",
  },

  /* ---- SITE REQUIREMENTS ----
     These drive the setup checklist on the booking form. Every one
     of them is a thing that stops a setup on the day if it's wrong,
     so the form asks about all of them before anyone pays. */

  setup: {
    boothSize: '16 ft x 20 ft footprint, 11 ft tall',
    minCeilingHeight: '11 ft 6 in',
    minFloorSpace: '16 ft x 20 ft',
    maxOutletDistanceFt: 50,
    powerRequirement: 'One standard 120V 15A outlet within 50 ft',
    surfaceRequirement: 'Reasonably level ground — no steep slope',
    wifiRequirement: 'Venue WiFi in range of the hitting bay',
    setupTime: 'We arrive ahead of the start time to build the bay',
    teardownTime: 'We pack up after the booked end time',
    arrivalBufferMinutes: 60,   // you arrive this early to build the bay
  },

  /* ---- EQUIPMENT ---- */
  equipment: [
    {
      name: "Uneekor EYE XO Launch Monitor",
      detail: "Overhead dual high-speed camera system. 24 data points of ball and club tracking — ball speed, launch angle, backspin, sidespin, club path, face angle, and more."
    },
    {
      name: "EE Projector",
      detail: "Overhead projection onto the booth screen for a full-size, immersive course view."
    },
    {
      name: "MSI Gaming Laptop",
      detail: "Dedicated simulator PC running the course software. No customer hardware required."
    },
    {
      name: "Inflatable Booth",
      detail: "16 ft x 20 ft enclosure, 11 ft tall. Full-size hitting bay with a real turf mat."
    }
  ],

  /* ---- PAYMENT ----
     Card payment runs entirely on Square-hosted checkout. The site
     only ever links out to these URLs; it takes no card details and
     builds no custom payment form.

     TAX IS ALREADY INCLUDED. Square adds 7% tax on its own, so the
     "total" figures below are what Square actually charges. Do not
     add tax anywhere else in this project.

     Tips are switched off in the Square account. */

  payment: {
    squareLabel: "Pay by card via Square",
    squareNote:
      "Card, Cash App Pay, and Afterpay are accepted on the Square invoice. " +
      "Square adds 7% tax. The invoice is for the full rental and is due " +
      "48 hours before the event. There is no deposit.",

    /* The warning shown above every payment button. */
    noReserveWarning:
      "There is no deposit. After we confirm your date and setup, the full " +
      "amount is paid by Square invoice and is due 48 hours before the event.",

    /* Rate and tax, for display only. The real charge is Square's. */
    hourlyRate: 250,
    taxRate: 0.07,

    /* Optional generator add-on. Shown as its own Square checkout only
       on a corporate booking. Other packages fold the $50 into the invoice. */
    generator: {
      url: "https://square.link/u/siQmMPqs",
      price: 50,
      tax: 3.50,
      total: 53.50,
      label: "Generator power",
      twoPaymentNote:
        "The generator is a separate $53.50 payment. You'll pay for your " +
        "rental first, then complete this second checkout, and you'll " +
        "receive two separate receipts from Square.",
    },

  },

  /* ---- OPTIONAL ADD-ONS ---- */
  addons: {
    generator: {
      label: "Generator power",
      price: 50,
      detail:
        "Generator power, if needed, costs an additional $50.",
    },
  },

  /* ---- CRYPTO ---- */
  crypto: {
    provider: "NOWPayments",           // see README for why not Coinbase Commerce
    acceptedCoins: ["BTC", "ETH", "USDC", "USDT", "LTC", "DOGE"],
    // Public receive/merchant identifiers only. NEVER put a seed
    // phrase or private key in this file — it is visible to anyone
    // who opens the website source.
    merchantWalletLabel: "",
    payoutAddress: "",
  },

  /* ---- TERMS AGREEMENT ----
     Version is stored with every booking, so you can prove which
     wording a customer accepted and when. Bump the version any time
     the terms text changes. */

  terms: {
    version: "1.1",
    requireAgreementBeforePayment: true,
    agreementLabel:
      "I have read and agree to the Terms & Conditions, Rental Agreement, " +
      "and Damage Liability terms.",
    agreementShort:
      "I agree to the Terms & Conditions and accept financial liability " +
      "for damage to CyberBirdies equipment caused by me, my guests, or my customers.",
  },

  /* ---- PAYMENT TIMELINE ----
     Deposit holds the date. The full balance is due 14 days before
     the event at the latest. Reminders go out well ahead of that. */

  timeline: {
    balanceDueDaysBefore: 14,      // hard deadline
    reminderDaysBefore: 30,        // first gentle reminder
    reminderSecondDaysBefore: 21,  // second reminder, still early
    reminderFinalDaysBefore: 16,   // last nudge, 2 days of headroom
    autoReleaseIfUnpaidDaysBefore: 14,
    reminderSubject: "Your CyberBirdies balance is due {date}",
    reminderIntro:
      "Your {package} on {date} is coming up. The remaining balance is due by {dueDate} " +
      "({days} days before your event).",
    reminderBody:
      "You can settle it now whenever suits you — paying early is fine and " +
      "means nothing left to do on the day.\n\n" +
      "If your balance is already paid, thank you, and please ignore this.",
    reminderSchedule: [30, 21, 16],
  },

  /* ---- POLICIES ----
     These now follow the terms on your Square link, so the site and
     your payment page say the same thing:
       - pay only after the date and setup are confirmed
       - cancellations with 7+ days notice transfer to a date within 6 months
     Change the numbers here and both pages update. */

  policies: {
    cancellationNoticeDays: 7,
    transferWindowMonths: 6,
    confirmBeforePay: true,
    depositNonRefundable: false,
    cancellationPolicy:
      "There is no deposit. If you cancel before the Square invoice is paid, you owe nothing. " +
      "If you have already paid and you cancel with at least 7 days' notice, the amount paid " +
      "transfers to an available date within 6 months of cancellation. Cancellations inside " +
      "7 days, after you have paid, are not refunded and do not transfer.",
    depositClause:
      "CyberBirdies does not collect a booking deposit. The full amount is paid by Square " +
      "invoice and is due 48 hours before the event.",
    balancePolicy:
      "The Square invoice for the full rental is due 48 hours before your event. " +
      "If it is unpaid at that point, the date may be released. No deposit is kept, " +
      "because none is collected.",
    weatherPolicy:
      "Outdoor bookings are rescheduled at no charge if severe weather makes the event unsafe or unusable.",
    agePolicy: "Guests under 18 must have a parent or guardian present who accepts these terms on their behalf. Continuous adult supervision is required for anyone under 12.",
    generatorNote:
      "Generator power is available for $50 where the venue has no outlet in reach.",
  },

  /* ---- BOOKING ---- */
  booking: {
    openHour: 8,        // earliest start time, 24h clock
    closeHour: 23,      // latest end time
    slotMinutes: 30,    // booking grid granularity
    leadTimeHours: 24,  // how soon before an event you'll still take a booking
    defaultMaxHours: 8,
  }
};

function roundMoney(n) {
  return Math.round(Number(n) * 100) / 100;
}

/* Hours blocked on the calendar. Fixed packages use their own length,
   rounded up to the booking slot so a 3.5 hour outing fits the grid. */
function blockHoursFor(pkg, hours) {
  const raw = pkg.fixedHours != null ? Number(pkg.fixedHours) : Number(hours);
  const slot = (CONFIG.booking.slotMinutes || 30) / 60;
  if (!(raw > 0) || !(slot > 0)) return 0;
  const blocks = Math.ceil((raw - 1e-9) / slot);
  return roundMoney(blocks * slot);
}

function squareLinkFor(pkg, hours) {
  const table = pkg.squareByHours || {};
  const link = table[hours] || table[String(hours)] || null;
  if (!link || !link.url) return null;
  return link;
}

/* One quote used by the booking page and the server. */
CONFIG.quoteBooking = function quoteBooking(input) {
  const src = input || {};
  const pkg = CONFIG.bookingPackages[src.packageId];
  if (!pkg) return { ok: false, error: "Choose a package." };

  const hours = blockHoursFor(pkg, src.hours);
  const minHours = pkg.minimumHours || 0;
  if (!(hours > 0)) return { ok: false, error: "Choose how long." };
  if (hours + 1e-9 < minHours) {
    return { ok: false, error: `The minimum for this package is ${minHours} hours.` };
  }
  if (pkg.maxHours && hours > pkg.maxHours + 1e-9) {
    return { ok: false, error: `The longest booking is ${pkg.maxHours} hours.` };
  }

  let players = pkg.fixedPlayers || null;
  if (pkg.perPlayer) {
    players = parseInt(src.players, 10);
    if (!(players >= pkg.minimumPlayers)) {
      return { ok: false, error: `Youth lessons need at least ${pkg.minimumPlayers} players.` };
    }
  }

  if (src.generator && !pkg.allowGenerator) {
    return { ok: false, error: "Generator power is not part of youth lessons." };
  }
  const generator = !!(src.generator && pkg.allowGenerator);
  const generatorFee = generator ? CONFIG.pricing.generatorFee : 0;

  let subtotal;
  if (pkg.flat != null) subtotal = pkg.flat;
  else if (pkg.perPlayer) subtotal = pkg.rate * players * hours;
  else subtotal = pkg.rate * hours;

  const total = roundMoney(subtotal + generatorFee);
  const square = squareLinkFor(pkg, hours);
  const due = CONFIG.pricing.invoiceDueHoursBefore;
  const invoiceNote = square
    ? ""
    : `We'll send you a Square invoice for $${total.toLocaleString("en-US")}, due ${due} hours before your event.`;

  return {
    ok: true,
    packageId: pkg.id,
    label: pkg.label,
    hours,
    players,
    generator,
    subtotal: roundMoney(subtotal),
    generatorFee,
    total,
    square,
    invoiceNote,
  };
};

// Make available to both the browser and Node (for the server).
if (typeof window !== "undefined") window.CONFIG = CONFIG;
if (typeof module !== "undefined" && module.exports) {
  module.exports = CONFIG;
}
