/* SNU Greenhouse Farm Records — 🎓 Resources (training + our published research) and 📈 market price sources.

   Papers: open access (Creative Commons Attribution 4.0), so the team may read and share them.
   The app links to the journal's own PDF (always the official version) instead of keeping a copy.
   Checked 24 December 2026. To add a paper: copy one { ... } block and change it.
   Supervisors can also add links in the app with ＋ Add a resource (no code). */

const PAPERS = [
  {
    title: 'Spatial and Seasonal Variation in Emitter Discharge in Gravity-fed Greenhouse Drip Irrigation Systems: A Low-instrument Field Evaluation',
    journal: 'Science Discovery Agriculture', year: 2026, cite: '1(4): 217–228',
    authors: 'Sheikh Ibrahim YSA, Ahmed IJ*, Mohamed AA, Ibrahim AA, Mohamed AH, Ahmed ZA, Hashi BM, Osman YH, Mohamed MA',
    doi: '10.11648/j.sda.20260104.18',
    page: 'https://www.sciencepg.com/article/10.11648/j.sda.20260104.18',
    pdf: 'https://article.sciencepg.com/pdf/j.sda.20260104.18',
    tag: '💧 Drip irrigation',
    finding: 'In our gravity-fed greenhouses, drippers near the start of the line gave about 30% more water than drippers at the far end (1.83 vs 1.29 L/h), and flow dropped during the season. The average looked fine (near 1.6 L/h) but hid under- and over-watering. Checking a few drippers with a cup and a timer at the same places every month is a cheap way to catch this — that is our 🚿 Drip emitter check form.'
  },
  {
    title: 'Earthworms as Soil-Health Bioindicators in Mogadishu Greenhouses: A Comparative Study Under Contrasting Managements',
    journal: 'Journal of Environment (CARI Journals)', year: 2025, cite: '5(5): 51–66',
    authors: 'SNU-FAES authors incl. Ahmed IJ — full list on the journal page',
    doi: '10.47941/je.3405',
    page: 'https://carijournals.org/journals/JE/article/view/3405',
    pdf: 'https://carijournals.org/journals/JE/article/view/3405/4030',
    tag: '🪱 Soil health',
    finding: 'In 30 greenhouses around Mogadishu (9 following GAP, 21 not), earthworms were found mainly in the GAP greenhouses, which also had healthier plants and more soil life. Counting earthworms in a spade of soil is a simple, free sign of soil health.'
  },
  {
    title: 'Comparative Assessment of Consumer Preferences and Sensory Attributes of GAP and Non-GAP Greenhouse Tomatoes among Urban Consumers in Mogadishu, Somalia',
    journal: 'Journal of Food Sciences (CARI Journals)', year: 2025, cite: '7(2): 64–82',
    authors: 'Mohamed AA, Ahmed AF, Ahmed IJ, Mohamed NI, Sheikh Ibrahim YSA, et al.',
    doi: '10.47941/jfs.3387',
    page: 'https://carijournals.org/journals/JFS/article/view/3387',
    pdf: 'https://carijournals.org/journals/JFS/article/view/3387/4005',
    tag: '🍅 GAP & market',
    finding: 'Thirty tasters in Mogadishu preferred tomatoes grown with Good Agricultural Practices (GAP) for flavour and overall liking, and were willing to pay on average about 0.84 USD more. GAP is not only safer — buyers notice and pay for it.'
  }
];

/* Training materials: free manuals from trusted organisations, plus the app's own guides. */
const TRAINING = [
  { icon: '📗', title: 'Good Agricultural Practices for greenhouse vegetable crops (FAO, 2013)', note: 'The main GAP manual for greenhouse vegetables in hot climates: structures, climate, irrigation, nutrition, IPM, harvest.', url: 'https://www.fao.org/3/i3284e/i3284e.pdf' },
  { icon: '💧', title: 'Crop evapotranspiration — FAO Irrigation and Drainage Paper 56', note: 'Where the app\'s ET₀ × Kc water advice comes from.', url: 'https://www.fao.org/3/x0490e/x0490e00.htm' },
  { icon: '✅', title: 'GLOBALG.A.P. — what GAP certification asks for', note: 'The international GAP standard (records, traceability, safe spraying, worker welfare).', url: 'https://www.globalgap.org/' },
  { icon: '🐞', title: 'UC IPM — cucumber pest management guidelines', note: 'Pictures and control options for cucumber pests and diseases.', url: 'https://ipm.ucanr.edu/agriculture/cucurbits/' },
  { icon: '📱', title: 'How to use this app (intern guide)', note: 'Step by step, in English and Somali.', url: '#/help' },
  { icon: '📚', title: 'Reading corner — short lessons', note: 'Cucumber facts, pruning, drip, IPM, safe spraying, GAP in one page.', url: '#/learn' },
  { icon: '🐛', title: 'Pest & disease helper', note: '16 common cucumber problems with pictures in words and what to do.', url: '#/pests' }
];

/* Free market price sources for Mogadishu (checked 24 Dec 2026). None publishes daily vegetable prices,
   so the team logs its own prices with the 🏷️ Market price form. */
const MARKET_SOURCES = [
  { icon: '🌾', title: 'FSNAU market prices — Mogadishu (monthly)', note: 'Maize, sorghum, rice, goat, wage labour and the cost of the minimum basket, in Somali shillings. Latest month seen: Nov 2026.', url: 'https://dashboard.fsnau.org/markets/index' },
  { icon: '🌍', title: 'FAO GIEWS food price tool', note: 'Monthly food price trends for Somalia and its neighbours.', url: 'https://fpma.fao.org/giews/fpmat4/#/dashboard/tool/domestic' },
  { icon: '📊', title: 'WFP food prices for Somalia (HDX)', note: 'Open data file. Mogadishu prices in it stop in 2021, so use it for history only.', url: 'https://data.humdata.org/dataset/wfp-food-prices-for-somalia' }
];
const MARKET_PLACES = ['Bakaara', 'Suuq Bacaad', 'Hamar Weyne', 'Medina', 'Afgoye', 'Farm gate (our greenhouses)', 'Other'];
const MARKET_CROPS = ['Cucumber', 'Tomato', 'Sweet pepper', 'Hot pepper', 'Onion', 'Watermelon', 'Lettuce', 'Other'];
