// ===== Wesnotwest Ink: settings and artwork list =====
// Edit this file to change prices, add pieces, or set the PayPal account.

window.SHOP = {
  // The email (or merchant ID) of Wes's PayPal Business account.
  // Leave it empty and the checkout button explains that checkout isn't open yet.
  paypalAccount: "",

  // Email shown in the Contact section. Leave empty to hide it.
  contactEmail: "",

  currency: "USD",

  // Shipping charged per order (first item), and for each extra item.
  shippingFirst: 12,
  shippingEach: 4,

  // false hides the whole "Available work" section, the Shop link and the cart.
  shopOpen: false,

  // Set to false once the real prices below are filled in.
  samplePrices: true
};

// One entry per piece. "image" is a file in the images folder.
// kind: "original" can only be bought once; "print" lets buyers pick a quantity.
// sold: true shows the piece in the gallery but takes it out of the cart.
window.ART = [
  // Add pieces here when the shop opens, for example:
  // { id: "tree", title: "Tree of Life", medium: "Pen and ink", size: "11 x 14 in", price: 240, kind: "original", image: "tree-of-life.jpg" }
];
