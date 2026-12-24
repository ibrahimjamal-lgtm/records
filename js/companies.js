/* SNU Greenhouse Farm Records — 🏢 Agri companies in Mogadishu.

   Collected on 24 December 2026 from public sources only: each company's own website, the
   Ministry of Agriculture & Irrigation website, public business listings and news reports.
   Every entry keeps its source. Phone numbers change — call before you travel or buy.
   SNU does not endorse any company in this list.

   To add or fix a company: copy one { ... } block below, change it, keep the commas.
   Or, without code: supervisors use ＋ Add a company in the app.

   cats: inputs | seeds | greenhouse | solar | machinery | vet | buyers | research | gov | market
   wa = WhatsApp number (only where the company shows one). checked = month we last saw the source.
   note = anything to know before calling (old website, two numbers, etc.). */

const COMPANY_CATS = [
  ['inputs', '🧪', 'Fertilizer & farm inputs'],
  ['seeds', '🌱', 'Seeds & seedlings'],
  ['greenhouse', '🏠', 'Greenhouses & irrigation'],
  ['solar', '☀️', 'Solar pumps & energy'],
  ['machinery', '🚜', 'Tractors & machinery'],
  ['vet', '🐄', 'Veterinary & animal feed'],
  ['buyers', '🧺', 'Buyers & produce market'],
  ['research', '🔬', 'Research, testing & training'],
  ['gov', '🏛️', 'Government & rules'],
  ['market', '🏪', 'Markets']
];
const COMPANY_CAT = Object.fromEntries(COMPANY_CATS.map(c => [c[0], c]));

const COMPANIES = [
  {
    name: 'Agro Development Company (ADC)',
    cats: ['inputs', 'buyers', 'research'],
    offers: 'Certified fertilizer (DAP), farm inputs, farmer registration and training, market access — also buys from organised farmers.',
    address: 'Farah Ugaas Building, KM4, Hodan District. Warehouse: Bakaaro.',
    phones: ['+252613047545', '+252611502370'], wa: '+252614772277',
    email: 'info@agrodev.so', web: 'https://agrodev.so', fb: 'https://www.facebook.com/agrodevso/',
    since: '2024', checked: 'Dec 2026', active: 'News on website: Nov 2026',
    src: 'https://agrodev.so/contact'
  },
  {
    name: 'Green Life Agribusiness LTD',
    cats: ['inputs', 'greenhouse', 'solar'],
    offers: 'Agro-inputs (seeds, fertilizers, crop protection), greenhouse building, vegetable production, landscaping, renewable energy.',
    address: 'Buulo Huubey St., opposite Hayat Mall, Zoobe.',
    phones: ['+252619500088'],
    email: 'info@greenlife.so', web: 'https://greenlife.so', fb: 'https://www.facebook.com/share/1DCWVqVsFd/',
    since: '2013', checked: 'Dec 2026', active: 'Website © 2026',
    src: 'https://greenlife.so/'
  },
  {
    name: 'Filsan Somalia (seed company)',
    cats: ['seeds', 'research'],
    offers: 'Seed of maize, sorghum, sesame, cowpea and vegetables (tomato, onion, peppers, carrot, watermelon, lettuce); tissue-culture banana seedlings; soil, water and seed testing.',
    address: 'KM-11, near ZamZam University.',
    phones: ['+252617051059', '+252614388634'],
    email: 'info@filsansomalia.com', web: 'http://www.filsansomalia.com',
    checked: 'Dec 2026', active: 'Website last updated 2021', note: 'Website looks old — call to check vegetable seed in stock.',
    src: 'https://filsansomalia.com/contact-us/'
  },
  {
    name: 'SATG — Somali Agriculture Technical Group',
    cats: ['research', 'seeds'],
    offers: 'Agricultural research, plant breeding (maize hybrids), seed quality, value chains and farmer training. Works with Filsan.',
    address: 'Safari Apartment, KM5 Road, Hodan District.',
    phones: ['+252617328658'],
    web: 'https://satg.org', fb: 'https://facebook.com/satgfilsan',
    checked: 'Dec 2026', active: 'Articles on website: Dec 2026', note: 'No e-mail shown — use the contact form on the website.',
    src: 'https://satg.org/contact/'
  },
  {
    name: 'Neem Agrovet Solutions (NAS)',
    cats: ['inputs', 'seeds', 'greenhouse', 'vet', 'research'],
    offers: 'Quality seeds, organic fertilizers, crop protection, greenhouse systems, soil testing, agronomy advice, farmer field schools, veterinary services.',
    address: 'Airport Road, Wadajir District.',
    phones: ['+252619134888'], wa: '+252619134888',
    email: 'info@neemagrovet.com', web: 'https://www.neemagrovet.com',
    since: '2024', checked: 'Dec 2026', active: 'Website © 2026 (no dated news)',
    src: 'https://neemagrovet.com/contact.php'
  },
  {
    name: 'Amalow Agribusiness',
    cats: ['greenhouse', 'inputs', 'research'],
    offers: 'Greenhouse building and management, drip irrigation, hydroponics, seeds, fertilizers, pesticides, equipment, training.',
    address: 'Mogadishu (head office; district not shown).',
    phones: ['+252619275684'],
    email: 'info@amalowagri.com', web: 'https://amalowagri.com',
    checked: 'Dec 2026', active: 'Website updated 2026', note: 'Parts of the website are template text — ask for references of greenhouses built.',
    src: 'https://amalowagri.com/contacts/'
  },
  {
    name: 'SOMNUUR Energy & Technology',
    cats: ['solar', 'greenhouse'],
    offers: 'Solar-powered irrigation and water pumping, irrigation systems, solar greenhouses, batteries and inverters, solar training.',
    address: 'Bulohubey, Wadajir District.',
    phones: ['+252618960317', '+252616257866', '+252615559685'],
    email: 'info@somnuur.so', web: 'https://somnuur.so', fb: 'https://www.facebook.com/Somnuur1',
    since: '2015', checked: 'Dec 2026', active: 'Latest website post: May 2025',
    src: 'https://somnuur.so/contact/'
  },
  {
    name: 'Jubba Agro Co. Limited',
    cats: ['machinery', 'seeds', 'greenhouse'],
    offers: 'Tractors, implements and spare parts (sale, lease, service), hybrid vegetable seeds, boreholes, irrigation and drainage.',
    address: 'Sahan House, Laamiyaraha Bula Hubey, Wadajir. Branches: Afgooye, Jowhar.',
    phones: ['+252619441133', '+252616272141'],
    email: 'info@jubbaagro.com', web: 'https://jubbaagro.com', fb: 'http://facebook.com/jubbaagro',
    since: '2010', checked: 'Dec 2026', active: 'Website last updated 2018', note: 'Website is old — call first to check they still trade.',
    src: 'https://jubbaagro.com/contact-us/'
  },
  {
    name: 'Altajuba Agro Business Company',
    cats: ['seeds', 'inputs', 'vet'],
    offers: 'Certified seeds, agro-inputs, certified animal feed, farm tools and equipment, training, contract farming.',
    address: 'Has a Mogadishu office (address not shown; head office Horsed, Baidoa).',
    phones: ['+252611888735', '+252621888735'],
    email: 'info@altajubaagro.com', web: 'https://altajubaagro.com', fb: 'https://www.facebook.com/share/1FPDcAXhsf/',
    since: '2021', checked: 'Dec 2026', active: 'Website © 2026', note: 'Ask for the Mogadishu office location when you call.',
    src: 'https://altajubaagro.com/contacts/'
  },
  {
    name: 'Gaalooge Agro Business Enterprise',
    cats: ['seeds', 'machinery', 'research'],
    offers: 'Certified seed (vegetables, legumes, cereals, fodder; SARIS certified), Case IH tractors and farm machinery, livestock, training and advice.',
    address: 'Buula-xuubey, Wadajir District.',
    phones: ['+252611594256', '+252610555029'],
    email: 'info@gaalooge.com', web: 'https://www.gaalooge.com', fb: 'https://www.facebook.com/profile.php?id=100075295545219',
    checked: 'Dec 2026', active: 'Website updated 2025', note: 'The second number is from a business listing.',
    src: 'https://www.gaalooge.com/'
  },
  {
    name: 'Alma Agro Limited',
    cats: ['inputs', 'research'],
    offers: 'Organic fertilizers, crop and poultry farming, value-added products, research and training centre.',
    address: 'Mogadishu (head office; district not shown).',
    phones: ['+252615888160', '+252615501450'],
    email: 'info@almaagro.so', web: 'https://www.almaagro.so',
    checked: 'Dec 2026', active: 'Website © 2026',
    src: 'https://almaagro.so/'
  },
  {
    name: 'Salah Agro',
    cats: ['inputs', 'buyers'],
    offers: 'Agricultural production and supply.',
    address: 'KM4, Makka Al-Mukarama Street.',
    phones: ['+252618936643'],
    checked: 'Dec 2026', note: 'Business listing only — its old website no longer works. Call first.',
    src: 'https://worldagriculturedirectory.com/salah-agro/'
  },
  {
    name: 'Dalbile Agricultural Services',
    cats: ['inputs', 'research'],
    offers: 'Agricultural services.',
    address: 'Jidka Tarabuunka.',
    phones: ['+252613055060'],
    fb: 'https://www.facebook.com/Dalbilecompany/',
    checked: 'Dec 2026', note: 'Business listing only — ask what they offer.',
    src: 'https://worldagriculturedirectory.com/dalbile-agricultural-services/'
  },
  {
    name: 'Khairat Tech Farm Solution',
    cats: ['greenhouse', 'research'],
    offers: 'Farm technology services.',
    address: 'Jaale Siyaad Road.',
    phones: ['+252616286401'],
    checked: 'Dec 2026', note: 'Business listing only — ask what they offer.',
    src: 'https://worldagriculturedirectory.com/khairat-tech-farm-solution/'
  },
  {
    name: 'Hecter Agri Tech',
    cats: ['greenhouse', 'research'],
    offers: 'Agricultural technology services.',
    address: 'Taleh area.',
    phones: ['+252615324817'],
    web: 'https://hecteragritech.com/',
    checked: 'Dec 2026', note: 'Listing from Mar 2025; the website shows little detail — call to ask.',
    src: 'https://worldagriculturedirectory.com/hecter-agri-tech/'
  },
  {
    name: 'Tacabcare',
    cats: ['inputs', 'research'],
    offers: 'Agricultural services.',
    address: 'Makka Al-Mukarama Street.',
    phones: ['+252613338666'],
    checked: 'Dec 2026', note: 'Business listing (Feb 2026) — ask what they offer.',
    src: 'https://worldagriculturedirectory.com/tacabcare/'
  },
  {
    name: 'Shabelle Agricultural Training & Consultancy Centre',
    cats: ['research'],
    offers: 'Agricultural training and consultancy.',
    address: 'Liberia Road.',
    phones: ['+252617969658'],
    checked: 'Dec 2026', note: 'Business listing only.',
    src: 'https://worldagriculturedirectory.com/shabelle-agricultural-training-consultancy-centre/'
  },
  {
    name: 'Hodan Agro Company',
    cats: ['inputs'],
    offers: 'Agricultural services.',
    address: 'Mogadishu (exact place not shown).',
    phones: ['+252618962642'],
    checked: 'Dec 2026', note: 'Business listing only (Aug 2024) — ask the address and what they sell.',
    src: 'https://worldagriculturedirectory.com/hodan-agro-company/'
  },
  {
    name: 'Vetagro Africa Ltd',
    cats: ['vet', 'inputs'],
    offers: 'Veterinary care and agriculture services and products.',
    address: 'Bakaro Market, Howl-Wadaag Street.',
    phones: ['+252614157777', '+252616167777'],
    email: 'info@vetagroafrica.com', web: 'https://vetagroafrica.com', fb: 'https://facebook.com/vetagroafrica',
    checked: 'Dec 2026', active: 'Website © 2024',
    src: 'https://vetagroafrica.com/contact/'
  },
  {
    name: 'Somali Fodder Organization (SomFodder)',
    cats: ['vet', 'research'],
    offers: 'Fodder farming, animal feed production, training for farmers.',
    address: 'Airport Road, Waberi District.',
    phones: ['+252613891129', '+252613981129'],
    email: 'contactus@somfodder.org', web: 'https://www.somfodder.org', fb: 'https://facebook.com/somfodder',
    checked: 'Dec 2026', note: 'The website shows two slightly different numbers — try both.',
    src: 'https://www.somfodder.org/index.php/contact/'
  },
  {
    name: 'SomFresh Fruits and Vegetables',
    cats: ['buyers'],
    offers: 'Fruit and vegetable company (supply and trade in Mogadishu) — a possible buyer for cucumbers.',
    address: 'Yellow Gate, Laami-Yaraha Zobe.',
    phones: ['+252616660992'],
    email: 'Caawin@somfreshfruits.com', web: 'https://somfresh.odoo.com',
    checked: 'Dec 2026', active: 'Website mentions 2025 awards',
    src: 'https://somfresh.odoo.com/contactus'
  },
  {
    name: 'HARSO Agrovet Distributor LTD',
    cats: ['inputs', 'vet'],
    offers: 'Agrovet distributor; import records show crop protection products (insecticides, fungicides, herbicides).',
    address: 'Mogadishu (from its Facebook page).',
    phones: ['+252615230842'],
    fb: 'https://www.facebook.com/p/HARSO-Agrovet-Distributor-LTD-100057115823828/',
    checked: 'Dec 2026', note: 'Listing only (Facebook) — confirm address and products by phone.',
    src: 'https://www.facebook.com/p/HARSO-Agrovet-Distributor-LTD-100057115823828/'
  },
  {
    name: 'First-Growth Agricultural Service Company (FAS)',
    cats: ['inputs', 'research'],
    offers: 'Agricultural services.',
    address: 'Makka Almukarama Road, Hodan.',
    phones: ['+252615833826'],
    checked: 'Dec 2026', note: 'Business listing only — ask what they offer.',
    src: 'https://worldagriculturedirectory.com/africa/somalia/'
  },
  {
    name: 'Naado Farming Company',
    cats: ['buyers'],
    offers: 'Farm (agricultural production) — a neighbour farm to share experience or produce.',
    address: 'Dayniile.',
    phones: ['+252612944460'],
    checked: 'Dec 2026', note: 'Business listing only.',
    src: 'https://worldagriculturedirectory.com/africa/somalia/'
  },
  {
    name: 'Deeqsan Farm (greenhouses)',
    cats: ['greenhouse', 'buyers'],
    offers: 'Greenhouse cluster growing tomatoes, peppers and cucumbers with drip irrigation; trains young farmers.',
    address: 'Near Mogadishu (exact place not published).',
    phones: [],
    checked: 'Dec 2026', note: 'No public phone — known from a Radio Ergo report (Jan 2026). Good for an exchange visit.',
    src: 'https://radioergo.org/en/2026/01/greenhouse-farm-in-mogadishu-employs-displaced-rural-farming-youth/'
  },
  {
    name: 'Ministry of Agriculture & Irrigation (MoAI)',
    cats: ['gov'],
    offers: 'Federal ministry: farming policy, extension, irrigation, fertilizer and seed rules, farmer programmes.',
    address: 'KM4 Street, Hodan.',
    phones: ['+252615825152', '+252615000196'],
    web: 'https://moa.gov.so', fb: 'https://www.facebook.com/share/1AdCa7oW8D/',
    checked: 'Dec 2026', active: 'News on website: Oct 2026',
    src: 'https://moa.gov.so/'
  },
  {
    name: 'National Plant Protection Organization (MoAI)',
    cats: ['gov'],
    offers: 'Rules for pesticides (agro-chemicals), seeds and plant health (phytosanitary) — ask which products are allowed.',
    address: 'At the Ministry of Agriculture & Irrigation.',
    phones: ['+252619122675'],
    email: 'plant.protection@moa.gov.so',
    checked: 'Dec 2026', note: 'Contact from an older investment study (DAI) — may have changed.',
    src: 'https://www.dai.com/uploads/Priority-Sector-Investment-Study-Somalia.pdf'
  },
  {
    name: 'Bakaara Market — agro-dealer shops',
    cats: ['market', 'inputs'],
    offers: 'The biggest market in Somalia; a 2019 study counted about 30 agro-dealers here (seeds, fertilizer, pesticides, tools).',
    address: 'Bakaara Market.',
    phones: [],
    checked: 'Dec 2026', note: 'Many shops have no website. Check every pesticide label and expiry date before buying.',
    src: 'https://www.researchgate.net/publication/344545416_Exploration_of_Synthetic_Pesticides_Available_For_Crop_Production_in_Somalia'
  }
];
