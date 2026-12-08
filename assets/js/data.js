/* Sample catalog, filters and question wording. Prices, sizes, widths and
   store stock are sample values, so check them before showing them as real.
   Shoe images live in assets/images/shoes; change the image path in
   shoeImage() in main.js to use a different folder. */
(function () {
  "use strict";

  /* Today's date, so the booking calendar always starts on the current month
     and greys out days that have passed. Add ?today=YYYY-MM-DD to a page's
     address to preview another date. */
  function startOfToday() {
    var override = /[?&]today=(\d{4})-(\d{2})-(\d{2})/.exec(window.location.search);
    var now = override ? new Date(+override[1], +override[2] - 1, +override[3]) : new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  /* The current month plus the next two. Sample "fully booked" days appear
     only in later months, so the current month matches the wireframe. */
  function bookingMonths(today) {
    var months = [];
    for (var i = 0; i < 3; i++) {
      var first = new Date(today.getFullYear(), today.getMonth() + i, 1);
      months.push({ year: first.getFullYear(), month: first.getMonth(), booked: i === 0 ? [] : [8, 24, 25] });
    }
    return months;
  }

  var TODAY = startOfToday();

  var WOMEN = ["womens"];

  var GR28 = "28th-st-grand-rapids";
  var HOL = "holland";
  var KAL = "kalamazoo";
  var BIR = "birmingham";
  var GVL = "grandville";
  var DGR = "downtown-gr";
  var NOR = "northville";
  var ALL_STORES = [GR28, HOL, KAL, BIR, GVL, DGR, NOR];

  // US sizes: 5 to 13 in half sizes, then 14 and 15.
  var sizes = [];
  for (var s = 5; s <= 13; s += 0.5) sizes.push(s);
  sizes.push(14, 15);

  var ITEM_TYPE = { road: "road", trail: "trail" };

  function includes(field) {
    return function (shoe, id) { return shoe[field].indexOf(id) > -1; };
  }

  window.GS_DATA = {
    words: {
      run: { road: "road", trail: "trail", track: "track", treadmill: "treadmill", mixed: "mixed-surface" },
      color: { red: "red", yellow: "yellow", green: "green", blue: "blue", purple: "purple", pink: "pink" },
      gait: { inward: "foot that rolls inward", neutral: "neutral stride", outward: "foot that rolls outward" },
      cushion: { minimal: "minimal", light: "light", balanced: "balanced", max: "maximum" },
      toe: { narrow: "narrow", standard: "standard", wide: "wide" }
    },

    /* Shoe images (PNG) are in assets/images/shoes. "color" is the closest of the six
       questionnaire colors to the shoe, or null for black, white, cream and gray.
       Brands and models are made up, and the images are generated, so none show
       a real product. */
    shoes: [
      { id: "cloudrest-max", name: "Cloudrest Max", brand: "Driftline", price: 135, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "max", toe: ["standard", "wide"], shape: "road", color: null, photo: "cloudrest-max.png", views: ["pair", "top", "detail"], description: "A cream and sand daily trainer with a tall, soft midsole that cushions long, easy miles.", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, BIR, GVL] },
      { id: "airpod-glide", name: "Airpod Glide", brand: "Stridewell", price: 110, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard"], shape: "road", color: "pink", photo: "airpod-glide.png", views: ["pair", "top", "detail"], description: "Blush-pink trainer with a navy sole and a visible heel air pod for a springy, steady ride.", gender: WOMEN, sizes: [5, 12], widths: ["standard"], stores: [GR28, GVL, DGR, NOR] },
      { id: "sunset-plush", name: "Sunset Plush", brand: "Driftline", price: 125, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "max", toe: ["standard", "wide"], shape: "road", color: "pink", photo: "sunset-plush.png", views: ["pair", "top", "detail"], description: "Coral and peach upper on a lilac, deeply cushioned sole. Soft underfoot and great for recovery days.", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, HOL, KAL, DGR, NOR] },
      { id: "ivory-daily", name: "Ivory Daily", brand: "Pacewell", price: 90, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard"], shape: "road", color: null, photo: "ivory-daily.png", views: ["pair", "top", "detail"], description: "A clean ivory and champagne everyday trainer with a breathable knit upper and an easygoing feel.", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [GR28, HOL, BIR, GVL, DGR] },
      { id: "harbor-line", name: "Harbor Line", brand: "Stridewell", price: 95, run: ["road", "treadmill", "mixed", "track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "road", color: "blue", photo: "harbor-line.png", views: ["pair", "top", "detail"], description: "Navy runner with mint and pink trim. Light and responsive for weekday miles and tempo days.", gender: WOMEN, sizes: [5, 13], widths: ["narrow", "standard"], stores: [GR28, HOL, BIR, GVL, DGR, NOR] },
      { id: "anchor-guide", name: "Anchor Guide", brand: "Northfold", price: 130, run: ["road", "treadmill"], support: "stability", cushion: "balanced", toe: ["standard", "wide"], shape: "road", color: null, photo: "anchor-guide.png", views: ["pair", "top", "detail"], description: "Charcoal stability trainer with silver details and a firm frame that steadies an inward-rolling foot.", gender: WOMEN, sizes: [5, 12], widths: ["narrow", "standard", "wide"], stores: [GR28, HOL, KAL, BIR, DGR, NOR] },
      { id: "rosegold-cloud", name: "Rosegold Cloud", brand: "Lumora", price: 120, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard"], shape: "road", color: null, photo: "rosegold-cloud.png", views: ["pair", "top", "detail"], description: "Cloud-white trainer with rose-gold accents. A smooth, cushioned ride for everyday running.", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [HOL, BIR, GVL, DGR, NOR] },
      { id: "glacier-ridge", name: "Glacier Ridge", brand: "Tamarack", price: 115, run: ["trail", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard", "wide"], shape: "trail", color: null, photo: "glacier-ridge.png", views: ["pair", "top", "detail"], description: "A white and sage trail shoe with grippy lugs and a protective toe cap for dry, rolling paths.", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, HOL, GVL, NOR] },
      { id: "magenta-mesa", name: "Magenta Mesa", brand: "Fernway", price: 120, run: ["trail", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard"], shape: "trail", color: "pink", photo: "magenta-mesa.png", views: ["pair", "top", "detail"], description: "Magenta upper on a slate-blue sole. Sticky rubber and a snug midfoot for twisty trails.", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [GR28, KAL, NOR] },
      { id: "nightfall-speedlace", name: "Nightfall Speedlace", brand: "Northfold", price: 140, run: ["trail", "mixed"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "trail", color: null, photo: "nightfall-speedlace.png", views: ["pair", "top", "detail"], description: "Black trail shoe with a quick-pull speed lace and a gum rubber outsole for fast, technical terrain.", gender: WOMEN, sizes: [5, 13], widths: ["narrow", "standard"], stores: [HOL, KAL, GVL, DGR] },
      { id: "voltage-carbon", name: "Voltage Carbon", brand: "Kestrel", price: 170, run: ["road", "track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "road", color: "yellow", photo: "voltage-carbon.png", views: ["pair", "top", "detail"], description: "Volt-lime racer with a carbon plate for a snappy toe-off. Built for race day and fast workouts.", gender: WOMEN, sizes: [5, 13], widths: ["narrow", "standard"], stores: [GR28, KAL, BIR] },
      { id: "skyline-tempo", name: "Skyline Tempo", brand: "Pacewell", price: 105, run: ["road", "treadmill", "track"], support: "neutral", cushion: "light", toe: ["standard"], shape: "road", color: "blue", photo: "skyline-tempo.png", views: ["pair", "top", "detail"], description: "Sky-blue tempo shoe with a tangerine heel pop. Springy and lightweight for faster efforts.", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [HOL, DGR, NOR] },
      { id: "juniper-ridge", name: "Juniper Ridge", brand: "Fernway", price: 125, run: ["trail", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard", "wide"], shape: "trail", color: "green", photo: "juniper-ridge.png", views: ["pair", "top", "detail"], description: "Forest-green trail shoe with a terracotta sole and deep lugs that bite into loose dirt.", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, KAL, BIR, GVL, DGR, NOR] },
      { id: "lavender-lift", name: "Lavender Lift", brand: "Lumora", price: 135, run: ["road", "treadmill", "mixed"], support: "stability", cushion: "balanced", toe: ["standard"], shape: "road", color: "purple", photo: "lavender-lift.png", views: ["pair", "top", "detail"], description: "Lavender and pearl stability trainer with gentle guide rails and a soft, steady landing.", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [GR28, BIR, DGR] },
      { id: "crimson-guard", name: "Crimson Guard", brand: "Stridewell", price: 85, run: ["road", "treadmill", "mixed"], support: "stability", cushion: "balanced", toe: ["standard"], shape: "road", color: "red", photo: "crimson-guard.png", views: ["pair", "top", "detail"], description: "Crimson and graphite trainer with added support through the arch. A budget-friendly daily shoe.", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [KAL, BIR, GVL, NOR] },
      { id: "aqua-dash", name: "Aqua Dash", brand: "Kestrel", price: 150, run: ["road", "track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "road", color: "blue", photo: "aqua-dash.png", views: ["pair", "top", "detail"], description: "Teal and aqua racer with a springy foam midsole. Fast, bright and made for short races.", gender: WOMEN, sizes: [5, 13], widths: ["narrow", "standard"], stores: [GR28, HOL, KAL, BIR, DGR, NOR] },
      { id: "slate-runner", name: "Slate Runner", brand: "Pacewell", price: 75, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard", "wide"], shape: "road", color: null, photo: "slate-runner.png", views: ["pair", "top", "detail"], description: "Slate-gray trainer with mustard accents and a roomy fit. A dependable pick for everyday errands and jogs.", gender: WOMEN, sizes: [5, 12], widths: ["standard", "wide"], stores: [GR28, HOL, NOR] },
      { id: "garnet-knit", name: "Garnet Knit", brand: "Lumora", price: 100, run: ["road", "treadmill"], support: "neutral", cushion: "balanced", toe: ["standard"], shape: "road", color: "red", photo: "garnet-knit.png", views: ["pair", "top", "detail"], description: "Burgundy knit upper with blush details. Sock-like comfort for easy runs and the gym.", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [GR28, HOL, KAL, GVL, DGR, NOR] },
      { id: "cobalt-marathon", name: "Cobalt Marathon", brand: "Kestrel", price: 145, run: ["road", "track"], support: "neutral", cushion: "balanced", toe: ["standard"], shape: "road", color: "blue", photo: "cobalt-marathon.png", views: ["pair", "top", "detail"], description: "Cobalt-blue distance shoe with a stable, bouncy midsole that stays comfortable late in the run.", gender: WOMEN, sizes: [5, 12], widths: ["standard"], stores: [KAL, BIR, GVL, DGR, NOR] },
      { id: "sienna-scout", name: "Sienna Scout", brand: "Tamarack", price: 130, run: ["trail", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard", "wide"], shape: "trail", color: null, photo: "sienna-scout.png", views: ["pair", "top", "detail"], description: "Sandstone and sienna trail shoe with a rugged outsole and a rock-resistant plate under the forefoot.", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, KAL, BIR, GVL] },
      { id: "mint-recovery", name: "Mint Recovery", brand: "Driftline", price: 105, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "max", toe: ["standard", "wide"], shape: "road", color: "green", photo: "mint-recovery.png", views: ["pair", "top", "detail"], description: "Pale mint shoe with charcoal trim and a plush sole. Made for easy days and tired legs.", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GVL, DGR, NOR] },
      { id: "solar-flare", name: "Solar Flare", brand: "Kestrel", price: 160, run: ["road", "track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "road", color: "yellow", photo: "solar-flare.png", views: ["pair", "top", "detail"], description: "Solar-yellow racer with indigo trim. Lightweight and quick, with a firm snap at toe-off.", gender: WOMEN, sizes: [5, 13], widths: ["narrow", "standard"], stores: [KAL, DGR, NOR] },
      { id: "taupe-minimal", name: "Taupe Minimal", brand: "Pacewell", price: 60, run: ["road", "treadmill"], support: "neutral", cushion: "minimal", toe: ["wide"], shape: "road", color: null, photo: "taupe-minimal.png", views: ["pair", "top", "detail"], description: "Taupe and espresso minimalist shoe with a low, flexible sole for a close-to-the-ground feel.", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, HOL, NOR] },
      { id: "seafoam-summit", name: "Seafoam Summit", brand: "Tamarack", price: 140, run: ["trail", "mixed"], support: "neutral", cushion: "max", toe: ["standard", "wide"], shape: "trail", color: "green", photo: "seafoam-summit.png", views: ["pair", "top", "detail"], description: "Chunky seafoam trail shoe with a thick, cushioned sole and big lugs for long days on the trail.", gender: WOMEN, sizes: [5, 12], widths: ["standard", "wide"], stores: [HOL, KAL, NOR] },
      { id: "coral-fade", name: "Coral Fade", brand: "Stridewell", price: 90, run: ["road", "treadmill", "mixed", "track"], support: "neutral", cushion: "light", toe: ["standard"], shape: "road", color: null, photo: "coral-fade.png", views: ["pair", "top", "detail"], description: "White shoe fading to neon coral at the heel. Light, breathable and quick on its feet.", gender: WOMEN, sizes: [5, 12], widths: ["standard"], stores: [BIR, GVL, DGR] },
      { id: "blackout-trail", name: "Blackout Trail", brand: "Northfold", price: 110, run: ["trail", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard", "wide"], shape: "trail", color: null, photo: "blackout-trail.png", views: ["pair", "top", "detail"], description: "All-black trail shoe with a rugged outsole and a reinforced upper that hides the mud.", gender: WOMEN, sizes: [5, 12], widths: ["standard", "wide"], stores: [GR28, KAL, GVL, NOR] },
      { id: "stormproof", name: "Stormproof", brand: "Northfold", price: 150, run: ["trail", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard"], shape: "trail", color: null, photo: "stormproof.png", views: ["pair", "top", "detail"], description: "Matte-black trail shoe with a waterproof lining that keeps feet dry in wet grass and puddles.", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [GR28, HOL, BIR, GVL, DGR, NOR] },
      { id: "acid-sprint", name: "Acid Sprint", brand: "Kestrel", price: 175, run: ["road", "track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "road", color: "yellow", photo: "acid-sprint.png", views: ["pair", "top", "detail"], description: "Acid-lime super shoe with a crimson fade. Our fastest racer, with a carbon plate and ultra-light foam.", gender: WOMEN, sizes: [5, 13], widths: ["narrow", "standard"], stores: [GR28, HOL, KAL, BIR, DGR] },
      { id: "lilac-haze", name: "Lilac Haze", brand: "Driftline", price: 130, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "max", toe: ["standard", "wide"], shape: "road", color: "purple", photo: "lilac-haze.png", views: ["pair", "top", "detail"], description: "Dusty-lilac shoe with peach trim and a pillowy sole. A soft, supportive ride for long miles.", gender: WOMEN, sizes: [5, 12], widths: ["standard", "wide"], stores: [HOL, KAL, GVL, DGR, NOR] },
      { id: "violet-spike", name: "Violet Spike", brand: "Lumora", price: 120, run: ["track"], support: "neutral", cushion: "minimal", toe: ["narrow"], shape: "road", color: "yellow", photo: "violet-spike.png", views: ["pair", "top", "detail"], description: "Volt and violet track spike with a stiff plate and a snug, low-profile fit for sprints and intervals.", gender: WOMEN, sizes: [5, 13], widths: ["narrow", "standard"], stores: [GR28, KAL, BIR, GVL, DGR, NOR] },
      { id: "pearl-surge", name: "Pearl Surge", brand: "Lumora", price: 165, run: ["road", "track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "road", color: null, photo: "pearl-surge.png", views: ["pair", "top", "detail"], description: "White racer with violet details and a slotted sole that flexes freely for quick turnover.", gender: WOMEN, sizes: [5, 13], widths: ["narrow", "standard"], stores: [GR28, KAL, BIR, GVL, DGR, NOR] },
      { id: "ribbon-racer", name: "Ribbon Racer", brand: "Kestrel", price: 155, run: ["road", "track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "road", color: "purple", photo: "ribbon-racer.png", views: ["pair", "top", "detail"], description: "Periwinkle racer with a ribbed, slotted sole. Bouncy and light for 5Ks and 10Ks.", gender: WOMEN, sizes: [5, 12], widths: ["narrow", "standard"], stores: [GR28, HOL, BIR, GVL, DGR, NOR] },
      { id: "pearl-frost", name: "Pearl Frost", brand: "Lumora", price: 115, run: ["road", "track"], support: "neutral", cushion: "light", toe: ["standard"], shape: "road", color: "blue", photo: "pearl-frost.png", views: ["pair", "top", "detail"], description: "Ice-blue speed shoe with a pearly finish. Light and nimble for track nights and tempo runs.", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [GR28, KAL, GVL, NOR] },
      { id: "emerald-tempo", name: "Emerald Tempo", brand: "Stridewell", price: 100, run: ["road", "treadmill", "track"], support: "neutral", cushion: "balanced", toe: ["standard"], shape: "road", color: "green", photo: "emerald-tempo.png", views: ["pair", "top", "detail"], description: "Emerald-green tempo shoe with gold details and a responsive, springy midsole.", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [KAL, BIR, DGR, NOR] },
      { id: "plum-canyon", name: "Plum Canyon", brand: "Fernway", price: 135, run: ["trail", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard"], shape: "trail", color: "red", photo: "plum-canyon.png", views: ["pair", "top", "detail"], description: "Sunset-orange and plum trail shoe with a protective rand and traction for rocky climbs.", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [HOL, KAL, BIR, GVL, DGR, NOR] },
      { id: "arctic-shield", name: "Arctic Shield", brand: "Northfold", price: 145, run: ["road", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard"], shape: "road", color: "blue", photo: "arctic-shield.png", views: ["pair", "top", "detail"], description: "Arctic-blue winter shoe with silver reflective trim and an upper that blocks wind and slush.", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [GR28, HOL, KAL, BIR, NOR] },
      { id: "rosewood-daily", name: "Rosewood Daily", brand: "Pacewell", price: 85, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard"], shape: "road", color: "pink", photo: "rosewood-daily.png", views: ["pair", "top", "detail"], description: "Rosewood and champagne trainer. Comfortable, easy to wear and ready for daily miles.", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [GR28, HOL, KAL] },
      { id: "cyan-burst", name: "Cyan Burst", brand: "Kestrel", price: 150, run: ["road", "track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "road", color: "blue", photo: "cyan-burst.png", views: ["pair", "top", "detail"], description: "Electric-cyan racer with a hot-pink heel. Springy, bright and built to go fast.", gender: WOMEN, sizes: [5, 13], widths: ["narrow", "standard"], stores: [GR28, HOL, BIR, GVL, NOR] },
      { id: "pine-tracker", name: "Pine Tracker", brand: "Fernway", price: 95, run: ["trail", "mixed"], support: "neutral", cushion: "balanced", toe: ["wide"], shape: "trail", color: "green", photo: "pine-tracker.png", views: ["pair", "top", "detail"], description: "Olive and tan trail shoe with a wide toe box and a grippy outsole for everyday trail walks and runs.", gender: WOMEN, sizes: [5, 12], widths: ["standard", "wide"], stores: [HOL, KAL, DGR, NOR] },
      { id: "ember-trainer", name: "Ember Trainer", brand: "Stridewell", price: 70, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard", "wide"], shape: "road", color: null, photo: "ember-trainer.png", views: ["pair", "top", "detail"], description: "Charcoal trainer with neon-orange accents. A good-value shoe for daily miles.", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [HOL, KAL, BIR] },
      { id: "pistachio-breeze", name: "Pistachio Breeze", brand: "Driftline", price: 65, run: ["road", "treadmill"], support: "neutral", cushion: "light", toe: ["standard"], shape: "road", color: "yellow", photo: "pistachio-breeze.png", views: ["pair", "top", "detail"], description: "Buttercream shoe with pistachio trim and a breathable mesh upper. Light, airy and easy to love.", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [KAL, BIR, GVL, DGR] },
      { id: "regal-rush", name: "Regal Rush", brand: "Kestrel", price: 165, run: ["road", "track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "road", color: "purple", photo: "regal-rush.png", views: ["pair", "top", "detail"], description: "Royal-purple racer with silver details and a lively, propulsive midsole for race day.", gender: WOMEN, sizes: [5, 13], widths: ["narrow", "standard"], stores: [GR28, KAL, GVL, DGR, NOR] },
      { id: "clay-cloud", name: "Clay Cloud", brand: "Driftline", price: 140, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "max", toe: ["standard", "wide"], shape: "road", color: "red", photo: "clay-cloud.png", views: ["pair", "top", "detail"], description: "Terracotta and cream shoe with a tall, soft sole that smooths out hard pavement.", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, HOL, KAL, GVL, DGR, NOR] },
      { id: "steelhead-all-weather", name: "Steelhead All-Weather", brand: "Northfold", price: 120, run: ["road", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard", "wide"], shape: "road", color: "blue", photo: "steelhead-all-weather.png", views: ["pair", "top", "detail"], description: "Steel-blue shoe with coral trim and a water-resistant upper for rainy mornings.", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, KAL, BIR, DGR, NOR] },
      { id: "pearl-guide", name: "Pearl Guide", brand: "Stridewell", price: 125, run: ["road", "treadmill", "mixed"], support: "stability", cushion: "balanced", toe: ["standard", "wide"], shape: "road", color: null, photo: "pearl-guide.png", views: ["pair", "top", "detail"], description: "Pearl-gray stability trainer with mint accents and a smooth, guided stride.", gender: WOMEN, sizes: [5, 13], widths: ["narrow", "standard", "wide"], stores: [GR28, KAL, BIR, GVL, NOR] },
      { id: "jet-current", name: "Jet Current", brand: "Kestrel", price: 155, run: ["road", "track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "road", color: null, photo: "jet-current.png", views: ["pair", "top", "detail"], description: "Jet-black racer with electric-blue trim. Sleek, fast and light on the foot.", gender: WOMEN, sizes: [5, 13], widths: ["narrow", "standard"], stores: [KAL, BIR, GVL, DGR] }
    ],

    /* Filters, in the order they appear on the results page. A shoe matches
       a group if it matches any selected option in that group. */
    filters: [
      {
        key: "price",
        label: "PRICE",
        options: [
          { id: "low", label: "Under $100" },
          { id: "mid", label: "$100 to $140" },
          { id: "high", label: "Over $140" }
        ],
        test: function (shoe, id) {
          if (id === "low") return shoe.price < 100;
          if (id === "mid") return shoe.price >= 100 && shoe.price <= 140;
          return shoe.price > 140;
        }
      },
      {
        key: "gender",
        label: "GENDER",
        options: [
          { id: "womens", label: "Women’s" },
          { id: "mens", label: "Men’s" },
          { id: "unisex", label: "Unisex" }
        ],
        test: includes("gender")
      },
      {
        key: "type",
        label: "ITEM TYPE",
        options: [
          { id: "road", label: "Road Shoes" },
          { id: "trail", label: "Trail Shoes" }
        ],
        test: function (shoe, id) { return ITEM_TYPE[shoe.shape] === id; }
      },
      {
        key: "size",
        label: "SHOE SIZE",
        grid: true,
        options: sizes.map(function (n) { return { id: String(n), label: String(n) }; }),
        test: function (shoe, id) { return +id >= shoe.sizes[0] && +id <= shoe.sizes[1]; }
      },
      {
        key: "width",
        label: "WIDTH",
        options: [
          { id: "narrow", label: "Narrow" },
          { id: "standard", label: "Standard" },
          { id: "wide", label: "Wide" },
          { id: "extra-wide", label: "Extra Wide" }
        ],
        test: includes("widths")
      },
      {
        key: "brand",
        label: "BRAND",
        options: [
          { id: "Driftline", label: "Driftline" },
          { id: "Fernway", label: "Fernway" },
          { id: "Kestrel", label: "Kestrel" },
          { id: "Lumora", label: "Lumora" },
          { id: "Northfold", label: "Northfold" },
          { id: "Pacewell", label: "Pacewell" },
          { id: "Stridewell", label: "Stridewell" },
          { id: "Tamarack", label: "Tamarack" }
        ],
        test: function (shoe, id) { return shoe.brand === id; }
      },
      {
        key: "store",
        label: "IN-STORE AVAILABILITY",
        options: [
          { id: GR28, label: "28th St Grand Rapids" },
          { id: HOL, label: "Holland" },
          { id: KAL, label: "Kalamazoo" },
          { id: BIR, label: "Birmingham" },
          { id: GVL, label: "Grandville" },
          { id: DGR, label: "Downtown GR" },
          { id: NOR, label: "Northville" }
        ],
        test: includes("stores")
      }
    ],

    today: TODAY,
    months: bookingMonths(TODAY),
    times: ["9:00am", "10:00am", "12:00pm", "1:00pm", "2:00pm"]
  };
})();
