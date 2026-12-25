/* SNU Greenhouse Farm Records — record types, task categories and the season template.
   Every form in the app is built from this file, so adding a field here adds it to the
   form, the record list, the CSV export and the Google Sheet column list. */

const PRODUCTS_FERT = ['15-30-15 (NPK)', 'NPK Liquid', 'DAP', 'Potassium', 'Calcium', 'Photas', 'Aminogen', 'D3 Funa-Ca', 'Micronutrients', 'Other'];
const PRODUCTS_SPRAY = ['Sato plus', 'Akaris', 'Profile', 'Malathion', 'Farmcare', 'Action Top', 'Velum', 'Alfas', 'Neem / botanical', 'Other'];
// SNU crop stages (days after sowing): 0–9, 10–29, 30–44, 45+ — same names as CROP_STAGES in app.js.
const STAGES = ['Sowing & germination', 'Vegetative', 'Flowering', 'Flowering & fruiting', 'End of season'];
// Sections of the 📷 Photo report (other records' photos use their form's name as the section).
const PHOTO_SECTIONS = ['Crop growth', 'Plant health / pests', 'Irrigation / drip', 'Fertigation', 'Spraying', 'Harvest', 'Greenhouse / repairs', 'Hygiene / GAP', 'Visitors / training', 'Other'];
const EXPENSE_CATS = ['Labour / wages', 'Transport', 'Repairs & maintenance', 'Water', 'Electricity / fuel', 'Packaging', 'Market fees', 'Rent', 'Other'];
/* Budget lines: what the supervisor plans, and which input / expense categories count against each line. */
const BUDGET_LINES = [
  { key: 'seed', label: 'Seeds & seedlings', plan: 'pSeed', planLabel: 'Planned: seeds (US$)', input: ['Seed'], expense: [] },
  { key: 'fert', label: 'Fertilizer', plan: 'pFert', planLabel: 'Planned: fertilizer (US$)', input: ['Fertilizer'], expense: [] },
  { key: 'pest', label: 'Pesticide', plan: 'pPest', planLabel: 'Planned: pesticide (US$)', input: ['Pesticide'], expense: [] },
  { key: 'labour', label: 'Labour', plan: 'pLabour', planLabel: 'Planned: labour (US$)', input: ['Labour'], expense: ['Labour / wages'] },
  { key: 'water', label: 'Water & fuel', plan: 'pWater', planLabel: 'Planned: water & fuel (US$)', input: ['Water'], expense: ['Water', 'Electricity / fuel'] },
  { key: 'transport', label: 'Transport', plan: 'pTransport', planLabel: 'Planned: transport (US$)', input: ['Transport'], expense: ['Transport'] },
  { key: 'repairs', label: 'Tools & repairs', plan: 'pRepairs', planLabel: 'Planned: tools & repairs (US$)', input: ['Tools / equipment'], expense: ['Repairs & maintenance'] },
  { key: 'other', label: 'Other', plan: 'pOther', planLabel: 'Planned: other (US$)', input: [], expense: [] }   // everything else
];

/* Season price scenarios (US$ per kg). The supervisor can change them in each season budget plan. */
const PRICE_SCENARIOS = [
  { key: 'priceLow', icon: '📉', label: 'Low (bad market)', def: 0.25 },
  { key: 'expPrice', icon: '➖', label: 'Middle (normal market)', def: 0.5 },
  { key: 'priceHigh', icon: '📈', label: 'High (good market)', def: 0.8 }
];

const RECORD_TYPES = [
  {
    key: 'sowing', label: 'Sowing / Planting', icon: '🌱', color: '#2e7d32',
    help: 'Start of a crop cycle. GAP: keep the seed lot and source so the crop can be traced.',
    fields: [
      { k: 'crop', l: 'Crop', t: 'select', o: ['Cucumber', 'Tomato', 'Sweet pepper', 'Watermelon', 'Other'], req: true, def: 'Cucumber' },
      { k: 'variety', l: 'Variety', t: 'text', ph: 'e.g. Beit Alpha' },
      { k: 'method', l: 'Method', t: 'select', o: ['Direct seeding', 'Transplant seedlings'], def: 'Direct seeding' },
      { k: 'seedSource', l: 'Seed source / supplier', t: 'text' },
      { k: 'seedLot', l: 'Seed lot / batch no.', t: 'text', ph: 'From the seed packet' },
      { k: 'rows', l: 'Rows planted', t: 'number', def: 6 },
      { k: 'holes', l: 'Planting holes (total)', t: 'number', def: 864 },
      { k: 'seedsPerHole', l: 'Seeds per hole', t: 'number', def: 1 },
      { k: 'notes', l: 'Notes', t: 'textarea' }
    ],
    summary: r => `${r.crop || ''} ${r.variety || ''} · ${r.holes || '?'} holes`
  },
  {
    key: 'germination', label: 'Germination check', icon: '🌿', color: '#558b2f',
    help: 'Count germinated seeds per drip line (72 holes per line on the paper sheet).',
    fields: [
      { k: 'daysAfterSowing', l: 'Days after sowing', t: 'number' },
      { k: 'grid', l: 'Germinated seeds per row and drip line', t: 'germgrid', rows: 6, lines: 2, holes: 72 },
      { k: 'notes', l: 'Gaps / patterns noticed', t: 'textarea' }
    ],
    summary: r => r.grid && r.grid.rate != null ? `${r.grid.germinated}/${r.grid.planted} germinated (${r.grid.rate}%)` : ''
  },
  {
    key: 'irrigation', label: 'Irrigation', icon: '💧', color: '#0277bd',
    help: 'Fill in on the same day, for every session (morning, noon, afternoon).',
    fields: [
      { k: 'session', l: 'Session', t: 'chips1', o: ['Morning', 'Noon', 'Afternoon'], req: true },
      { k: 'stage', l: 'Crop stage', t: 'select', o: STAGES, def: 'auto', hint: 'stageWater' },
      { k: 'startTime', l: 'Start time', t: 'time', def: 'now' },
      { k: 'minutes', l: 'Duration (minutes)', t: 'number', req: true },
      { k: 'litres', l: 'Amount irrigated (litres)', t: 'number', hint: 'estimateLitres' },
      { k: 'group', l: 'Group / partner', t: 'text' },
      { k: 'checks', l: 'Checks', t: 'chips', o: ['Tanks filled', 'Leak found', 'Clogged emitter', 'Overwatering', 'Wilting seen', 'Tank empty'] },
      { k: 'remarks', l: 'Remarks', t: 'textarea', ph: 'Equipment issues, climate adjustments…' }
    ],
    summary: r => `${r.session || ''} · ${r.minutes || '?'} min${r.litres ? ' · ' + r.litres + ' L' : ''}`
  },
  {
    key: 'fertilizer', label: 'Fertigation / Fertilizer', icon: '🧪', color: '#6a1b9a',
    help: 'Every fertilizer application, by fertigation, foliar spray or soil.',
    fields: [
      { k: 'method', l: 'Method', t: 'chips1', o: ['Fertigation', 'Foliar', 'Soil'], req: true },
      { k: 'product', l: 'Product', t: 'select', o: PRODUCTS_FERT, req: true },
      { k: 'productOther', l: 'Other product name', t: 'text', showIf: r => r.product === 'Other' },
      { k: 'amount', l: 'Amount used', t: 'number', ph: 'e.g. 3' },
      { k: 'unit', l: 'Unit', t: 'select', o: ['kg', 'g', 'L', 'ml'], def: 'kg' },
      { k: 'water', l: 'Water volume (litres)', t: 'number', ph: 'e.g. 200 L, or 32 L for 2 tanks' },
      { k: 'tanks', l: 'Sprayer tanks (16 L)', t: 'number', showIf: r => r.method === 'Foliar' },
      { k: 'rows', l: 'Rows / area treated', t: 'text', def: 'All rows' },
      { k: 'stage', l: 'Crop stage', t: 'select', o: STAGES, def: 'auto' },
      { k: 'ppe', l: 'Protective clothing worn', t: 'yesno', def: 'Yes' },
      { k: 'helpers', l: 'Other interns present', t: 'text' },
      { k: 'remarks', l: 'Remarks', t: 'textarea' }
    ],
    summary: r => `${r.method || ''} · ${r.product === 'Other' ? r.productOther || 'Other' : r.product || ''} ${r.amount ? r.amount + ' ' + (r.unit || '') : ''}`
  },
  {
    key: 'spray', label: 'Pesticide / Fungicide spray', icon: '🛡️', color: '#c62828',
    help: 'GAP spray register. The PHI tells everyone the first safe harvest date.',
    fields: [
      { k: 'product', l: 'Product (trade name)', t: 'select', o: PRODUCTS_SPRAY, req: true },
      { k: 'productOther', l: 'Other product name', t: 'text', showIf: r => r.product === 'Other' },
      { k: 'activeIngredient', l: 'Active ingredient', t: 'text', ph: 'From the label' },
      { k: 'target', l: 'Target pest / disease', t: 'text', req: true, ph: 'e.g. whitefly, downy mildew' },
      { k: 'rate', l: 'Rate (ml or g per 16 L tank)', t: 'number', def: 10 },
      { k: 'tanks', l: 'Tanks sprayed', t: 'number', def: 2 },
      { k: 'placement', l: 'Spray placement', t: 'chips1', o: ['Beneath leaves', 'Above leaves', 'Whole plant', 'Soil drench'], def: 'Beneath leaves' },
      { k: 'phi', l: 'Pre-harvest interval, PHI (days)', t: 'number', req: true, ph: 'From the label' },
      { k: 'safeHarvest', l: 'First safe harvest date', t: 'computed', calc: 'safeHarvest' },
      { k: 'rei', l: 'Re-entry interval (hours)', t: 'number', ph: 'From the label' },
      { k: 'weather', l: 'Weather at spraying', t: 'chips1', o: ['Calm', 'Windy', 'Hot', 'Rain expected'] },
      { k: 'ppe', l: 'Protective clothing worn', t: 'yesno', def: 'Yes' },
      { k: 'operator', l: 'Sprayed by', t: 'text', def: 'user' },
      { k: 'remarks', l: 'Remarks', t: 'textarea' }
    ],
    summary: r => `${r.product === 'Other' ? r.productOther || 'Other' : r.product || ''} → ${r.target || ''} · PHI ${r.phi ?? '?'} d`
  },
  {
    key: 'health', label: 'Plant health / Scouting', icon: '🔍', color: '#ef6c00',
    help: 'Early detection: what you saw, the likely cause and what was done.',
    fields: [
      { k: 'stage', l: 'Plant stage', t: 'select', o: STAGES, req: true, def: 'auto' },
      { k: 'issues', l: 'Observed issues', t: 'chips', o: ['None — healthy', 'Wilting', 'Yellow leaves', 'Leaf spots', 'Powdery / downy mildew', 'Whitefly', 'Aphids', 'Thrips', 'Spider mites', 'Leaf miner', 'Fruit rot', 'Misshaped fruit', 'Stunted growth', 'Other'] },
      { k: 'issueOther', l: 'Describe the issue', t: 'text' },
      { k: 'severity', l: 'Severity', t: 'chips1', o: ['Low', 'Medium', 'High'] },
      { k: 'affected', l: 'Plants affected (%)', t: 'number' },
      { k: 'rows', l: 'Rows / location', t: 'text' },
      { k: 'cause', l: 'Possible cause', t: 'chips', o: ['Overwatering', 'Underwatering', 'Pests', 'Fungal disease', 'Nutrient deficiency', 'Heat stress', 'Unknown'] },
      { k: 'action', l: 'Action taken', t: 'textarea', ph: 'e.g. adjusted irrigation, removed leaves, sprayed…' },
      { k: 'followUp', l: 'Status', t: 'chips1', o: ['Recovered', 'Needs monitoring', 'Getting worse'] },
      { k: 'photo', l: 'Photo', t: 'photo' }
    ],
    summary: r => `${(r.issues || []).join(', ') || r.issueOther || 'Scouting'}${r.severity ? ' · ' + r.severity : ''}`
  },
  {
    key: 'cropwork', label: 'Pruning / Weeding / Hygiene', icon: '✂️', color: '#5d4037',
    help: 'Staking, pruning, weeding and GAP hygiene work.',
    fields: [
      { k: 'activities', l: 'Work done', t: 'chips', req: true, o: ['Staking / trellising', 'Side-shoot removal', 'Old / diseased leaf removal', 'Lower leaf pruning', 'Fruit thinning', 'Tendril removal', 'Vine lowering', 'Hand weeding', 'Hoeing', 'Edge & path weeding', 'Waste removal (GAP)', 'Cleaning tools & tanks'] },
      { k: 'rows', l: 'Rows', t: 'text', def: 'All rows' },
      { k: 'people', l: 'Number of people', t: 'number', def: 2 },
      { k: 'hours', l: 'Hours worked', t: 'number' },
      { k: 'wasteDisposed', l: 'Plant waste removed from greenhouse', t: 'yesno' },
      { k: 'remarks', l: 'Remarks', t: 'textarea' }
    ],
    summary: r => (r.activities || []).join(', ')
  },
  {
    key: 'harvest', label: 'Harvest', icon: '🥒', color: '#00897b',
    help: 'Harvest fruits of 10–20 cm; remove old, damaged or misshaped fruit.',
    fields: [
      { k: 'phiCheck', l: 'Spray safety check', t: 'computed', calc: 'phiCheck' },
      { k: 'kg', l: 'Total harvested (kg)', t: 'number', req: true },
      { k: 'fruits', l: 'Number of fruits', t: 'number' },
      { k: 'gradeA', l: 'Grade A — marketable (kg)', t: 'number' },
      { k: 'gradeB', l: 'Grade B — small / curved (kg)', t: 'number' },
      { k: 'rejected', l: 'Rejected / waste (kg)', t: 'number' },
      { k: 'rows', l: 'Rows harvested', t: 'text', def: 'All rows' },
      { k: 'harvesters', l: 'Harvested by', t: 'text', def: 'user' },
      { k: 'cleanCrates', l: 'Clean crates & hands washed (GAP)', t: 'yesno', def: 'Yes' },
      { k: 'remarks', l: 'Remarks', t: 'textarea' }
    ],
    summary: r => `${r.kg || 0} kg${r.fruits ? ' · ' + r.fruits + ' fruits' : ''}`
  },
  {
    key: 'sale', label: 'Sale / Distribution', icon: '💰', color: '#f9a825', shared: true,
    help: 'Every kilogram that leaves the greenhouse: sold, donated (sadaqo) or wasted.',
    fields: [
      { k: 'kg', l: 'Quantity (kg)', t: 'number', req: true },
      { k: 'price', l: 'Price per kg (US$)', t: 'number', def: 0.4 },
      { k: 'amount', l: 'Amount (US$)', t: 'computed', calc: 'saleAmount' },
      { k: 'buyer', l: 'Buyer / market', t: 'text', ph: 'e.g. Suuqa Beerta Jaadka, Bakaaro' },
      { k: 'mode', l: 'Payment / category', t: 'chips1', o: ['EVC Plus', 'Cash', 'Sadaqo (donated)', 'Wasted'], def: 'EVC Plus' },
      { k: 'remarks', l: 'Remarks', t: 'textarea' }
    ],
    summary: r => `${r.kg || 0} kg × $${r.price ?? 0} = $${(Number(r.kg || 0) * Number(r.price || 0)).toFixed(2)} · ${r.mode || ''}`
  },
  {
    key: 'climate', label: 'Climate / Agro-met', icon: '🌡️', color: '#ad1457',
    help: 'Daily weather inside the greenhouse, to guide irrigation and spraying.',
    fields: [
      { k: 'tMin', l: 'Temperature min (°C)', t: 'number' },
      { k: 'tMax', l: 'Temperature max (°C)', t: 'number' },
      { k: 'tMorning', l: 'Temperature morning (°C)', t: 'number', ph: 'at the same time as the humidity' },
      { k: 'rhMorning', l: 'Humidity morning (%)', t: 'number' },
      { k: 'tNoon', l: 'Temperature noon (°C)', t: 'number' },
      { k: 'rhNoon', l: 'Humidity noon (%)', t: 'number' },
      { k: 'tAfternoon', l: 'Temperature afternoon (°C)', t: 'number' },
      { k: 'rhAfternoon', l: 'Humidity afternoon (%)', t: 'number' },
      { k: 'vpd', l: 'VPD — air dryness for the plants', t: 'computed', calc: 'vpd' },
      { k: 'rain', l: 'Rainfall (mm)', t: 'number' },
      { k: 'wind', l: 'Wind speed (km/h)', t: 'number' },
      { k: 'sunHours', l: 'Sunlight hours', t: 'number' },
      { k: 'irrigAdjust', l: 'Irrigation adjustment', t: 'chips1', o: ['Increased', 'Decreased', 'None'], def: 'None' },
      { k: 'remarks', l: 'Remarks', t: 'textarea' }
    ],
    summary: r => {
      const v = x => (x === '' || x == null) ? '–' : x;
      const noonVpd = String(r.vpd || '').match(/Noon[^·]*?([\d.]+) kPa/);
      return `${r.tMin === '' && r.tMax === '' ? 'Climate' : `${v(r.tMin)}–${v(r.tMax)} °C`}${r.rhNoon === '' || r.rhNoon == null ? '' : ' · RH noon ' + r.rhNoon + '%'}${noonVpd ? ' · VPD noon ' + noonVpd[1] + ' kPa' : ''}${r.irrigAdjust && r.irrigAdjust !== 'None' ? ' · irrigation ' + r.irrigAdjust.toLowerCase() : ''}`;
    }
  },
  {
    // Filled automatically every morning by the server from Open-Meteo (free). Nobody types it.
    key: 'weather', label: 'Weather (automatic)', icon: '🌤️', color: '#0277bd', auto: true,
    help: 'Outside weather for the farm, saved automatically each day from Open-Meteo.com (model data, not measured at the farm).',
    fields: [
      { k: 'sky', l: 'Sky', t: 'text' },
      { k: 'tMin', l: 'Min temp (°C)', t: 'number' },
      { k: 'tMax', l: 'Max temp (°C)', t: 'number' },
      { k: 'rhMin', l: 'Humidity min (%)', t: 'number' },
      { k: 'rhMax', l: 'Humidity max (%)', t: 'number' },
      { k: 'rhMean', l: 'Humidity mean (%)', t: 'number' },
      { k: 'rain', l: 'Rain (mm)', t: 'number' },
      { k: 'rainProb', l: 'Rain chance (%)', t: 'number' },
      { k: 'wind', l: 'Max wind (km/h)', t: 'number' },
      { k: 'sunHours', l: 'Sunshine (hours)', t: 'number' },
      { k: 'et0', l: 'ET₀ crop water demand (mm)', t: 'number' },
      { k: 'radiation', l: 'Solar radiation (MJ/m²)', t: 'number' },
      { k: 'uv', l: 'UV index max', t: 'number' },
      { k: 'status', l: 'Status', t: 'text' },
      { k: 'source', l: 'Source', t: 'text' }
    ],
    summary: r => `${r.sky ? r.sky + ' · ' : ''}${r.tMin}–${r.tMax} °C · rain ${r.rain} mm · ET₀ ${r.et0} mm${r.status === 'Forecast' ? ' · forecast' : ''}`
  },
  {
    key: 'emitter', label: 'Drip emitter check', icon: '🚿', color: '#1565c0',
    help: 'Timed catch test (as in the SNU drip paper): collect water from the same emitters at installation, mid-season and end of season.',
    fields: [
      { k: 'evaluation', l: 'Evaluation', t: 'chips1', o: ['At installation', 'Mid-season', 'End of season', 'Extra check'] },
      { k: 'seconds', l: 'Collection time (seconds)', t: 'number', def: 300 },
      { k: 'nominal', l: 'Nominal emitter flow (L/h)', t: 'number', def: 1.6 },
      { k: 'tankLevel', l: 'Tank water level', t: 'chips1', o: ['Full', 'Half', 'Low'] },
      { k: 'grid', l: 'Volume collected (ml) — lateral × position', t: 'emittergrid', laterals: 12, positions: ['Inlet', '1/3', '2/3', 'Distal'] },
      { k: 'remarks', l: 'Remarks (flushing, clogging…)', t: 'textarea' }
    ],
    summary: r => r.grid && r.grid.mean ? `Mean ${r.grid.mean} L/h · EU ${r.grid.eu}% · CV ${r.grid.cv}%` : ''
  },
  {
    key: 'input', label: 'Inputs bought / used', icon: '📦', color: '#455a64', shared: true,
    help: 'Seeds, fertilizer, pesticide, tools. GAP traceability and project costs.',
    fields: [
      { k: 'movement', l: 'Movement', t: 'chips1', o: ['Bought / received', 'Used', 'Disposed'], def: 'Bought / received', req: true },
      { k: 'item', l: 'Item', t: 'text', req: true },
      { k: 'category', l: 'Category', t: 'select', o: ['Seed', 'Fertilizer', 'Pesticide', 'Water', 'Tools / equipment', 'Labour', 'Transport', 'Other'] },
      { k: 'qty', l: 'Quantity', t: 'number' },
      { k: 'unit', l: 'Unit', t: 'text', ph: 'kg, L, bottles…' },
      { k: 'unitCost', l: 'Price per unit (US$)', t: 'number', ph: 'fills in the total for you' },
      { k: 'cost', l: 'Total cost (US$)', t: 'number', autoFrom: ['qty', 'unitCost'] },
      { k: 'supplier', l: 'Supplier', t: 'text' },
      { k: 'batch', l: 'Batch / lot no.', t: 'text' },
      { k: 'expiry', l: 'Expiry date', t: 'date' },
      { k: 'remarks', l: 'Remarks', t: 'textarea' }
    ],
    summary: r => `${r.movement || ''}: ${r.item || ''} ${r.qty ? r.qty + ' ' + (r.unit || '') : ''}${r.cost ? ' · $' + r.cost : ''}`
  },
  {
    // Money spent on services (not farm inputs). Counted in the 💵 Budget page with the inputs bought.
    key: 'expense', label: 'Expense / payment', icon: '💸', color: '#8d6e63', shared: true,
    help: 'Money spent that is not a farm input: labour, transport, repairs, water, fuel, market fees. Seeds, fertilizer and pesticide go in 📦 Inputs.',
    fields: [
      { k: 'category', l: 'Category', t: 'select', o: EXPENSE_CATS, req: true },
      { k: 'item', l: 'What was paid for', t: 'text', req: true, ph: 'e.g. 2 casual workers for weeding' },
      { k: 'qty', l: 'How many (workers, days, trips…)', t: 'number', ph: 'optional' },
      { k: 'unitCost', l: 'Price for each (US$)', t: 'number', ph: 'fills in the amount for you' },
      { k: 'cost', l: 'Amount paid (US$)', t: 'number', req: true, autoFrom: ['qty', 'unitCost'] },
      { k: 'paidTo', l: 'Paid to', t: 'text' },
      { k: 'payment', l: 'Payment method', t: 'chips1', o: ['EVC Plus', 'Cash', 'Bank', 'Other'], def: 'EVC Plus' },
      { k: 'receipt', l: 'Receipt / reference no.', t: 'text' },
      { k: 'remarks', l: 'Remarks', t: 'textarea' }
    ],
    summary: r => `${r.category || ''}: ${r.item || ''}${r.cost !== '' && r.cost != null ? ' · $' + r.cost : ''}`
  },
  {
    // The supervisor's plan for one season; made from the 💵 Budget page, not shown on the record tiles.
    key: 'budget', label: 'Season budget plan', icon: '📋', color: '#33691e', shared: true, supOnly: true,
    help: 'The planned costs and expected harvest for one season. The 💵 Budget page compares it with what was really spent and sold.',
    fields: [
      { k: 'season', l: 'Season name', t: 'text', req: true, ph: 'e.g. Spring 2027 cucumber' },
      { k: 'start', l: 'Season start', t: 'date', req: true },
      { k: 'end', l: 'Season end', t: 'date', req: true },
      ...BUDGET_LINES.map(b => ({ k: b.plan, l: b.planLabel, t: 'number' })),
      { k: 'planTotal', l: 'Total planned costs', t: 'computed', calc: 'planTotal' },
      { k: 'expKg', l: 'Expected harvest sold (kg)', t: 'number' },
      // Three price scenarios for the season: a bad market, a normal one and a good one.
      { k: 'priceLow', l: '📉 Low price — bad market (US$ per kg)', t: 'number', def: PRICE_SCENARIOS[0].def },
      { k: 'expPrice', l: '➖ Middle price — normal market (US$ per kg)', t: 'number', def: PRICE_SCENARIOS[1].def },
      { k: 'priceHigh', l: '📈 High price — good market (US$ per kg)', t: 'number', def: PRICE_SCENARIOS[2].def },
      { k: 'scenarios', l: 'Season forecast: income and profit', t: 'computed', calc: 'planScenarios' },
      { k: 'notes', l: 'Notes', t: 'textarea' }
    ],
    summary: r => `${r.season || ''} · ${r.start || ''} → ${r.end || ''}${r.planTotal && r.planTotal !== '–' ? ' · ' + r.planTotal : ''}`
  },
  {
    key: 'issue', label: 'Problem / Maintenance', icon: '🔧', color: '#6d4c41',
    help: 'Small issues: leaks, broken net, tank, structure, tools. Close it when fixed.',
    fields: [
      { k: 'area', l: 'Area', t: 'chips1', o: ['Drip line / emitters', 'Water tank', 'Net / cover', 'Door / structure', 'Tools / sprayer', 'Electricity / sensor', 'Other'], req: true },
      { k: 'problem', l: 'What is the problem?', t: 'textarea', req: true },
      { k: 'urgency', l: 'Urgency', t: 'chips1', o: ['Low', 'Medium', 'Urgent'], def: 'Medium' },
      { k: 'status', l: 'Status', t: 'chips1', o: ['Open', 'Fixed'], def: 'Open' },
      { k: 'fix', l: 'What was done to fix it', t: 'textarea' },
      { k: 'photo', l: 'Photo', t: 'photo' }
    ],
    summary: r => `${r.status === 'Fixed' ? '✔ Fixed' : '● Open'} · ${r.area || ''} — ${(r.problem || '').slice(0, 50)}`
  },
  {
    key: 'photo', label: 'Photo report', icon: '📷', color: '#283593', shared: true,
    help: 'A photo with a short note: crop progress, a pest or disease, a repair, a visit. Everyone can add notes to it later (📷 Photo report page).',
    fields: [
      { k: 'photo', l: 'Photo', t: 'photo', req: true },
      { k: 'section', l: 'Section', t: 'select', o: PHOTO_SECTIONS, req: true },
      { k: 'stage', l: 'Crop stage', t: 'select', o: STAGES, def: 'auto' },
      { k: 'note', l: 'Note — what does the photo show?', t: 'textarea', req: true, ph: 'e.g. first female flowers on row 3; whitefly under the leaves near the door' }
    ],
    summary: r => `${r.section || ''} — ${(r.note || '').slice(0, 60)}`
  },
  {
    key: 'attendance', label: 'Intern / Staff log', icon: '🧑‍🌾', color: '#3949ab',
    help: 'Who worked, when, and what was completed.',
    fields: [
      { k: 'name', l: 'Name', t: 'text', def: 'user', req: true },
      { k: 'position', l: 'Position', t: 'select', o: ['Intern', 'Coordinator', 'Staff', 'Volunteer'], def: 'Intern' },
      { k: 'session', l: 'Session', t: 'chips1', o: ['Morning', 'Afternoon', 'Full day'] },
      { k: 'arrival', l: 'Arrival time', t: 'time', def: 'now' },
      { k: 'departure', l: 'Departure time', t: 'time' },
      { k: 'tasks', l: 'Tasks completed', t: 'textarea' }
    ],
    summary: r => `${r.name || ''} · ${r.session || ''} ${r.arrival || ''}–${r.departure || ''}`
  },
  {
    key: 'visitor', label: 'Visitor log', icon: '🪪', color: '#00838f',
    help: 'GAP biosecurity: every visitor, why they came and whether they were briefed.',
    fields: [
      { k: 'visitor', l: 'Name of visitor(s)', t: 'text', req: true },
      { k: 'organisation', l: 'Organisation', t: 'text' },
      { k: 'purpose', l: 'Purpose of visit', t: 'text' },
      { k: 'arrival', l: 'Arrival time', t: 'time', def: 'now' },
      { k: 'departure', l: 'Departure time', t: 'time' },
      { k: 'briefed', l: 'Hygiene rules explained / feet & hands cleaned', t: 'yesno', def: 'Yes' },
      { k: 'phone', l: 'Phone (optional)', t: 'text' }
    ],
    summary: r => `${r.visitor || ''} — ${r.purpose || ''}`
  },
  {
    key: 'note', label: 'General note', icon: '📝', color: '#757575',
    help: 'Anything else worth remembering.',
    fields: [
      { k: 'title', l: 'Title', t: 'text', req: true },
      { k: 'text', l: 'Note', t: 'textarea' },
      { k: 'photo', l: 'Photo', t: 'photo' }
    ],
    summary: r => r.title || ''
  },
  {
    key: 'topic', label: 'Reading topic', icon: '📚', color: '#4e342e', shared: true, supOnly: true,
    help: 'A short text for the team\'s 📚 Reading corner: a guideline, a manual summary, a lesson learned.',
    fields: [
      { k: 'title', l: 'Title', t: 'text', req: true },
      { k: 'text', l: 'Text', t: 'textarea', req: true, ph: 'Short points are easiest to read on a phone.' },
      { k: 'source', l: 'Source / link', t: 'text', ph: 'e.g. FAO manual, page 12, or a web link' }
    ],
    summary: r => r.title || ''
  },
  {
    key: 'mprice', label: 'Market price', icon: '🏷️', color: '#00838f', shared: true,
    help: 'A price you saw or asked at a market (or got for our own produce). Log it every week so the team can see the trend.',
    fields: [
      { k: 'crop', l: 'Crop', t: 'select', o: MARKET_CROPS, req: true },
      { k: 'market', l: 'Market', t: 'select', o: MARKET_PLACES, req: true },
      { k: 'price', l: 'Price', t: 'number', req: true, step: '0.01', min: 0 },
      { k: 'currency', l: 'Currency', t: 'select', o: ['USD', 'SOS'], def: 'USD', req: true },
      { k: 'unit', l: 'Per', t: 'select', o: ['kg', 'box / carton', 'piece', 'sack'], def: 'kg', req: true },
      { k: 'pricetype', l: 'Price type', t: 'select', o: ['Retail (shop / market stall)', 'Wholesale (trader)', 'Farm gate (what we got)'], def: 'Retail (shop / market stall)' },
      { k: 'note', l: 'Note', t: 'text', ph: 'e.g. quality, size, very few cucumbers in the market' }
    ],
    summary: r => `${r.crop || ''} — ${r.price ?? ''} ${r.currency || ''}/${r.unit || 'kg'} at ${r.market || ''}`
  },
  {
    key: 'resource', label: 'Resource / training link', icon: '🎓', color: '#5e35b1', shared: true, supOnly: true,
    help: 'A manual, training, video or paper for the team\'s 🎓 Resources page.',
    fields: [
      { k: 'title', l: 'Title', t: 'text', req: true },
      { k: 'kind', l: 'Kind', t: 'select', o: ['Training material', 'Published paper', 'Manual / guideline', 'Video', 'Other'], req: true },
      { k: 'url', l: 'Link (web address)', t: 'text', ph: 'https://…' },
      { k: 'note', l: 'What it is about', t: 'textarea' }
    ],
    summary: r => (r.title || '') + (r.kind ? ' — ' + r.kind : '')
  },
  {
    key: 'company', label: 'Agri company', icon: '🏢', color: '#00695c', shared: true, supOnly: true,
    help: 'A supplier, buyer or service in Mogadishu for the team\'s 🏢 Agri companies list.',
    fields: [
      { k: 'name', l: 'Company name', t: 'text', req: true },
      { k: 'cat', l: 'Type', t: 'select', o: ['Fertilizer & farm inputs', 'Seeds & seedlings', 'Greenhouses & irrigation', 'Solar pumps & energy', 'Tractors & machinery', 'Veterinary & animal feed', 'Buyers & produce market', 'Research, testing & training', 'Government & rules', 'Markets'], req: true },
      { k: 'offers', l: 'What they sell or do', t: 'textarea' },
      { k: 'address', l: 'Address / district', t: 'text', ph: 'e.g. KM4, Hodan' },
      { k: 'phone', l: 'Phone', t: 'text', ph: '+252 61 …' },
      { k: 'whatsapp', l: 'WhatsApp (if different)', t: 'text' },
      { k: 'email', l: 'E-mail', t: 'text' },
      { k: 'website', l: 'Website or Facebook link', t: 'text' },
      { k: 'note', l: 'Our experience / note', t: 'textarea', ph: 'e.g. good drip tape, delivered in 2 days, prices Dec 2026' }
    ],
    summary: r => (r.name || '') + (r.cat ? ' — ' + r.cat : '')
  }
];

const TYPE_BY_KEY = Object.fromEntries(RECORD_TYPES.map(t => [t.key, t]));

/* Task categories link a scheduled task to the form that records it. */
const TASK_CATEGORIES = [
  { key: 'irrigation', label: 'Irrigation', record: 'irrigation' },
  { key: 'fertigation', label: 'Fertigation', record: 'fertilizer', prefill: { method: 'Fertigation' } },
  { key: 'foliar', label: 'Foliar feeding', record: 'fertilizer', prefill: { method: 'Foliar' } },
  { key: 'spray', label: 'Pesticide spray', record: 'spray' },
  { key: 'scouting', label: 'Scouting / plant health', record: 'health' },
  { key: 'pruning', label: 'Pruning / weeding', record: 'cropwork' },
  { key: 'hygiene', label: 'Hygiene & GAP check', record: 'cropwork', prefill: { activities: ['Waste removal (GAP)'] } },
  { key: 'harvest', label: 'Harvest', record: 'harvest' },
  { key: 'climate', label: 'Climate reading', record: 'climate' },
  { key: 'germination', label: 'Germination check', record: 'germination' },
  { key: 'emitter', label: 'Emitter check', record: 'emitter' },
  { key: 'other', label: 'Other', record: 'note' }
];
const TASK_CAT_BY_KEY = Object.fromEntries(TASK_CATEGORIES.map(c => [c.key, c]));

/* Season template, taken from the Greenhouse A Spring 2026 plans (activities, irrigation,
   fertigation / foliar / pesticide, harvesting, pruning & weeding). Offsets are days after
   the start date the user picks.
   stages: true = irrigation follows the crop stage: one task per stage, minutes = the peak minutes
   (30/15/30, used at flowering & fruiting) × Kc of the stage ÷ Kc of fruiting. */
const SEASON_TEMPLATE = [
  { title: 'Irrigation — morning', cat: 'irrigation', session: 'morning', time: '07:00', start: 0, repeat: 'daily', days: 120, stages: true, instructions: 'Make sure all tanks are filled. Check for leaks, overwatering and wilting.', prefill: { session: 'Morning', minutes: 30 } },
  { title: 'Irrigation — noon', cat: 'irrigation', session: 'noon', time: '12:00', start: 0, repeat: 'daily', days: 120, stages: true, instructions: 'Check for leaks and wilting.', prefill: { session: 'Noon', minutes: 15 } },
  { title: 'Irrigation — afternoon', cat: 'irrigation', session: 'afternoon', time: '16:00', start: 0, repeat: 'daily', days: 120, stages: true, instructions: 'Refill tanks for tomorrow morning.', prefill: { session: 'Afternoon', minutes: 30 } },
  { title: 'Climate reading', cat: 'climate', session: 'morning', time: '07:15', start: 0, repeat: 'daily', days: 120, instructions: 'Read temperature AND humidity together in each session (morning, noon, afternoon) — the app shows the VPD. Fill the morning values now and add noon and afternoon with ✏️ Edit. Also min/max, rain, wind, sunlight hours.' },
  { title: 'Hygiene & GAP check', cat: 'hygiene', session: 'morning', time: '07:30', start: 0, repeat: 'daily', days: 120, instructions: 'Zero waste: no inert materials inside or around the greenhouse. Footbath and hand-washing station ready.' },
  { title: 'Germination count', cat: 'germination', session: 'morning', time: '08:00', start: 5, repeat: 'everyN', n: 2, days: 10, instructions: 'Count germinated seeds per row and drip line. Mark gaps for re-sowing.' },
  { title: 'Emitter check — at installation', cat: 'emitter', session: 'morning', time: '08:00', start: 0, repeat: 'none', instructions: 'Timed catch test on the same 48 emitters (12 laterals × inlet, 1/3, 2/3, distal).' },
  { title: 'Emitter check — mid-season', cat: 'emitter', session: 'morning', time: '08:00', start: 50, repeat: 'none', instructions: 'Repeat the catch test on the same emitters. Flush laterals if distal emitters are low.' },
  { title: 'Emitter check — end of season', cat: 'emitter', session: 'morning', time: '08:00', start: 100, repeat: 'none', instructions: 'Final catch test on the same emitters.' },
  { title: 'Scouting — pests & diseases', cat: 'scouting', session: 'morning', time: '08:15', start: 7, repeat: 'weekly', weekdays: [1, 4], days: 113, instructions: 'Walk all rows. Check under leaves for whitefly, aphids, mites. Record what you see, even if healthy.' },
  { title: 'Staking, pruning & weeding', cat: 'pruning', session: 'morning', time: '07:30', start: 14, repeat: 'weekly', weekdays: [6], days: 106, instructions: 'Remove side shoots, old/yellow/diseased leaves, tendrils; lower vines; hand weeding, hoeing and edge weeding. Two interns.' },
  { title: 'Fertigation — 15-30-15', cat: 'fertigation', session: 'morning', time: '07:15', start: 21, repeat: 'everyN', n: 4, days: 80, instructions: 'Apply 3 kg of 15-30-15 diluted in 200 L of water. Two interns. Protective clothing is a must.', prefill: { method: 'Fertigation', product: '15-30-15 (NPK)', amount: 3, unit: 'kg', water: 200 } },
  { title: 'Foliar feeding', cat: 'foliar', session: 'afternoon', time: '16:30', start: 25, repeat: 'everyN', n: 4, days: 60, instructions: '40 ml per 16 L tank (Photas, Aminogen, D3 Funa-Ca). 2 tanks, 1 tank per 3 rows. Spray ABOVE the leaves. Pre-charge tanks.', prefill: { method: 'Foliar', amount: 40, unit: 'ml', tanks: 2, water: 32 } },
  { title: 'Pesticide spray (only if scouting shows need)', cat: 'spray', session: 'afternoon', time: '16:30', start: 28, repeat: 'weekly', weekdays: [2], days: 70, instructions: '10 ml per 16 L tank, 2 tanks (1 per 3 rows). Spray BENEATH the leaves. Check the PHI before the next harvest. Protective clothing is a must.', prefill: { rate: 10, tanks: 2, placement: 'Beneath leaves' } },
  { title: 'Harvest', cat: 'harvest', session: 'morning', time: '07:00', start: 45, repeat: 'everyN', n: 4, days: 70, instructions: 'Harvest fruits of 10–20 cm. Remove old, damaged and misshaped fruit. Check the spray PHI first. Two interns.' }
];
