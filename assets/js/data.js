/* Sample catalog, filters and question wording. Prices, sizes, widths and
   store stock are sample values, so check them before showing them as real.
   Swap the shoe drawings for photos by changing the image path in
   shoeImage() in main.js. */
(function () {
  "use strict";

  var BOTH = ["womens", "mens"];
  var UNISEX = ["womens", "mens", "unisex"];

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

  var ITEM_TYPE = { road: "road", trail: "trail", track: "track", throw: "throw" };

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

    shoes: [
      { id: "ghost-16", name: "Ghost 16", brand: "Brooks", price: 140, run: ["road", "treadmill", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard", "wide"], shape: "road", color: "blue", gender: BOTH, sizes: [5, 15], widths: ["narrow", "standard", "wide", "extra-wide"], stores: ALL_STORES, events: [] },
      { id: "adrenaline-gts-24", name: "Adrenaline GTS 24", brand: "Brooks", price: 140, run: ["road", "treadmill", "mixed"], support: "stability", cushion: "balanced", toe: ["standard", "wide"], shape: "road", color: "red", gender: BOTH, sizes: [5, 15], widths: ["narrow", "standard", "wide", "extra-wide"], stores: ALL_STORES, events: [] },
      { id: "clifton-9", name: "Clifton 9", brand: "Hoka", price: 145, run: ["road", "treadmill"], support: "neutral", cushion: "max", toe: ["standard"], shape: "road", color: "yellow", gender: BOTH, sizes: [5, 14], widths: ["standard", "wide"], stores: [GR28, HOL, KAL, GVL, DGR, NOR], events: [] },
      { id: "bondi-9", name: "Bondi 9", brand: "Hoka", price: 165, run: ["road", "treadmill"], support: "neutral", cushion: "max", toe: ["standard", "wide"], shape: "road", color: "pink", gender: BOTH, sizes: [5, 15], widths: ["standard", "wide", "extra-wide"], stores: [GR28, KAL, BIR, DGR], events: [] },
      { id: "speedgoat-6", name: "Speedgoat 6", brand: "Hoka", price: 155, run: ["trail", "mixed"], support: "neutral", cushion: "balanced", toe: ["standard", "wide"], shape: "trail", color: "purple", gender: BOTH, sizes: [5.5, 14], widths: ["standard", "wide"], stores: [GR28, HOL, GVL, NOR], events: [] },
      { id: "lone-peak-8", name: "Lone Peak 8", brand: "Altra", price: 140, run: ["trail", "mixed"], support: "neutral", cushion: "light", toe: ["wide"], shape: "trail", color: "green", gender: BOTH, sizes: [5.5, 13], widths: ["standard", "wide"], stores: [GR28, KAL, DGR], events: [] },
      { id: "gel-kayano-31", name: "GEL-Kayano 31", brand: "ASICS", price: 165, run: ["road", "treadmill"], support: "stability", cushion: "max", toe: ["standard", "wide"], shape: "road", color: "blue", gender: BOTH, sizes: [5, 15], widths: ["narrow", "standard", "wide", "extra-wide"], stores: [GR28, HOL, BIR, GVL, NOR], events: [] },
      { id: "guide-17", name: "Guide 17", brand: "Saucony", price: 140, run: ["road", "track", "treadmill"], support: "stability", cushion: "balanced", toe: ["standard"], shape: "road", color: "purple", gender: BOTH, sizes: [5, 14], widths: ["standard", "wide"], stores: [HOL, KAL, BIR, DGR], events: [] },
      { id: "kinvara-15", name: "Kinvara 15", brand: "Saucony", price: 120, run: ["road", "track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "road", color: "yellow", gender: BOTH, sizes: [5, 13], widths: ["standard"], stores: [GR28, KAL, NOR], events: [] },
      { id: "escalante-4", name: "Escalante 4", brand: "Altra", price: 140, run: ["road", "track", "treadmill"], support: "neutral", cushion: "light", toe: ["wide"], shape: "road", color: "red", gender: BOTH, sizes: [5.5, 13], widths: ["standard", "wide"], stores: [GVL, DGR], events: [] },
      { id: "trail-glove-7", name: "Trail Glove 7", brand: "Merrell", price: 110, run: ["trail", "mixed"], support: "neutral", cushion: "minimal", toe: ["wide"], shape: "trail", color: "blue", gender: BOTH, sizes: [6, 14], widths: ["standard"], stores: [HOL, GVL], events: [] },
      { id: "hyperion-2", name: "Hyperion 2", brand: "Brooks", price: 130, run: ["track", "road"], support: "neutral", cushion: "minimal", toe: ["narrow", "standard"], shape: "road", color: "pink", gender: BOTH, sizes: [5, 14], widths: ["standard"], stores: [GR28, BIR, NOR], events: [] },

      /* Track spikes and throwing shoes */
      { id: "superfly-elite-2", name: "Superfly Elite 2", brand: "Nike", price: 150, run: ["track"], support: "neutral", cushion: "minimal", toe: ["narrow"], shape: "track", color: "red", gender: UNISEX, sizes: [5, 13], widths: ["narrow", "standard"], stores: [GR28, DGR], events: ["sprint"], specs: "Sprint distance track spike with a stiff, low-profile plate." },
      { id: "wire-8", name: "Wire 8", brand: "Brooks", price: 140, run: ["track"], support: "neutral", cushion: "minimal", toe: ["narrow", "standard"], shape: "track", color: "blue", gender: UNISEX, sizes: [5, 14], widths: ["standard"], stores: [GR28, KAL, NOR], events: ["sprint"], specs: "Sprint distance track spike with a responsive plate." },
      { id: "md-500-v9", name: "MD500 v9", brand: "New Balance", price: 75, run: ["track"], support: "neutral", cushion: "minimal", toe: ["standard"], shape: "track", color: "green", gender: UNISEX, sizes: [5, 14], widths: ["standard"], stores: [HOL, GVL, BIR], events: ["middle"], specs: "Middle distance track spike with light cushioning." },
      { id: "dragonfly-2", name: "Dragonfly 2", brand: "Nike", price: 150, run: ["track"], support: "neutral", cushion: "light", toe: ["narrow", "standard"], shape: "track", color: "yellow", gender: UNISEX, sizes: [5, 13], widths: ["standard"], stores: [GR28, DGR, NOR], events: ["middle", "long"], specs: "Middle and long distance track spike." },
      { id: "mach-19", name: "Mach 19", brand: "Brooks", price: 85, run: ["track"], support: "neutral", cushion: "light", toe: ["standard"], shape: "track", color: "purple", gender: UNISEX, sizes: [5, 14], widths: ["standard"], stores: [KAL, BIR, GVL], events: ["long"], specs: "Long distance track spike with a cushioned forefoot." },
      { id: "zoom-rival-multi", name: "Zoom Rival Multi", brand: "Nike", price: 80, run: ["track"], support: "neutral", cushion: "minimal", toe: ["standard"], shape: "track", color: "pink", gender: UNISEX, sizes: [5, 14], widths: ["standard"], stores: [GR28, HOL, DGR], events: ["multi"], specs: "Multi-event track spike for jumps, hurdles and sprints." },
      { id: "zoom-rotational-6", name: "Zoom Rotational 6", brand: "Nike", price: 85, run: [], support: "neutral", cushion: "minimal", toe: ["standard"], shape: "throw", color: "purple", gender: UNISEX, sizes: [5, 15], widths: ["standard", "wide"], stores: [GR28, KAL], events: ["throwing"], specs: "Throwing shoe with a smooth sole for shot put and discus." }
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
          { id: "trail", label: "Trail Shoes" },
          { id: "track", label: "Track Spikes" },
          { id: "throw", label: "Throwing Shoes" }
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
      },
      {
        key: "event",
        label: "TRACK EVENT",
        options: [
          { id: "sprint", label: "Sprint Distance" },
          { id: "middle", label: "Middle Distance" },
          { id: "long", label: "Long Distance" },
          { id: "multi", label: "Multi" },
          { id: "throwing", label: "Throwing Shoes" }
        ],
        test: includes("events")
      }
    ],

    /* Demo booking calendar: the months below all fit the 5-row limit. */
    months: [
      { year: 2026, month: 9, booked: [7, 14, 20] },
      { year: 2026, month: 10, booked: [4, 11, 26] },
      { year: 2026, month: 11, booked: [8, 24, 25] }
    ],
    times: ["9:00am", "10:00am", "12:00pm", "1:00pm", "2:00pm"]
  };
})();
