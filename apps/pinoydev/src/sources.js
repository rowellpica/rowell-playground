// Where the daily news comes from. `ai: false` lists headlines and links only.
// Whatever is set here, news.js also reads each site's robots.txt on every run and
// falls back to links only if the site refuses AI crawlers.
export const SOURCES = [
  { name: 'Manila Bulletin', host: 'mb.com.ph', feeds: ['https://mb.com.ph/rss/business', 'https://mb.com.ph/rss/technology'], ai: true },
  { name: 'BusinessWorld', host: 'bworldonline.com', feeds: ['https://www.bworldonline.com/feed/', 'https://www.bworldonline.com/technology/feed/', 'https://www.bworldonline.com/tag/startup/feed/', 'https://www.bworldonline.com/tag/fintech/feed/'], ai: true },
  { name: 'Inquirer', host: 'inquirer.net', feeds: ['https://business.inquirer.net/feed', 'https://technology.inquirer.net/feed', 'https://business.inquirer.net/tag/startups/feed', 'https://technology.inquirer.net/tag/startup/feed', 'https://cebudailynews.inquirer.net/feed'], ai: true },
  { name: 'Philstar', host: 'philstar.com', feeds: ['https://www.philstar.com/rss/business'], ai: true },
  { name: 'Manila Times', host: 'manilatimes.net', feeds: ['https://www.manilatimes.net/news/feed/'], ai: true },
  { name: 'GMA News', host: 'gmanetwork.com', feeds: ['https://data.gmanetwork.com/gno/rss/scitech/feed.xml'], ai: true },
  { name: 'Back End News', host: 'backendnews.net', feeds: ['https://backendnews.net/feed/', 'https://backendnews.net/tag/startup/feed/'], ai: true },
  { name: 'Fintech News Philippines', host: 'fintechnews.ph', feeds: ['https://fintechnews.ph/feed/'], ai: true },
  { name: 'Newsbytes.PH', host: 'newsbytes.ph', feeds: ['https://newsbytes.ph/feed/'], ai: true },
  { name: 'Manila Standard', host: 'manilastandard.net', feeds: ['https://manilastandard.net/feed', 'https://manilastandard.net/category/tech/feed'], ai: true },
  { name: 'Techsabado', host: 'techsabado.com', feeds: ['https://techsabado.com/feed/'], ai: true },
  { name: 'adobo Magazine', host: 'adobomagazine.com', feeds: ['https://www.adobomagazine.com/feed/'], ai: true },
  { name: 'Edge Davao', host: 'edgedavao.net', feeds: ['https://edgedavao.net/feed/'], ai: true },
  { name: 'MindaNews', host: 'mindanews.com', feeds: ['https://mindanews.com/feed/'], ai: true },
  { name: 'Panay News', host: 'panaynews.net', feeds: ['https://www.panaynews.net/feed/'], ai: true },
  { name: 'BitPinas', host: 'bitpinas.com', feeds: ['https://bitpinas.com/feed/'], ai: true },
  // Both refuse ClaudeBot in robots.txt (checked 2026-12-24).
  { name: 'Rappler', host: 'rappler.com', feeds: ['https://www.rappler.com/business/feed/', 'https://www.rappler.com/technology/feed/'], ai: false },
  { name: 'YugaTech', host: 'yugatech.com', feeds: ['https://www.yugatech.com/feed/'], ai: false },
];

// A story must match one of these to be considered at all.
export const TOPIC = /\bstart-?ups?\b|\bventure (capital|fund|builder|arm)|\bventures\b|\bfounders?\b|\bincubat|\baccelerator\b|\bfintech\b|\bseed (round|funding|fund)\b|\bseries [a-d]\b|\bangel invest|\btech entrepreneur|\bpitch (competition|event|night)|\bunicorn\b/i;
export const STRONG = /\bstart-?ups?\b|\bventure (capital|fund|builder)|\bincubat|\bfintech\b|\bseed (round|funding)|\bseries [a-d]\b|\bventures\b/i;
