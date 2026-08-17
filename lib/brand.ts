// Single source of truth for the site's identity.
// Change the four fields in BRAND and the tab title, entry screen, header
// and OG tags all follow. Nothing else needs editing.

export const BRAND = {
  nameBn: "চুপকথা",
  nameEn: "Chupkotha",
  tagline: "চুপি চুপি, একটা গান",
  domain: "chupkotha.com",
} as const;

// ── Saved alternates ─────────────────────────────────────
// Swap any of these into BRAND above. Remember to change the
// letter in public/icon.svg and public/logo.svg to match.
export const ALTERNATES = [
  { nameBn: "চায়ের ঠেক",  nameEn: "Chayer Thek",  tagline: "এক কাপ চা, এক আকাশ গান", domain: "chayerthek.com",   icon: "চা" },
  { nameBn: "আড্ডাখানা",   nameEn: "Addakhana",    tagline: "বসুন, গল্প হোক",          domain: "addakhana.com",    icon: "আ" },
  { nameBn: "গোধূলি",      nameEn: "Godhuli",      tagline: "দিন ফুরোনোর সুর",         domain: "godhuli.fm",       icon: "গো" },
  { nameBn: "রোদ্দুর",     nameEn: "Roddur",       tagline: "আলো আর সুর",              domain: "roddur.fm",        icon: "রো" },
  { nameBn: "বৈঠকখানা",    nameEn: "Boithokkhana", tagline: "পুরনো ঘর, পুরনো গান",     domain: "boithokkhana.com", icon: "বৈ" },
  { nameBn: "বেলা",        nameEn: "Bela",         tagline: "প্রতিটা বেলার নিজস্ব সুর", domain: "bela.fm",          icon: "বে" },
] as const;
