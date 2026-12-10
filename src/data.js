/* ================= voco The Hague: everything the pieces are built from =================
   Every fact here was read on thehague.vocohotels.com (10 December 2026). Where the site gives no
   figure (prices, start times), there is none here either: Eadem marks the gap instead of filling it. */
const SITE = 'thehague.vocohotels.com';
const U = p => 'https://' + SITE + p;
const BRAND = { name:'voco The Hague', short:'voco', host:SITE, ig:'vocothehague', li:'voco The Hague', addr:'Kneuterdijk 8, 2514 EN Den Haag', tel:'+31 70 218 5600', mail:'vocothehague@ihg.com', legal:'This hotel is owned by UBM Hotel Kneuterdijk B.V. and managed by IHG Management (the Netherlands) B.V.' };

const PHOTO = {
  facade:{ u:'/wp-content/uploads/2025/03/Voco-Hotel-the-hague-facade-vanuit-linkerhoek.jpg', l:'Facade on Kneuterdijk', tone:'sand' },
  suite:{ u:'/wp-content/uploads/2025/03/voco_The_-Hague_Hotel_Kneuterdijk_Suite_main.jpg', l:'Kneuterdijk Suite', tone:'sand' },
  premium:{ u:'/wp-content/uploads/2025/05/Premium-room-voco-The-Hague-1-e1794319691602.jpg', l:'Premium room', tone:'sand' },
  family:{ u:'/wp-content/uploads/2025/05/voco_the_Hague_Suites_and_rooms_standard_family_room.jpg', l:'Family room', tone:'sand' },
  botanica:{ u:'/wp-content/uploads/2025/03/Voco-Hotel-the-hague-dining-botanica-restaurant-lounge-bar-1024x683.jpg', l:'Botanica', tone:'' },
  dinner:{ u:'/wp-content/uploads/2025/03/Voco-Hotel-den-haag-fine-dining-experience-botanica-restaurant-lounge-bar-scaled.jpg', l:'Dinner at Botanica', tone:'' },
  ultramarijn:{ u:'/wp-content/uploads/2025/03/Voco-Hotel-the-hague-dining-ultramarijn-lounge-bar-1024x683.jpg', l:'Ultramarijn Wonderbar', tone:'dark' },
  city:{ u:'/wp-content/uploads/2025/03/voco-the-hague-where-city-meets-beach.jpg', l:'The Hague, city and beach', tone:'blue' },
  nye:{ u:'/wp-content/uploads/2025/09/voco-Formitable-ticket-pics-25.jpg', l:'NYE Party', tone:'dark' },
  lpc:{ u:'/wp-content/uploads/2026/02/2.jpg', l:'Le Petit Chef', tone:'dark' },
  pet:{ u:'/wp-content/uploads/2025/05/Voco-ChiMedia-8672-scaled.jpg', l:'Pet package', tone:'sand' } };

/* One topic, all media: each topic carries its facts once. Every channel builds from the same entry. */
const TOPICS = {
  nye:{ name:'NYE Party', kind:'Event', photo:'nye', page:'/offers/nye-party-at-voco-the-hague/', kicker:'New Year’s Eve · 31 December',
    hooks:['Dinner first. Then the dance floor.', 'One night, two rooms, one countdown.', 'See 2026 out in the Royal Quarter.'],
    line:'A four-course dinner at Botanica, then the party moves to Ultramarijn Wonderbar until 01:00.',
    short:'Four courses at Botanica, then Ultramarijn until 01:00.',
    facts:[['Festive dinner','18:00–21:00 · Botanica'],['Party','21:00–01:00 · Ultramarijn Wonderbar'],['VIP area','Champagne service and bites']],
    cta:['Get your tickets','amsterdamnye.com'], url:'amsterdamnye.com/en/event/voco-the-hague-nye-party', open:['nyeprice'], kw:['nye','new year','silvester','31 dec','countdown','party'],
    chips:['Event','NYE Party','31 December','Botanica and Ultramarijn','tickets via amsterdamnye.com'] },
  lpc:{ name:'Le Petit Chef', kind:'Event', photo:'lpc', page:'/offers/le-petit-chef-experience-at-voco-the-hague/', kicker:'Every Friday and Saturday',
    hooks:['The smallest chef in town cooks on your table.', 'Dinner and a show, on one plate.', 'A table, a projector and a very small chef.'],
    line:'A multi-course dinner where 3D visuals play out on your table between the courses. Classic, vegetarian and kids menus.',
    short:'Dinner with 3D visuals on your table. Every Friday and Saturday.',
    facts:[['When','Every Friday and Saturday'],['Menus','Classic · Vegetarian · Kids'],['Groups of five or more','lepetitchef.vocothehague@ihg.com']],
    cta:['Get your tickets','lepetitchef.com/the-hague'], url:'lepetitchef.com/the-hague', open:['lpctime'], kw:['petit chef','le petit','3d','chef'],
    chips:['Event','Le Petit Chef','every Friday and Saturday','three menus','tickets via lepetitchef.com'] },
  sleepdine:{ name:'Sleep and Dine', kind:'Offer', photo:'dinner', page:'/offers/sleep-and-dine/', kicker:'Stay · Breakfast · Dinner',
    hooks:['Dinner is downstairs. So is breakfast.', 'Check in. Sit down. Stay put.', 'One booking, three good reasons.'],
    line:'A flexible rate with breakfast at Botanica and a three-course dinner at Ultramarijn, for one or two adults sharing a room.',
    short:'Room, breakfast at Botanica, three courses at Ultramarijn.',
    facts:[['Breakfast','Daily at Botanica'],['Dinner','Three courses at Ultramarijn'],['For','One or two adults, one room'],['Rate','Fully flexible']],
    cta:['Book Sleep and Dine','vocohotels.com'], open:['sdprice'], kw:['sleep and dine','sleep & dine','dine','dinner package'],
    chips:['Offer','Sleep and Dine','breakfast at Botanica','dinner at Ultramarijn','one or two adults','flexible rate'] },
  pet:{ name:'Pet package', kind:'Offer', photo:'pet', page:'/offers/pet-package-2/', kicker:'Four paws welcome',
    hooks:['Bring the one who actually runs the house.', 'Your dog has opinions about hotels.', 'Room for two. Or two and four paws.'],
    line:'One dog or cat per room, with a water bowl, a sleeping mat and a small treat waiting.',
    short:'One dog or cat per room. Bowl, mat and treat are ready.',
    facts:[['Pet fee','{pet} per night'],['Waiting in the room','Water bowl, sleeping mat, a treat'],['House rule','One pet per room, not in the restaurants']],
    cta:['Book the pet package', SITE + '/offers'], open:['pet'], kw:['pet','dog','cat','paws'],
    chips:['Offer','Pet package','dogs and cats','one pet per room','fee per night'] },
  drop:{ name:'Every Drop Counts Room', kind:'Offer', photo:'suite', page:'/offers/every-drop-counts-room/', kicker:'With Made Blue Foundation',
    hooks:['Sleep well. Do some good.', 'A room that gives back, every night.', '€5 a night goes to clean water.'],
    line:'For every night in this room, €5 goes to Made Blue Foundation. You choose the project and take home an impact certificate.',
    short:'€5 per night goes to clean water projects. You choose which.',
    facts:[['Donation','€5 per night'],['Projects','Bangladesh · Sierra Leone · Uganda · Malawi'],['In the room','Refillable bottle, impact certificate']],
    cta:['Book the room','ihg.com'], open:[], kw:['every drop','made blue','water','donat'],
    chips:['Offer','Every Drop Counts Room','€5 per night','Made Blue Foundation','four projects'] },
  royal:{ name:'The Hague Royal Suite', kind:'Offer', photo:'suite', page:'/offers/the-hague-royal-room/', kicker:'With Royal Delft',
    hooks:['Sleep among Delft Blue.', 'A suite with a view of the palace.', 'Royal roots, one floor up.'],
    line:'The Kneuterdijk Suite, dressed with Royal Delft pieces. Breakfast at Botanica and tickets for the Royal Delft Museum are included.',
    short:'The Kneuterdijk Suite with Royal Delft, breakfast and museum tickets.',
    facts:[['Included','Breakfast at Botanica'],['Also included','Royal Delft Museum tickets'],['Available until','31 March {royal}']],
    cta:['Ask for the suite','reservations.vocothehague@ihg.com'], open:['royal'], kw:['royal suite','royal room','delft','prinsjesdag'],
    chips:['Offer','Royal Suite','with Royal Delft','breakfast included','museum tickets','until 31 March'] },
  fair:{ name:'Royal Christmas Fair', kind:'City', photo:'city', page:'/4162/', kicker:'Lange Voorhout · 3 to 23 December',
    hooks:['The Royal Christmas Fair is on.', 'Fairy lights outside. A warm bed inside.', 'Christmas in The Hague starts on Lange Voorhout.'],
    line:'The Royal Christmas Fair runs on Lange Voorhout from 3 to 23 December. Our guide has the details, our rooms have the rest.',
    short:'On Lange Voorhout until 23 December. Our guide has the details.',
    facts:[['Where','Lange Voorhout, The Hague'],['When','3 to 23 December 2026'],['Our guide','The Hague explorer']],
    cta:['Read our guide', SITE + '/the-hague-explorer'], open:[], kw:['christmas','fair','xmas','festive','season'],
    chips:['City event','Royal Christmas Fair','3 to 23 December','Lange Voorhout','from your Explorer guide'] },
  breakfast:{ name:'Breakfast at Botanica', kind:'House', photo:'botanica', page:'/dining/', kicker:'Good morning',
    hooks:['Mornings start at Botanica.', 'Coffee first. Then everything else.', 'Breakfast is served downstairs.'],
    line:'Seasonal and local, served at Botanica every morning.',
    short:'Seasonal and local, every morning at Botanica.',
    facts:[['Monday to Friday','6:30–10:30'],['Saturday and Sunday','7:00–11:00'],['Lunch','Daily 12:00–16:00']],
    cta:['See the menu','botanicarestaurant.nl'], url:'botanicarestaurant.nl/menu/', open:[], kw:['breakfast','botanica','lunch','morning'],
    chips:['House','Breakfast','Botanica','weekdays 6:30–10:30','weekends 7:00–11:00'] },
  grutto:{ name:'De Grutto', kind:'House', photo:'botanica', page:'/meeting-and-event/', kicker:'Meetings and events',
    hooks:['Meet De Grutto.', 'Our newest room has a name.', 'A new room for your next idea.'],
    line:'De Grutto is our newest event space. Catering is tailored and the team plans it with you.',
    short:'Our newest event space, opened in 2026.',
    facts:[['Opened','2026'],['All spaces together','Events for up to 300 guests'],['Events team','sales.vocothehague@ihg.com']],
    cta:['Plan your event','sales.vocothehague@ihg.com'], open:['gruttom2','gruttoeq'], kw:['grutto','meeting','event space','conference'],
    chips:['House','De Grutto','new event space','events team','from your Explorer'] } };
const TOPIC_ORDER = ['nye','lpc','fair','sleepdine','pet','drop','royal','breakfast','grutto'];

/* Open facts: what the site does not say. One answer fills every piece. */
const OPEN = {
  nyeprice:{ q:'What does a ticket cost?', why:'The NYE page gives no price. The pieces link to the tickets instead.', ph:'e.g. from € …', label:'Tickets' },
  lpctime:{ q:'What time does Le Petit Chef start?', why:'The page says Friday and Saturday, but no time.', ph:'e.g. 18:30', label:'Start' },
  sdprice:{ q:'From what price per night?', why:'The offer page shows no rate. Prices only go out with a source and an end date.', ph:'e.g. from € … per night', label:'From' },
  pet:{ q:'Is the pet fee €30 or €35 per night?', why:'«Come on in» says €30, the pet package page says €35.', opts:['€35','€30'], label:'Pet fee' },
  royal:{ q:'Is the Royal Suite available until 31 March 2027?', why:'The page says «from 8th of August to 31st of March 2026».', opts:['2027','2026'], label:'Until' },
  gruttom2:{ q:'How many people fit in De Grutto, and how many m²?', why:'The site names the room but gives no capacity.', ph:'e.g. … people, … m²', label:'Capacity' },
  gruttoeq:{ q:'Which equipment is included?', why:'Not on the site.', ph:'e.g. screen, sound, daylight', label:'Equipment' } };

/* Read on the offers page */
const OFFERS_LIVE = [
  ['Cyber Exclusive Sale', '20 % for everyone, up to 30 % for IHG One Rewards members · booking closed on 3 December', 'ended'],
  ['Free Breakfast Offer', 'Breakfast at no extra cost with a room', ''],
  ['Stay Longer and Save', 'Up to 15 % on three nights or more', ''],
  ['NYE Party at voco The Hague', 'Dinner at Botanica, party at Ultramarijn · 31 December', 'nye'],
  ['Every Drop Counts Room', '€5 per night goes to Made Blue Foundation', 'drop'],
  ['The Hague By Bike', 'Room with breakfast, second breakfast on the house', ''],
  ['Le Petit Chef Experience', 'Every Friday and Saturday', 'lpc'],
  ['Celebrate the Season: book your event', 'Festive group dinners and receptions, November to January', ''],
  ['Celebrate the Season: book your room', 'Winter stays, November to January', ''],
  ['The Hague Royal Suite', 'With Royal Delft · until 31 March', 'royal'] ];

/* Website: what Eadem found that does not add up. Each one checked on the live page. */
const FIXES = [
  { id:'cyber', t:'The Cyber Exclusive Sale ended on 3 December', d:'It is still the first offer on the offers page and says the sale is on. Booking closed on 3 December.', url:'/offers/', ut:SITE + '/offers', b:'The Cyber Exclusive Sale is on.', a:'Moved to past offers', btn:'Take it down',
    ctx:'The offers page is where guests look for a deal. An offer they can no longer book costs trust and a click.', snip:'<mark>Cyber Exclusive Sale: Members Save More</mark> · The Cyber Exclusive Sale is on. Everyone saves 20% …' },
  { id:'nye2026', t:'The offers page still rings in 2026', d:'The teaser for the NYE party says 2026. The party page itself says 2027.', url:'/offers/', ut:SITE + '/offers', b:'Ready to ring in 2026 the voco way?', a:'Ready to ring in 2027 the voco way?',
    ctx:'The teaser was written for last year’s party and carried over. From now on the year comes from the event date, so it cannot fall behind.', snip:'NYE Party at voco The Hague · <mark>Ready to ring in 2026 the voco way?</mark> Book your ticket here …' },
  { id:'nyemeta', t:'Google shows the Royal Room under the NYE party', d:'The description that search engines show for the NYE page is the text of the Royal Room offer.', url:'/offers/nye-party-at-voco-the-hague/', ut:'NYE Party page', b:'Celebrate Prinsjesdag with our limited-edition Royal Room …', a:'Dinner at Botanica, then the party at Ultramarijn Wonderbar: New Year’s Eve at voco The Hague.',
    ctx:'This text is not visible on the page. It appears in search results and when the link is shared. It was copied along from another offer.', snip:'Search result: <b>Special Offer NYE Party at voco The Hague</b><br><mark>Celebrate Prinsjesdag with our limited-edition Royal Room. Learn about Dutch monarchy, Delft Blue design …</mark>' },
  { id:'petfee', t:'Two prices for the pet fee', d:'«Come on in» says €30 per night. The pet package page says €35.', url:'/come-on-in/', ut:'Come on in and Pet package', b:'€30 per night', a:'{pet} per night', needs:'pet',
    ctx:'Both pages are live. A guest who reads one and is charged the other will ask at reception.', snip:'Pet-Friendly Stays – Bring your dog or cat for <mark>€30 per night</mark> (max. 1 pet per room).' },
  { id:'petkind', t:'Dogs only, or dogs and cats?', d:'The FAQ on the contact page welcomes «well-behaved dogs» with the «Pet Getaway package». The offer is called Pet package and welcomes dogs and cats.', url:'/contact/', ut:'Contact · FAQ', b:'well-behaved dogs · Pet Getaway package', a:'dogs and cats · Pet package',
    ctx:'One offer, two names and two rules. The FAQ follows the offer page from now on.', snip:'Does the hotel accept pets? Yes. We welcome <mark>well-behaved dogs</mark> when booking our dedicated <mark>Pet Getaway package</mark> …' },
  { id:'checkout', t:'Check-out «by 12am» is midnight', d:'The FAQ says check-out is by 12am. Meant is noon.', url:'/contact/', ut:'Contact · FAQ', b:'check-out is by 12am', a:'check-out is by 12 noon',
    ctx:'12am is midnight. Guests from abroad may read it literally.', snip:'Check-in is from 3pm, and <mark>check-out is by 12am</mark>. If you need a little extra time …' },
  { id:'hours', t:'Opening hours mix two clocks', d:'The dining page writes 24-hour times with PM: «12:00 PM-16:00 PM» and «15:30 PM».', url:'/dining/', ut:'Dining', b:'12:00 PM-16:00 PM', a:'12:00–16:00',
    ctx:'Eadem writes times one way everywhere: 24-hour, with a dash. That is how the NYE page already does it.', snip:'Lunch <mark>12:00 PM-16:00 PM</mark> Monday till Sunday' },
  { id:'royal', t:'The Royal Suite ends before it starts', d:'The page says «from 8th of August to 31st of March 2026». Meant is probably 2027.', url:'/offers/the-hague-royal-room/', ut:'Royal Suite page', b:'31st of March 2026', a:'31 March {royal}', needs:'royal',
    ctx:'The start is in August 2026, so the end cannot be March 2026. One answer from you fixes the page and every piece.', snip:'… our Royal Room, available exclusively from 8th of August to <mark>31st of March 2026</mark>.' },
  { id:'lpcphone', t:'A phone number in a different format', d:'The Le Petit Chef page writes «07 02185616». Every other page uses the international format.', url:'/offers/le-petit-chef-experience-at-voco-the-hague/', ut:'Le Petit Chef page', b:'07 02185616', a:'+31 70 218 5616',
    ctx:'Guests from abroad cannot dial the short form. The digits stay the same.', snip:'… contact us directly at: lepetitchef.vocothehague@ihg.com or via <mark>07 02185616</mark>' },
  { id:'sd', t:'Sleep and Dine: set menu or buffet?', d:'The page promises a three-course set menu at Ultramarijn. The search description says «set menu or buffet» in «one of our designated hotel restaurants».', url:'/offers/sleep-and-dine/', ut:'Sleep and Dine page', b:'set menu or buffet in one of our designated hotel restaurants', a:'three-course set menu at Ultramarijn',
    ctx:'The search description is an older, general text. The page is more precise, so the page wins.', snip:'Search result: Fully flexible rate includes breakfast and three course dinner from <mark>set menu or buffet in one of our designated hotel restaurants</mark> …' },
  { id:'spell', t:'«Flavors» on one page, «flavours» on the next', d:'The home page writes American English, the NYE page British English.', url:'/', ut:'Home and NYE Party page', b:'Bold Flavors & Crafted Drinks', a:'Bold Flavours & Crafted Drinks',
    ctx:'Small, but it shows in every headline. Pick one and Eadem writes it that way everywhere.', snip:'<mark>Bold Flavors</mark> & Crafted Drinks in The Hague · … Think great <mark>flavours</mark>, thoughtful details …' } ];

const PAGES_READ = [['Home','/','1 page'],['Rooms and suites','/suites-rooms/','rooms from 21 to 57 m²'],['Special offers','/offers/','10 offers'],['Come on in','/come-on-in/','facilities and services'],['Dining','/dining/','Botanica, Ultramarijn, Atrium'],['Meeting and Event','/meeting-and-event/','spaces up to 300 guests'],['The Hague explorer','/the-hague-explorer/','10 articles in 2026'],['Sustainability journey','/sustainability-journey/','certificates and partners'],['Contact','/contact/','questions and answers'],['Career','/career/','3 open positions']];

/* ================= Our brand: seven questions ================= */
const MX = [
  { id:'say', n:1, kat:'Foundation', t:'What we say', d:'Who voco The Hague is and how it sounds: role, lines, facts, voice and how guests are addressed.', pct:88, need:'American or British spelling? The site uses both.', act:'Choose a spelling', into:['Offers and packages','Social media','Newsletter','In-house','Website'],
    items:[['VOCO THE HAGUE IN ONE SENTENCE','A design hotel in a former bank building in the Royal Quarter: the reassurance of a big name, without the formality.', SITE + ' · Home','Opens every longer text and sets the angle for short ones.'],
      ['LINES','«Where city meets beach» · «An urban home for the curious explorer» · «Come on in»', SITE + ' · Home and Come on in','Used as they are, never rewritten. One per piece at most.'],
      ['FACTS','Former bank building · Royal Quarter, near Noordeinde Palace · five years in The Hague in 2026 · events for up to 300 guests · Green Key Gold', SITE + ' · Meeting and Event, Explorer, Sustainability','A figure only goes out with its source. These are the ones that have one.'],
      ['VALUES','personal · informal · curious · local', SITE + ' · derived','Decide which of two true sentences gets written.'],
      ['VOICE','Warm and a little playful. Short sentences, a question now and then, never stiff.', SITE + ' · derived from the site','Three openings per piece are written in this voice. You pick one.'],
      ['ADDRESS','«you», first names, hosts instead of staff', SITE + ' · derived','Applies to every channel, also in print.'],
      ['SPELLING','Still open: «flavors» on the home page, «flavours» on the NYE page', SITE + ' · Home and offers','Until you choose, Eadem writes British English.']] },
  { id:'look', n:2, kat:'Design', t:'How we look', d:'Logo, colours, fonts and image style. Everything that gets designed comes from here.', pct:74, need:'Photos and the two font files are missing. With them, every piece looks like the website.', act:'Add your photos', into:['Everything'],
    items:[['COLOURS','#F8B90D yellow · #121212 black · #FCFAF7 cream · #73736F grey · #D5E3BF sage', SITE + ' · measured in the CSS','Yellow marks the one thing to do. Everything else stays calm.'],
      ['FONTS','On the website: Butler for titles, Founders Grotesk for text. In this preview: Bodoni Moda and Hanken Grotesk stand in.', SITE + ' · measured in the CSS','Founders Grotesk is licensed. As soon as the files are here, the stand-ins go.'],
      ['LOGO','voco by IHG · The Hague, dark and white version', SITE + ' · header and footer','Always complete, never redrawn, never on a busy photo.'],
      ['FINCH','The finch in the oval, as a seal', SITE + ' · brand assets','Sits small in a corner. Never talks, never gets a speech bubble.'],
      ['BUTTONS','Yellow pill, black capitals', SITE + ' · measured in the CSS','One per piece. It carries the action.'],
      ['IMAGE STYLE','Bright rooms, plants, daylight. Ultramarijn is the exception: dark and nautical.', SITE + ' · images','Decides which photo fits which place.']] },
  { id:'people', n:3, kat:'People', t:'Who speaks for us', d:'The faces of voco The Hague: who appears in posts, in the newsletter and on pages.', pct:52, need:'Who is the face of the hotel? Two general managers are named, and there is no portrait yet.', act:'Add a portrait', into:['Social media','Newsletter','Website'],
    items:[['SEBASTIEN WILSON','Cluster General Manager, voco The Hague and Crowne Plaza Amsterdam-South', SITE + ' · Explorer, 6 August 2026','Signs the newsletter once you confirm it.'],
      ['MAREKE WATSON','General Manager', SITE + ' · Career','Quoted on the career page. Still current?'],
      ['THE CAPTAIN','The voice of Ultramarijn Wonderbar', SITE + ' · Dining','A character, not a person. Only speaks for the bar.'],
      ['OUR HOSTS','No names on the site yet', 'Rule','Until portraits are here it says «Photo to follow». Invented people never appear.']] },
  { id:'who', n:4, kat:'Audiences', t:'Who we talk to', d:'Who voco The Hague wants to reach, what brings them here and how to talk to them.', pct:80, need:'Real guest questions make every audience more precise.', act:'Add a guest question', into:['Offers and packages','Social media','Newsletter'],
    items:[['CITY EXPLORERS','Couples and friends on a weekend: museums, the palace, the beach', SITE + ' · Home and Explorer','Get the city first, the room second.'],
      ['BUSINESS GUESTS','Here for meetings in the city, want it simple and close', SITE + ' · Contact and Rooms','Short, factual, with times and distances that are confirmed.'],
      ['EVENT PLANNERS','Board meetings, receptions, weddings', SITE + ' · Meeting and Event','Hear about spaces and the team, never about room rates.'],
      ['LOCALS','Come for Botanica, Ultramarijn and Le Petit Chef', SITE + ' · Dining and offers','Get the evening, not the hotel.'],
      ['FAMILIES AND PET OWNERS','Connecting rooms, the pet package', SITE + ' · Rooms and offers','Practical first: what is in the room, what it costs.'],
      ['IHG ONE REWARDS MEMBERS','Book direct, collect points', SITE + ' · offers','Member rates are named as such, with their end date.']] },
  { id:'places', n:5, kat:'Places', t:'Our places', d:'Every place in the house with its name, its hours and what happens there.', pct:82, need:'Atrium has no hours, and De Grutto has no capacity on the site.', act:'Add a fact sheet', into:['In-house','Offers and packages','Website'],
    items:[['BOTANICA','Breakfast Mon–Fri 6:30–10:30, Sat–Sun 7:00–11:00 · lunch daily 12:00–16:00 · +31 70 218 5710', SITE + ' · Dining','Every sign and every offer takes its hours from here.'],
      ['ULTRAMARIJN WONDERBAR','Sun–Thu 15:30–00:00, Fri–Sat 15:30–01:00 · +31 70 218 5705', SITE + ' · Dining','Dark, nautical, cocktails. Gets its own image style.'],
      ['ATRIUM','Private dining under the tree, garden terrace', SITE + ' · Dining, image captions','No hours on the site yet.'],
      ['DE GRUTTO','Newest event space, opened in 2026', SITE + ' · Explorer, 6 August 2026','Capacity and equipment are still missing.'],
      ['THE VAULT','The former bank vault, for private dinners and a vault bar', SITE + ' · Meeting and Event','A story that only this house has.'],
      ['ROOMS AND SUITES','Standard 23–37 m² · Premium 21–41 m² · Suites 41–57 m²', SITE + ' · Rooms and suites','Sizes appear exactly as on the site.'],
      ['AROUND THE HOUSE','Gym 24/7 · lobby shop 24/7 · bikes, e-bikes with a day’s notice · Q-Park Noordeinde below the hotel', SITE + ' · Come on in and Contact','For welcome cards and the pre-arrival mail.']] },
  { id:'formats', n:6, kat:'Formats', t:'Where it goes', d:'Every format with its size and rules, from the offer page to the table card.', pct:72, need:'Your own templates are missing: menu, table card, lobby screen.', act:'Add a template', into:['Everything'],
    items:[['OFFER PAGE','WordPress, as a draft under /offers/', SITE,'You publish. Eadem never does.'],
      ['SOCIAL POST','1080 × 1350 · Instagram, LinkedIn, Facebook · text per channel','Format','On Instagram the link goes in the bio.'],
      ['NEWSLETTER','640 px, tested in Outlook and on the phone','Format','Handed to your newsletter tool as a draft.'],
      ['LOBBY SCREEN','1920 × 1080, readable from two metres','Format','Ends by itself on the last day.'],
      ['TABLE CARD','A6, with QR code, 3 mm bleed','Format','A QR code instead of a link nobody types.'],
      ['POSTER FOR THE LIFT','A3 portrait','Format','One message, large.'],
      ['VIDEO','9:16, 4:5 and 16:9 · 10 seconds','Format','Text stays out of the areas Instagram covers.']] },
  { id:'limits', n:7, kat:'Guardrails', t:'What’s off limits', d:'What every piece has to pass before anyone sees it.', pct:90, need:'What you would never say, only you know. Add it and every piece is checked against it.', act:'Add a rule', into:['Everything'],
    items:[['PRICES','Only with a source and an end date. No price on the site means no price in the piece.','Rule','That is why some pieces link to the tickets instead of naming a price.'],
      ['PEOPLE','No invented guests, hosts or quotes','Rule','A missing portrait stays «Photo to follow».'],
      ['PHOTOS','Only your own. No stock photos, no generated rooms.','Rule','A guest should find the room they saw.'],
      ['PARTNERS','Royal Delft, Made Blue, Le Petit Chef: named in text, logos only with their guidelines', SITE + ' · derived','Checked before every piece goes out.'],
      ['SUSTAINABILITY','Only what is certified: Green Key Gold, BREEAM In-Use Excellent', SITE + ' · Sustainability journey','No «greenest hotel», no figure without a year.'],
      ['THE NAME','voco in lower case, also at the start of a sentence', SITE + ' · derived','Checked in every headline.'],
      ['TIMES AND DATES','24-hour clock with a dash, day before month', 'Rule · derived','18:00–21:00, 31 December. Everywhere.']] } ];

/* ================= Occasion: what an evening like New Year’s Eve needs ================= */
const OCC = { title:'NYE Party', kind:'Event', src:SITE + '/offers', date:new Date(2026, 11, 31), topic:'nye',
  phases:[['Before','Invite and remind'],['On the night','Welcome and guide'],['After','Thank and follow up']],
  items:[
    { ph:0, ch:'social', t:'Invitation as a post', short:'Post', d:'Instagram, LinkedIn and Facebook, text per channel', off:-17, pv:['post',{ vi:2, hook:0 }] },
    { ph:0, ch:'website', t:'Fix the teaser on the offers page', short:'Offers page', d:'It still says 2026. One click.', off:-17, fix:'nye2026' },
    { ph:0, ch:'newsletter', t:'Lead item in the December newsletter', short:'Newsletter', d:'Date card with the two timings and a ticket button', off:-14, pv:['mailsec',{}] },
    { ph:0, ch:'inhouse', t:'Lobby screen', short:'Lobby screen', d:'Runs until the night, ends by itself', off:-14, pv:['in',{ fmt:'screen' }] },
    { ph:0, ch:'inhouse', t:'Table cards at Botanica and Ultramarijn', short:'Table cards', d:'A6 with QR code to the tickets', off:-10, pv:['in',{ fmt:'table' }] },
    { ph:0, ch:'motion', t:'Teaser video, 10 seconds', short:'Video', d:'For reels, stories and the lobby screen', off:-10, pv:['mo',{ fmt:'9:16' }] },
    { ph:0, ch:'social', t:'Last tickets, as a story', short:'Story', d:'Three days before, with the link sticker', off:-3, pv:['post',{ vi:1, hook:1 }] },
    { ph:1, ch:'inhouse', t:'Tonight on the lobby screen', short:'Tonight', d:'Where dinner is, where the party is, and when', off:0, pv:['in',{ fmt:'screen', tonight:1 }] },
    { ph:1, ch:'inhouse', t:'Welcome card on the dinner tables', short:'Welcome card', d:'The evening in three lines', off:0, pv:['in',{ fmt:'table', welcome:1 }] },
    { ph:2, ch:'social', t:'Thank-you post', short:'Thank-you', d:'With your photos from the night. Eadem leaves the slots open.', off:1, pv:['post',{ vi:0, hook:2, thanks:1 }] },
    { ph:2, ch:'website', t:'Move the offer to «past»', short:'Offers page', d:'So nobody tries to book a party that is over', off:1 },
    { ph:2, ch:'newsletter', t:'Item in the January newsletter', short:'Newsletter', d:'Two lines and a look ahead to Le Petit Chef', off:5 } ] };

/* Social: prepared posts */
const SOC_PREP = [
  { topic:'fair', vi:0, hook:0, ch:['Instagram','Facebook'], why:'The fair ends on 23 December. This is the week to say it.', off:0, time:'17:00' },
  { topic:'nye', vi:2, hook:0, ch:['Instagram','LinkedIn','Facebook'], why:'Three weeks to go. The post links to the tickets because the page gives no price.', off:2, time:'12:00' },
  { topic:'lpc', vi:1, hook:0, ch:['Instagram','Facebook'], why:'It runs every Friday and Saturday. A post on Friday morning fills the last tables.', off:'fri', time:'10:00' } ];

/* In-house: prepared pieces and where they hang */
const IN_FMT = { screen:['Lobby screen','1920 × 1080', 1600], table:['Table card','A6 · QR code · 3 mm bleed', 630], lift:['Poster for the lift','A3 portrait', 840], room:['Card for the room','A5 landscape', 888] };
const IN_PREP = [
  { topic:'nye', fmt:'screen', where:'Lobby, next to reception', until:'runs until 31 December, ends by itself' },
  { topic:'lpc', fmt:'table', where:'Tables at Botanica and Ultramarijn', until:'every week from Wednesday to Saturday' },
  { topic:'breakfast', fmt:'lift', where:'Both lifts', until:'until the hours change in «Our places»' },
  { topic:'pet', fmt:'room', where:'Rooms booked with the pet package', until:'printed with the arrival list' } ];

/* Newsletter: what is already collected for the next issue */
const NL_START = [{ id:'n1', topic:'nye', form:'date' }, { id:'n2', topic:'fair', form:'short' }, { id:'n3', topic:'lpc', form:'short' }];
const NL_SUBJ = ['New Year’s Eve at voco, and a fair outside the door', 'Your December in The Hague', 'Dinner, countdown, dance floor: 31 December'];
const NL_DEMO = [
  ['Note about the pet package', 'pls add smth about dogs being welcome, bowl + mat in the room, ppl keep asking at reception', 'pet'],
  ['Paste a link', 'https://' + SITE + '/offers/every-drop-counts-room/', 'drop'],
  ['Short note', 'sleep and dine for january, quiet month', 'sleepdine'] ];

/* Channels: navigation comes from this list, as for every company */
const CH = {
  offers:{ name:'Offers and packages', icon:'M4 10l12-5v14L4 14zM4 10v4', q:'What is the offer?', ph:'e.g. Sleep and Dine for January weekends', sub:'One offer, all media: the page on ' + SITE + ', plus newsletter item, post, lobby screen and table card. If the offer has a date, Eadem plans everything around it.',
    demos:[['NYE Party','nye','NYE Party on 31 December, everything for it'],['Sleep and Dine','sleepdine','Sleep and Dine for quiet January weekends'],['Pet package','pet','Pet package: dogs and cats welcome'],['Every Drop Counts Room','drop','Every Drop Counts Room with Made Blue']], steps:['Structure','Texts','Booking','Brand check'] },
  social:{ name:'Social media', icon:'M7 3h10v18H7zM10 18h4', q:'What do you want to post about?', ph:'e.g. a post about the NYE party, for locals', sub:'Posts for Instagram, LinkedIn and Facebook, written per channel and designed in your look.',
    demos:[['NYE party','nye','A post about the NYE party, for locals'],['Le Petit Chef','lpc','Le Petit Chef, every Friday and Saturday'],['Pet package','pet','Dogs and cats are welcome, pet package'],['Royal Christmas Fair','fair','The Royal Christmas Fair is on, link to our guide']], steps:['Idea','Text','Image','Brand check'] },
  newsletter:{ name:'Newsletter', icon:'M3 6h18v12H3zM3 6l9 7 9-7' },
  inhouse:{ name:'In-house', icon:'M6 3h12v18H6zM9 8h6M9 12h6', q:'What should guests see in the house?', ph:'e.g. a table card for Le Petit Chef', sub:'Table cards, lobby screens, posters and room cards. One message each, in your look, ready to print or to show.',
    demos:[['Table card for Le Petit Chef','lpc','A table card for Le Petit Chef'],['Lobby screen for the NYE party','nye','Lobby screen for the NYE party'],['Breakfast times for the lift','breakfast','Breakfast times as a poster for the lift'],['Welcome card for the pet room','pet','A welcome card for rooms with a dog or cat']], steps:['Text','Format','Layout','Brand check'] },
  motion:{ name:'Motion', icon:'M3 5h18v14H3zM10 9l5 3-5 3z', q:'What should the video show?', ph:'e.g. a teaser for the NYE party', sub:'Short teasers from one sentence, in your look. Script and animation included, checked against your brand.',
    demos:[['Teaser for the NYE party','nye','A teaser for the NYE party'],['Le Petit Chef','lpc','Le Petit Chef, every Friday and Saturday'],['Royal Christmas Fair','fair','The Royal Christmas Fair is on']], steps:['Script','Scenes','Animation','Brand check'] },
  website:{ name:'Website', icon:'M3 5h18v14H3zM3 9h18', q:'What should go on your website?', ph:'e.g. a page for De Grutto, our new event space', sub:'New pages in your template, and nothing on ' + SITE + ' goes out of date any more.',
    demos:[['Page for De Grutto','grutto','A page for De Grutto, our new event space'],['Page for Sleep and Dine','sleepdine','A new page for Sleep and Dine']], steps:['Structure','Texts','Facts','Brand check'] } };
const CH_ORDER = ['offers','social','newsletter','inhouse','motion','website'];
const START_DEMO = [['Post about the NYE party','social','nye'],['Sleep and Dine for January, everything for it','offers','sleepdine'],['Table card for Le Petit Chef','inhouse','lpc'],['Teaser video for New Year’s Eve','motion','nye']];
const CH_KW = { social:['post','instagram','linkedin','facebook','story','reel '], newsletter:['newsletter','mailing','e-mail','email'], inhouse:['table card','menu','screen','lobby','sign','poster','door','lift','card for'], motion:['video','teaser','motion','clip','animation'], website:['page','website','article','blog','explorer'], offers:['offer','package','deal','rate','everything for'] };
