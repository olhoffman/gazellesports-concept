/* Sample catalog, filters and question wording. Prices, sizes, widths and
   store stock are sample values, so check them before showing them as real.
   Swap the shoe drawings for photos by changing the image path in
   shoeImage() in main.js. */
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

    /* Shoe drawings (SVG) are in assets/images/shoes. "color" is the closest of the six
       questionnaire colors to the drawing, or null for black, white and cream. */
    shoes: [
      { id: "clifton-10", name: "Clifton 10", brand: "Hoka", price: 150, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "max", toe: ["standard"], shape: "road", color: null, photo: "clifton-10.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, HOL, KAL, GVL, DGR, NOR] },
      { id: "vomero-plus", name: "Vomero Plus", brand: "Nike", price: 180, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "max", toe: ["standard", "wide"], shape: "road", color: "pink", photo: "vomero-plus.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, KAL, BIR, NOR] },
      { id: "pegasus-plus", name: "Pegasus Plus", brand: "Nike", price: 180, run: ["road", "treadmill", "mixed", "track"], support: "neutral", cushion: "balanced", toe: ["standard"], shape: "road", color: "pink", photo: "pegasus-plus.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [GR28, HOL, DGR] },
      { id: "pegasus-41", name: "Pegasus 41", brand: "Nike", price: 140, run: ["road", "treadmill", "mixed", "track"], support: "neutral", cushion: "balanced", toe: ["standard", "wide"], shape: "road", color: null, photo: "pegasus-41.svg", gender: WOMEN, sizes: [5, 13], widths: ["narrow", "standard", "wide"], stores: [GR28, HOL, KAL, BIR, GVL, DGR, NOR] },
      { id: "gel-kayano-31", name: "GEL-Kayano 31", brand: "ASICS", price: 165, run: ["road", "treadmill"], support: "stability", cushion: "max", toe: ["standard", "wide"], shape: "road", color: "blue", photo: "gel-kayano-31.svg", gender: WOMEN, sizes: [5, 13], widths: ["narrow", "standard", "wide"], stores: [GR28, HOL, KAL, GVL, NOR] },
      { id: "glycerin-gts-23", name: "Glycerin GTS 23", brand: "Brooks", price: 170, run: ["road", "treadmill", "mixed"], support: "stability", cushion: "max", toe: ["standard"], shape: "road", color: null, photo: "glycerin-gts-23.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, KAL, BIR, DGR] },
      { id: "glycerin-23", name: "Glycerin 23", brand: "Brooks", price: 160, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "max", toe: ["standard", "wide"], shape: "road", color: null, photo: "glycerin-23.svg", gender: WOMEN, sizes: [5, 13], widths: ["narrow", "standard", "wide"], stores: [GR28, HOL, KAL, GVL, DGR, NOR] },
      { id: "olympus-6", name: "Olympus 6", brand: "Altra", price: 170, run: ["trail", "mixed"], support: "neutral", cushion: "max", toe: ["wide"], shape: "trail", color: "green", photo: "olympus-6.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, KAL, DGR] },
      { id: "timp-5", name: "Timp 5", brand: "Altra", price: 150, run: ["trail", "mixed"], support: "neutral", cushion: "balanced", toe: ["wide"], shape: "trail", color: "pink", photo: "timp-5.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [HOL, GVL, NOR] },
      { id: "lone-peak-9", name: "Lone Peak 9+", brand: "Altra", price: 150, run: ["trail", "mixed"], support: "neutral", cushion: "light", toe: ["wide"], shape: "trail", color: null, photo: "lone-peak-9.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, HOL, KAL, DGR] },
      { id: "lone-peak-8", name: "Lone Peak 8", brand: "Altra", price: 120, run: ["trail", "mixed"], support: "neutral", cushion: "light", toe: ["wide"], shape: "trail", color: "green", photo: "lone-peak-8.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, KAL, DGR] },
      { id: "bondi-9", name: "Bondi 9", brand: "Hoka", price: 165, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "max", toe: ["standard", "wide"], shape: "road", color: null, photo: "bondi-9.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide", "extra-wide"], stores: [GR28, KAL, BIR, DGR] },
      { id: "cloudflow-5", name: "Cloudflow 5", brand: "On", price: 160, run: ["road", "treadmill", "mixed", "track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "road", color: "purple", photo: "cloudflow-5.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [GR28, BIR, NOR] },
      { id: "vanish-carbon-2", name: "Vanish Carbon 2", brand: "Altra", price: 250, run: ["road", "track"], support: "neutral", cushion: "light", toe: ["wide"], shape: "road", color: null, photo: "vanish-carbon-2.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GVL, DGR] },
      { id: "superior-7", name: "Superior 7", brand: "Altra", price: 125, run: ["trail", "mixed"], support: "neutral", cushion: "minimal", toe: ["wide"], shape: "trail", color: null, photo: "superior-7.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [HOL, GVL] },
      { id: "experience-wild-2", name: "Experience Wild 2", brand: "Altra", price: 150, run: ["trail", "mixed"], support: "neutral", cushion: "balanced", toe: ["wide"], shape: "trail", color: null, photo: "experience-wild-2.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, KAL, NOR] },
      { id: "mach-x-2", name: "Mach X 2", brand: "Hoka", price: 275, run: ["road", "treadmill", "mixed", "track"], support: "neutral", cushion: "balanced", toe: ["standard"], shape: "road", color: "yellow", photo: "mach-x-2.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [GR28, HOL, DGR] },
      { id: "skyward-x", name: "Skyward X", brand: "Hoka", price: 225, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "max", toe: ["standard"], shape: "road", color: "purple", photo: "skyward-x.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [GR28, KAL, BIR] },
      { id: "rocket-x-3", name: "Rocket X 3", brand: "Hoka", price: 250, run: ["road", "track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "road", color: "yellow", photo: "rocket-x-3.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [GR28, DGR, NOR] },
      { id: "cloudboom-max", name: "Cloudboom Max", brand: "On", price: 250, run: ["road", "track"], support: "neutral", cushion: "max", toe: ["narrow", "standard"], shape: "road", color: "purple", photo: "cloudboom-max.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [GR28, KAL, NOR] },
      { id: "cloudboom-volt", name: "Cloudboom Volt", brand: "On", price: 250, run: ["road", "track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "road", color: "purple", photo: "cloudboom-volt.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [GR28, BIR] },
      { id: "endorphin-pro-4", name: "Endorphin Pro 4", brand: "Saucony", price: 225, run: ["road", "track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "road", color: "blue", photo: "endorphin-pro-4.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard"], stores: [HOL, KAL, BIR, GVL] },
      { id: "hierro-v9", name: "Hierro v9", brand: "New Balance", price: 150, run: ["trail", "mixed"], support: "neutral", cushion: "max", toe: ["standard", "wide"], shape: "trail", color: "blue", photo: "hierro-v9.svg", gender: WOMEN, sizes: [5, 13], widths: ["standard", "wide"], stores: [HOL, GVL, BIR] }
    ],

    /* Filters, in the order they appear on the results page. A shoe matches
       a group if it matches any selected option in that group. */
    filters: [
      {
        key: "price",
        label: "PRICE",
        options: [
          { id: "low", label: "Under $130" },
          { id: "mid", label: "$130 to $150" },
          { id: "high", label: "Over $150" }
        ],
        test: function (shoe, id) {
          if (id === "low") return shoe.price < 130;
          if (id === "mid") return shoe.price >= 130 && shoe.price <= 150;
          return shoe.price > 150;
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
          { id: "Altra", label: "Altra" },
          { id: "ASICS", label: "ASICS" },
          { id: "Brooks", label: "Brooks" },
          { id: "Hoka", label: "Hoka" },
          { id: "Merrell", label: "Merrell" },
          { id: "New Balance", label: "New Balance" },
          { id: "Nike", label: "Nike" },
          { id: "Saucony", label: "Saucony" }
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
