/*
 * TruWork Electric: site settings
 * ------------------------------------------------------------
 * This is the ONE file to edit for the business name, phone, email,
 * license number and class, service fee, cities, hours, web address, social links and reviews.
 * Change the text between the quotes, save (on GitHub: "Commit changes"),
 * and every page updates, including your share card (card/).
 *
 * Anything left empty ("") shows on the site as a highlighted
 * placeholder such as "[pending]", so it is easy to spot.
 *
 * The pages, sitemap.xml and robots.txt already use truworkelectric.com.
 * Set DOMAIN below at launch to turn on the share card's QR code and
 * Website button.
 */
window.SITE_CONFIG = {
  // Business name shown in page text. (Page titles also contain it: see README.)
  BUSINESS_NAME: "TruWork Electric",

  // Phone for calls, and the number that receives texts (can be the same).
  PHONE_NUMBER: "(951) 553-6695",
  TEXT_NUMBER: "(951) 553-6695",

  // Business email to show on the site (leave empty until confirmed).
  // While it is empty, the estimate form sends by text.
  EMAIL: "",

  // California CSLB contractor license number, digits only (no spaces or dashes).
  // REQUIRED before the site goes public (California advertising rule, see LAUNCH_CHECKLIST.md).
  LICENSE_NUMBER: "",

  // CSLB license class, shown as "C-10 Electrical Contractor" next to the license number.
  // Shown as the class only: no other words or titles (see LAUNCH_CHECKLIST.md).
  LICENSE_CLASS: "C-10",

  // Service fee shown on the contact page and in the FAQ ("A $50 service fee covers drive
  // time and getting materials ready."). Use "" to hide it. Hourly rates stay off the site.
  SERVICE_FEE: "$50",

  // Main cities listed under "Service areas" (all in Southwest Riverside County).
  SERVICE_CITIES: ["Temecula", "Murrieta", "Menifee", "Lake Elsinore", "Wildomar"],

  // Counties shown as "Also serving ...". Use [] to hide that line.
  // (The service-area drawing on the home page is a fixed picture: ask Old Vine Studio to change it.)
  ALSO_SERVING: ["Orange County", "San Diego County"],

  // Business hours, written the way you want them shown, e.g. "Mon to Fri, 7am to 5pm".
  HOURS: "8 AM – 7 PM",

  // Web address without https://, e.g. "www.example.com". Leave "" until bought.
  DOMAIN: "",

  // Business social pages, full address starting with https://. Leave "" to hide the icon.
  // Use the company's own business pages (README "Social media").
  FACEBOOK_URL: "",
  INSTAGRAM_URL: "",
  LINKEDIN_URL: "",
  // More business pages, shown only on your share card (card/). Leave "" to hide the button.
  TIKTOK_URL: "",
  YELP_URL: "",
  NEXTDOOR_URL: "",
  // Your Google "Leave a review" link (from your Google Business Profile). Adds a
  // "Leave a review" button to your share card. Leave "" to hide it.
  GOOGLE_REVIEW_URL: "",

  // Share card (card/): your name, and a title under it (e.g. "Owner"). Leave the
  // title "" to show just the business name.
  CARD_NAME: "Marcos",
  CARD_TITLE: "Owner",

  // Small "Website by Old Vine Studio" line at the very bottom of every page.
  // Set to false to remove it.
  SHOW_STUDIO_CREDIT: true,

  // Customer reviews. Starts empty, and the reviews section stays hidden while it is empty.
  // Only paste REAL Google reviews, after the Google Business Profile exists, with the
  // customer's first name only (README "Customer reviews"). Never write, edit or invent one.
  // Format, one block per review, separated by commas:
  //   { name: "First name", text: "Their review, word for word", rating: 5, date: "March 2027" }
  REVIEWS: [],

  // Google Analytics 4 "Measurement ID", starts with G- (GA_SETUP_FOR_MARCOS.md). Leave "" and the
  // site has no analytics at all. Once set, visitors get a small Accept / Decline notice, and
  // Google's script loads only after Accept. No rebuild needed for this one.
  GA_MEASUREMENT_ID: "",

  // Google Search Console "HTML tag" code: only the part inside content="...".
  // Old Vine Studio adds it to every page at the next rebuild. Leave "" if not used.
  GSC_VERIFICATION: "",

  // Shows the small "DRAFT" tag in the corner. Set to false at launch.
  DRAFT: true
};
