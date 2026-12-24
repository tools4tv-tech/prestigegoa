/* =========================================================================
   SITE CONFIGURATION — the single place to change business data.
   Everything marked "VERIFY" must be confirmed against developer-approved
   material before the page goes live.
   ========================================================================= */
window.SITE_CONFIG = {
  brand: {
    name: "",
    website: "",
    phoneDisplay: "+91 8010 100 200",
    phoneE164: "+918010100200",
    email: "",
    address: ""
  },

  project: {
    // VERIFY: use the exact developer-approved project / phase name from the latest brochure.
    name: "Prestige Seascapes",
    developer: "Prestige Group",
    location: "Sancoale, South Goa",
    // VERIFY: leave empty until the RERA number is confirmed. The page shows a
    // "pending verification" note while this is empty. Never invent a number.
    rera: "",
    reraWebsite: "https://rera.goa.gov.in/",
    // Optional: path to the approved brochure PDF (e.g. "assets/documents/prestige-goa-brochure.pdf").
    // When set, visitors who submit the brochure form get a download link after a successful submission.
    brochureUrl: ""
  },

  /* ---------------------------------------------------------------------
     LEAD DELIVERY
     No existing integration was found in this project folder. Point
     `endpoint` at your existing lead receiver (the same one the
     main site uses for Sell.Do / email / Privyr), so routing stays unchanged.
     Never put API keys or secrets here: this file is public.
     --------------------------------------------------------------------- */
  lead: {
    endpoint: "",            // e.g. "https://example.com/api/lead" — empty = online form disabled
    method: "POST",
    format: "json",          // "json" or "form" (application/x-www-form-urlencoded)
    timeoutMs: 15000,
    campaign: "prestige-goa-landing",
    // Rename outgoing keys to match what the existing backend expects,
    // e.g. { name: "full_name", phone: "mobile" }. Keys not listed are sent as-is.
    fieldMap: {},
    // Static values the backend may need (e.g. a Sell.Do project id). Non-secret only.
    extraFields: {},
    // When true and the endpoint is empty or fails, offer to send the details on WhatsApp.
    fallbackToWhatsApp: true
  },

  whatsapp: {
    // VERIFY that this number is active on WhatsApp Business before launch.
    enabled: true,
    numberE164: "918010100200",
    message:
      "Hello,\n\nI am interested in Prestige Seascapes, Goa by Prestige Group.\n\nPlease share the latest project details, brochure, configurations and pricing.\n\nMy preferred property:\nMy budget:\nMy name:"
  },

  analytics: {
    // Optional: fires window.dataLayer / gtag events on lead success if present.
    pushDataLayer: true
  }
};
