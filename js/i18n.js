/* SNU Greenhouse Farm Records — language (English / Somali).

   The app is written in English. When Somali is chosen, every text shown on the screen is looked up
   in SO (below) and replaced. Saved records, the Google Sheet and the CSV exports stay in English,
   so the data is the same whichever language each person uses.

   TO CHANGE OR ADD A SOMALI WORD: find the English text in SO and change the Somali text after the colon.
   Keep the English text exactly as the app shows it (emoji at the start may be left out).
   Text that is not in the list stays in English. */

const I18N = {
  lang: localStorage.getItem('lang') === 'so' ? 'so' : 'en',
  get locale() { return this.lang === 'so' ? 'so-SO' : undefined; },
  set(l) { localStorage.setItem('lang', l === 'so' ? 'so' : 'en'); location.reload(); }
};

const SO = {
  /* ---- top bar, navigation ---- */
  'Today': 'Maanta', 'Records': 'Diiwaannada', 'Record': 'Diiwaangeli', 'Tasks': 'Hawlaha', 'Reports': 'Warbixinnada', 'Guide': 'Hagaha',
  'Settings': 'Dejinta', 'Back': 'Dib u noqo', 'Forward': 'Hore u soco', 'Home': 'Bogga hore', 'Sync now': 'Hadda cusboonaysii',
  'SNU Greenhouse': 'SNU Greenhouse', 'Farm Records': 'Diiwaanka Beerta', 'Main': 'Muhiim',
  '✔ Synced': '✔ Waa la cusboonaysiiyay', 'Offline': 'Internet ma jiro', '🔒 Not logged in': '🔒 Lama galin', '⟳ Syncing…': '⟳ Waa la cusboonaysiinayaa…',
  'Loading…': 'Waa la soo rarayaa…',
  /* ---- login ---- */
  'SNU Greenhouse Records': 'Diiwaanka Greenhouse-ka SNU',
  'You need internet to log in the first time; after that the app works offline.': 'Markii ugu horreysay internet ayaad u baahan tahay si aad u gasho; kadib app-ku wuxuu shaqeeyaa internet la\'aan.',
  'Log in as': 'U gal sidii', 'Intern': 'Tababarte', 'Supervisor': 'Kormeere', 'Username': 'Magaca isticmaalaha', 'Password': 'Furaha sirta',
  'Log in': 'Gal', 'Logging in…': 'Waa la galayaa…', 'Forgot password?': 'Ma ilowday furaha sirta?', 'How to use the app': 'Sida loo isticmaalo app-ka',
  'This copy of the app is not connected to the team server yet. Contact the main supervisor.': 'App-kan weli kuma xirna server-ka kooxda. La xiriir kormeeraha guud.',
  'Language': 'Luqadda',
  /* ---- install ---- */
  'Install the app': 'Ku rakib app-ka', 'Install': 'Rakib', 'Later': 'Mar dambe', 'Remind me later': 'I xusuusi mar dambe',
  'on your phone: icon on the home screen, full screen, works offline.': 'taleefankaaga: astaan shaashadda hore, shaashad buuxda, wuxuu shaqeeyaa internet la\'aan.',
  'on this computer: own window, Start-menu and taskbar icon, works offline.': 'kombiyuutarkan: daaqad u gaar ah, astaan Start-menu iyo taskbar, wuxuu shaqeeyaa internet la\'aan.',
  'Install the app on your phone': 'Ku rakib app-ka taleefankaaga',
  'Free, no app store needed. Takes 30 seconds. Updates come by themselves.': 'Bilaash, looma baahna app store. 30 ilbiriqsi ayuu qaataa. Cusboonaysiintu iskeed bay u timaadaa.',
  '✔ You are using the installed app.': '✔ Waxaad isticmaalaysaa app-ka la rakibay.',
  'Android phone': 'Taleefan Android', 'iPhone / iPad': 'iPhone / iPad', 'Windows PC / laptop': 'Kombiyuutar Windows / laptop',
  'Install now': 'Hadda rakib', 'Install on this PC': 'Ku rakib kombiyuutarkan', 'After installing': 'Rakibidda kadib',
  'The app works without internet; records are sent when you are online.': 'App-ku internet la\'aan ayuu shaqeeyaa; diiwaannada waxaa la diraa marka aad internet hesho.',
  'Do not delete the app while records are waiting to be sent (top bar).': 'Ha tirtirin app-ka inta diiwaanno sugayaan in la diro (xariiqda sare).',
  'The app is already installed ✔': 'App-ka waa la rakibay horay ✔',
  'OK — install it any time from ⚙️': 'Hagaag — ku rakib wakhti kasta ⚙️',
  /* ---- Today ---- */
  "Today's farm plan": 'Qorshaha beerta ee maanta', 'Assign a task': 'Hawl u qoondee', 'Team': 'Kooxda',
  'Not done yesterday': 'Shalay lama qaban', 'Quick record': 'Diiwaangelin degdeg ah', 'Recorded today': 'Maanta la diiwaangeliyay',
  'Nothing recorded yet today.': 'Maanta weli waxba lama diiwaangelin.',
  'Turn on reminders for your tasks.': 'Daar xusuusinta hawlahaaga.', 'Turn on': 'Daar',
  'No tasks today. The supervisor and the intern leader plan the tasks — you can still record any work with ＋.': 'Maanta hawl ma jirto. Kormeeraha iyo hoggaamiyaha tababarayaasha ayaa qorsheeya hawlaha — weli waad diiwaangelin kartaa shaqo kasta adigoo riixaya ＋.',
  'No tasks for you today. The supervisor and the intern leader plan the tasks — you can still record any work with ＋.': 'Maanta hawl laguu qoondeeyay ma jirto. Kormeeraha iyo hoggaamiyaha tababarayaasha ayaa qorsheeya hawlaha — weli waad diiwaangelin kartaa shaqo kasta adigoo riixaya ＋.',
  "No tasks today. Tap ＋ Assign a task to plan the team's work — you can still record any work with ＋.": 'Maanta hawl ma jirto. Riix ＋ Hawl u qoondee si aad u qorsheyso shaqada kooxda — weli waad diiwaangelin kartaa shaqo kasta adigoo riixaya ＋.',
  "No tasks for you today. Tap ＋ Assign a task to plan the team's work — you can still record any work with ＋.": 'Maanta hawl laguu qoondeeyay ma jirto. Riix ＋ Hawl u qoondee si aad u qorsheyso shaqada kooxda — weli waad diiwaangelin kartaa shaqo kasta adigoo riixaya ＋.',
  'No tasks today.': 'Maanta hawl ma jirto.', 'Plan a task': 'Qorshee hawl', 'or': 'ama', 'load the season plan': 'soo rar qorshaha xilliga',
  'All greenhouses': 'Dhammaan greenhouse-yada', 'Both greenhouses (shared)': 'Labada greenhouse (wadaag)', 'My profile': 'Bogga aan leeyahay',
  'Main supervisor': 'Kormeeraha guud', 'Intern leader': 'Hoggaamiyaha tababarayaasha',
  '⭐ Main supervisor': '⭐ Kormeeraha guud', '🔑 Supervisor': '🔑 Kormeere', '🎖️ Intern leader': '🎖️ Hoggaamiyaha tababarayaasha', '🧑‍🌾 Intern': '🧑‍🌾 Tababarte',
  'Record': 'Diiwaangeli', 'Fill the record for this task': 'Buuxi diiwaanka hawshan', 'Mark done': 'U calaamadee in la qabtay', 'Mark not done': 'U calaamadee in aan la qaban',
  'Done by': 'Waxaa qabtay', 'see record': 'eeg diiwaanka', 'you': 'adiga', 'Everyone': 'Dhammaan', 'All': 'Dhammaan', 'now': 'hadda', 'someone': 'qof',
  'Morning': 'Subax', 'Noon': 'Duhur', 'Afternoon': 'Galab', 'Full day': 'Maalin buuxda',
  '7–9 AM': '7–9 subaxnimo', '12–1 PM': '12–1 duhurnimo', '4–6 PM': '4–6 galabnimo',
  'Yesterday': 'Shalay', 'Tomorrow': 'Berri',
  /* ---- weather & water cards ---- */
  'Normal day — follow the usual schedule.': 'Maalin caadi ah — raac jadwalka caadiga ah.',
  'Inside the greenhouse today': 'Gudaha greenhouse-ka maanta', "💧 Irrigation advice (from today's ET₀)": '💧 Talada waraabinta (laga xisaabiyay ET₀-da maanta)',
  'An estimate to guide the team, not a rule — the supervisor decides.': 'Waa qiyaas lagu hagayo kooxda, ma aha xeer — kormeeraha ayaa go\'aamiya.',
  'How is this worked out?': 'Sidee loo xisaabiyay?',
  'Clear': 'Cir furan', 'Mostly clear': 'Inta badan cir furan', 'Partly cloudy': 'Daruur qayb ah', 'Cloudy': 'Daruur leh', 'Fog': 'Ceeryaamo',
  'Light drizzle': 'Shuux yar', 'Drizzle': 'Shuux', 'Heavy drizzle': 'Shuux culus', 'Light rain': 'Roob yar', 'Rain': 'Roob', 'Heavy rain': 'Roob culus',
  'Rain showers': 'Roob da\'aya', 'Heavy showers': 'Roob culus', 'Thunderstorm': 'Onkod iyo roob',
  'Very hot': 'Aad u kulul', 'open side nets and vents early, check plants at noon for wilting, do not skip the noon irrigation': 'fur shabagyada dhinacyada iyo daaqadaha goor hore, duhurka hubi in dhirtu engegayso, ha ka tegin waraabinta duhurka',
  'Hot day: check for wilting at noon; the greenhouse will be several degrees hotter than outside.': 'Maalin kulul: duhurka hubi engegga dhirta; greenhouse-ku dhowr darajo ayuu ka kulul yahay dibadda.',
  'Humid: higher risk of downy mildew and other leaf diseases — scout under the leaves and keep air moving.': 'Qoyaan badan: khatarta fangaska iyo cudurrada kale ee caleemaha way sarreysaa — hoosta caleemaha eeg, hawaduna ha socoto.',
  'Rain likely: spray or fertilize early in the morning, check drainage and the shade net.': 'Roob ayaa la filayaa: buufi ama bacrimi subaxda hore, hubi biyo-mareenka iyo shabagga hooska.',
  'Strong wind: check the net, doors and plastic; avoid spraying near open sides.': 'Dabayl xooggan: hubi shabagga, albaabada iyo caagga; ha ku buufin meelaha furan agtooda.',
  'Extreme UV: hats, long sleeves and water breaks for the team.': 'UV aad u sarreeya: koofiyado, gacmo dheer iyo nasasho biyo-cabbid ah kooxda.',
  'needs about': 'wuxuu u baahan yahay qiyaastii', 'today ≈': 'maanta ≈', 'no crop (sowing date is later).': 'dalag ma jiro (taariikhda beeritaanku way dambaysaa).',
  'Keep the soil just moist: short, light watering. Too much water rots seeds and seedlings.': 'Ciidda qoyaan yar ku hay: waraabin gaaban oo fudud. Biyo badan waxay qudhmiyaan iniinaha iyo geedaha yaryar.',
  'Roots and leaves are growing: small amounts, keep the root zone moist but not wet.': 'Xididdada iyo caleemaha ayaa koraya: biyo yar, meesha xididdada qoyaan ku hay laakiin ha qoyin aad.',
  'Even watering every day — dry spells now drop flowers.': 'Waraabin isku mid ah maalin kasta — qallayl hadda wuxuu ridayaa ubaxa.',
  'Highest water need: never let the soil dry out, or fruits become bitter and bent.': 'Baahida biyaha ugu sarreysa: ciidda ha u oggolaan inay qallasho, haddii kale midhuhu way qadhaadhaan oo qalloocmaan.', 'Fertilizer guide': 'Hagaha bacriminta', '🧪 Fertilizer guide': '🧪 Hagaha bacriminta',
  /* ---- record types (forms) ---- */
  'Sowing / Planting': 'Beerid / Abuurid', 'Germination check': 'Hubinta biqilka', 'Irrigation': 'Waraabin', 'Fertigation / Fertilizer': 'Bacrimin biyo-raac / Bacrimiye',
  'Pesticide / Fungicide spray': 'Buufinta sunta cayayaanka / fangaska', 'Plant health / Scouting': 'Caafimaadka dhirta / Kormeer', 'Pruning / Weeding / Hygiene': 'Jarid / Haramo-saar / Nadaafad',
  'Harvest': 'Goosasho', 'Sale / Distribution': 'Iib / Qaybin', 'Climate / Agro-met': 'Cimilada', 'Weather (automatic)': 'Hawada (si toos ah)',
  'Drip emitter check': 'Hubinta qulqulka drip-ka', 'Inputs bought / used': 'Agabka la iibsaday / la isticmaalay', 'Problem / Maintenance': 'Dhibaato / Dayactir',
  'Intern / Staff log': 'Diiwaanka tababarayaasha / shaqaalaha', 'Visitor log': 'Diiwaanka booqdayaasha', 'General note': 'Qoraal guud',
  'Expense / payment': 'Kharash / lacag-bixin', 'Season budget plan': 'Qorshaha miisaaniyadda xilliga',
  'Start of a crop cycle. GAP: keep the seed lot and source so the crop can be traced.': 'Bilowga wareegga dalagga. GAP: hay lambarka dufcadda iyo halka abuurka laga keenay si dalagga loo raad-raaco.',
  'Count germinated seeds per drip line (72 holes per line on the paper sheet).': 'Tiri iniinaha biqlay tuubo drip kasta (72 god tuubadiiba, sida warqadda).',
  'Fill in on the same day, for every session (morning, noon, afternoon).': 'Buuxi isla maalintaas, xilli kasta (subax, duhur, galab).',
  'Every fertilizer application, by fertigation, foliar spray or soil.': 'Bacrimin kasta, biyo-raac, buufin caleen ama ciid.',
  'GAP spray register. The PHI tells everyone the first safe harvest date.': 'Diiwaanka buufinta GAP. PHI-du waxay qof walba u sheegtaa taariikhda ugu horreysa ee goosashadu ammaan tahay.',
  'Early detection: what you saw, the likely cause and what was done.': 'Ogaansho hore: waxa aad aragtay, sababta suurtagalka ah iyo waxa la sameeyay.',
  'Staking, pruning, weeding and GAP hygiene work.': 'Taageerid, jarid, haramo-saar iyo shaqada nadaafadda GAP.',
  'Harvest fruits of 10–20 cm; remove old, damaged or misshaped fruit.': 'Goos midhaha 10–20 cm ah; ka saar midhaha duugga ah, dhaawacan ama qalloocan.',
  'Every kilogram that leaves the greenhouse: sold, donated (sadaqo) or wasted.': 'Kiilo kasta oo ka baxa greenhouse-ka: la iibiyay, sadaqo ahaan loo bixiyay ama lumay.',
  'Daily weather inside the greenhouse, to guide irrigation and spraying.': 'Cimilada maalinlaha ah ee gudaha greenhouse-ka, si loogu hago waraabinta iyo buufinta.',
  'Outside weather for the farm, saved automatically each day from Open-Meteo.com (model data, not measured at the farm).': 'Hawada dibadda ee beerta, si toos ah ayaa maalin kasta looga kaydiyaa Open-Meteo.com (xog qiyaas ah, beerta laguma cabbirin).',
  'Timed catch test (as in the SNU drip paper): collect water from the same emitters at installation, mid-season and end of season.': 'Tijaabada ururinta wakhtiyeysan (sida warqadda drip-ka SNU): ka ururi biyaha isla tuubooyinka markii la rakibay, bartamaha iyo dhammaadka xilliga.',
  'Seeds, fertilizer, pesticide, tools. GAP traceability and project costs.': 'Abuur, bacrimiye, sun cayayaan, qalab. Raad-raaca GAP iyo kharashka mashruuca.',
  'Small issues: leaks, broken net, tank, structure, tools. Close it when fixed.': 'Dhibaatooyin yaryar: dillaac, shabag jaban, haan, dhismaha, qalab. Xir marka la hagaajiyo.',
  'Who worked, when, and what was completed.': 'Yaa shaqeeyay, goorma, iyo maxaa la dhammeeyay.',
  'GAP biosecurity: every visitor, why they came and whether they were briefed.': 'Badbaadada noolaha GAP: booqde kasta, sababta uu u yimid iyo in loo sharaxay xeerarka.',
  'Anything else worth remembering.': 'Wax kasta oo kale oo mudan in la xusuusto.',
  'Money spent that is not a farm input: labour, transport, repairs, water, fuel, market fees. Seeds, fertilizer and pesticide go in 📦 Inputs.': 'Lacag la bixiyay oo aan ahayn agab beereed: shaqaale, gaadiid, dayactir, biyo, shidaal, canshuurta suuqa. Abuurka, bacrimiyaha iyo sunta waxay galaan 📦 Agabka.',
  'The planned costs and expected harvest for one season. The 💵 Budget page compares it with what was really spent and sold.': 'Kharashka la qorsheeyay iyo goosashada la filayo ee hal xilli. Bogga 💵 Miisaaniyadda ayaa la barbar dhigaya waxa dhab ahaan la kharash gareeyay iyo waxa la iibiyay.',
  /* ---- form basics ---- */
  'Greenhouse': 'Greenhouse', 'Date': 'Taariikh', 'Cancel': 'Ka noqo', 'Save': 'Kaydi', '💾 Save': '💾 Kaydi', '— choose —': '— dooro —',
  'Yes': 'Haa', 'No': 'Maya', 'Other': 'Kale', 'Notes': 'Qoraallo', 'Remarks': 'Faallooyin', 'Photo': 'Sawir', 'Title': 'Cinwaan', 'Note': 'Qoraal',
  'Edit:': 'Wax ka beddel:', 'For task:': 'Hawsha:', 'Use': 'Isticmaal',
  /* sowing */
  'Crop': 'Dalag', 'Variety': 'Nooca', 'Method': 'Habka', 'Direct seeding': 'Beerid toos ah', 'Transplant seedlings': 'Beerid geedo yaryar',
  'Seed source / supplier': 'Halka abuurka laga keenay', 'Seed lot / batch no.': 'Lambarka dufcadda abuurka', 'From the seed packet': 'Baakadda abuurka ka eeg',
  'Rows planted': 'Safafka la beeray', 'Planting holes (total)': 'Godadka beerista (wadar)', 'Seeds per hole': 'Iniinaha god kasta',
  'Cucumber': 'Qajaar (Cucumber)', 'Tomato': 'Yaanyo', 'Sweet pepper': 'Basbaas macaan', 'Watermelon': 'Qarabuu',
  /* germination */
  'Days after sowing': 'Maalmaha beeritaanka kadib', 'Germinated seeds per row and drip line': 'Iniinaha biqlay saf iyo tuubo kasta',
  'Gaps / patterns noticed': 'Meelaha banaan / waxa la dareemay', 'Row': 'Saf', 'Drip line': 'Tuubada drip-ka',
  'Leave a cell empty if that line was not counted.': 'Godka madhan u daa haddii tuubadaas aan la tirin.',
  'Enter counts to see the germination rate': 'Geli tirooyinka si aad u aragto heerka biqilka',
  /* irrigation */
  'Session': 'Xilliga', 'Crop stage': 'Heerka dalagga', 'Start time': 'Wakhtiga bilowga', 'Duration (minutes)': 'Muddada (daqiiqo)',
  'Amount irrigated (litres)': 'Biyaha la waraabiyay (litir)', 'Group / partner': 'Kooxda / lammaanaha', 'Checks': 'Hubinno',
  'Tanks filled': 'Haamaha waa la buuxiyay', 'Leak found': 'Dillaac ayaa la helay', 'Clogged emitter': 'Tuubo xiran', 'Overwatering': 'Biyo badan',
  'Wilting seen': 'Dhir engegaysa ayaa la arkay', 'Tank empty': 'Haanta waa madhan', 'Equipment issues, climate adjustments…': 'Dhibaatooyinka qalabka, isbeddelka cimilada…',
  'Measure if you can.': 'Cabbir haddii aad awoodo.',
  'Sowing & germination': 'Beerid & biqil', 'Vegetative': 'Koritaanka caleemaha', 'Flowering': 'Ubax bixin', 'Flowering & fruiting': 'Ubax & midho bixin', 'End of season': 'Dhammaadka xilliga',
  /* fertilizer */
  'Fertigation': 'Biyo-raac', 'Foliar': 'Caleen (buufin)', 'Soil': 'Ciid', 'Product': 'Alaabta', 'Other product name': 'Magaca alaab kale',
  'Amount used': 'Inta la isticmaalay', 'Unit': 'Cabbirka', 'Water volume (litres)': 'Mugga biyaha (litir)', 'Sprayer tanks (16 L)': 'Haamaha buufinta (16 L)',
  'Rows / area treated': 'Safafka / meesha la daweeyay', 'All rows': 'Dhammaan safafka', 'Protective clothing worn': 'Dharka badbaadada waa la xirtay',
  'Other interns present': 'Tababarayaasha kale ee joogay', 'e.g. 3': 'tusaale 3', 'e.g. 200 L, or 32 L for 2 tanks': 'tusaale 200 L, ama 32 L 2 haan',
  /* spray */
  'Product (trade name)': 'Alaabta (magaca ganacsiga)', 'Active ingredient': 'Walaxda firfircoon', 'From the label': 'Ka eeg calaamadda',
  'Target pest / disease': 'Cayayaanka / cudurka la beegsanayo', 'e.g. whitefly, downy mildew': 'tusaale whitefly, downy mildew',
  'Rate (ml or g per 16 L tank)': 'Qiyaasta (ml ama g haan 16 L ah)', 'Tanks sprayed': 'Haamaha la buufiyay', 'Spray placement': 'Meesha la buufiyay',
  'Beneath leaves': 'Caleemaha hoostooda', 'Above leaves': 'Caleemaha korkooda', 'Whole plant': 'Geedka oo dhan', 'Soil drench': 'Ciidda la qoyay',
  'Pre-harvest interval, PHI (days)': 'Muddada sugitaanka goosashada ka hor, PHI (maalmo)', 'First safe harvest date': 'Taariikhda ugu horreysa ee goosashadu ammaan tahay',
  'Re-entry interval (hours)': 'Muddada dib-u-gelitaanka (saacado)', 'Weather at spraying': 'Hawada wakhtiga buufinta',
  'Calm': 'Deggan', 'Windy': 'Dabayl leh', 'Hot': 'Kulul', 'Rain expected': 'Roob la filayo', 'Sprayed by': 'Waxaa buufiyay',
  'Enter the PHI from the product label': 'Geli PHI-da ka muuqata calaamadda alaabta',
  /* health */
  'Plant stage': 'Heerka geedka', 'Observed issues': 'Dhibaatooyinka la arkay', 'None — healthy': 'Midna — caafimaad qaba', 'Wilting': 'Engeg (dabacsanaan)',
  'Yellow leaves': 'Caleemo jaale ah', 'Leaf spots': 'Barbaro caleemaha ah', 'Powdery / downy mildew': 'Fangas (powdery / downy mildew)', 'Whitefly': 'Duqsiga cad (whitefly)',
  'Aphids': 'Aphids', 'Thrips': 'Thrips', 'Spider mites': 'Spider mites', 'Leaf miner': 'Leaf miner', 'Fruit rot': 'Qudhunka midhaha', 'Misshaped fruit': 'Midho qalloocan',
  'Stunted growth': 'Koritaan gaabis ah', 'Describe the issue': 'Sharax dhibaatada', 'Severity': 'Darnaanta', 'Low': 'Hoose', 'Medium': 'Dhexe', 'High': 'Sare',
  'Plants affected (%)': 'Dhirta ay saameysay (%)', 'Rows / location': 'Safafka / goobta', 'Possible cause': 'Sababta suurtagalka ah', 'Underwatering': 'Biyo yar',
  'Pests': 'Cayayaan', 'Fungal disease': 'Cudur fangas', 'Nutrient deficiency': 'Nafaqo-yari', 'Heat stress': 'Culays kulayl', 'Unknown': 'Lama yaqaan',
  'Action taken': 'Tallaabada la qaaday', 'e.g. adjusted irrigation, removed leaves, sprayed…': 'tusaale waraabinta waa la beddelay, caleemo waa la jaray, waa la buufiyay…',
  'Status': 'Xaaladda', 'Recovered': 'Wuu soo kabtay', 'Needs monitoring': 'Wuxuu u baahan yahay ilaalin', 'Getting worse': 'Wuu sii xumaanayaa',
  /* crop work */
  'Work done': 'Shaqada la qabtay', 'Staking / trellising': 'Taageerid (ul / xarig)', 'Side-shoot removal': 'Ka saarista laamaha dhinaca', 'Old / diseased leaf removal': 'Ka saarista caleemaha duugga / jirran',
  'Lower leaf pruning': 'Jarista caleemaha hoose', 'Fruit thinning': 'Yaraynta midhaha', 'Tendril removal': 'Ka saarista xadhkaha geedka', 'Vine lowering': 'Hoos u dhigista geedka',
  'Hand weeding': 'Haramo-saar gacan', 'Hoeing': 'Yaambo ku qodid', 'Edge & path weeding': 'Haramo-saarka geesaha iyo waddooyinka', 'Waste removal (GAP)': 'Ka saarista qashinka (GAP)',
  'Cleaning tools & tanks': 'Nadiifinta qalabka iyo haamaha', 'Rows': 'Safafka', 'Number of people': 'Tirada dadka', 'Hours worked': 'Saacadaha la shaqeeyay',
  'Plant waste removed from greenhouse': 'Qashinka dhirta waa laga saaray greenhouse-ka',
  /* harvest */
  'Spray safety check': 'Hubinta badbaadada buufinta', 'Total harvested (kg)': 'Wadarta la goostay (kg)', 'Number of fruits': 'Tirada midhaha',
  'Grade A — marketable (kg)': 'Darajada A — la iibin karo (kg)', 'Grade B — small / curved (kg)': 'Darajada B — yar / qalloocan (kg)', 'Rejected / waste (kg)': 'La diiday / qashin (kg)',
  'Rows harvested': 'Safafka la goostay', 'Harvested by': 'Waxaa goostay', 'Clean crates & hands washed (GAP)': 'Sanduuqyo nadiif ah & gacmo la dhaqay (GAP)',
  '✔ No spray waiting period. Safe to harvest.': '✔ Ma jiro wakhti sugitaan buufin. Goosashadu waa ammaan.',
  /* sale */
  'Quantity (kg)': 'Tirada (kg)', 'Price per kg (US$)': 'Qiimaha kiilo kasta (US$)', 'Amount (US$)': 'Lacagta (US$)', 'Buyer / market': 'Iibsadaha / suuqa',
  'e.g. Suuqa Beerta Jaadka, Bakaaro': 'tusaale Suuqa Beerta Jaadka, Bakaaro', 'Payment / category': 'Lacag-bixinta / nooca', 'Cash': 'Lacag caddaan',
  'Sadaqo (donated)': 'Sadaqo (la bixiyay)', 'Wasted': 'Lumay', 'EVC Plus': 'EVC Plus',
  /* climate */
  'Temperature min (°C)': 'Heerkulka ugu yar (°C)', 'Temperature max (°C)': 'Heerkulka ugu sarreeya (°C)', 'Temperature morning (°C)': 'Heerkulka subaxa (°C)',
  'at the same time as the humidity': 'isla wakhtiga qoyaanka', 'Humidity morning (%)': 'Qoyaanka subaxa (%)', 'Temperature noon (°C)': 'Heerkulka duhurka (°C)',
  'Humidity noon (%)': 'Qoyaanka duhurka (%)', 'Temperature afternoon (°C)': 'Heerkulka galabta (°C)', 'Humidity afternoon (%)': 'Qoyaanka galabta (%)',
  'VPD — air dryness for the plants': 'VPD — qallaylka hawada ee dhirta', 'Rainfall (mm)': 'Roobka (mm)', 'Wind speed (km/h)': 'Xawaaraha dabaysha (km/h)',
  'Sunlight hours': 'Saacadaha qorraxda', 'Irrigation adjustment': 'Hagaajinta waraabinta', 'Increased': 'La kordhiyay', 'Decreased': 'La dhimay', 'None': 'Midna',
  'Enter temperature and humidity of a session to see the VPD': 'Geli heerkulka iyo qoyaanka xilli si aad u aragto VPD-ga',
  /* weather (automatic) */
  'Sky': 'Cirka', 'Min temp (°C)': 'Heerkulka ugu yar (°C)', 'Max temp (°C)': 'Heerkulka ugu sarreeya (°C)', 'Humidity min (%)': 'Qoyaanka ugu yar (%)',
  'Humidity max (%)': 'Qoyaanka ugu badan (%)', 'Humidity mean (%)': 'Qoyaanka celceliska (%)', 'Rain (mm)': 'Roob (mm)', 'Rain chance (%)': 'Fursadda roobka (%)',
  'Max wind (km/h)': 'Dabaysha ugu xooggan (km/h)', 'Sunshine (hours)': 'Qorraxda (saacado)', 'ET₀ crop water demand (mm)': 'ET₀ baahida biyaha dalagga (mm)',
  'Solar radiation (MJ/m²)': 'Shucaaca qorraxda (MJ/m²)', 'UV index max': 'Heerka UV ugu sarreeya', 'Source': 'Isha',
  /* emitter */
  'Evaluation': 'Qiimeyn', 'At installation': 'Markii la rakibay', 'Mid-season': 'Bartamaha xilliga', 'Extra check': 'Hubin dheeri ah',
  'Collection time (seconds)': 'Wakhtiga ururinta (ilbiriqsi)', 'Nominal emitter flow (L/h)': 'Qulqulka caadiga ah ee tuubada (L/h)', 'Tank water level': 'Heerka biyaha haanta',
  'Full': 'Buuxa', 'Half': 'Badh', 'Volume collected (ml) — lateral × position': 'Biyaha la ururiyay (ml) — tuubo × meel', 'Remarks (flushing, clogging…)': 'Faallooyin (nadiifin, xirmid…)',
  'Lateral': 'Tuubada', 'Inlet': 'Bilowga', 'Distal': 'Dhammaadka', 'Enter collection time and volumes to see the results': 'Geli wakhtiga ururinta iyo mugga si aad u aragto natiijada',
  /* inputs */
  'Movement': 'Dhaqdhaqaaq', 'Bought / received': 'La iibsaday / la helay', 'Used': 'La isticmaalay', 'Disposed': 'La tuuray', 'Item': 'Shayga', 'Category': 'Qaybta',
  'Seed': 'Abuur', 'Fertilizer': 'Bacrimiye', 'Pesticide': 'Sun cayayaan', 'Water': 'Biyo', 'Tools / equipment': 'Qalab', 'Labour': 'Shaqaale', 'Transport': 'Gaadiid',
  'Quantity': 'Tirada', 'kg, L, bottles…': 'kg, L, dhalooyin…', 'Total cost (US$)': 'Wadarta kharashka (US$)', 'Supplier': 'Alaab-keenaha',
  'Batch / lot no.': 'Lambarka dufcadda', 'Expiry date': 'Taariikhda dhicitaanka',
  /* expense */
  'Labour / wages': 'Shaqaale / mushahar', 'Repairs & maintenance': 'Dayactir', 'Electricity / fuel': 'Koronto / shidaal', 'Packaging': 'Baakadeyn',
  'Market fees': 'Canshuurta suuqa', 'Rent': 'Kiro', 'What was paid for': 'Maxaa lacagta loo bixiyay', 'e.g. 2 casual workers for weeding': 'tusaale 2 shaqaale maalmeed oo haramo-saar ah',
  'Amount paid (US$)': 'Lacagta la bixiyay (US$)', 'Paid to': 'Loo bixiyay', 'Payment method': 'Habka lacag-bixinta', 'Bank': 'Bangi', 'Receipt / reference no.': 'Lambarka rasiidka',
  /* budget plan */
  'Season name': 'Magaca xilliga', 'e.g. Spring 2027 cucumber': 'tusaale Gu\' 2027 qajaar', 'Season start': 'Bilowga xilliga', 'Season end': 'Dhammaadka xilliga',
  'Planned: seeds (US$)': 'La qorsheeyay: abuur (US$)', 'Planned: fertilizer (US$)': 'La qorsheeyay: bacrimiye (US$)', 'Planned: pesticide (US$)': 'La qorsheeyay: sun cayayaan (US$)',
  'Planned: labour (US$)': 'La qorsheeyay: shaqaale (US$)', 'Planned: water & fuel (US$)': 'La qorsheeyay: biyo & shidaal (US$)', 'Planned: transport (US$)': 'La qorsheeyay: gaadiid (US$)',
  'Planned: tools & repairs (US$)': 'La qorsheeyay: qalab & dayactir (US$)', 'Planned: other (US$)': 'La qorsheeyay: kale (US$)',
  'Expected harvest sold (kg)': 'Goosashada la filayo in la iibiyo (kg)', 'Expected price (US$ per kg)': 'Qiimaha la filayo (US$ kiilo kasta)',
  /* problem */
  'Area': 'Goobta', 'Drip line / emitters': 'Tuubada drip-ka', 'Water tank': 'Haanta biyaha', 'Net / cover': 'Shabagga / daboolka', 'Door / structure': 'Albaabka / dhismaha',
  'Tools / sprayer': 'Qalabka / buufiyaha', 'Electricity / sensor': 'Korontada / dareemaha', 'What is the problem?': 'Waa maxay dhibaatadu?', 'Urgency': 'Degdegga',
  'Urgent': 'Degdeg', 'Open': 'Furan', 'Fixed': 'La hagaajiyay', 'What was done to fix it': 'Maxaa la sameeyay si loo hagaajiyo',
  /* attendance & visitor */
  'Name': 'Magaca', 'Position': 'Jagada', 'Coordinator': 'Isku-duwaha', 'Staff': 'Shaqaale', 'Volunteer': 'Tabarruce', 'Arrival time': 'Wakhtiga imaatinka',
  'Departure time': 'Wakhtiga bixitaanka', 'Tasks completed': 'Hawlaha la dhammeeyay', 'Name of visitor(s)': 'Magaca booqdaha (ama booqdayaasha)', 'Organisation': 'Hay\'adda',
  'Purpose of visit': 'Ujeeddada booqashada', 'Hygiene rules explained / feet & hands cleaned': 'Xeerarka nadaafadda waa la sharaxay / cagaha & gacmaha waa la nadiifiyay', 'Phone (optional)': 'Telefoon (ikhtiyaari)',
  /* ---- record list & view ---- */
  'Search records…': 'Raadi diiwaannada…', 'New': 'Cusub', 'No records found.': 'Diiwaan lama helin.', 'What do you want to record?': 'Maxaad rabtaa inaad diiwaangeliso?',
  'Recorded by': 'Waxaa diiwaangeliyay', 'Changed by': 'Waxaa beddelay', 'Saved': 'La kaydiyay', 'Sync': 'Cusboonaysiin', '🟠 Waiting to sync': '🟠 Wuxuu sugayaa in la diro', '🟢 In Google Sheet': '🟢 Wuxuu ku jiraa Google Sheet',
  'Edit': 'Wax ka beddel', 'Same again': 'Mar kale isku mid', 'Delete': 'Tirtir', 'Waiting to sync': 'Wuxuu sugayaa in la diro', 'Synced': 'Waa la diray',
  'Record not found (it may have been deleted).': 'Diiwaanka lama helin (waxaa laga yaabaa in la tirtiray).', 'Back to records': 'Ku noqo diiwaannada',
  /* ---- tasks ---- */
  'Tasks & schedule': 'Hawlaha & jadwalka', 'Task': 'Hawl', 'Farm day: 🌅 Morning 7–9 AM · ☀️ Noon 12–1 PM · 🌇 Afternoon 4–6 PM': 'Maalinta beerta: 🌅 Subax 7–9 · ☀️ Duhur 12–1 · 🌇 Galab 4–6',
  'No tasks on this day.': 'Maalintan hawl ma jirto.', 'Reminders': 'Xusuusinta', 'Connect my calendar': 'Ku xir kalandarkayga', 'Turn on app reminders': 'Daar xusuusinta app-ka',
  'App reminders are on — test': 'Xusuusinta app-ka waa shaqaynaysaa — tijaabi', 'Load season plan': 'Soo rar qorshaha xilliga', 'All planned tasks': 'Dhammaan hawlaha la qorsheeyay',
  "Best: connect your phone calendar — every morning at 6:30 it shows the day's farm plan, and it rings before each of your tasks, even with no internet.": 'Ugu fiican: ku xir kalandarka taleefankaaga — subax kasta 6:30 wuxuu tusaa qorshaha beerta ee maalinta, wuuna dhawaaqaa hawl kasta oo kuu taalla ka hor, xitaa internet la\'aan.',
  'The supervisor and the intern leader plan the tasks. Tick a task when you finish it, or tap Record.': 'Kormeeraha iyo hoggaamiyaha tababarayaasha ayaa qorsheeya hawlaha. Calaamadee hawsha markaad dhammeyso, ama riix Diiwaangeli.',
  '🎖️ As intern leader you can assign tasks to the team (and yourself) and change the tasks you made. Tasks from the supervisor are shown without a link.': '🎖️ Hoggaamiye ahaan waxaad hawlo u qoondeyn kartaa kooxda (iyo naftaada) waxaadna beddeli kartaa hawlaha aad samaysay. Hawlaha kormeeraha xiriir lahayn ayay muuqdaan.',
  'No tasks planned yet.': 'Weli hawl lama qorsheyn.', 'paused': 'la hakiyay', 'planned by': 'waxaa qorsheeyay', 'from': 'laga bilaabo',
  'Edit task': 'Wax ka beddel hawsha', 'New task': 'Hawl cusub', 'Who does it?': 'Yaa qabanaya?', 'e.g. Fertigation 15-30-15': 'tusaale Biyo-raac 15-30-15',
  "Pick one or more people, or Everyone for the whole team's daily routine.": 'Dooro hal qof ama in ka badan, ama Dhammaan hawl maalmeedka kooxda oo dhan.',
  'The team list appears after the first sync with internet.': 'Liiska kooxda wuxuu soo baxaa marka ugu horreysa ee internet lagu cusboonaysiiyo.',
  'Type of work': 'Nooca shaqada', 'Start date': 'Taariikhda bilowga', 'Date (first day)': 'Taariikh (maalinta koowaad)', 'Time': 'Wakhtiga', 'Repeat': 'Ku celi',
  'Once': 'Hal mar', 'Every day': 'Maalin kasta', 'Every few days': 'Dhowr maalmood kasta', 'On chosen weekdays': 'Maalmaha la doortay ee usbuuca',
  'Every how many days?': 'Immisa maalmood kasta?', 'Weekdays': 'Maalmaha usbuuca', 'Repeat until (optional)': 'Ku celi ilaa (ikhtiyaari)',
  'Remind (minutes before)': 'Xusuusi (daqiiqado ka hor)', 'Instructions': 'Tilmaamaha', 'Rates, rows, safety…': 'Qiyaasaha, safafka, badbaadada…',
  'Pause this task (keep it but hide it)': 'Haki hawshan (hay laakiin qari)', 'Save task': 'Kaydi hawsha', '💾 Save task': '💾 Kaydi hawsha', '(me)': '(aniga)',
  'Sun': 'Axad', 'Mon': 'Isniin', 'Tue': 'Talaado', 'Wed': 'Arbaco', 'Thu': 'Khamiis', 'Fri': 'Jimce', 'Sat': 'Sabti',
  'Fertilization': 'Bacrimin', 'Foliar feeding': 'Quudinta caleemaha', 'Pesticide spray': 'Buufinta sunta', 'Scouting / plant health': 'Kormeer / caafimaadka dhirta',
  'Pruning / weeding': 'Jarid / haramo-saar', 'Hygiene & GAP check': 'Hubinta nadaafadda & GAP', 'Climate reading': 'Akhriska cimilada', 'Emitter check': 'Hubinta tuubooyinka',
  /* season plan tasks */
  'Irrigation — morning': 'Waraabin — subax', 'Irrigation — noon': 'Waraabin — duhur', 'Irrigation — afternoon': 'Waraabin — galab', 'Germination count': 'Tirinta biqilka',
  'Emitter check — at installation': 'Hubinta tuubooyinka — markii la rakibay', 'Emitter check — mid-season': 'Hubinta tuubooyinka — bartamaha xilliga', 'Emitter check — end of season': 'Hubinta tuubooyinka — dhammaadka xilliga',
  'Scouting — pests & diseases': 'Kormeer — cayayaan & cudurro', 'Staking, pruning & weeding': 'Taageerid, jarid & haramo-saar', 'Fertigation — 15-30-15': 'Biyo-raac — 15-30-15',
  'Pesticide spray (only if scouting shows need)': 'Buufinta sunta (kaliya haddii kormeerku muujiyo baahi)',
  /* ---- account / settings ---- */
  'My account': 'Akoonkayga', 'Log out': 'Ka bax', 'Access until': 'Wuu shaqaynayaa ilaa', 'No end date': 'Taariikh dhammaad ma leh',
  'Edit my profile (name and photo)': 'Wax ka beddel bogga (magaca iyo sawirka)', 'Choose photo': 'Dooro sawir', 'Remove photo': 'Ka saar sawirka',
  'Name shown to the team': 'Magaca kooxda loo muujinayo', 'Save profile': 'Kaydi bogga', '💾 Save profile': '💾 Kaydi bogga',
  'Change my password': 'Beddel furaha sirta', 'Current password': 'Furaha sirta ee hadda', 'New password (at least 6 characters)': 'Furaha sirta cusub (ugu yaraan 6 xaraf)',
  'New password again': 'Furaha sirta cusub mar kale', 'Change password': 'Beddel furaha sirta',
  'App, calendar & reminders': 'App-ka, kalandarka & xusuusinta', '✔ Installed app': '✔ App-ka waa la rakibay', 'Calendar file (one-time)': 'Faylka kalandarka (hal mar)', 'Test reminder': 'Tijaabi xusuusinta',
  'Open the team list': 'Fur liiska kooxda', 'Who is on the team.': 'Yaa kooxda ku jira.', 'Help': 'Caawimaad', 'Where is my data?': 'Xogtaydu xaggee bay taal?',
  'This phone': 'Taleefankan', 'Records waiting to be sent:': 'Diiwaannada sugaya in la diro:', 'Keep the app installed until they are sent.': 'Ha ka saarin app-ka ilaa la diro.',
  'Need help?': 'Caawimaad ma u baahan tahay?', 'Call': 'Wac', 'E-mail': 'Iimayl',
  // v1.7 — forgot username / password, security, photo report, pest helper, reading corner
  'Agri companies': 'Shirkadaha beeraha', 'Agri companies — Mogadishu': 'Shirkadaha beeraha — Muqdisho', 'Add a company': 'Ku dar shirkad', 'Agri company': 'Shirkad beereed',
  'Fertilizer & farm inputs': 'Bacrimin & agabka beeraha', 'Seeds & seedlings': 'Abuur & geedo yaryar', 'Greenhouses & irrigation': 'Greenhouse-yada & waraabinta',
  'Solar pumps & energy': 'Bambooyinka qorraxda & tamarta', 'Tractors & machinery': 'Cagaf-cagafyada & mishiinnada', 'Veterinary & animal feed': 'Xannaanada xoolaha & calafka',
  'Buyers & produce market': 'Iibsadayaasha & suuqa wax-soosaarka', 'Research, testing & training': 'Cilmi-baaris, baaritaan & tababar', 'Government & rules': 'Dowladda & sharciyada', 'Markets': 'Suuqyada',
  'Website': 'Website', 'source': 'xigasho', 'No public phone or e-mail.': 'Taleefan ama iimayl dadweyne ma jiro.',
  'Suppliers, buyers and services for our greenhouses, collected from public sources (company websites, the Ministry, business listings) in December 2026. Phone numbers change — call before you go. SNU does not recommend any one company.': 'Alaab-qeybiyeyaal, iibsadayaal iyo adeegyo loogu talagalay greenhouse-yadeena, laga soo ururiyay ilo dadweyne (websaydhada shirkadaha, Wasaaradda, liisaska ganacsiga) Diseembar 2026. Lambarada taleefanku way isbeddelaan — wac ka hor intaadan tagin. SNU kuma talinayso shirkad gaar ah.',
  'Search: seeds, drip, fertilizer, solar, Hodan…': 'Raadi: abuur, drip, bacrimin, qorrax, Hodan…',
  'Know a good supplier, or found a wrong number?': 'Ma taqaanaa alaab-qeybiye wanaagsan, mise waxaad heshay lambar khalad ah?',
  'Tell your supervisor — they can add it here.': 'U sheeg kormeerahaaga — isagaa halkan ku dari kara.', 'Use ＋ Add a company, or ✏️ on your own entries.': 'Isticmaal ＋ Ku dar shirkad, ama ✏️ kuwaaga.',
  'Company name': 'Magaca shirkadda', 'What they sell or do': 'Waxa ay iibiyaan ama qabtaan', 'Address / district': 'Cinwaanka / degmada', 'WhatsApp (if different)': 'WhatsApp (haddii uu ka duwan yahay)',
  'Website or Facebook link': 'Website ama Facebook', 'Our experience / note': 'Khibradeena / qoraal',
  'Forgot username?': 'Ma ilowday magaca isticmaalaha?',
  'Take a close, sharp photo in daylight (one leaf or fruit, both sides if you can). The AI gives the likely cause and what to check. It can be wrong: always check with the guide below and the supervisor, and never spray because of the AI alone.': 'Ka qaad sawir dhow oo cad maalintii (hal caleen ama miro, labada dhinac haddii ay suurtagal tahay). AI-gu wuxuu sheegayaa sababta u badan iyo waxa la hubiyo. Wuu khaldami karaa: had iyo jeer ku hubi hagaha hoose iyo kormeeraha, hana buufin sababtoo ah AI-ga oo keliya.',
  'Short notes about cucumber and greenhouse work, summarised from guidelines and manuals. Read one a day! See also': 'Qoraallo gaaban oo ku saabsan qajaarka iyo shaqada greenhouse-ka, laga soo koobay hagayaal iyo buugaag. Akhri mid maalin kasta! Eeg sidoo kale',
  '(optional)': '(ikhtiyaari)', '(online)': '(internet)', 'just now': 'hadda',
  'e.g. yellow spots on older leaves in Greenhouse B, started 3 days ago': 'tus. barro jaalle ah oo caleemaha waaweyn ee Greenhouse B, bilaabmay 3 maalmood ka hor', 'Send': 'Dir', 'Username': 'Magaca isticmaalaha',
  'Student ID, phone or e-mail': 'Lambarka ardayga, taleefanka ama iimaylka',
  'I have a code (main supervisor)': 'Waxaan haystaa koodh (kormeeraha guud)', '6-digit code from the e-mail': 'Koodhka 6-da god ee iimaylka',
  'New password (at least 8 characters)': 'Furaha sirta cusub (ugu yaraan 8 xaraf)', 'Save new password': 'Kaydi furaha sirta cusub',
  'Back to log in': 'Ku noqo gelitaanka', 'Username (e-mail)': 'Magaca isticmaalaha (iimayl)',
  'Wrong username or password.': 'Magaca isticmaalaha ama furaha sirta waa khalad.',
  'New password saved ✔ — log in with it now.': 'Furaha sirta cusub waa la kaydiyay ✔ — hadda ku gal.',
  'The two new passwords are not the same.': 'Labada furaha sirta cusub isku mid ma aha.',
  'Security & alerts': 'Ammaanka & digniinaha', 'Refresh': 'Cusboonaysii', 'Unlock': 'Fur',
  'AI helper (photo pest & disease check)': 'Caawiyaha AI (hubinta cayayaanka & cudurka sawirka)',
  'Tools': 'Qalabka', 'Photo report': 'Warbixinta sawirada', 'Pest & disease helper': 'Caawiyaha cayayaanka & cudurrada', 'Reading corner': 'Geeska akhriska',
  'Pest helper': 'Caawiyaha cayayaanka', 'Add photo': 'Ku dar sawir', 'Add a note': 'Ku dar qoraal', 'Notes on this photo': 'Qoraallada sawirkan',
  'none yet': 'weli ma jiro', 'All sections': 'Dhammaan qaybaha', '7 days': '7 maalmood', '30 days': '30 maalmood', '120 days': '120 maalmood', 'All time': 'Wakhti kasta',
  'Print / PDF': 'Daabac / PDF', 'Excel (CSV)': 'Excel (CSV)', 'Section': 'Qaybta', 'Note — what does the photo show?': 'Qoraal — maxuu sawirku muujinayaa?',
  'Note added ✔': 'Qoraalka waa lagu daray ✔', 'Delete this note?': 'Tirtir qoraalkan?',
  'Crop growth': 'Koritaanka dalagga', 'Plant health / pests': 'Caafimaadka dhirta / cayayaanka', 'Irrigation / drip': 'Waraabin / drip', 'Fertigation': 'Bacrimin biyo-raac',
  'Spraying': 'Buufin', 'Harvest': 'Goosasho', 'Greenhouse / repairs': 'Greenhouse / dayactir', 'Hygiene / GAP': 'Nadaafad / GAP', 'Visitors / training': 'Booqdayaal / tababar',
  'Ask the AI about a photo': 'Weydii AI-ga sawir', 'Ask the AI': 'Weydii AI-ga', 'What do you see?': 'Maxaad aragtaa?',
  'Guide: what do you see?': 'Hage: maxaad aragtaa?', 'What you see:': 'Waxa aad aragto:', 'Why it happens:': 'Sababta:', 'Prevent:': 'Ka hortag:', 'What to do:': 'Waxa la sameeyo:',
  'Record this (Plant health)': 'Diiwaangeli (Caafimaadka dhirta)', 'Save as Plant health record': 'U kaydi diiwaan caafimaadka dhirta',
  'AI answer (Google Gemini) — a suggestion, not a diagnosis.': 'Jawaabta AI (Google Gemini) — talo, ma aha baaritaan.',
  'Add a photo or describe what you see.': 'Ku dar sawir ama sharax waxa aad aragto.',
  'Add a topic': 'Ku dar mawduuc', 'From your supervisor': 'Kormeerahaaga ka yimid', 'Topics': 'Mawduucyada', 'Reading topic': 'Mawduuc akhris',
  'Logins, passwords and safety': 'Gelitaanka, furayaasha sirta iyo ammaanka',
  'White powder on leaves': 'Budo cad oo caleemaha ah', 'Yellow / angular spots': 'Barro jaalle ah / gees leh', 'Tiny pale dots, webbing': 'Dhibco yaryar oo cirro leh, shabag',
  'Silver streaks, scars': 'Xariijin lacag-midab ah, nabarro', 'Winding tunnels in leaves': 'Godad qalloocan oo caleemaha gudaha ah', 'Small insects / sticky leaves': 'Cayayaan yaryar / caleemo dhegdheg leh',
  'Curled or mottled young leaves': 'Caleemo yaryar oo duuban ama barbar leh', 'Wilting plant': 'Geed engegaya', 'Rotting or cracked stem': 'Jirrid qudhmaysa ama dillaacsan',
  'Swollen roots (galls)': 'Xidido bararsan', 'Seedlings fall over': 'Geedo yaryar oo dhaca', 'Fruit problem': 'Dhibaato miro', 'Pale / yellow leaves (no spots)': 'Caleemo cirro / jaalle ah (barro la\'aan)',
  'No tasks yet. Add one, or load the season plan built from the Spring 2026 activity plans.': 'Weli hawl ma jirto. Ku dar mid, ama soo rar qorshaha xilliga ee laga sameeyay qorshayaasha Gu\'ga 2026.',
  'See who is on the team, who is active now and when each person last used the app.': 'Eeg cidda kooxda ku jirta, cidda hadda firfircoon iyo goorta qof walba ugu dambeysay isticmaalay app-ka.',
  'For a forgotten password, a login that ended, a problem with the app or a question about the work. Send your name, student ID and a photo of the screen if something looks wrong.': 'Furaha sirta oo la ilaaway, gelitaan dhammaaday, dhibaato app-ka ah ama su\'aal ku saabsan shaqada. Soo dir magacaaga, lambarka ardayga iyo sawirka shaashadda haddii wax khaldan yihiin.',
  'Supervisor settings': 'Dejinta kormeeraha', 'Team logins': 'Gelitaannada kooxda', 'Farm settings': 'Dejinta beerta', 'Data & downloads': 'Xogta & soo dejinta',
  'Share the app': 'La wadaag app-ka', 'Connection': 'Xiriirka', 'Save for everyone': 'U kaydi qof walba', '💾 Save for everyone': '💾 U kaydi qof walba',
  'Full backup': 'Kaydin buuxda', 'Restore backup': 'Soo celi kaydinta', 'Records (Excel CSV)': 'Diiwaannada (Excel CSV)',
  /* team */
  'The people on the SNU greenhouse team.': 'Dadka ku jira kooxda greenhouse-ka SNU.', '(you)': '(adiga)', 'active now': 'hadda waa firfircoon yahay',
  'never used the app': 'weligii ma isticmaalin app-ka', 'last active': 'markii ugu dambeysay', 'yesterday': 'shalay', 'never': 'weligii',
  /* ---- reports & budget ---- */
  'Last 7 days': '7-dii maalmood ee la soo dhaafay', 'Last 30 days': '30-kii maalmood ee la soo dhaafay', 'Last 120 days': '120-kii maalmood ee la soo dhaafay', 'All time': 'Wakhti kasta',
  'Water applied': 'Biyaha la isticmaalay', 'Harvested': 'La goostay', 'Sales': 'Iibka', 'Costs': 'Kharashka', 'Sprays': 'Buufinnada', 'Tasks done': 'Hawlaha la qabtay',
  'Harvest per day (kg)': 'Goosashada maalintiiba (kg)', 'Water per day (litres)': 'Biyaha maalintiiba (litir)', 'Water applied vs crop need': 'Biyaha la isticmaalay iyo baahida dalagga',
  'GAP spray register': 'Diiwaanka buufinta GAP', 'Records in this period': 'Diiwaannada muddadan', 'Print / save as PDF': 'Daabac / u kaydi PDF',
  'Export records (CSV, opens in Excel)': 'Soo saar diiwaannada (CSV, wuxuu ku furmaa Excel)', 'Open the budget': 'Fur miisaaniyadda',
  'Budget': 'Miisaaniyadda', 'costs, sales and profit': 'kharash, iib iyo faa\'iido', 'Income': 'Dakhli', 'Profit': 'Faa\'iido', 'Loss': 'Khasaare',
  'Cost per kg harvested': 'Kharashka kiilo kasta oo la goostay', 'Break-even price': 'Qiimaha khasaare la\'aanta', 'per kg sold': 'kiilo kasta oo la iibiyay',
  'Costs by budget line': 'Kharashka qayb kasta', 'Line': 'Qaybta', 'Planned': 'La qorsheeyay', 'Spent': 'La bixiyay', 'Left': 'Haray', 'Total': 'Wadar',
  'Seeds & seedlings': 'Abuur & geedo yaryar', 'Water & fuel': 'Biyo & shidaal', 'Tools & repairs': 'Qalab & dayactir',
  'Income and harvest': 'Dakhliga iyo goosashada', 'Expected': 'La filayo', 'Actual': 'Dhab ahaan', 'Sold (kg)': 'La iibiyay (kg)', 'Average price (US$/kg)': 'Qiimaha celceliska (US$/kg)',
  'Given away (sadaqo, kg)': 'Sadaqo ahaan loo bixiyay (kg)', 'Wasted (kg)': 'Lumay (kg)', 'Harvest rejected (kg)': 'Goosasho la diiday (kg)',
  'By month': 'Bil kasta', 'Month': 'Bisha', 'Latest costs': 'Kharashyadii ugu dambeeyay', 'No costs recorded in this period.': 'Muddadan kharash lama diiwaangelin.',
  'Add expense': 'Ku dar kharash', 'Add input bought': 'Ku dar agab la iibsaday', 'Plan a season budget': 'Qorshee miisaaniyadda xilliga', 'Edit this plan': 'Wax ka beddel qorshahan',
  'Budget (CSV)': 'Miisaaniyadda (CSV)', 'No budget plan for this season yet.': 'Xilligan weli qorshe miisaaniyad ma jiro.',
  'income − costs': 'dakhli − kharash', 'inputs bought + expenses': 'agab la iibsaday + kharash', 'open the budget': 'fur miisaaniyadda', 'The budget': 'Miisaaniyadda',
  'Planning the season budget': 'Qorsheynta miisaaniyadda xilliga',
  'Costs = 📦 inputs bought (with a cost) + 💸 expenses. Income = sales paid by EVC Plus or cash; sadaqo and waste are counted in kg only. A cost, sale or plan for "Both greenhouses (shared)" is split equally when one greenhouse is chosen. Interns record expenses and inputs; only supervisors see this page.':
    'Kharash = 📦 agab la iibsaday (qiime leh) + 💸 kharashyo. Dakhli = iibka lagu bixiyay EVC Plus ama lacag caddaan; sadaqada iyo qashinka kiilo ahaan kaliya ayaa la tiriyaa. Kharash, iib ama qorshe "Labada greenhouse (wadaag)" ah waxaa si siman loo qaybiyaa marka hal greenhouse la doorto. Tababarayaashu waxay diiwaangeliyaan kharashka iyo agabka; kormeerayaasha kaliya ayaa arka boggan.',  /* ---- install / misc toasts & messages ---- */
  'Saved ✔': 'Waa la kaydiyay ✔', 'Saved ✔ (on this phone)': 'Waa la kaydiyay ✔ (taleefankan)', 'Task saved ✔': 'Hawsha waa la kaydiyay ✔', 'Record deleted': 'Diiwaanka waa la tirtiray',
  'Task deleted': 'Hawsha waa la tirtiray', 'Profile saved ✔': 'Bogga waa la kaydiyay ✔', 'Password changed ✔': 'Furaha sirta waa la beddelay ✔',
  'No internet. Records are safe on this phone and will sync later.': 'Internet ma jiro. Diiwaannadu waa ammaan taleefankan, waxaana la diri doonaa mar dambe.',
  'No connection to the sync server. Your records are safe on this phone; they will sync later.': 'Xiriir lalama yeelan server-ka. Diiwaannadaadu waa ammaan taleefankan; mar dambe ayaa la diri doonaa.',
  'You need internet to log in the first time.': 'Markii ugu horreysay internet ayaad u baahan tahay si aad u gasho.',
  'Cannot reach the server. Check the internet and the sync link.': 'Server-ka lama gaari karo. Hubi internet-ka.',
  'Write what the task is': 'Qor waxa ay hawshu tahay', 'Choose at least one weekday': 'Dooro ugu yaraan hal maalin', 'Write your name (at least 2 letters)': 'Qor magacaaga (ugu yaraan 2 xaraf)',
  'New password: at least 6 characters': 'Furaha sirta cusub: ugu yaraan 6 xaraf', 'The two new passwords are not the same': 'Labada furaha sirta cusub isku mid ma aha',
  'Connect to the internet to change your profile.': 'Ku xirmo internet si aad u beddesho boggaaga.', 'Connect to the internet to change the password.': 'Ku xirmo internet si aad u beddesho furaha sirta.',
  'Connect to the internet to get your calendar link.': 'Ku xirmo internet si aad u hesho xiriirka kalandarka.',
  'Photo removed — press 💾 Save profile': 'Sawirka waa la saaray — riix 💾 Kaydi bogga', 'Photo ready — press 💾 Save profile': 'Sawirku waa diyaar — riix 💾 Kaydi bogga',
  'Log out? The team records are removed from this phone (they stay safe in the Google Sheet).': 'Ma ka baxaysaa? Diiwaannada kooxda waa laga saarayaa taleefankan (waxay ammaan ku yihiin Google Sheet-ka).',
  'Delete this record? It is also removed from the Google Sheet view (kept as deleted for the audit trail).': 'Ma tirtiraysaa diiwaankan? Waxaa sidoo kale laga saarayaa Google Sheet-ka (waxaa loo hayaa "la tirtiray" si loo raad-raaco).',
  'Delete this task and all its future reminders?': 'Ma tirtiraysaa hawshan iyo dhammaan xusuusinteeda mustaqbalka?',
  'Only the main supervisor can give you a new password.': 'Kaliya kormeeraha guud ayaa ku siin kara furaha sirta cusub.',
  'Send your full name and student ID. You will get a new password.': 'Soo dir magacaaga oo buuxa iyo lambarka ardayga. Waxaa lagu siin doonaa furaha sirta cusub.',
  'Supervisor only': 'Kormeeraha kaliya', 'Back to Today': 'Ku noqo Maanta',
  'A new version of the app is ready — it opens next time.': 'Nooc cusub oo app-ka ah waa diyaar — wuxuu furmayaa marka xigta.',
  'Not installed. You can install it any time from ⚙️ or the Guide.': 'Lama rakibin. Waad rakibi kartaa wakhti kasta ⚙️ ama Hagaha.',
  'App installed ✔ — open it from the SNU Records icon on your home screen': 'App-ka waa la rakibay ✔ — ka fur astaanta SNU Records ee shaashadda hore',
  'Reminders blocked. Allow notifications for this site in the browser settings.': 'Xusuusinta waa la xannibay. U oggolow ogeysiisyada bogga dejinta browser-ka.',
  'Reminders are on 🔔': 'Xusuusintu waa shaqaynaysaa 🔔', 'No upcoming tasks to export': 'Ma jiraan hawlo soo socda oo la soo saaro',
  /* ---- guide titles ---- */
  'Somali quick guide': 'Hagaha degdegga ah', '1. First time on a new phone': '1. Markii ugu horreysay taleefan cusub', '2. Every day': '2. Maalin kasta',
  '3. What each form is for': '3. Foom kasta waxa uu u yahay', 'Intern leader and assigning tasks': 'Hoggaamiyaha tababarayaasha iyo qoondaynta hawlaha',
  'Fertilizer guide for cucumber (note)': 'Hagaha bacriminta qajaarka (qoraal)', 'Irrigation advice and VPD': 'Talada waraabinta iyo VPD',
  '4. Internet and sync': '4. Internet-ka iyo dirista', '5. Safety and GAP rules': '5. Badbaadada iyo xeerarka GAP', '6. Mistakes and changes': '6. Khaladaadka iyo beddelka',
  '7. Where is the data and who can see it?': '7. Xogtu xaggee bay taal, yaase arki kara?', '8. For the supervisor': '8. Kormeeraha',
  /* ---- v1.8: home blocks, day/night, footer, resources, market ---- */
  'Today at the farm': 'Maanta beerta', "Today's tasks": 'Hawlaha maanta', 'Record work': 'Diiwaangeli shaqada', 'Tools & learning': 'Qalab & waxbarasho',
  'Market & partners': 'Suuqa & la-hawlgalayaasha', 'Assign': 'Qoondee', 'Read more': 'Akhri wax dheeraad ah', 'Loading the weather…': 'Cimilada waa la soo rarayaa…',
  'Crop & water': 'Dalagga & biyaha', 'Plant health': 'Caafimaadka geedka', 'Harvest & money': 'Goosashada & lacagta', 'People & notes': 'Dadka & qoraallada',
  'Photos & notes': 'Sawiro & qoraallo', '16 problems': '16 dhibaato', 'Short lessons': 'Casharro gaagaaban', 'Resources': 'Ilaha waxbarasho',
  'Training & our papers': 'Tababar & cilmi-baaristeena', 'Market prices': 'Qiimaha suuqa', 'Mogadishu': 'Muqdisho', 'Budget': 'Miisaaniyadda',
  'Costs & income': 'Kharash & dakhli', 'Log a price': 'Qor qiime', 'From the market': 'Suuqa laga keenay', 'Water today': 'Biyaha maanta',
  'no crop yet': 'weli dalag ma jiro', 'Day': 'Maalin', 'Night': 'Habeen', 'Same as phone': 'Sida taleefanka', 'Screen': 'Shaashadda',
  'Day mode': 'Habka maalinta', 'Night mode': 'Habka habeenka', 'Day / night mode': 'Maalin / habeen',
  '🌤️ Weather not available right now (no internet).': '🌤️ Cimiladu hadda lama heli karo (internet ma jiro).',
  '✔ Normal day — follow the usual schedule.': '✔ Maalin caadi ah — raac jadwalka caadiga ah.',
  'Our own research from these greenhouses, and free training materials. The papers are open access (Creative Commons) — read them, share them, use them in training.': 'Cilmi-baaristeena aqal-dhirtan, iyo agab tababar oo bilaash ah. Warqadaha waa furan yihiin (Creative Commons) — akhri, la wadaag, ku isticmaal tababarka.',
  'Our published research': 'Cilmi-baaristeena la daabacay', 'Training materials': 'Agabka tababarka', 'Added by the supervisors': 'Waxaa ku daray kormeerayaasha',
  'What we found': 'Waxa aan ogaannay', 'Read PDF': 'Akhri PDF', 'Journal page': 'Bogga joornaalka', 'Open access': 'Furan', 'Open': 'Fur',
  'Add a resource': 'Ku dar il waxbarasho', 'Resource / training link': 'Il waxbarasho / xiriiriye tababar', 'Kind': 'Nooca', 'Link (web address)': 'Xiriiriye (cinwaanka website-ka)',
  'What it is about': 'Waxa uu ku saabsan yahay', 'Training material': 'Agab tababar', 'Published paper': 'Warqad la daabacay', 'Manual / guideline': 'Buug-hage / tilmaan', 'Video': 'Muuqaal',
  'Market prices — Mogadishu': 'Qiimaha suuqa — Muqdisho', 'Market price': 'Qiimaha suuqa', 'Market': 'Suuqa', 'Price': 'Qiimaha', 'Currency': 'Lacagta', 'Per': 'Halkii',
  'Price type': 'Nooca qiimaha', 'Retail (shop / market stall)': 'Tafaariiq (dukaan / miis suuq)', 'Wholesale (trader)': 'Jumlad (ganacsade)', 'Farm gate (what we got)': 'Albaabka beerta (waxa aan helnay)',
  'Latest price': 'Qiimihii ugu dambeeyay', 'Change': 'Isbeddel', 'When': 'Goorma', 'Crop': 'Dalagga', 'All': 'Dhammaan',
  'Official price data (staple foods)': 'Xogta qiimaha rasmiga ah (cuntooyinka aasaasiga ah)',
  'No free website gives daily vegetable prices for Mogadishu, so the team keeps its own: when you pass a market (or sell our cucumbers), log the price. Once a week is enough to see the trend.': 'Ma jiro website bilaash ah oo bixiya qiimaha khudaarta maalin kasta ee Muqdisho, sidaas darteed kooxdu way qortaa: markaad suuq marto (ama aad iibiso qajaarkeena), qor qiimaha. Hal mar usbuucii ayaa ku filan si loo arko isbeddelka.',
  'No prices logged yet. Tap 🏷️ Log a price — cucumber at Bakaara is a good start.': 'Weli qiime lama qorin. Taabo 🏷️ Qor qiime — qajaarka Bakaara waa bilow wanaagsan.',
  'Change = compared with the price logged before it, same crop, market and unit. ▲ dearer · ▼ cheaper.': 'Isbeddel = marka la barbar dhigo qiimihii ka horreeyay, isla dalag, suuq iyo cabbir. ▲ qaali · ▼ jaban.',
  'Cucumber': 'Qajaar', 'Tomato': 'Yaanyo', 'Sweet pepper': 'Basbaas macaan', 'Hot pepper': 'Basbaas kulul', 'Onion': 'Basal', 'Watermelon': 'Qare', 'Lettuce': 'Saladh', 'Other': 'Kale',
  '© 2026 SNU-FAES, Somali National University. All rights reserved.': '© 2026 SNU-FAES, Jaamacadda Ummadda Soomaaliyeed. Xuquuqda oo dhan way dhowran tahay.',
  /* ---- v1.9: glance strip, budget scenarios ---- */
  'tasks done': 'hawlo la qabtay', 'recorded today': 'maanta la qoray', 'open problems': 'dhibaatooyin furan', 'Safe': 'Ammaan', 'to harvest': 'in la gooso', 'harvest from': 'goosasho laga bilaabo',
  'Total planned costs': 'Wadarta kharashka la qorsheeyay', 'Season forecast: income and profit': 'Saadaasha xilliga: dakhli iyo faa\'iido',
  '📉 Low price — bad market (US$ per kg)': '📉 Qiime hoose — suuq xun (US$ halkii kg)', '➖ Middle price — normal market (US$ per kg)': '➖ Qiime dhexe — suuq caadi ah (US$ halkii kg)',
  '📈 High price — good market (US$ per kg)': '📈 Qiime sare — suuq wanaagsan (US$ halkii kg)', 'Low (bad market)': 'Hoose (suuq xun)', 'Middle (normal market)': 'Dhexe (suuq caadi ah)', 'High (good market)': 'Sare (suuq wanaagsan)',
  'Market': 'Suuqa', 'Price/kg': 'Qiimaha/kg', 'Income': 'Dakhli', 'Profit': 'Faa\'iido', '🔮 Season forecast — 3 price scenarios': '🔮 Saadaasha xilliga — 3 xaaladood oo qiime',
  '📋 From the plan': '📋 Qorshaha', '🥒 From the harvest so far': '🥒 Goosashada ilaa hadda', 'No harvest recorded in this period yet.': 'Weli goosasho lama diiwaangelin muddadan.',
  'Enter the expected harvest (kg) to see the forecast': 'Geli goosashada la filayo (kg) si aad u aragto saadaasha', 'Enter the planned costs above to see the profit.': 'Geli kharashka la qorsheeyay kor si aad u aragto faa\'iidada.',
  'Prices per kg:': 'Qiimaha halkii kg:', 'from the season plan': 'qorshaha xilliga laga soo qaaday', 'standard prices — change them in the season plan': 'qiimayaal caadi ah — ka beddel qorshaha xilliga',
  'Everything here is worked out automatically from the records.': 'Wax walba halkan si toos ah ayaa looga xisaabiyaa diiwaannada.',
  'expected': 'la filayo', 'costs spent so far (no plan)': 'kharashka ilaa hadda (qorshe ma jiro)', 'planned costs': 'kharashka la qorsheeyay', 'good harvest': 'goosasho wanaagsan', 'costs spent': 'kharashka la bixiyay',
  '⚖️ Break-even price per kg:': '⚖️ Qiimaha khasaare la\'aanta ah (halkii kg):',
  'Price per unit (US$)': 'Qiimaha halkii (US$)', 'fills in the total for you': 'wadarta ayuu kuu buuxinayaa', 'How many (workers, days, trips…)': 'Immisa (shaqaale, maalmo, safarro…)',
  'Price for each (US$)': 'Qiimaha mid kasta (US$)', 'fills in the amount for you': 'lacagta ayuu kuu buuxinayaa', 'optional': 'ikhtiyaari',
  'Update the app now': 'Cusboonaysii app-ka hadda', 'Updating the app…': 'App-ka waa la cusboonaysiinayaa…', 'You need internet to update the app.': 'Waxaad u baahan tahay internet si aad u cusboonaysiiso app-ka.',
  'Farm gate (our greenhouses)': 'Albaabka beerta (aqal-dhirteena)', 'sack': 'jawaan', 'piece': 'xabbo', 'box / carton': 'sanduuq / kartoon'
};

/* Texts with numbers or names in them. Each is a pattern and the Somali text ($1, $2 = the parts in brackets). */
const SO_PATTERNS = [
  [/^Wrong username or password\. (\d+) tr(?:ies|y) left before a (\d+)-minute wait\.$/, 'Magaca isticmaalaha ama furaha sirta waa khalad. $1 isku day ayaa kuu haray ka hor sugitaan $2 daqiiqo ah.'],
  [/^Too many wrong passwords\. Try again in (\d+) minute\(?s?\)?\.$/, 'Furayaal sir oo khalad ah oo badan. Isku day mar kale $1 daqiiqo kadib.'],
  [/^(\d+) wrong passwords\. Wait (\d+) minutes, then try again \((\d+) more wait\(s\) before the login is blocked\)\.$/, '$1 furayaal sir oo khalad ah. Sug $2 daqiiqo, kadib isku day ($3 sugitaan oo kale ka hor inta aan gelitaanka la xannibin).'],
  [/^(\d+)\/(\d+) done$/, '$1/$2 waa la qabtay'],
  [/^(\d+) today$/, '$1 maanta'],
  [/^(\d+) in Mogadishu$/, '$1 Muqdisho'],
  [/^⏰ Not done yesterday \((\d+)\)$/, '⏰ Shalay lama qaban ($1)'],
  [/^📒 Recorded today \((\d+)\)$/, '📒 Maanta la diiwaangeliyay ($1)'],
  [/^All logged prices \((\d+)\)$/, 'Dhammaan qiimayaasha la qoray ($1)'],
  [/^Recorded so far: (.+) L$/, 'Ilaa hadda la diiwaangeliyay: $1 L'],
  [/^(\d+) tasks?$/, '$1 hawlood'],
  [/^My tasks \((\d+)\)$/, 'Hawlahayga ($1)'],
  [/^Whole team \((\d+)\)$/, 'Kooxda oo dhan ($1)'],
  [/^Good morning, (.+)$/, 'Subax wanaagsan, $1'],
  [/^Good afternoon, (.+)$/, 'Galab wanaagsan, $1'],
  [/^Good evening, (.+)$/, 'Fiid wanaagsan, $1'],
  [/^(\d+) min$/, '$1 daqiiqo'],
  [/^(\d+) min ago$/, '$1 daqiiqo kahor'],
  [/^(\d+) hours? ago$/, '$1 saac kahor'],
  [/^(\d+) days ago$/, '$1 maalmood kahor'],
  [/^last active (.+)$/, m => 'markii ugu dambeysay ' + tr(m[1])],
  [/^at (\d\d:\d\d)$/, 'saacadda $1'],
  [/^at (\d\d:\d\d) on (.+)$/, m => 'saacadda ' + m[1] + ', ' + tr(m[2])],
  [/^Every (\d+) days$/, '$1 maalmood kasta'],
  [/^Weekly: (.+)$/, m => 'Usbuuc kasta: ' + m[1].split(', ').map(tr).join(', ')],
  [/^(.+) until (\d{4}-\d\d-\d\d)$/, m => tr(m[1]) + ' ilaa ' + m[2]],
  [/^from (\d{4}-\d\d-\d\d)$/, 'laga bilaabo $1'],
  [/^planned by (.+)$/, 'waxaa qorsheeyay $1'],
  [/^Offline · (\d+) waiting$/, 'Internet ma jiro · $1 sugaya'],
  [/^📶 No signal · (\d+) waiting$/, '📶 Shabakad ma jirto · $1 sugaya'],
  [/^⚠ (\d+) not synced$/, '⚠ $1 lama dirin'],
  [/^⟳ (\d+) to sync$/, '⟳ $1 sugaya in la diro'],
  [/^🔒 (\d+) waiting · log in$/, '🔒 $1 sugaya · gal'],
  [/^Synced ✔ +sent (\d+), received (\d+)$/, 'Waa la cusboonaysiiyay ✔ la diray $1, la helay $2'],
  [/^Welcome, (.+) \((.+)\)$/, m => 'Soo dhawoow, ' + m[1] + ' (' + tr(m[2]) + ')'],
  [/^Please fill: (.+)$/, m => 'Fadlan buuxi: ' + m[1].split(', ').map(tr).join(', ')],
  [/^Today: (\d+) tasks? planned$/, 'Maanta: $1 hawlood ayaa la qorsheeyay'],
  [/^(\d+) records? saved$/, '$1 diiwaan ayaa la kaydiyay'],
  [/^Assign a task on (.+)$/, m => 'Hawl u qoondee ' + tr(m[1])],
  [/^Use (\d+) min for (.+)$/, m => 'Isticmaal ' + m[1] + ' daqiiqo ' + tr(m[2].charAt(0).toUpperCase() + m[2].slice(1))],
  [/^Your app access ends$/, 'Gelitaankaaga app-ka wuu dhammaanayaa'],
  [/^Do not harvest (.+) before (.+)$/, m => 'Ha goosan ' + m[1] + ' ka hor ' + tr(m[2])],
  [/^(\d+) open problems? to fix — tap to see\.$/, '$1 dhibaato furan oo la hagaajinayo — riix si aad u aragto.'],
  [/^Offline: (\d+) record\(s\) are safe on this phone and will sync when internet returns\.$/, 'Internet ma jiro: $1 diiwaan ayaa ammaan ku ah taleefankan, waxaana la diri doonaa marka internet-ku soo laabto.'],
  [/^(.+) is done by the supervisor\. Ask your supervisor if something needs changing\.$/, m => tr(m[1]) + ': waxaa qabta kormeeraha. Weydii kormeerahaaga haddii wax u baahan yihiin beddel.'],
  [/^High water demand \(ET₀ ([\d.]+) mm\): make sure every irrigation session runs fully and tanks are refilled\.$/, 'Baahi biyo oo sarreysa (ET₀ $1 mm): hubi in xilli kasta oo waraabin si buuxda u socdo oo haamaha dib loo buuxiyo.'],
  [/^Low water demand \(ET₀ ([\d.]+) mm\): feel the soil before the afternoon irrigation — avoid over-watering\.$/, 'Baahi biyo oo hoosaysa (ET₀ $1 mm): taabo ciidda ka hor waraabinta galabta — ka fogow biyo badan.'],
  [/^Humidity ([^·]+)$/, 'Qoyaan $1'], [/^rain ([^·]+)$/, 'roob $1'], [/^wind ([^·]+)$/, 'dabayl $1'],
  [/^The sowing date of (.+) is not set — the supervisor sets it in ⚙️ Farm settings\.$/, 'Taariikhda beeritaanka $1 lama gelin — kormeeraha ayaa geliya ⚙️ Dejinta beerta.'],
  [/^(.+) is on day (\d+) after sowing\.$/, '$1 wuxuu joogaa maalinta $2 beeritaanka kadib.'],
  [/^(.+) is not sown yet on this date\.$/, '$1 weli lama beerin taariikhdan.'],
  [/^Tomorrow: (.+), rain (.+)$/, 'Berri: $1, roob $2'],
  [/^Outside weather for (.+)$/, 'Hawada dibadda ee $1'],
  [/^of drip in total \(e\.g\. (.+) min\)\. Recorded so far: (.+)\.$/, 'drip ah wadar ahaan (tusaale $1 daqiiqo). Ilaa hadda la diiwaangeliyay: $2.'],
  [/^\(day (\d+)\) — (smallest|small|medium|highest) watering$/, m => '(maalinta ' + m[1] + ') — waraabin ' + { smallest: 'aad u yar', small: 'yar', medium: 'dhexe', highest: 'ugu badan' }[m[2]]],
  [/^— (smallest|small|medium|highest) watering: about$/, m => '— waraabin ' + { smallest: 'aad u yar', small: 'yar', medium: 'dhexe', highest: 'ugu badan' }[m[1]] + ': qiyaastii'],
  [/^The planned (\d+) min matches the need\. ✔$/, '$1 daqiiqo ee la qorsheeyay waxay le\'eg yihiin baahida. ✔'],
  [/^The planned (\d+) min gives about (\d+)% more water than the crop needs — feel the soil before the afternoon session; avoid run-off\.$/, '$1 daqiiqo ee la qorsheeyay waxay bixinayaan qiyaastii $2% biyo ka badan baahida dalagga — taabo ciidda ka hor xilliga galabta; ka fogow biyo qulqulaya.'],
  [/^The planned (\d+) min gives about (\d+)% less than the crop needs — check for wilting; the supervisor may add time\.$/, '$1 daqiiqo ee la qorsheeyay waxay ka yar yihiin baahida dalagga qiyaastii $2% — hubi engegga; kormeeraha ayaa wakhti ku dari kara.'],
  [/^expected (.+)$/, 'la filayo $1'],
  [/^planned (.+)$/, 'la qorsheeyay $1'],
  [/^now (.+)$/, 'hadda $1'],
  [/^(\d+) records$/, '$1 diiwaan'],
  [/^([\d.,]+) kg harvested$/, '$1 kg ayaa la goostay'],
  [/^Username: ([^·]+)$/, 'Magaca isticmaalaha: $1'],
  [/^Access until ([^·]+)$/, m => 'Wuu shaqaynayaa ilaa ' + tr(m[1])],
  [/^(\d+) record\(s\) are not sent yet\. Connect to the internet and sync before logging out, or they would be lost\.$/, '$1 diiwaan weli lama dirin. Ku xirmo internet oo dir ka hor intaadan ka bixin, haddii kale way lumayaan.']
];

/* Somali text of the main Guide sections (❓ Guide). The other sections (fertilizer, water, data) stay in English for now. */
const SO_GUIDE = {
  intro: `<p class="muted">Buugga diiwaanka beerta Greenhouse-ka SNU. Hal xeer: <b>diiwaangeli isla maalinta</b>, isla markaad shaqada qabato.</p>
    <p class="hint">Qaybaha 1, 2, 4, 5 iyo 6 waa Soomaali. Qaybaha kale (bacriminta, waraabinta, xogta) weli waa Ingiriis.</p>`,
  start: `<ol>
    <li>Fur <b>xiriirka app-ka</b> ee kormeeruhu kuu soo diray (WhatsApp).</li>
    <li>Ku gal <b>magacaaga isticmaalaha iyo furahaaga sirta</b>. Ha isticmaalin gelitaanka qof kale — diiwaan kasta wuxuu muujinayaa cidda samaysay.</li>
    <li><b>Ku rakib app-ka</b> taleefankaaga: <a class="btn small primary" href="#/install">📲 I tus sida</a><br>Android: Chrome <b>⋮ → Install app</b>. iPhone: Safari <b>Share → Add to Home Screen</b>. Kadib had iyo jeer ka fur astaanta <b>SNU Records</b>.</li>
    <li>Tag <b>📅 Hawlaha → 📅 Ku xir kalandarkayga</b>. Subax kasta 6:30 wuxuu ku tusaa qorshaha beerta, wuuna ku xusuusiyaa hawl kasta ka hor. Sidoo kale riix <b>🔔 Daar xusuusinta app-ka</b>.</li>
    <li>Ku dar sawirkaaga: <b>⚙️ → ✏️ Wax ka beddel bogga</b>.</li>
    <li>Luqadda: <b>⚙️ → Luqadda</b> → English ama Soomaali.</li>
    <li>Markii ugu horreysay internet ayaad u baahan tahay si aad u gasho. Kadib app-ku wuxuu shaqeeyaa internet la'aan.</li></ol>`,
  daily: `<ol>
    <li>Fur app-ka. <b>🏠 Maanta</b> wuxuu ku tusaa <b>hawlahaaga</b> saddexda xilli ee shaqada — 🌅 <b>Subax 7–9</b>, ☀️ <b>Duhur 12–1</b>, 🌇 <b>Galab 4–6</b> — iyo digniinaha (tusaale: ha goosan buufin kadib). Riix <b>👥 Kooxda oo dhan</b> si aad u aragto hawlaha qof walba.</li>
    <li>Eeg <b>💧 talada waraabinta</b>: inta biyo ah ee dalaggu u baahan yahay maanta, oo laga xisaabiyay hawada.</li>
    <li>Qabo hawsha → riix <b>Diiwaangeli</b> agteeda → hubi qiyaasaha → <b>💾 Kaydi</b>. Hawshu waxay helaysaa ✓.</li>
    <li>Shaqo kale ma qabatay? Riix <b>＋</b> weyn oo dooro waxa aad qabatay.</li>
    <li>Dhibaato ma aragtay (dillaac, cayayaan, shabag jeexan)? Diiwaangeli <b>🔍 Caafimaadka dhirta</b> ama <b>🔧 Dhibaato</b> oo ku dar sawir.</li>
    <li>Haddii aad kaliya u baahan tahay inaad hawl calaamadiso (foom la'aan), riix goobaabinta dhinaca midig.</li>
    <li>Lacag ma bixisay (shaqaale, gaadiid, dayactir)? Diiwaangeli <b>💸 Kharash</b>. Abuur, bacrimiye ama sun la iibsaday → <b>📦 Agabka</b>.</li></ol>`,
  sync: `<p>Wax walba marka hore waxaa lagu kaydiyaa taleefanka, kadibna waxaa loo diraa Google Sheet-ka kooxda.</p>
    <table class="data"><tr><th>Xariiqda sare</th><th>Macnaha</th></tr>
    <tr><td>✔ Waa la cusboonaysiiyay</td><td>Wax walba waxay ku jiraan sheet-ka kooxda.</td></tr>
    <tr><td>⟳ 3 sugaya in la diro</td><td>Dhowaan ayaa la dirayaa.</td></tr>
    <tr><td>📶 Shabakad ma jirto · 3 sugaya</td><td>Waxaa lagu kaydiyay taleefankaaga. Si toos ah ayaa loo diri doonaa marka internet-ku soo laabto.</td></tr>
    <tr><td>🔒 Lama galin</td><td>Mar kale gal (furaha sirta waa la beddelay ama gelitaanku wuu dhammaaday).</td></tr></table>
    <p>Riix xariiqda sare si aad hadda u dirto. <span style="color:#ffb300">Dhibic oranji ah</span> oo diiwaan ku taal waxay ka dhigan tahay in aan weli la dirin. <b>Ha ka saarin app-ka hana ka bixin inta diiwaanno sugayaan.</b></p>`,
  gap: `<ul>
    <li><b>🛡️ Buufin</b> kadib, had iyo jeer geli <b>PHI</b>-da (muddada sugitaanka goosashada ka hor, maalmo) ee calaamadda alaabta. Qof walba wuxuu arkayaa <i>"Ha goosan ka hor …"</i>.</li>
    <li>Foomka <b>🥒 Goosashada</b> wuxuu noqonayaa casaan haddii aysan weli ammaan ahayn. Ha goosan — u sheeg kormeerahaaga.</li>
    <li>Dharka badbaadada waa qasab buufin kasta iyo bacrimin kasta. Si daacad ah u diiwaangeli.</li>
    <li>Booqde kasta ku diiwaangeli <b>🪪 Diiwaanka booqdayaasha</b> oo u sharax xeerarka nadaafadda.</li>
    <li>Buuxi diiwaanka waraabinta <b>xilli kasta</b> (subax, duhur, galab).</li></ul>`,
  fix: `<ul>
    <li>Ka fur diiwaanka <b>📒 Diiwaannada</b> → <b>✏️ Wax ka beddel</b> ama <b>🗑 Tirtir</b>. Waxaad beddeli kartaa kaliya <b>diiwaannadaada</b>; kuwa kale kormeeraha weydii.</li>
    <li><b>⧉ Mar kale isku mid</b> wuxuu koobiyeeyaa diiwaan — waxtar u leh xilliga waraabinta xiga.</li>
    <li>Diiwaannada la tirtiray waxay ku jiraan Google Sheet-ka iyagoo lagu calaamadeeyay DELETED, markaa waxba si kama' ah uma lumaan.</li>
    <li>Ma ilowday furaha sirta? Kaliya <b>kormeeraha guud</b> ayaa ku siin kara mid cusub — u dir magacaaga iyo lambarka ardayga.</li>
    <li>Gelitaankaagu wuxuu shaqeeyaa ilaa 4 bilood. App-ku wuu ku digayaa 2 toddobaad ka hor intuusan dhammaan; kormeeraha guud weydii inuu cusboonaysiiyo haddii loo baahdo.</li></ul>`
};

/* ---------- the translator ---------- */
const _trCache = new Map();
function tr(s) {
  if (I18N.lang !== 'so' || s == null) return s;
  const str = String(s);
  if (_trCache.has(str)) return _trCache.get(str);
  const out = trCore(str);
  if (_trCache.size > 4000) _trCache.clear();
  _trCache.set(str, out);
  return out;
}
function trCore(str) {
  const lead = str.match(/^\s*/)[0], trail = str.match(/\s*$/)[0];
  const t = str.replace(/\s+/g, ' ').trim();
  if (!t || !/[A-Za-z]/.test(t)) return str;
  const hit = trFind(t);
  if (hit != null) return lead + hit + trail;
  // "Morning · 30 min" or "Irrigation — morning · 🌿 Vegetative": translate each part.
  for (const sep of [' · ', ' — ', ' → ']) {
    if (t.includes(sep)) {
      const parts = t.split(sep), done = parts.map(p => { const h = trFind(p); return h == null ? trCore(p) : h; });
      if (done.some((p, i) => p !== parts[i])) return lead + done.join(sep) + trail;
    }
  }
  return str;
}
function trFind(t) {
  if (Object.prototype.hasOwnProperty.call(SO, t)) return SO[t];
  // Leave out emoji, signs and numbers at the start and ':' '…' '?' '·' at the end, then look up again.
  const m = t.match(/^([^A-Za-z(]*)(.*?)([\s:.…!?·]*)$/);
  const pre = m ? m[1] : '', suf = m ? m[3] : '';
  const cands = [];   // [text to look up, start to put back, end to put back]
  if (pre) cands.push([t.slice(pre.length), pre, '']);
  if (m && m[2] && (pre || suf)) cands.push([m[2], pre, suf]);
  for (const [c, a, b] of cands) if (Object.prototype.hasOwnProperty.call(SO, c)) return a + SO[c] + b;
  const pat = s => {
    for (const [re, rep] of SO_PATTERNS) { const x = s.match(re); if (x) return typeof rep === 'function' ? rep(x) : s.replace(re, rep); }
    return null;
  };
  for (const [c, a, b] of [[t, '', ''], ...cands]) { const q = pat(c); if (q != null) return a + q + b; }
  return null;
}
/* Multi-line messages (alert / confirm): line by line. */
const trLines = s => I18N.lang === 'so' && typeof s === 'string' ? s.split('\n').map(tr).join('\n') : s;

/* Translate everything under a part of the page: text, placeholders, titles and labels for screen readers. */
const _skipTags = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1 };
function trTree(root) {
  if (I18N.lang !== 'so' || !root) return;
  if (root.nodeType === 3) { trText(root); return; }
  if (root.nodeType !== 1 || _skipTags[root.tagName] || root.closest('[data-notr]')) return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode: n => n.nodeType === 1 && (_skipTags[n.tagName] || n.hasAttribute('data-notr')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  });
  let n = root;
  do {
    if (n.nodeType === 3) trText(n);
    else trAttrs(n);
  } while ((n = walk.nextNode()));
}
function trText(node) {
  const v = node.data;
  if (!v || !/[A-Za-z]/.test(v)) return;
  const x = tr(v);
  if (x !== v) node.data = x;
}
function trAttrs(el) {
  // A choice whose value is its own text keeps the English value (that is what gets saved).
  if (el.tagName === 'OPTION' && !el.hasAttribute('value')) el.setAttribute('value', el.textContent);
  for (const a of ['placeholder', 'title', 'aria-label']) {
    const v = el.getAttribute(a);
    if (v && /[A-Za-z]/.test(v)) { const x = tr(v); if (x !== v) el.setAttribute(a, x); }
  }
}
if (I18N.lang === 'so') {
  document.documentElement.lang = 'so';
  // Dates: where the browser has no Somali month and day names, write them here.
  let hasSo = false;
  try { hasSo = Intl.DateTimeFormat.supportedLocalesOf(['so']).length > 0; } catch (e) { /* old browser */ }
  if (!hasSo) {
    const NAMES = { Sunday: 'Axad', Monday: 'Isniin', Tuesday: 'Talaado', Wednesday: 'Arbaco', Thursday: 'Khamiis', Friday: 'Jimce', Saturday: 'Sabti',
      Sun: 'Axd', Mon: 'Isn', Tue: 'Tal', Wed: 'Arb', Thu: 'Kha', Fri: 'Jim', Sat: 'Sab',
      January: 'Janaayo', February: 'Febraayo', March: 'Maarso', April: 'Abriil', May: 'May', June: 'Juun', July: 'Luuliyo', August: 'Ogost',
      September: 'Sebtembar', October: 'Oktoobar', November: 'Nofembar', December: 'Desembar',
      Jan: 'Jan', Feb: 'Feb', Mar: 'Mar', Apr: 'Abr', Jun: 'Jun', Jul: 'Lul', Aug: 'Ogs', Sep: 'Seb', Sept: 'Seb', Oct: 'Okt', Nov: 'Nof', Dec: 'Des' };
    const soNames = s => s.replace(/[A-Za-z]+/g, w => NAMES[w] || w);
    const d1 = Date.prototype.toLocaleDateString, d2 = Date.prototype.toLocaleString;
    Date.prototype.toLocaleDateString = function (loc, opt) { return soNames(d1.call(this, 'en-GB', opt)); };
    Date.prototype.toLocaleString = function (loc, opt) { return soNames(d2.call(this, 'en-GB', opt)); };
  }
  ['alert', 'confirm', 'prompt'].forEach(k => { const orig = window[k].bind(window); window[k] = (msg, ...rest) => orig(trLines(msg), ...rest); });
  const start = () => {
    trTree(document.body);
    new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(trTree))).observe(document.body, { childList: true, subtree: true });
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
}
