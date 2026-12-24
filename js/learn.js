/* Reading corner and pest & disease guide (works offline).
   Short summaries written for the SNU greenhouse team, in our own words, from the sources named under
   each topic. They are training notes, not product labels: always follow the label of an approved
   product and the supervisor. To add or change a topic, edit the lists below (keep the quotes and commas),
   or add a "📚 Reading topic" record in the app (supervisors). */

/* ---------- PEST & DISEASE GUIDE ---------- */
// sym: what the intern sees (used for the "What do you see?" filter). issue: the matching choice in the
// Plant health form, so "Record this" fills it in.
const SYMPTOMS = [
  { key: 'white', label: 'White powder on leaves' },
  { key: 'yellowspots', label: 'Yellow / angular spots' },
  { key: 'dots', label: 'Tiny pale dots, webbing' },
  { key: 'silver', label: 'Silver streaks, scars' },
  { key: 'tunnels', label: 'Winding tunnels in leaves' },
  { key: 'insects', label: 'Small insects / sticky leaves' },
  { key: 'curl', label: 'Curled or mottled young leaves' },
  { key: 'wilt', label: 'Wilting plant' },
  { key: 'stem', label: 'Rotting or cracked stem' },
  { key: 'roots', label: 'Swollen roots (galls)' },
  { key: 'seedling', label: 'Seedlings fall over' },
  { key: 'fruit', label: 'Fruit problem' },
  { key: 'pale', label: 'Pale / yellow leaves (no spots)' }
];

const PESTS = [
  { key: 'powdery', icon: '🍄', name: 'Powdery mildew', kind: 'Disease (fungus)', sym: ['white'], issue: 'Powdery / downy mildew',
    look: 'White, flour-like spots on the upper side of older leaves that spread and join; the powder rubs off. Leaves turn yellow, then brown and dry.',
    why: 'Warm days with dry air in the day and humid nights; crowded plants; weak air movement. Spores travel in the air.',
    prevent: 'Tolerant varieties (many greenhouse hybrids are), good spacing and pruning for air flow, remove old lower leaves, avoid too much nitrogen.',
    act: 'Scout twice a week under good light. Remove badly infected leaves into a bag (do not leave them on the floor). Start control early — at the first spots. Approved options are often sulfur-based or potassium-bicarbonate products, or other approved fungicides; rotate fungicide groups (FRAC) and respect the PHI.' },
  { key: 'downy', icon: '🍂', name: 'Downy mildew', kind: 'Disease (water mould)', sym: ['yellowspots'], issue: 'Powdery / downy mildew',
    look: 'Pale-yellow spots on the upper leaf limited by the veins, so they look square or angular; grey-purple fuzz on the underside in the morning. Spots turn brown; leaves die fast.',
    why: 'Leaves that stay wet (dew, drips, condensation) and high humidity, especially cool nights. It can destroy a crop in days.',
    prevent: 'Keep leaves dry: drip irrigation only, irrigate in the morning, ventilate early to remove humid air, fix roof drips, do not crowd plants.',
    act: 'Check under the leaves early in the morning after humid nights. At the first spots tell the supervisor at once: remove infected leaves, improve ventilation, and spray an approved product for downy mildew (it needs different products than powdery mildew). Rotate groups; respect the PHI.' },
  { key: 'whitefly', icon: '🦟', name: 'Whitefly', kind: 'Insect', sym: ['insects', 'curl', 'pale'], issue: 'Whitefly',
    look: 'Tiny white flying insects under the leaves that fly up when you touch the plant; sticky honeydew and black sooty mould; yellowing. They can carry viruses.',
    why: 'Come in through gaps and doors and on new plants; multiply fast in heat.',
    prevent: 'Keep the insect net closed and repaired, double door, weed-free surroundings, check new seedlings, yellow sticky traps (1 per 20–50 m²) to see them early.',
    act: 'Count adults on traps and under leaves weekly. Remove heavily infested lower leaves. Where possible use biological control (e.g. Encarsia, Eretmocerus) or soft products (insecticidal soap, neem/plant oils) on the underside; chemical products only as approved, rotating groups (IRAC).' },
  { key: 'aphids', icon: '🐜', name: 'Aphids', kind: 'Insect', sym: ['insects', 'curl'], issue: 'Aphids',
    look: 'Groups of small soft green or black insects on young shoots, flowers and under leaves; curled leaves, sticky honeydew, ants. They spread viruses.',
    why: 'Fly in through openings; increase fast; too much nitrogen makes soft growth they like.',
    prevent: 'Net and doors closed, remove weeds, balanced fertilizer, check tips of plants weekly.',
    act: 'Squash small colonies or cut off infested tips. Biological control (ladybirds, lacewings, parasitic wasps) where available; insecticidal soap or approved products on the colonies; rotate groups.' },
  { key: 'thrips', icon: '🪲', name: 'Thrips', kind: 'Insect', sym: ['silver', 'curl', 'fruit'], issue: 'Thrips',
    look: 'Very small thin insects (1 mm) in flowers and under leaves; silver-grey scars with black dots (droppings); twisted young leaves; scarred, curved fruit.',
    why: 'Enter through the net if the mesh is too coarse, on clothes and plants; like hot, dry conditions.',
    prevent: 'Fine insect net, blue sticky traps, remove weeds and old crop debris, keep the floor clean.',
    act: 'Tap flowers over white paper to count them. Predatory mites (e.g. Amblyseius) are widely used in greenhouses; approved products only, sprayed where thrips hide (flowers, under leaves); rotate groups.' },
  { key: 'mites', icon: '🕷️', name: 'Spider mites', kind: 'Mite', sym: ['dots', 'pale'], issue: 'Spider mites',
    look: 'Fine pale speckles on the leaf; leaves turn bronze or yellow; fine webbing; tiny moving dots under the leaf (use a hand lens).',
    why: 'Hot, dry, dusty conditions — common in Mogadishu heat, especially near the sides and paths.',
    prevent: 'Avoid water stress, keep paths damp to lower dust, remove weeds, check hot spots weekly.',
    act: 'Remove badly affected leaves. Predatory mites (Phytoseiulus) work well in greenhouses. If a spray is approved, use a miticide and cover the underside; mites quickly resist the same product — rotate.' },
  { key: 'leafminer', icon: '🐛', name: 'Leaf miner', kind: 'Insect (fly larva)', sym: ['tunnels'], issue: 'Leaf miner',
    look: 'White winding tunnels inside the leaf; small pale dots from adult flies feeding.',
    why: 'Small flies lay eggs in leaves; come in through openings.',
    prevent: 'Net and doors, yellow sticky traps, remove mined leaves early.',
    act: 'Pick and bag mined leaves. Parasitic wasps (Diglyphus) control them naturally — avoid broad sprays that kill them. Approved products only if damage is high.' },
  { key: 'damping', icon: '🌱', name: 'Damping-off', kind: 'Disease (soil fungi)', sym: ['seedling'], issue: 'Wilting',
    look: 'Seeds rot before coming up, or young seedlings fall over with a thin, dark, wet stem at soil level.',
    why: 'Wet, cold or compacted soil, deep sowing, dirty trays and old soil.',
    prevent: 'Clean trays, fresh well-drained substrate, do not overwater seedlings, good air movement.',
    act: 'Remove dead seedlings and the soil around them, let the surface dry between waterings, re-sow in clean substrate. Record the germination check.' },
  { key: 'wilt', icon: '🥀', name: 'Fusarium / root rot wilt', kind: 'Disease (soil fungi)', sym: ['wilt', 'stem'], issue: 'Wilting',
    look: 'Plants wilt in the heat of the day and recover at night at first, then die; brown streaks inside the lower stem when cut; rotten brown roots.',
    why: 'Soil-borne fungi that build up when cucumbers are grown in the same soil again and again; waterlogging and root damage help them.',
    prevent: 'Healthy seedlings, good drainage, do not overwater, crop rotation or soil solarisation between crops, resistant or grafted plants, clean tools.',
    act: 'Cut a wilted stem to check for brown streaks. Remove and bag dead plants with their roots. Check that irrigation is not too much (feel the soil). Tell the supervisor: soil treatment between crops may be needed.' },
  { key: 'nematodes', icon: '🪱', name: 'Root-knot nematodes', kind: 'Microscopic worms', sym: ['roots', 'wilt', 'pale'], issue: 'Stunted growth',
    look: 'Poor growth and wilting in patches; on the roots, round swellings (galls) that cannot be rubbed off.',
    why: 'Very common in warm sandy soils; spread with soil on tools, shoes and seedlings.',
    prevent: 'Clean shoes and tools (footbath), clean seedlings, solarise the soil between crops, add organic matter.',
    act: 'Dig up a weak plant and look at the roots. Record the area affected. The supervisor decides on soil treatment between crops.' },
  { key: 'gummy', icon: '🩹', name: 'Gummy stem blight', kind: 'Disease (fungus)', sym: ['stem', 'yellowspots', 'fruit'], issue: 'Leaf spots',
    look: 'Cracked stems near the base or at pruning wounds with drops of amber gum; brown leaf spots, often from the leaf edge; black rot on fruit ends.',
    why: 'Wet plants and high humidity; enters through wounds from pruning.',
    prevent: 'Prune in dry weather with a clean, disinfected knife, cut close to the stem, keep leaves dry, ventilate.',
    act: 'Remove infected leaves and fruit; scrape and dry stem lesions if the supervisor advises; approved fungicides only.' },
  { key: 'angular', icon: '💧', name: 'Angular leaf spot', kind: 'Disease (bacteria)', sym: ['yellowspots'], issue: 'Leaf spots',
    look: 'Small water-soaked spots limited by veins (angular), later brown and dry; the centres may fall out, leaving holes. Milky drops under the leaf when humid.',
    why: 'Bacteria spread by water splash, wet hands and tools, and infected seed.',
    prevent: 'Clean seed, drip irrigation, do not work in the crop when leaves are wet, clean hands and tools.',
    act: 'Remove infected leaves, stop overhead water, disinfect tools; copper-based products only if approved. (Downy mildew looks similar but has grey fuzz underneath.)' },
  { key: 'virus', icon: '🧬', name: 'Virus (mosaic)', kind: 'Disease (virus)', sym: ['curl', 'fruit'], issue: 'Other',
    look: 'Light- and dark-green mosaic or yellow patches on young leaves, crinkled or narrow leaves, stunted plants, mottled or warty fruit.',
    why: 'Carried by aphids, whiteflies or thrips; some (like CGMMV) spread on hands, tools and seed.',
    prevent: 'Control the insects that carry viruses, clean seed, wash hands and tools, remove weeds.',
    act: 'There is no cure. Mark suspected plants, take a photo, tell the supervisor; infected plants are usually removed and bagged at once.' },
  { key: 'bitter', icon: '😖', name: 'Bitter or misshapen fruit', kind: 'Growing problem', sym: ['fruit'], issue: 'Misshaped fruit',
    look: 'Bitter taste (mostly near the stem end); curved, hooked, narrow-necked or short fruit.',
    why: 'Heat and water stress (bitterness compounds increase), uneven watering, too many fruits on one plant, weak plants, nutrient shortage, insect damage (thrips).',
    prevent: 'Steady irrigation by the crop stage, shade and ventilation on hot days, remove early fruits on the first nodes, prune to keep a balance between leaves and fruit, feed potassium in fruiting.',
    act: 'Remove misshapen fruit early (they take energy from good ones). Check irrigation records and the Today water advice; tell the supervisor if many fruits are affected.' },
  { key: 'blossomend', icon: '🥒', name: 'Fruit tip rot / yellow tips', kind: 'Growing problem', sym: ['fruit', 'pale'], issue: 'Fruit rot',
    look: 'Fruit tips that shrivel, turn yellow or rot; young fruits that abort (yellow and fall).',
    why: 'Too many fruits for the plant, heat stress, water stress, calcium not reaching the fruit, poor light.',
    prevent: 'Even irrigation, calcium in the fertigation, thinning fruit when the plant is overloaded, shade in extreme heat.',
    act: 'Remove aborted fruit; thin fruit on weak plants; check watering and fertilizer records.' },
  { key: 'hunger', icon: '🧪', name: 'Nutrient shortage', kind: 'Growing problem', sym: ['pale'], issue: 'Yellow leaves',
    look: 'Pale older leaves (nitrogen); yellow between the veins of older leaves (magnesium); brown dry leaf edges (potassium); yellow young leaves with green veins (iron); cupped, burnt young leaf edges (calcium).',
    why: 'Too little fertilizer for the stage, wrong pH, too much water washing nutrients away, or salt build-up.',
    prevent: 'Follow the fertilizer guide for the crop stage; check pH and EC of the drip water if possible.',
    act: 'Record Plant health with a photo; the supervisor adjusts the fertigation. See the 🧪 Fertilizer guide.' }
];
const PEST_BY_KEY = Object.fromEntries(PESTS.map(p => [p.key, p]));

/* ---------- READING CORNER ---------- */
const LEARN = [
  { key: 'facts', icon: '🥒', title: 'Cucumber at a glance', tags: 'facts',
    body: `<ul>
      <li><b>Plant:</b> <i>Cucumis sativus</i>, the gourd family (with melon, watermelon, pumpkin). It first came from South Asia and has been grown for more than 3,000 years.</li>
      <li><b>Food:</b> about 95% water and very low in calories; some vitamin K, vitamin C and potassium. Eaten fresh, so <b>hygiene at harvest matters</b> (GAP).</li>
      <li><b>Greenhouse types</b> are usually <b>parthenocarpic</b> (fruit grows without pollination — seedless, no bees needed) and <b>gynoecious</b> (almost only female flowers).</li>
      <li><b>Temperature:</b> seeds germinate best at 25–30 °C; plants grow best at about 24–28 °C by day and 18–20 °C at night. Above about 35 °C flowers and young fruit drop and fruit gets bitter or bent; below about 12 °C growth stops.</li>
      <li><b>Air humidity:</b> about 60–80% is good. Leaves that stay wet invite downy mildew.</li>
      <li><b>Soil:</b> loose, well-drained, rich in organic matter; pH about 6.0–6.8.</li>
      <li><b>Speed:</b> first harvest about 35–50 days after sowing in warm weather; a fruit can go from flower to harvest size in about 10–14 days, so <b>harvest every 1–2 days</b> in peak season.</li>
      <li><b>Water:</b> a fruiting crop in our heat can use about 4–5 litres per m² per day — see the 💧 advice on Today.</li>
      <li><b>Yield:</b> well-managed greenhouse cucumber in soil can give 120–150 tonnes per hectare per season (about 2.9–3.6 t from one 240 m² greenhouse).</li>
      <li><b>Storage:</b> 10–12 °C and high humidity keeps fruit 1–2 weeks. Below 10 °C fruit gets pitted (chilling injury). Keep away from bananas and tomatoes (ethylene makes cucumbers yellow).</li></ul>`,
    src: 'FAO (2013) Good Agricultural Practices for greenhouse vegetable crops; OMAFRA, Growing greenhouse vegetables in Ontario; university extension guides.' },
  { key: 'stages', icon: '📈', title: 'Growth stages and what to do in each', tags: 'crop',
    body: `<table class="data"><tr><th>Stage</th><th>Days</th><th>Key work</th></tr>
      <tr><td>🌱 Sowing & germination</td><td>0–9</td><td>Moist, warm, not wet; check germination (record it); protect seedlings from insects.</td></tr>
      <tr><td>🌿 Vegetative</td><td>10–30</td><td>Small, frequent watering; train plants up the string; remove side shoots and flowers on the first 4–6 nodes so roots and leaves grow first.</td></tr>
      <tr><td>🌼 Flowering</td><td>30–45</td><td>Medium watering; keep training and pruning; scout twice a week; start potassium-rich feeding.</td></tr>
      <tr><td>🥒 Flowering & fruiting</td><td>45+</td><td>Highest water and potassium; harvest every 1–2 days; remove old yellow lower leaves; watch the PHI before harvest.</td></tr></table>
      <p>The app works out the stage from the sowing date that the supervisor sets in ⚙️ Farm settings.</p>`,
    src: 'SNU greenhouse crop plan; FAO-56 crop stages for cucumber.' },
  { key: 'pruning', icon: '✂️', title: 'Training and pruning (single stem)', tags: 'crop',
    body: `<ol>
      <li>Twist the plant gently around its string every 2–3 days (always the same direction).</li>
      <li><b>First 4–6 nodes:</b> remove all side shoots, flowers and small fruits — a strong plant first, fruit later.</li>
      <li><b>Higher up:</b> keep one fruit per leaf node on the main stem; remove side shoots early, when they are small (smaller wounds, less disease).</li>
      <li>When the plant reaches the top wire, let it hang down over the wire (umbrella) or lower it (high-wire system), as the supervisor decides.</li>
      <li>Remove old yellow leaves at the bottom (2–3 at a time) for air flow — never more than about a third of the leaves.</li>
      <li>Use a clean, sharp knife or snips; dip in disinfectant between rows, prune when plants are dry, and take all cut material out of the greenhouse.</li></ol>`,
    src: 'OMAFRA greenhouse cucumber production; extension pruning guides.' },
  { key: 'irrigation', icon: '💧', title: 'Drip irrigation — doing it right', tags: 'water',
    body: `<ul>
      <li>Our drip emitters give on average about <b>1.56 L per hour</b> each (measured in the SNU greenhouses, 2026). Blocked or uneven emitters mean some plants get too little.</li>
      <li>The crop needs more water as it grows: <b>small</b> (vegetative), <b>medium</b> (flowering), <b>highest</b> (fruiting). The app's 💧 advice uses the day's weather (ET₀) × the crop stage (Kc).</li>
      <li>Split the water into the three sessions (more in the morning and afternoon, short at noon); avoid evening watering that leaves the soil wet all night.</li>
      <li>Feel the soil 5–10 cm deep before watering: moist like a squeezed sponge = good; wet and shiny = too much; dry and crumbly = too little.</li>
      <li>Clean filters weekly, flush lines, and do the 🚿 emitter check regularly.</li>
      <li>Record every session (minutes, litres): it proves GAP water use and helps the supervisor adjust.</li></ul>`,
    src: 'SNU drip-irrigation paper (2026); FAO Irrigation and Drainage Paper 56 (crop evapotranspiration).' },
  { key: 'ipm', icon: '🐞', title: 'Integrated pest management (IPM) in 6 steps', tags: 'pests',
    body: `<ol>
      <li><b>Keep them out:</b> closed net, double door, footbath, clean seedlings, no weeds around the greenhouse.</li>
      <li><b>Look every week:</b> walk a zig-zag route, check 20 plants per greenhouse (top, middle, bottom leaves, both sides), and read the yellow/blue sticky traps.</li>
      <li><b>Know what you see:</b> use the 🐛 Pest & disease guide or the AI helper; record it with a photo.</li>
      <li><b>Act early, gently first:</b> remove infected leaves, fix humidity and watering, use biological control where possible.</li>
      <li><b>Spray only when needed</b>, only approved products, the right dose, protective clothing, and rotate product groups (IRAC for insects, FRAC for fungi) so pests do not become resistant.</li>
      <li><b>Write it down</b> (spray register, PHI) and check a few days later whether it worked.</li></ol>`,
    src: 'FAO IPM principles; UC IPM Pest Management Guidelines: Cucurbits; IRAC and FRAC.' },
  { key: 'spray', icon: '🛡️', title: 'Safe spraying and the waiting period (PHI)', tags: 'safety',
    body: `<ul>
      <li>Only products on the farm's approved list, for that crop and that pest. Read the label: dose, protective clothing, re-entry time and <b>PHI</b> (days between spraying and harvest).</li>
      <li>Wear gloves, mask, glasses, boots and long clothing; mix outside the greenhouse; never eat, drink or smoke while spraying.</li>
      <li>Spray early morning or late afternoon, not in wind, not in the heat of noon.</li>
      <li>Put up a warning sign; nobody enters until the re-entry time has passed.</li>
      <li>Record every spray at once (🛡️ form) — the app then warns everyone not to harvest before the PHI ends.</li>
      <li>Rinse empty containers three times, puncture them and keep them in the locked store until collected; never reuse them.</li>
      <li>Wash hands, face and clothes after spraying. Report any headache, dizziness or skin problem at once.</li></ul>`,
    src: 'GLOBALG.A.P. Integrated Farm Assurance (plant protection); FAO International Code of Conduct on Pesticide Management.' },
  { key: 'gap', icon: '✅', title: 'GAP in one page', tags: 'gap',
    body: `<p><b>Good Agricultural Practices</b> mean safe food, safe workers, care for the environment — and <b>records that prove it</b>. The main points for us:</p>
      <ul>
        <li><b>Traceability:</b> every harvest can be traced to its greenhouse, date and the inputs used (this app).</li>
        <li><b>Plant protection:</b> approved products, trained people, spray register, PHI respected.</li>
        <li><b>Fertilizer:</b> records of what, how much, when; stored apart from food and pesticides.</li>
        <li><b>Water:</b> clean source, irrigation records, no waste.</li>
        <li><b>Hygiene:</b> hand washing, clean harvest crates and tools, toilets nearby, no animals in the greenhouse, sick workers do not handle produce.</li>
        <li><b>Worker safety:</b> training, protective clothing, first-aid kit, emergency numbers.</li>
        <li><b>Visitors:</b> logged and briefed (🪪 Visitor log).</li>
        <li><b>Waste:</b> plant waste removed, chemical containers stored safely.</li>
        <li><b>Self-check:</b> the supervisor checks the records every month.</li></ul>`,
    src: 'GLOBALG.A.P. IFA standard (summary); FAO (2013) GAP for greenhouse vegetable crops.' },
  { key: 'harvest', icon: '🧺', title: 'Harvest and after harvest', tags: 'harvest',
    body: `<ul>
      <li>Check the Today screen: <b>no harvest during a spray waiting period (PHI)</b>.</li>
      <li>Harvest in the cool morning. Cut (do not pull) with a clean knife, leaving a short stalk.</li>
      <li>Pick at the right size for the market, every 1–2 days — oversized fruit slows the plant.</li>
      <li>Clean hands and crates; crates never on the bare soil; keep fruit in the shade.</li>
      <li>Handle gently: bruises and scratches spoil fast. Sort out damaged, bent and yellow fruit.</li>
      <li>Store cool (10–12 °C if possible), never below 10 °C, away from bananas and tomatoes.</li>
      <li>Record weight and grade (🥒 Harvest) and where it went (💰 Sale).</li></ul>`,
    src: 'Postharvest handling guides (UC Davis Postharvest Center); GLOBALG.A.P. harvest hygiene.' },
  { key: 'climate', icon: '🌡️', title: 'Greenhouse climate in hot weather', tags: 'climate',
    body: `<ul>
      <li>The greenhouse is often several degrees hotter than outside. Open side nets and vents early on hot days.</li>
      <li>Shade nets (30–50%) lower heat and light stress in the hottest months.</li>
      <li>Wet the paths on very hot, dry days to cool the air and keep spider mites down — but keep the leaves dry.</li>
      <li><b>VPD</b> (the app shows it with each climate reading) tells how "thirsty" the air is: about 0.5–1.2 kPa is comfortable for cucumber; higher = dry and stressful, lower = too humid (disease).</li>
      <li>Early morning ventilation removes the humid night air — the best protection against downy mildew.</li></ul>`,
    src: 'FAO (2013) GAP for greenhouse vegetable crops (climate control chapter).' },
  { key: 'hygiene', icon: '🧼', title: 'Hygiene and biosecurity', tags: 'gap',
    body: `<ul>
      <li>Footbath at the door; refresh it as instructed.</li>
      <li>Wash hands before work and after the toilet; clean tools and crates.</li>
      <li>Work in healthy greenhouses first and in problem areas last.</li>
      <li>Remove plant waste daily, far from the greenhouse; never leave cut leaves on the floor.</li>
      <li>Keep the net and doors closed; repair holes the same day (🔧 Problem record).</li>
      <li>Weeds around the greenhouse host pests and viruses — keep a clean strip.</li>
      <li>Visitors: log them, explain the rules, and keep them out of greenhouses with problems.</li></ul>`,
    src: 'GLOBALG.A.P. hygiene requirements; greenhouse biosecurity guides.' },
  { key: 'records', icon: '📒', title: 'Why we keep records', tags: 'gap',
    body: `<ul>
      <li><b>Proof for GAP:</b> auditors and buyers ask "what was sprayed, when, by whom?" — the records answer.</li>
      <li><b>Better decisions:</b> comparing water, fertilizer and harvest shows what works.</li>
      <li><b>Money:</b> expenses and sales give the real cost per kilo and the profit (💵 Budget).</li>
      <li><b>Learning:</b> photos and notes build a picture book of our own farm — problems and their fixes.</li>
      <li>Rule: <b>record it on the same day</b>, honestly, with your own login.</li></ul>`,
    src: 'SNU farm record book; GAP record-keeping requirements.' }
];
