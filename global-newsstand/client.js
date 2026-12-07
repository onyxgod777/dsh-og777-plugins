/**
 * Browser half of the Global Newsstand bundle.
 *
 * Adds a "Global newsstand" entry to the left sidebar and the front page it
 * opens in the main column: a live wire, lead and secondary stories, a
 * regional round-up, a reading list, and an article brief drawer. Edition data
 * comes from the bundle's same-origin Host route; the saved snapshot below
 * keeps the page useful while the first live pull is in flight.
 */
window.__ModuleLoader__.load({
  id: '@local/global-newsstand',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useMemo, useRef, useState } = React;

    const NS = 'globalNewsstand';
    const PANEL_ID = 'global-newsstand';
    const DATA_PATH = 'dsh-newsstand/edition';
    const SAVED_KEY = 'dsh.global-newsstand.saved.v1';
    const PAGE_SIZE = 24;
    const FALLBACK = {"asOf":"2026-12-03T15:53:20.666Z","fetchedAt":1796313200666,"elapsedMs":5742,"counts":{"stories":120,"newsrooms":23,"newsroomsTotal":23,"feeds":25,"feedsTotal":25,"warnings":0},"sources":[{"id":"bbc-world","name":"BBC News","short":"BBC","desk":"World","region":"global","homepage":"https://www.bbc.co.uk/news/world","url":"https://feeds.bbci.co.uk/news/world/rss.xml","ok":true,"count":8},{"id":"bbc-business","name":"BBC News","short":"BBC","desk":"Business","region":"global","topic":"business","homepage":"https://www.bbc.co.uk/news/business","url":"https://feeds.bbci.co.uk/news/business/rss.xml","ok":true,"count":8},{"id":"bbc-technology","name":"BBC News","short":"BBC","desk":"Technology","region":"global","topic":"technology","homepage":"https://www.bbc.co.uk/news/technology","url":"https://feeds.bbci.co.uk/news/technology/rss.xml","ok":true,"count":8},{"id":"al-jazeera","name":"Al Jazeera","short":"AJ","desk":"World","region":"middleeast","homepage":"https://www.aljazeera.com","url":"https://www.aljazeera.com/xml/rss/all.xml","ok":true,"count":8},{"id":"dw-world","name":"DW","short":"DW","desk":"World","region":"europe","homepage":"https://www.dw.com/en","url":"https://rss.dw.com/rdf/rss-en-world","ok":true,"count":8},{"id":"cna","name":"CNA","short":"CNA","desk":"Asia","region":"asiapacific","homepage":"https://www.channelnewsasia.com","url":"https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml","ok":true,"count":8},{"id":"euronews","name":"Euronews","short":"EUR","desk":"World","region":"europe","homepage":"https://www.euronews.com","url":"https://feeds.feedburner.com/euronews/en/news","ok":true,"count":8},{"id":"npr-world","name":"NPR","short":"NPR","desk":"World","region":"americas","homepage":"https://www.npr.org/sections/world","url":"https://feeds.npr.org/1004/rss.xml","ok":true,"count":8},{"id":"cbc-world","name":"CBC News","short":"CBC","desk":"World","region":"americas","homepage":"https://www.cbc.ca/news/world","url":"https://www.cbc.ca/webfeed/rss/rss-world","ok":true,"count":8},{"id":"latimes-world","name":"Los Angeles Times","short":"LAT","desk":"World","region":"americas","homepage":"https://www.latimes.com/world-nation","url":"https://www.latimes.com/world-nation/rss2.0.xml","ok":true,"count":8},{"id":"wapo-world","name":"The Washington Post","short":"WP","desk":"World","region":"americas","homepage":"https://www.washingtonpost.com/world/","url":"https://feeds.washingtonpost.com/rss/world","ok":true,"count":8},{"id":"el-pais","name":"El País","short":"EP","desk":"English edition","region":"europe","homepage":"https://english.elpais.com","url":"https://feeds.elpais.com/mrss-s/pages/ep/site/english.elpais.com/portada","ok":true,"count":8},{"id":"batimes","name":"Buenos Aires Times","short":"BAT","desk":"World","region":"americas","homepage":"https://www.batimes.com.ar","url":"https://www.batimes.com.ar/feed","ok":true,"count":8},{"id":"africanews","name":"Africanews","short":"AN","desk":"Africa","region":"africa","homepage":"https://www.africanews.com","url":"https://www.africanews.com/feed/rss","ok":true,"count":8},{"id":"premium-times","name":"Premium Times","short":"PT","desk":"Nigeria","region":"africa","homepage":"https://www.premiumtimesng.com","url":"https://www.premiumtimesng.com/feed","ok":true,"count":8},{"id":"africa-report","name":"The Africa Report","short":"TAR","desk":"Africa","region":"africa","homepage":"https://www.theafricareport.com","url":"https://www.theafricareport.com/feed/","ok":true,"count":8},{"id":"middle-east-eye","name":"Middle East Eye","short":"MEE","desk":"Middle East","region":"middleeast","homepage":"https://www.middleeasteye.net","url":"https://www.middleeasteye.net/rss","ok":true,"count":8},{"id":"scmp","name":"South China Morning Post","short":"SCMP","desk":"Asia","region":"asiapacific","homepage":"https://www.scmp.com","url":"https://www.scmp.com/rss/91/feed","ok":true,"count":8},{"id":"japan-times","name":"The Japan Times","short":"JT","desk":"Asia","region":"asiapacific","homepage":"https://www.japantimes.co.jp","url":"https://www.japantimes.co.jp/feed/","ok":true,"count":8},{"id":"abc-australia","name":"ABC News","short":"ABC","desk":"Australia","region":"asiapacific","homepage":"https://www.abc.net.au/news","url":"https://www.abc.net.au/news/feed/51120/rss.xml","ok":true,"count":8},{"id":"times-india","name":"The Times of India","short":"TOI","desk":"World","region":"asiapacific","homepage":"https://timesofindia.indiatimes.com/world","url":"https://timesofindia.indiatimes.com/rssfeeds/296589292.cms","ok":true,"count":8},{"id":"nyt-world","name":"The New York Times","short":"NYT","desk":"World","region":"global","homepage":"https://www.nytimes.com/section/world","url":"https://rss.nytimes.com/services/xml/rss/nyt/World.xml","ok":true,"count":8},{"id":"un-news","name":"UN News","short":"UN","desk":"Global","region":"global","homepage":"https://news.un.org/en","url":"https://news.un.org/feed/subscribe/en/news/all/rss.xml","ok":true,"count":8},{"id":"global-voices","name":"Global Voices","short":"GV","desk":"Global","region":"global","homepage":"https://globalvoices.org","url":"https://globalvoices.org/feed/","ok":true,"count":8},{"id":"mongabay","name":"Mongabay","short":"MB","desk":"Environment","region":"global","topic":"climate","homepage":"https://news.mongabay.com","url":"https://news.mongabay.com/feed/","ok":true,"count":8}],"items":[{"id":"51fb93845c44d65142aa","title":"Eisenkot Overcomes Political Snag in Israel in Effort to Oust Netanyahu","url":"https://www.nytimes.com/2026/12/03/world/middleeast/israel-eisenkot-bennett.html","summary":"Naftali Bennett, a key opposition leader, had threatened to derail Gadi Eisenkot’s efforts to form a government. A mutiny in Mr. Bennett’s party put them back on track.","author":"Isabel Kershner","image":"https://static01.nyt.com/images/2026/12/03/world/03int-israel-goverment-0001/03int-israel-goverment-0001-mediumSquareAt3X-v3.jpg","publishedAt":1796313084000,"published":"2026-12-03T15:51:24.000Z","sourceId":"nyt-world","sourceName":"The New York Times","sourceShort":"NYT","sourceDesk":"World","sourceHomepage":"https://www.nytimes.com/section/world","sourceRegion":"global","region":"middleeast","topics":["politics"]},{"id":"9ee3cdb094679687937b","title":"SDP vice-presidential candidate accuses INEC of favouring Tinubu","url":"https://www.premiumtimesng.com/regional/south-south-regional/929889-sdp-vice-presidential-candidate-accuses-inec-of-favouring-tinubu.html","summary":"Usman Bugaje says the electoral commission must distance itself from the Presidency and stop actions he believes could undermine opposition parties ahead of the 2027 elections. The post SDP vice-presidential candidate accuses INEC of favouring Tinubu appeared first on Premium Times Nigeria .","author":"Ekemini Simon","image":"https://i0.wp.com/media.premiumtimesng.com/wp-content/files/2026/12/SDP-Vice-Presidential-Candidate-Usman-Bugaje.jpg?fit=1536%2C883&ssl=1","publishedAt":1796312654000,"published":"2026-12-03T15:44:14.000Z","sourceId":"premium-times","sourceName":"Premium Times","sourceShort":"PT","sourceDesk":"Nigeria","sourceHomepage":"https://www.premiumtimesng.com","sourceRegion":"africa","region":"africa","topics":["politics"]},{"id":"4155001e80b09c0e3e1b","title":"Trump denies planning to fire ‘smart’ and ‘tough’ defence secretary Hegseth","url":"https://www.aljazeera.com/news/2026/12/3/trump-denies-planning-to-fire-smart-and-tough-defence-secretary-hegseth","summary":"US president says report is ‘false and completely without merit’ as Pentagon chief faces mounting scrutiny.","author":"","image":"","publishedAt":1796312541000,"published":"2026-12-03T15:42:21.000Z","sourceId":"al-jazeera","sourceName":"Al Jazeera","sourceShort":"AJ","sourceDesk":"World","sourceHomepage":"https://www.aljazeera.com","sourceRegion":"middleeast","region":"americas","topics":["world"]},{"id":"a13c36138c41036a0982","title":"'Men of fajr': The controversy over a social media trend asking youths to pray in mosques","url":"https://www.middleeasteye.net/news/social-media-defends-men-dawn-prayers-trend-gulf-figures-blame-muslim-brotherhood","summary":"'Men of fajr': The controversy over a social media trend asking youths to pray in mosques Submitted by Hannah. Smith on Thu, 12/03/2026 - 13:33 Videos of boys encouraging others to join dawn prayer drew criticism from religious leaders fearing a political motive A group of boys pose with a Jordanian social media…","author":"Hannah. Smith","image":"","publishedAt":1796312532000,"published":"2026-12-03T15:42:12.000Z","sourceId":"middle-east-eye","sourceName":"Middle East Eye","sourceShort":"MEE","sourceDesk":"Middle East","sourceHomepage":"https://www.middleeasteye.net","sourceRegion":"middleeast","region":"middleeast","topics":["technology"]},{"id":"a4dc45de2940832739e3","title":"Dart legend puts his vodka-preserved amputated toe up for auction","url":"https://www.cbc.ca/radio/asithappens/amputated-toe-auction-bobby-george-9.7445810?cmp=rss","summary":"Move over, sourtoe cocktail. There’s another booze-soaked amputated toe getting some attention, and it’s being auctioned off. Its owner, Bobby George, is as eccentric as his severed appendage.","author":"Kayla McLean","image":"https://i.cbc.ca/ais/13ced985-ee49-429e-9443-594d960143bd,1796255634382/full/max/0/default.jpg?im=Crop%2Crect%3D%280%2C258%2C5000%2C2812%29%3B","publishedAt":1796312514000,"published":"2026-12-03T15:41:54.000Z","sourceId":"cbc-world","sourceName":"CBC News","sourceShort":"CBC","sourceDesk":"World","sourceHomepage":"https://www.cbc.ca/news/world","sourceRegion":"americas","region":"americas","topics":["world"]},{"id":"21a59cc9067e3cb19a40","title":"Young fur seals are attracted to fishing gear: A Namibian NGO is racing to save them from deadly entanglements","url":"https://news.mongabay.com/2026/12/young-fur-seals-are-attracted-to-fishing-gear-a-namibian-ngo-is-racing-to-save-them-from-deadly-entanglements/","summary":"WALVIS BAY, Namibia — The Cape fur seal makes a break for the shore. It flaps and flops across the sand, revealing a gleaming band of debris fastened tightly around its neck. Damian Schrieber is in hot pursuit, sprinting to keep up with the muscular marine mammal. In a feat of athletic dexterity, he hoops […]","author":"Carolyn Cowan","image":"https://imgs.mongabay.com/wp-content/uploads/sites/20/2026/12/03124836/Copy-of-ND-and-DS-disentangle-a-Cape-fur-seal-at-Pelican-Point_Image-by-Carolyn-Cowan-768x512.jpg","publishedAt":1796312465000,"published":"2026-12-03T15:41:05.000Z","sourceId":"mongabay","sourceName":"Mongabay","sourceShort":"MB","sourceDesk":"Environment","sourceHomepage":"https://news.mongabay.com","sourceRegion":"global","region":"global","topics":["climate","conflict"]},{"id":"651049d370308feeac6b","title":"Modi Reasserts Grip on Power in India After Months of Struggle","url":"https://www.nytimes.com/2026/12/03/world/asia/india-modi-parliament-women.html","summary":"Prime Minister Narendra Modi of India has the path to a bigger Parliament he wanted, conquering an opposition that had gained momentum from widespread youth protests.","author":"Jeremy W. Peters and Hari Kumar","image":"https://static01.nyt.com/images/2026/12/03/multimedia/03int-india-modi-sub-qzvb/03int-india-modi-sub-qzvb-mediumSquareAt3X.jpg","publishedAt":1796312260000,"published":"2026-12-03T15:37:40.000Z","sourceId":"nyt-world","sourceName":"The New York Times","sourceShort":"NYT","sourceDesk":"World","sourceHomepage":"https://www.nytimes.com/section/world","sourceRegion":"global","region":"asiapacific","topics":["politics"]},{"id":"bf2ece1e1e668c9d399e","title":"How Nigerians can stop their mobile data from finishing fast – MTN","url":"https://www.premiumtimesng.com/news/more-news/929883-how-nigerians-can-stop-their-mobile-data-from-finishing-fast-mtn.html","summary":"MTN explained some applications could rapidly exhaust data bundles because of their heavy use of videos and multimedia content. The post How Nigerians can stop their mobile data from finishing fast – MTN appeared first on Premium Times Nigeria .","author":"Chinagorom Ugwu","image":"https://i0.wp.com/media.premiumtimesng.com/wp-content/files/2023/05/MTN.jpg?fit=1024%2C655&ssl=1","publishedAt":1796312204000,"published":"2026-12-03T15:36:44.000Z","sourceId":"premium-times","sourceName":"Premium Times","sourceShort":"PT","sourceDesk":"Nigeria","sourceHomepage":"https://www.premiumtimesng.com","sourceRegion":"africa","region":"africa","topics":["technology"]},{"id":"4bdcd3fb5cfee1128f3c","title":"Trump denies planning to sack ‘Bad Ass’ defence chief Hegseth","url":"https://www.scmp.com/news/world/united-states-canada/article/3376777/trump-denies-planning-sack-bad-ass-defence-chief-hegseth","summary":"US President Donald Trump on Thursday dismissed a report that he might sack under-fire Defence Secretary Pete Hegseth, saying he remained “very happy” with the former National Guard officer and Fox News host. A Republican lawmaker’s attempt to impeach Hegseth recently failed, but he will face growing pressure in…","author":"Agence France-Presse","image":"https://cdn.i-scmp.com/sites/default/files/styles/1280x720/public/d8/images/canvas/2026/12/03/8b4b1431-d562-4b24-b95f-625271719a46_9df9a44e.jpg?itok=zR6GpCZj&v=1796312143","publishedAt":1796312149000,"published":"2026-12-03T15:35:49.000Z","sourceId":"scmp","sourceName":"South China Morning Post","sourceShort":"SCMP","sourceDesk":"Asia","sourceHomepage":"https://www.scmp.com","sourceRegion":"asiapacific","region":"americas","topics":["world"]},{"id":"48448062de408cc64ae3","title":"Spider-tailed vipers concealed by smugglers in sunflower seeds return to the wild in Iran","url":"https://news.mongabay.com/short-article/2026/12/spider-tailed-vipers-concealed-by-smugglers-in-sunflower-seeds-return-to-the-wild-in-iran/","summary":"Ten spider-tailed horned vipers found hidden in packages of sunflower seeds at an Iranian airport have been safely reintroduced to the wild in western Iran’s semiarid Zagros Mountains. The snakes, which have been targeted by the illegal pet trade, were confiscated from wildlife traffickers in October. Researchers…","author":"Shanna Hanbury","image":"https://imgs.mongabay.com/wp-content/uploads/sites/20/2026/12/03153200/P.uraMBerroneau01-2-768x512.jpg","publishedAt":1796312114000,"published":"2026-12-03T15:35:14.000Z","sourceId":"mongabay","sourceName":"Mongabay","sourceShort":"MB","sourceDesk":"Environment","sourceHomepage":"https://news.mongabay.com","sourceRegion":"global","region":"middleeast","topics":["climate"]},{"id":"27592bcf1a8468890461","title":"Flydubai resumes flights to Israel after ‘terrorist’ axe attack on board","url":"https://www.aljazeera.com/news/2026/12/3/flydubai-resumes-flights-to-israel-after-terrorist-axe-attack-on-board","summary":"Israel's transport minister approved flydubai’s operations after two-month halt following talks with officials in Dubai.","author":"","image":"","publishedAt":1796312108000,"published":"2026-12-03T15:35:08.000Z","sourceId":"al-jazeera","sourceName":"Al Jazeera","sourceShort":"AJ","sourceDesk":"World","sourceHomepage":"https://www.aljazeera.com","sourceRegion":"middleeast","region":"middleeast","topics":["conflict"]},{"id":"9bd1e556000e6040cd8a","title":"Abdurazaq: Seven years of putting young Kwarans first, By Kabir Olayinka","url":"https://www.premiumtimesng.com/opinion/929878-abdurazaq-seven-years-of-putting-young-kwarans-first-by-kabir-olayinka.html","summary":"Youth development should not be reduced to occasional empowerment ceremonies or token appointments. It should create pathways for young people to participate in decision-making, acquire relevant skills, build businesses and secure meaningful employment… That is the distinction in Kwara’s approach: young people are…","author":"Premium Times","image":"https://i0.wp.com/media.premiumtimesng.com/wp-content/files/2026/07/Hassan-Kabir-Olayinka-1.jpeg?fit=466%2C407&ssl=1","publishedAt":1796312096000,"published":"2026-12-03T15:34:56.000Z","sourceId":"premium-times","sourceName":"Premium Times","sourceShort":"PT","sourceDesk":"Nigeria","sourceHomepage":"https://www.premiumtimesng.com","sourceRegion":"africa","region":"africa","topics":["world"]},{"id":"02f11a4e90452e7b0fbd","title":"Nvidia CEO faces public grilling at US Senate","url":"https://www.channelnewsasia.com/world/nvidia-jensen-huang-us-senate-6602891","summary":"","author":"","image":"https://dam.mediacorp.sg/image/upload/s--8cjuRmQr--/c_crop,h_449,w_799,x_1,y_85/fl_relative,g_south_east,l_mediacorp:cna:watermark:2024-04:reuters_1,w_0.1/f_auto,q_auto/c_fill,g_auto,h_468,w_830/v1/one-cms/core/2026-12-03T151917Z_1_LYNXMPEMB21HD_RTROPTP_3_NVIDIA-CEO-CONGRESS.JPG?itok=Hf7hKHex","publishedAt":1796312091000,"published":"2026-12-03T15:34:51.000Z","sourceId":"cna","sourceName":"CNA","sourceShort":"CNA","sourceDesk":"Asia","sourceHomepage":"https://www.channelnewsasia.com","sourceRegion":"asiapacific","region":"americas","topics":["politics","technology"]},{"id":"bcd4116c4095f4893479","title":"Governments, central banks push for encryption upgrade plans as AI risks mount","url":"https://www.channelnewsasia.com/business/governments-central-banks-push-encryption-upgrade-plans-ai-risks-mount-6602886","summary":"","author":"","image":"https://dam.mediacorp.sg/image/upload/s--1TydIeJ7--/fl_relative,g_south_east,l_mediacorp:cna:watermark:2024-04:reuters_1,w_0.1/f_auto,q_auto/c_fill,g_auto,h_468,w_830/v1/one-cms/core/2026-12-03T153521Z_2_LYNXMPEMB21IS_RTROPTP_3_AI-ENCRYPTION.JPG?itok=3dpAeVHL","publishedAt":1796312009000,"published":"2026-12-03T15:33:29.000Z","sourceId":"cna","sourceName":"CNA","sourceShort":"CNA","sourceDesk":"Asia","sourceHomepage":"https://www.channelnewsasia.com","sourceRegion":"asiapacific","region":"asiapacific","topics":["technology"]},{"id":"b3a701cc11e7e5e4abff","title":"Nvidia CEO Jensen Huang testifies to US House committee over chip export controls","url":"https://www.scmp.com/news/china/diplomacy/article/3376776/nvidia-ceo-jensen-huang-testifies-us-house-committee-over-chip-export-controls","summary":"Jensen Huang, CEO of US chipmaker Nvidia, is testifying before the Senate Banking Committee in Washington. Thursday’s hearing, expected to focus on US export controls, follows closed-door sessions centred on Huang and the company’s top lawyer earlier in the week. In his first public grilling since the scandal broke…","author":"Han Li","image":"https://cdn.i-scmp.com/sites/default/files/styles/1280x720/public/d8/images/canvas/2026/12/03/07a3bcef-ec11-4a30-856f-56fab3725f50_78251947.jpg?itok=2g-Dz4vS&v=1796311919","publishedAt":1796311933000,"published":"2026-12-03T15:32:13.000Z","sourceId":"scmp","sourceName":"South China Morning Post","sourceShort":"SCMP","sourceDesk":"Asia","sourceHomepage":"https://www.scmp.com","sourceRegion":"asiapacific","region":"americas","topics":["technology","business"]},{"id":"4ece77de1abdd312b8c3","title":"El Salvador farmers seek solutions as historic drought takes its toll","url":"https://news.mongabay.com/2026/12/el-salvador-farmers-seek-solutions-as-historic-drought-takes-its-toll/","summary":"EL OCOTE, El Salvador — Cap pulled low against the October sun, Antipaz Zavala picks his way down a steep, shrub-matted slope. He pauses for a moment to rest against a tall stick grasped in his right hand. “It’s all weeds,” he says. “Everything was lost.” Before him sprawls what was once his crop of […]","author":"Euan Wallace","image":"https://imgs.mongabay.com/wp-content/uploads/sites/20/2026/12/02151542/Drought-affected-corn-crops-in-San-Isidro-Cabanas-768x512.jpg","publishedAt":1796311859000,"published":"2026-12-03T15:30:59.000Z","sourceId":"mongabay","sourceName":"Mongabay","sourceShort":"MB","sourceDesk":"Environment","sourceHomepage":"https://news.mongabay.com","sourceRegion":"global","region":"global","topics":["climate"]},{"id":"b7a8a161f08ac1250fca","title":"‘I’ll track you down,’ Ebonyi gov threatens social media critics","url":"https://www.premiumtimesng.com/news/top-news/929879-ill-track-you-down-ebonyi-gov-threatens-social-media-critics.html","summary":"PREMIUM TIMES earlier reported that Mr Nwifuru, last Thursday, threatened to deal with the people of Amasiri if they fail to vote for him and his party, the All Progressives Congress (APC) in 2027. The post ‘I’ll track you down,’ Ebonyi gov threatens social media critics appeared first on Premium Times Nigeria .","author":"Chinagorom Ugwu","image":"https://i0.wp.com/media.premiumtimesng.com/wp-content/files/2026/12/831224137_1583576693782783_6118584856745649128_n-e1796311648435.jpg?fit=2048%2C1280&ssl=1","publishedAt":1796311809000,"published":"2026-12-03T15:30:09.000Z","sourceId":"premium-times","sourceName":"Premium Times","sourceShort":"PT","sourceDesk":"Nigeria","sourceHomepage":"https://www.premiumtimesng.com","sourceRegion":"africa","region":"africa","topics":["technology","politics"]},{"id":"b4cf959a8e94ee56973b","title":"Chinese Man Accused of Pushing Student to Her Death at Tokyo Train Station","url":"https://www.nytimes.com/2026/12/03/world/asia/japan-tokyo-train-bakurocho-station-arrest.html","summary":"The attack on Haruka Yanase, 19, has shocked Japan and prompted some calls for stricter immigration controls.","author":"Javier C. Hernández and Hisako Ueno","image":"https://static01.nyt.com/images/2026/12/03/multimedia/03int-Japan-subway-kjtl/03int-Japan-subway-kjtl-mediumSquareAt3X.jpg","publishedAt":1796311790000,"published":"2026-12-03T15:29:50.000Z","sourceId":"nyt-world","sourceName":"The New York Times","sourceShort":"NYT","sourceDesk":"World","sourceHomepage":"https://www.nytimes.com/section/world","sourceRegion":"global","region":"asiapacific","topics":["world"]},{"id":"602ecdc8ebf40173ade3","title":"Eisenkot’s Ability to Oust Netanyahu May Rely on Two Rabbis","url":"https://www.nytimes.com/2026/12/02/world/middleeast/israel-ultra-orthodox-party-netanyahu-eisenkot.html","summary":"Gadi Eisenkot’s bid to unseat Benjamin Netanyahu as prime minister could depend on striking a deal with an ultra-Orthodox Jewish party.","author":"David M. Halbfinger","image":"https://static01.nyt.com/images/2026/12/02/multimedia/02int-Israel-Orthodox-SWAP3-kbfc/02int-Israel-Orthodox-SWAP3-kbfc-mediumSquareAt3X-v2.jpg","publishedAt":1796311786000,"published":"2026-12-03T15:29:46.000Z","sourceId":"nyt-world","sourceName":"The New York Times","sourceShort":"NYT","sourceDesk":"World","sourceHomepage":"https://www.nytimes.com/section/world","sourceRegion":"global","region":"middleeast","topics":["politics"]},{"id":"8cf5c8850d37e992b4db","title":"What is behind Iran chemical weapons warning?","url":"https://www.dw.com/en/what-is-behind-iran-chemical-weapons-warning/a-80130691?maca=en-rss-en-world-4025-rdf","summary":"As Netanyahu ally Israel Katz warns of a new chemical weapons threat, experts tell DW the allegations deserve scrutiny but do not yet prove an imminent danger.","author":"","image":"","publishedAt":1796311560000,"published":"2026-12-03T15:26:00.000Z","sourceId":"dw-world","sourceName":"DW","sourceShort":"DW","sourceDesk":"World","sourceHomepage":"https://www.dw.com/en","sourceRegion":"europe","region":"middleeast","topics":["world"]},{"id":"f4850060d3e73a2cbaf6","title":"Amid Trump attacks, Nobel Prize panel shake-up puts Israel critic in charge","url":"https://www.aljazeera.com/news-analysis/2026/12/3/amid-trump-attacks-norway-nobel-panel-shakeup-puts-israel-critic-in-charge","summary":"Experts say shuffle reflects Norwegian domestic political dynamics more than a shift within the Nobel Committee itself.","author":"","image":"","publishedAt":1796311418000,"published":"2026-12-03T15:23:38.000Z","sourceId":"al-jazeera","sourceName":"Al Jazeera","sourceShort":"AJ","sourceDesk":"World","sourceHomepage":"https://www.aljazeera.com","sourceRegion":"middleeast","region":"americas","topics":["conflict"]},{"id":"98e8b26be971a6e11d8b","title":"ECOWAS faces $873 million shortfall over unpaid member contributions","url":"http://www.africanews.com/2026/12/03/ecowas-faces-873-million-shortfall-over-unpaid-member-contributions/","summary":"West Africa's economic bloc ECOWAS in facing a major financial squeeze over unpaid contributions from member states.","author":"editorial@africanews.com (Rédaction Africanews)","image":"http://images.euronews.com/articles/stories/10/01/89/33/640x360_cmsv2_dc2ef860-be33-5a65-bce1-edc3cdfd0a8f-10018933.jpg?1796301399","publishedAt":1796311171000,"published":"2026-12-03T15:19:31.000Z","sourceId":"africanews","sourceName":"Africanews","sourceShort":"AN","sourceDesk":"Africa","sourceHomepage":"https://www.africanews.com","sourceRegion":"africa","region":"africa","topics":["business"]},{"id":"53c700a2b1d4de9ecf10","title":"A Rare ‘Don Carlos’ in Seoul Reflects Opera’s Growing Heft in South Korea","url":"https://www.nytimes.com/2026/12/03/world/asia/don-carlos-verdi-seoul-korea.html","summary":"The 4½ hour production, in French, is a version of Giuseppe Verdi’s classic that was first staged in Modena, Italy, nearly a century and a half ago.","author":"David Belcher","image":"https://static01.nyt.com/images/2026/12/03/multimedia/03int-skorea-opera-01-fmcj/03int-skorea-opera-01-fmcj-mediumSquareAt3X.jpg","publishedAt":1796311097000,"published":"2026-12-03T15:18:17.000Z","sourceId":"nyt-world","sourceName":"The New York Times","sourceShort":"NYT","sourceDesk":"World","sourceHomepage":"https://www.nytimes.com/section/world","sourceRegion":"global","region":"asiapacific","topics":["culture"]},{"id":"b5966aa56f29d23ba1d4","title":"Norway ousts Nobel Peace Prize chair in rare move","url":"https://www.bbc.co.uk/news/articles/cw987n7qrqnyo","summary":"Defenders of the Nobel Peace Prize believe Jørgen Watne Frydnes's departure could call into question the committee's independence.","author":"","image":"https://ichef.bbci.co.uk/ace/standard/240/cpsprodpb/14fa/live/671f4810-eee9-11f1-99a1-253766e7ad8b.jpg","publishedAt":1796311073000,"published":"2026-12-03T15:17:53.000Z","sourceId":"bbc-world","sourceName":"BBC News","sourceShort":"BBC","sourceDesk":"World","sourceHomepage":"https://www.bbc.co.uk/news/world","sourceRegion":"global","region":"europe","topics":["world"]},{"id":"e3b9e05342d2177c3d10","title":"As clock runs down, Eisenkot overcomes another obstacle to forming Israeli government","url":"https://www.washingtonpost.com/world/2026/12/03/eisenkot-closer-forming-israeli-government-despite-bennett-curveball/","summary":"Six lawmakers from Naftali Bennett’s Together party broke with the former prime minister to support Gadi Eisenkot’s bid to oust Prime Minister Benjamin Netanyahu.","author":"Lior Soroka","image":"","publishedAt":1796311066000,"published":"2026-12-03T15:17:46.000Z","sourceId":"wapo-world","sourceName":"The Washington Post","sourceShort":"WP","sourceDesk":"World","sourceHomepage":"https://www.washingtonpost.com/world/","sourceRegion":"americas","region":"middleeast","topics":["politics"]},{"id":"1a9490ee7314512d9ebc","title":"AI helps African exporters navigate trade rules {Business Africa}","url":"http://www.africanews.com/2026/12/03/ai-helps-african-exporters-navigate-trade-rules-business-africa/","summary":"Can AI support businesses with faster, verifiable monitoring of regulatory changes? The International Trade Center is counting on it. And women in Somalia can now use their jewellery as collateral to secure much-needed business loans.","author":"editorial@africanews.com (Afolake Oyinloye)","image":"http://images.euronews.com/articles/stories/10/01/37/62/640x360_cmsv2_a5728b82-b3bb-5721-9a81-62bd8a1209ad-10013762.jpg?1796031073","publishedAt":1796310745000,"published":"2026-12-03T15:12:25.000Z","sourceId":"africanews","sourceName":"Africanews","sourceShort":"AN","sourceDesk":"Africa","sourceHomepage":"https://www.africanews.com","sourceRegion":"africa","region":"africa","topics":["business","technology"]},{"id":"c0869646ebaee65e0bd0","title":"Russia strikes shopping centre as wave of deadly attacks causes chaos in Kyiv","url":"https://www.bbc.co.uk/news/articles/ck879rx3ywxxo","summary":"The volume of drones and missiles has overwhelmed air defences and caused bloodshed in Kyiv.","author":"","image":"https://ichef.bbci.co.uk/ace/standard/240/cpsprodpb/635a/live/60a3e8c0-eefc-11f1-a5b4-fff2d6983830.jpg","publishedAt":1796310627000,"published":"2026-12-03T15:10:27.000Z","sourceId":"bbc-world","sourceName":"BBC News","sourceShort":"BBC","sourceDesk":"World","sourceHomepage":"https://www.bbc.co.uk/news/world","sourceRegion":"global","region":"europe","topics":["conflict"]},{"id":"cee40c660dcccc0692e0","title":"US oil reserve hits lowest level in more than four decades","url":"https://www.aljazeera.com/economy/2026/12/3/us-oil-reserve-hits-lowest-level-in-more-than-four-decades","summary":"US oil reserves reach 270.5 million barrels, the lowest in more than 40 years.","author":"","image":"","publishedAt":1796310621000,"published":"2026-12-03T15:10:21.000Z","sourceId":"al-jazeera","sourceName":"Al Jazeera","sourceShort":"AJ","sourceDesk":"World","sourceHomepage":"https://www.aljazeera.com","sourceRegion":"middleeast","region":"americas","topics":["business"]},{"id":"e0fd362aec634afdf5c0","title":"Harry and Meghan Are Denied Taxpayer-Funded Security Once More","url":"https://www.nytimes.com/2026/12/03/world/europe/harry-meghan-security-royal-family-uk.html","summary":"A committee overseeing high-profile security in Britain said the couple did not need more protection, a blow in a long-running battle over safety.","author":"Lynsey Chutel","image":"https://static01.nyt.com/images/2026/12/03/multimedia/03int-uk-royals-01-hlmt/03int-uk-royals-01-hlmt-mediumSquareAt3X.jpg","publishedAt":1796310350000,"published":"2026-12-03T15:05:50.000Z","sourceId":"nyt-world","sourceName":"The New York Times","sourceShort":"NYT","sourceDesk":"World","sourceHomepage":"https://www.nytimes.com/section/world","sourceRegion":"global","region":"europe","topics":["world"]},{"id":"a183308dca8ec7eede1e","title":"Illinois woman loses appeal over neighbours' dog, trees, fence and rocks after nuisance claims fail","url":"https://timesofindia.indiatimes.com/world/us/an-illinois-womans-complaints-about-her-neighbours-trees-fence-drifting-rocks-and-dog-led-to-a-legal-battle-that-began-in-2023-three-years-later-an-appeals-court-upheld-the-dismissal-of-her-claims/articleshow/136363109.cms","summary":"Nancy L Durbin has taken legal action against her neighbours over disputes about their dog and property. However, the Illinois Appellate Court upheld the dismissal of her case, determining that her claims did not satisfy the necessary legal criteria for a private nuisance. The court also denied her attempts to amend…","author":"TOI World Desk","image":"https://static.toiimg.com/photo/msid-136363353,imgsize-2091328.cms","publishedAt":1796310300000,"published":"2026-12-03T15:05:00.000Z","sourceId":"times-india","sourceName":"The Times of India","sourceShort":"TOI","sourceDesk":"World","sourceHomepage":"https://timesofindia.indiatimes.com/world","sourceRegion":"asiapacific","region":"asiapacific","topics":["world"]},{"id":"bb25cfe3117fbefeb19d","title":"Four injured in Riyadh after Houthi missile intercepted","url":"https://www.aljazeera.com/video/newsfeed/2026/12/3/four-injured-in-riyadh-after-houthi-missile-intercepted","summary":"Four people were injured after shrapnel from an intercepted missile launched by Houthis fell on a tower in Riyadh.","author":"","image":"","publishedAt":1796310239000,"published":"2026-12-03T15:03:59.000Z","sourceId":"al-jazeera","sourceName":"Al Jazeera","sourceShort":"AJ","sourceDesk":"World","sourceHomepage":"https://www.aljazeera.com","sourceRegion":"middleeast","region":"middleeast","topics":["conflict"]},{"id":"7d02c638b5990ee18201","title":"Ukraine: CCTV captures moment Russian strike hits Kyiv shopping mall","url":"http://www.africanews.com/2026/12/03/ukraine-cctv-captures-moment-russian-strike-hits-kyiv-shopping-mall/","summary":"At least four people were killed and seven injured in a Russian strike on a shopping mall in Kyiv. CCTV footage captures the explosion shattering windows and damaging a shop.","author":"editorial@africanews.com (Alexis Caraco)","image":"http://images.euronews.com/articles/stories/10/01/92/93/640x360_cmsv2_508bdd12-7ee4-5fbc-8090-0711c0ad7600-10019293.jpg?1796309008","publishedAt":1796310236000,"published":"2026-12-03T15:03:56.000Z","sourceId":"africanews","sourceName":"Africanews","sourceShort":"AN","sourceDesk":"Africa","sourceHomepage":"https://www.africanews.com","sourceRegion":"africa","region":"europe","topics":["world"]},{"id":"bf83fa52962da95afb3a","title":"Woman restores parents' wedding church in Minnesota, lists for $374,900","url":"https://timesofindia.indiatimes.com/world/us/a-minnesota-church-stood-empty-for-almost-30-years-before-a-woman-restored-the-building-where-her-parents-married-it-now-brings-in-about-25000-a-year-in-rental-income-and-is-listed-for-374900/articleshow/136372350.cms","summary":"In Rose Creek, Minnesota, a century-old church stands reborn as a cozy residence and rental haven. Blending original architecture with modern amenities, the property boasts dual kitchens and themed bedrooms, making it a lucrative income source. Currently on the market for $374,900, this unique dwelling draws buyers…","author":"TOI World Desk","image":"https://static.toiimg.com/photo/msid-136372738,imgsize-723674.cms","publishedAt":1796310180000,"published":"2026-12-03T15:03:00.000Z","sourceId":"times-india","sourceName":"The Times of India","sourceShort":"TOI","sourceDesk":"World","sourceHomepage":"https://timesofindia.indiatimes.com/world","sourceRegion":"asiapacific","region":"asiapacific","topics":["world"]},{"id":"a6beb1e882f48658e882","title":"Food brought invasive fish into Tennessee wildlife refuge, wiped out rare native topminnows; they are back","url":"https://timesofindia.indiatimes.com/science/wildlife/a-flood-brought-invasive-fish-into-a-tennessee-wildlife-refuge-and-wiped-out-its-rare-native-topminnows-more-than-15-years-later-restored-streams-have-welcomed-the-endangered-fish-back-to-the-property/articleshow/136371267.cms","summary":"Following a flood event that introduced invasive western mosquitofish to the Vervilla Tract, the native Barrens topminnow population faced significant threats. After years dedicated to restoration and the removal of the invasive species, Barrens topminnows were reintroduced into the refuge on November 4, 2026, marking…","author":"TOI Lifestyle Desk","image":"https://static.toiimg.com/photo/msid-136371355,imgsize-1716798.cms","publishedAt":1796310080000,"published":"2026-12-03T15:01:20.000Z","sourceId":"times-india","sourceName":"The Times of India","sourceShort":"TOI","sourceDesk":"World","sourceHomepage":"https://timesofindia.indiatimes.com/world","sourceRegion":"asiapacific","region":"asiapacific","topics":["culture","climate"]},{"id":"f14ddb13283ae2717705","title":"Meta starts selling $299 Muse Charm AI device","url":"https://www.channelnewsasia.com/business/meta-starts-selling-299-muse-charm-ai-device-6602816","summary":"","author":"","image":"https://dam.mediacorp.sg/image/upload/s--u_fRAO6q--/fl_relative,g_south_east,l_mediacorp:cna:watermark:2024-04:reuters_1,w_0.1/f_auto,q_auto/c_fill,g_auto,h_468,w_830/v1/one-cms/core/2026-12-03T150555Z_2_LYNXMPEMB21FQ_RTROPTP_3_META-PLATFORMS-MUSE-AI-CHARM.JPG?itok=X_ol2uYN","publishedAt":1796310076000,"published":"2026-12-03T15:01:16.000Z","sourceId":"cna","sourceName":"CNA","sourceShort":"CNA","sourceDesk":"Asia","sourceHomepage":"https://www.channelnewsasia.com","sourceRegion":"asiapacific","region":"asiapacific","topics":["technology"]},{"id":"4022c642b5b899df6490","title":"Immigration officers allege promotion irregularities, board defends exercise","url":"https://www.premiumtimesng.com/news/top-news/929876-immigration-officers-allege-promotion-irregularities-board-defends-exercise.html","summary":"The Civil Defence, Correctional, Fire and Immigration Services Board (CDCFIB) has defended the forthcoming promotion examination for officers of the Nigerian Immigration Service (NIS) The post Immigration officers allege promotion irregularities, board defends exercise appeared first on Premium Times Nigeria .","author":"ekeminiatai","image":"https://i0.wp.com/media.premiumtimesng.com/wp-content/files/2021/01/Nigerian-Immigration-Service.jpg?fit=1200%2C675&ssl=1","publishedAt":1796310037000,"published":"2026-12-03T15:00:37.000Z","sourceId":"premium-times","sourceName":"Premium Times","sourceShort":"PT","sourceDesk":"Nigeria","sourceHomepage":"https://www.premiumtimesng.com","sourceRegion":"africa","region":"africa","topics":["world"]},{"id":"fc7d5eb077a8c7caf048","title":"Friendly fire? Pentagon’s tougher China mineral rules risk disrupting US weapons supply","url":"https://www.scmp.com/news/china/military/article/3376715/friendly-fire-pentagons-tougher-china-mineral-rules-risk-disrupting-us-weapons-supply","summary":"The Pentagon is weeks away from tightening restrictions on Chinese-origin critical minerals used in US military equipment, risking disruptions to weapons production even as Beijing’s own export controls already strain American supply chains. From January 1, the Pentagon will expand sourcing restrictions on certain…","author":"Gabriel Dominguez","image":"https://cdn.i-scmp.com/sites/default/files/styles/1280x720/public/d8/images/canvas/2026/12/03/dcc99afd-cb57-4261-8b67-becf48a9b5dd_fe448003.jpg?itok=Rj0LGzxC&v=1796285815","publishedAt":1796310007000,"published":"2026-12-03T15:00:07.000Z","sourceId":"scmp","sourceName":"South China Morning Post","sourceShort":"SCMP","sourceDesk":"Asia","sourceHomepage":"https://www.scmp.com","sourceRegion":"asiapacific","region":"americas","topics":["world"]},{"id":"1cbd4f0ab339fa65571c","title":"Trump lauds Norway’s decision to replace Nobel Peace Prize committee chair","url":"https://www.washingtonpost.com/world/2026/12/03/trump-lauds-norways-decision-replace-nobel-peace-prize-committee-chair/","summary":"The U.S. president, who has long sought the Nobel Peace Prize, said the situation showed the Nobel committee “is highly political and politically controlled.”","author":"Aoife Walsh","image":"","publishedAt":1796309971000,"published":"2026-12-03T14:59:31.000Z","sourceId":"wapo-world","sourceName":"The Washington Post","sourceShort":"WP","sourceDesk":"World","sourceHomepage":"https://www.washingtonpost.com/world/","sourceRegion":"americas","region":"americas","topics":["world"]},{"id":"3de437ca85b1e8679170","title":"Six-year-old drowns in flooded pool as Gaza is hammered by storms","url":"https://www.middleeasteye.net/news/six-year-old-boy-drowns-flooded-pool-storm-gaza","summary":"Six-year-old drowns in flooded pool as Gaza is hammered by storms Submitted by Nada Nabil on Thu, 12/03/2026 - 11:22 Family mourn boy who drowned while playing after heavy rains battered village near Khan Younis Mourners carry the body of Samir al-Najjar after he drowned in Mawasi al-Qarara (MEE) Off Samah al-Najjar…","author":"Nada Nabil","image":"","publishedAt":1796309839000,"published":"2026-12-03T14:57:19.000Z","sourceId":"middle-east-eye","sourceName":"Middle East Eye","sourceShort":"MEE","sourceDesk":"Middle East","sourceHomepage":"https://www.middleeasteye.net","sourceRegion":"middleeast","region":"middleeast","topics":["world"]},{"id":"e5b6a4890fc7da3cb477","title":"No place like home: Record crowd awaits Ireland women's World Cup decider","url":"https://www.channelnewsasia.com/sport/no-place-home-record-crowd-awaits-ireland-womens-world-cup-decider-6602801","summary":"","author":"","image":"https://dam.mediacorp.sg/image/upload/s--Fe5mGopy--/fl_relative,g_south_east,l_mediacorp:cna:watermark:2024-04:reuters_1,w_0.1/f_auto,q_auto/c_fill,g_auto,h_468,w_830/v1/one-cms/core/2026-12-03T145713Z_1_LYNXMPEMB21FM_RTROPTP_3_SOCCER-WORLDCUP-FRA-IRL.JPG?itok=icT2CMHS","publishedAt":1796309833000,"published":"2026-12-03T14:57:13.000Z","sourceId":"cna","sourceName":"CNA","sourceShort":"CNA","sourceDesk":"Asia","sourceHomepage":"https://www.channelnewsasia.com","sourceRegion":"asiapacific","region":"europe","topics":["sport"]},{"id":"c71b0af3d0abdfaf08b4","title":"Nvidia's Jensen Huang faces lawmakers in open Senate committee hearing","url":"https://www.dw.com/en/nvidia-s-jensen-huang-faces-lawmakers-in-open-senate-committee-hearing/a-80131631?maca=en-rss-en-world-4025-rdf","summary":"Nvidia CEO Jensen Huang is facing more questions from US lawmakers, this time with his answers in public. He's dominated headlines since his affair with a suspected Chinese intelligence asset surfaced.","author":"","image":"","publishedAt":1796309820000,"published":"2026-12-03T14:57:00.000Z","sourceId":"dw-world","sourceName":"DW","sourceShort":"DW","sourceDesk":"World","sourceHomepage":"https://www.dw.com/en","sourceRegion":"europe","region":"americas","topics":["politics","technology"]},{"id":"72645feed3614c791ed4","title":"Eighty UK MPs sign motion demanding gov’t urgently act to get aid into Gaza","url":"https://www.aljazeera.com/news/2026/12/3/eighty-uk-mps-sign-motion-demanding-govt-urgently-act-to-get-aid-into-gaza","summary":"Motion also calls for sanctions on every Israeli official responsible for blocking humanitarian deliveries.","author":"","image":"","publishedAt":1796309778000,"published":"2026-12-03T14:56:18.000Z","sourceId":"al-jazeera","sourceName":"Al Jazeera","sourceShort":"AJ","sourceDesk":"World","sourceHomepage":"https://www.aljazeera.com","sourceRegion":"middleeast","region":"middleeast","topics":["world"]},{"id":"4747cf7808694abdbce5","title":"Tech companies issue urgent call for advanced security over AI threat","url":"https://www.bbc.co.uk/news/articles/cm9w9xrkqk5no","summary":"Major tech firms are calling for encryption upgrades after a warning from US security agency the NSA.","author":"","image":"https://ichef.bbci.co.uk/ace/standard/240/cpsprodpb/6720/live/68e1be20-ef21-11f1-99a1-253766e7ad8b.jpg","publishedAt":1796309741000,"published":"2026-12-03T14:55:41.000Z","sourceId":"bbc-world","sourceName":"BBC News","sourceShort":"BBC","sourceDesk":"World","sourceHomepage":"https://www.bbc.co.uk/news/world","sourceRegion":"global","region":"americas","topics":["business","technology"]},{"id":"679a5e3dbec310acf853","title":"'Very happy with his job': Trump rejects Hegseth replacement report","url":"https://timesofindia.indiatimes.com/world/us/very-happy-with-his-job-trump-rejects-hegseth-replacement-report/articleshow/136423728.cms","summary":"","author":"Vijaya Srivastava","image":"https://static.toiimg.com/photo/msid-136423910,imgsize-80364.cms","publishedAt":1796309625000,"published":"2026-12-03T14:53:45.000Z","sourceId":"times-india","sourceName":"The Times of India","sourceShort":"TOI","sourceDesk":"World","sourceHomepage":"https://timesofindia.indiatimes.com/world","sourceRegion":"asiapacific","region":"americas","topics":["world"]},{"id":"9467da0d23b639256ad1","title":"Electricity grid operator boss resigns as government backs fresh leadership","url":"https://www.bbc.co.uk/news/articles/cr20vzlgq2z5o","summary":"The government says it supports the decision by Neso's board that fresh leadership was needed","author":"","image":"https://ichef.bbci.co.uk/ace/standard/240/cpsprodpb/7fd4/live/f96925a0-ef17-11f1-8cfa-0705f7da6c54.jpg","publishedAt":1796309589000,"published":"2026-12-03T14:53:09.000Z","sourceId":"bbc-business","sourceName":"BBC News","sourceShort":"BBC","sourceDesk":"Business","sourceHomepage":"https://www.bbc.co.uk/news/business","sourceRegion":"global","region":"global","topics":["business","politics"]},{"id":"b6cea2ca8ae9a688ecea","title":"UNILORIN unveils 51 new professors across 11 academic fields","url":"https://www.premiumtimesng.com/regional/north-central/929870-unilorin-unveils-51-new-professors-across-11-academic-fields.html","summary":"The University of Ilorin announced the promotion of 51 academics to professorial rank across several departments, months after reporting that 16 of its law graduates earned First Class Honours at the Nigerian Law School. The post UNILORIN unveils 51 new professors across 11 academic fields appeared first on Premium…","author":"Manasseh Mbachii","image":"https://i0.wp.com/media.premiumtimesng.com/wp-content/files/2026/02/University-of-Ilorin.jpg?fit=808%2C540&ssl=1","publishedAt":1796309374000,"published":"2026-12-03T14:49:34.000Z","sourceId":"premium-times","sourceName":"Premium Times","sourceShort":"PT","sourceDesk":"Nigeria","sourceHomepage":"https://www.premiumtimesng.com","sourceRegion":"africa","region":"africa","topics":["world"]},{"id":"dedbe959e15445ea6b9a","title":"Royal Mail delivers 2022 letters to Slough families more than four years late, including £20 birthday cheque","url":"https://timesofindia.indiatimes.com/world/uk/royal-mail-delivered-2022-letters-to-slough-families-more-than-four-years-late-including-a-boys-sixth-birthday-card-with-a-20-cheque-he-is-now-10-and-the-company-says-the-mail-was-found-in-storage/articleshow/136423718.cms","summary":"Families in Slough received letters and birthday cards sent in 2022, which arrived four years late. Royal Mail's security team discovered delayed mail that had been stored improperly after being removed from the network. Many recipients shared similar experiences, highlighting the impact of delayed medical and…","author":"TOI World Desk","image":"https://static.toiimg.com/photo/msid-136423903,imgsize-1794711.cms","publishedAt":1796309355000,"published":"2026-12-03T14:49:15.000Z","sourceId":"times-india","sourceName":"The Times of India","sourceShort":"TOI","sourceDesk":"World","sourceHomepage":"https://timesofindia.indiatimes.com/world","sourceRegion":"asiapacific","region":"asiapacific","topics":["world"]},{"id":"76552f772263a1051361","title":"US plane crashes into Texas home during training flight, pilot and passenger killed","url":"https://timesofindia.indiatimes.com/world/us/us-plane-crashes-into-texas-home-near-dallas-bursts-into-flames-pilot-passenger-killed/articleshow/136423668.cms","summary":"","author":"Aashish Vashistha","image":"https://static.toiimg.com/photo/msid-136423895,imgsize-70812.cms","publishedAt":1796309352000,"published":"2026-12-03T14:49:12.000Z","sourceId":"times-india","sourceName":"The Times of India","sourceShort":"TOI","sourceDesk":"World","sourceHomepage":"https://timesofindia.indiatimes.com/world","sourceRegion":"asiapacific","region":"americas","topics":["conflict"]},{"id":"2016103da4fe4ed43e3f","title":"Kwara Jailbreak: Inmate recaptured 14 days after escaping, second fugitive still at large","url":"https://www.premiumtimesng.com/regional/north-central/929866-kwara-jailbreak-inmate-recaptured-14-days-after-escaping-second-fugitive-still-at-large.html","summary":"The Nigerian Correctional Service has recaptured Oluwasegun Omoyajowo Ajiboye in Ekiti State, 14 days after he escaped from the Oke-Kura Custodial Centre in Ilorin. A second condemned inmate remains at large The post Kwara Jailbreak: Inmate recaptured 14 days after escaping, second fugitive still at large appeared…","author":"Manasseh Mbachii","image":"https://i0.wp.com/media.premiumtimesng.com/wp-content/files/2026/12/720741-e1796308729171.jpg?fit=1076%2C672&ssl=1","publishedAt":1796309106000,"published":"2026-12-03T14:45:06.000Z","sourceId":"premium-times","sourceName":"Premium Times","sourceShort":"PT","sourceDesk":"Nigeria","sourceHomepage":"https://www.premiumtimesng.com","sourceRegion":"africa","region":"africa","topics":["world"]},{"id":"527bf2b0d58eb142b339","title":"Russian Strikes, Including on Opera House, Kill Civilians in Kyiv","url":"https://www.nytimes.com/2026/12/02/world/europe/kyiv-russian-strikes-civilians.html","summary":"Firefighters were almost done at the opera house in Kyiv when a building nearby was gutted. A day of relentless attacks on the Ukrainian capital was not over.","author":"Constant Méheut","image":"https://static01.nyt.com/images/2026/12/02/multimedia/02int-ukraine-attack-new-zlgv/02int-ukraine-attack-new-zlgv-mediumSquareAt3X.jpg","publishedAt":1796309034000,"published":"2026-12-03T14:43:54.000Z","sourceId":"nyt-world","sourceName":"The New York Times","sourceShort":"NYT","sourceDesk":"World","sourceHomepage":"https://www.nytimes.com/section/world","sourceRegion":"global","region":"europe","topics":["culture"]},{"id":"01a952428f712b4c0dc6","title":"Current and former internationals call for Players' Council inside FIFA","url":"https://www.channelnewsasia.com/sport/current-and-former-internationals-call-players-council-inside-fifa-6602766","summary":"","author":"","image":"https://dam.mediacorp.sg/image/upload/s--xSyOPgZ2--/fl_relative,g_south_east,l_mediacorp:cna:watermark:2024-04:reuters_1,w_0.1/f_auto,q_auto/c_fill,g_auto,h_468,w_830/v1/one-cms/core/2026-12-03T144253Z_1_LYNXMPEMB21EE_RTROPTP_3_SOCCER-WORLDCUPU20-ESP-PRK.JPG?itok=xWP2c7T_","publishedAt":1796308973000,"published":"2026-12-03T14:42:53.000Z","sourceId":"cna","sourceName":"CNA","sourceShort":"CNA","sourceDesk":"Asia","sourceHomepage":"https://www.channelnewsasia.com","sourceRegion":"asiapacific","region":"asiapacific","topics":["world"]},{"id":"12d4a7a4def093fe2d09","title":"EU accuses Meta of failing to protect social media users from scam ads","url":"https://www.scmp.com/news/world/europe/article/3376774/eu-accuses-meta-failing-protect-social-media-users-scam-ads","summary":"The European Union accused Meta Platforms on Thursday of failing to protect people from scam advertisements on Facebook and Instagram, putting the company at risk of a large fine. The European Commission said its investigation found “millions of these deceptive advertisements” on Facebook and Instagram, exposing users…","author":"Agence France-Presse","image":"https://cdn.i-scmp.com/sites/default/files/styles/1280x720/public/d8/images/canvas/2026/12/03/640cfe20-3d54-4ee9-b02f-670b4e47942e_cd35fcbb.jpg?itok=0-IYSxa7&v=1796308882","publishedAt":1796308891000,"published":"2026-12-03T14:41:31.000Z","sourceId":"scmp","sourceName":"South China Morning Post","sourceShort":"SCMP","sourceDesk":"Asia","sourceHomepage":"https://www.scmp.com","sourceRegion":"asiapacific","region":"asiapacific","topics":["technology"]},{"id":"4195459fbf63fda25162","title":"What did North Korea's Kim get out of China state visit with Xi?","url":"https://www.dw.com/en/what-did-north-korea-s-kim-get-out-of-china-state-visit-with-xi/a-80129915?maca=en-rss-en-world-4025-rdf","summary":"A rare state-level visit for a North Korean leader to Beijing this week came as Pyongyang is balancing its ties between China and Russia, while building up valuable diplomatic capital.","author":"","image":"","publishedAt":1796308740000,"published":"2026-12-03T14:39:00.000Z","sourceId":"dw-world","sourceName":"DW","sourceShort":"DW","sourceDesk":"World","sourceHomepage":"https://www.dw.com/en","sourceRegion":"europe","region":"asiapacific","topics":["world"]},{"id":"718b065916dcbf95f696","title":"Exclusive-Struggling Trump-linked crypto venture files share consolidation plans under threat of delisting","url":"https://www.channelnewsasia.com/business/exclusive-struggling-trump-linked-crypto-venture-files-share-consolidation-plans-under-threat-delisting-6602751","summary":"","author":"","image":"https://dam.mediacorp.sg/image/upload/s--cuKDEsqd--/fl_relative,g_south_east,l_mediacorp:cna:watermark:2024-04:reuters_1,w_0.1/f_auto,q_auto/c_fill,g_auto,h_468,w_830/v1/one-cms/core/2026-12-03T145741Z_3_LYNXMPEMB21D5_RTROPTP_3_USA-TRUMP-WORLDCLAW.JPG?itok=66xoLhJ_","publishedAt":1796308386000,"published":"2026-12-03T14:33:06.000Z","sourceId":"cna","sourceName":"CNA","sourceShort":"CNA","sourceDesk":"Asia","sourceHomepage":"https://www.channelnewsasia.com","sourceRegion":"asiapacific","region":"americas","topics":["technology"]},{"id":"fd7f53461a49464206f1","title":"South African swimmer Pieter Coetze breaks 100m backstroke world record","url":"http://www.africanews.com/2026/12/03/south-african-swimmer-pieter-coetze-breaks-100m-backstroke-world-record/","summary":"Pieter Coetze has made swimming history in Beijing, becoming the first man to break the 48-second barrier in the short-course 100-metre backstroke.","author":"editorial@africanews.com (Rédaction Africanews)","image":"http://images.euronews.com/articles/stories/10/01/88/43/640x360_cmsv2_7b3b8cf6-7db1-5559-9a13-0a02565982fb-10018843.jpg?1796298221","publishedAt":1796308316000,"published":"2026-12-03T14:31:56.000Z","sourceId":"africanews","sourceName":"Africanews","sourceShort":"AN","sourceDesk":"Africa","sourceHomepage":"https://www.africanews.com","sourceRegion":"africa","region":"africa","topics":["world"]},{"id":"381b1a5cd1ded00dedd8","title":"India's parliament to get much bigger with more women in sweeping reform","url":"https://www.abc.net.au/news/2026-12-04/india-delimitation-bill-passes/107454390","summary":"The move to redraw electoral boundaries and increase parliamentary seats by 50 per cent is seen as a win for Modi and women.","author":"Claire Campbell, Som Patidar, and Girish Sawlani","image":"https://live-production.wcms.abc-cdn.net.au/479f78b1e7a285a4aa017c22d8c79f71?impolicy=wcms_crop_resize&cropH=2813&cropW=5000&xPos=0&yPos=260&width=862&height=485","publishedAt":1796308133000,"published":"2026-12-03T14:28:53.000Z","sourceId":"abc-australia","sourceName":"ABC News","sourceShort":"ABC","sourceDesk":"Australia","sourceHomepage":"https://www.abc.net.au/news","sourceRegion":"asiapacific","region":"asiapacific","topics":["politics"]},{"id":"a35453c37aa32f8c9949","title":"Nigerian Army promotes top generals including those leading Boko Haram war","url":"https://www.premiumtimesng.com/news/top-news/929865-nigerian-army-promotes-top-generals-including-those-leading-boko-haram-war.html","summary":"The approval, conveyed in a statement by army spokesperson Appolonia Anele on 3 December, comprises the promotion of 45 brigadier generals to major general and 53 colonels to brigadier general. The post Nigerian Army promotes top generals including those leading Boko Haram war appeared first on Premium Times Nigeria .","author":"Yakubu Mohammed","image":"https://i0.wp.com/media.premiumtimesng.com/wp-content/files/2014/09/dhq-11.jpg?fit=600%2C375&ssl=1","publishedAt":1796308079000,"published":"2026-12-03T14:27:59.000Z","sourceId":"premium-times","sourceName":"Premium Times","sourceShort":"PT","sourceDesk":"Nigeria","sourceHomepage":"https://www.premiumtimesng.com","sourceRegion":"africa","region":"africa","topics":["conflict"]},{"id":"03232e9b26bbe2e16048","title":"Uganda sets Tuesday state funeral for Jose Chameleone","url":"http://www.africanews.com/2026/12/03/uganda-sets-tuesday-state-funeral-for-jose-chameleone/","summary":"The singer, who died on Tuesday aged 47, will be honoured with a state funeral next Tuesday. President Yoweri Museveni authorised the funeral, saying Chameleone’s music “transcended borders” and brought people together.","author":"editorial@africanews.com (Rédaction Africanews)","image":"http://images.euronews.com/articles/stories/10/01/89/17/640x360_cmsv2_e71ece3f-8c98-56dc-8e5a-580474c406e2-10018917.jpg?1796300521","publishedAt":1796308025000,"published":"2026-12-03T14:27:05.000Z","sourceId":"africanews","sourceName":"Africanews","sourceShort":"AN","sourceDesk":"Africa","sourceHomepage":"https://www.africanews.com","sourceRegion":"africa","region":"africa","topics":["world"]},{"id":"c051826e2757149cdae9","title":"Huang tells Senate he will tighten Nvidia controls to prevent chip smuggling to China","url":"https://english.elpais.com/usa/2026-12-03/huang-to-tell-senate-he-will-tighten-nvidia-controls-to-prevent-chip-smuggling-to-china.html","summary":"The CEO, embroiled in the scandal surrounding his relationship with an alleged Chinese spy, testifies before Congress on Thursday for the second time this week","author":"Jesús-Sérvulo González Moreno","image":"https://images.english.elpais.com/resizer/v2/ZWP2GAYLOZJJ3CWLBWFL5J7A7U.jpg?auth=cd035ed10c40c39e333d862608eda1deedf9ed478cfb6ab514ec1518967b83ec","publishedAt":1796307992000,"published":"2026-12-03T14:26:32.000Z","sourceId":"el-pais","sourceName":"El País","sourceShort":"EP","sourceDesk":"English edition","sourceHomepage":"https://english.elpais.com","sourceRegion":"europe","region":"americas","topics":["politics","technology"]},{"id":"b5471bf09536626b2aa9","title":"India's parliament expansion draws scrutiny over gerrymandering, Modi gains","url":"https://www.npr.org/2026/12/03/g-s1-156762/indias-parliament-expansion-draws-scrutiny-over-gerrymandering-modi-gains","summary":"The expansion ties to delimitation, potentially affecting representation between northern and southern states. Critics fear it could advantage Modi's strongholds, despite government assurances of fairness.","author":"The Associated Press","image":"https://npr.brightspotcdn.com/dims3/default/strip/false/crop/7688x5125+0+0/resize/7688x5125!/quality/85/format/webp/?url=https%3A%2F%2Fnpr-production-npr.s3.us-east-1.amazonaws.com%2Fbrightspot%2Fa4%2F83%2F3f4f13ff4bc0bc0e75c4c41eb23f%2Fap26337441754642.jpg","publishedAt":1796307960000,"published":"2026-12-03T14:26:00.000Z","sourceId":"npr-world","sourceName":"NPR","sourceShort":"NPR","sourceDesk":"World","sourceHomepage":"https://www.npr.org/sections/world","sourceRegion":"americas","region":"asiapacific","topics":["politics"]},{"id":"cd2037ae8490ef7c5306","title":"Lamine to miss Man City clash and rest of 2026 with hamstring injury","url":"https://www.channelnewsasia.com/sport/lamine-miss-man-city-clash-and-rest-2026-hamstring-injury-6602706","summary":"","author":"","image":"","publishedAt":1796307735000,"published":"2026-12-03T14:22:15.000Z","sourceId":"cna","sourceName":"CNA","sourceShort":"CNA","sourceDesk":"Asia","sourceHomepage":"https://www.channelnewsasia.com","sourceRegion":"asiapacific","region":"asiapacific","topics":["world"]},{"id":"7bf0565397fc43b1c1e2","title":"Giant nine-metre Sun lights up University College London","url":"http://www.africanews.com/2026/12/03/giant-nine-metre-sun-lights-up-university-college-london/","summary":"A spectacular nine-metre replica of the Sun is illuminating University College London. Created from more than 400,000 photographs, the installation combines artistic ambition with scientific precision.","author":"editorial@africanews.com (Alexis Caraco)","image":"http://images.euronews.com/articles/stories/10/01/92/30/640x360_cmsv2_8bab4dc3-b23d-5d86-be4b-d942024b3a2e-10019230.jpg?1796306944","publishedAt":1796307690000,"published":"2026-12-03T14:21:30.000Z","sourceId":"africanews","sourceName":"Africanews","sourceShort":"AN","sourceDesk":"Africa","sourceHomepage":"https://www.africanews.com","sourceRegion":"africa","region":"europe","topics":["world"]},{"id":"d97c0bd85e302b55d541","title":"Nigerian lawmakers seek audit of Chinese businesses over threat to local jobs","url":"https://www.bbc.co.uk/news/articles/c67021z2ndrjo","summary":"Parliament also raised concern about the risk of counterfeit and substandard goods.","author":"","image":"https://ichef.bbci.co.uk/ace/standard/240/cpsprodpb/3349/live/07d00520-eee9-11f1-af3f-872a6c69bb08.jpg","publishedAt":1796307647000,"published":"2026-12-03T14:20:47.000Z","sourceId":"bbc-world","sourceName":"BBC News","sourceShort":"BBC","sourceDesk":"World","sourceHomepage":"https://www.bbc.co.uk/news/world","sourceRegion":"global","region":"africa","topics":["business"]},{"id":"77896d72045ec68d2c38","title":"Spirit of Hong Kong Awards: cancer survivor, Gaza-born nurse among winners","url":"https://www.scmp.com/news/hong-kong/society/article/3376769/spirit-hong-kong-awards-cancer-survivor-gaza-born-nurse-among-winners","summary":"A cancer survivor who founded a charity for young patients, a Gaza-born nurse who overcame years of setbacks to become a professor and a scientist whose soybean research is helping strengthen food security were among the winners of the 14th Spirit of Hong Kong Awards. Selected from 27 finalists across nine categories…","author":"Jimmy Chow","image":"https://cdn.i-scmp.com/sites/default/files/styles/1280x720/public/d8/images/canvas/2026/12/03/30292778-7e50-4af5-bd0d-62b2df69fe4c_a0968eb5.jpg?itok=b7fJh7lV&v=1796305583","publishedAt":1796307421000,"published":"2026-12-03T14:17:01.000Z","sourceId":"scmp","sourceName":"South China Morning Post","sourceShort":"SCMP","sourceDesk":"Asia","sourceHomepage":"https://www.scmp.com","sourceRegion":"asiapacific","region":"middleeast","topics":["science","culture"]},{"id":"9d3c377410518ad7e255","title":"UN chief warns millions face worsening hunger in Horn of Africa","url":"http://www.africanews.com/2026/12/03/un-chief-warns-millions-face-worsening-hunger-in-horn-of-africa/","summary":"Speaking to reporters at the United Nations headquarters in New York, UN Secretary-General António Guterres said millions of people in Somalia, South Sudan and Sudan are facing worsening hunger and malnutrition.","author":"editorial@africanews.com (Rédaction Africanews)","image":"http://images.euronews.com/articles/stories/10/01/87/44/640x360_cmsv2_53ddc116-a32b-5572-8366-9e8bfeba8c57-10018744.jpg?1796295888","publishedAt":1796307383000,"published":"2026-12-03T14:16:23.000Z","sourceId":"africanews","sourceName":"Africanews","sourceShort":"AN","sourceDesk":"Africa","sourceHomepage":"https://www.africanews.com","sourceRegion":"africa","region":"africa","topics":["world"]},{"id":"2b9ff7d09ddcdcedfb9d","title":"New Ebola vaccine now being tested in DRC: Is it a silver bullet?","url":"https://www.aljazeera.com/news/2026/12/3/new-ebola-vaccine-now-being-tested-in-drc-is-it-a-silver-bullet","summary":"International health advocacy groups welcome rapid progress of the vaccine into human trials amid ongoing outbreak.","author":"","image":"","publishedAt":1796307089000,"published":"2026-12-03T14:11:29.000Z","sourceId":"al-jazeera","sourceName":"Al Jazeera","sourceShort":"AJ","sourceDesk":"World","sourceHomepage":"https://www.aljazeera.com","sourceRegion":"middleeast","region":"middleeast","topics":["science"]},{"id":"c98100cf11bce03f232d","title":"Always a seat for Antonelli in Verstappen's Nuerburgring 24 Hours team","url":"https://www.channelnewsasia.com/sport/always-seat-antonelli-in-verstappens-nuerburgring-24-hours-team-6602696","summary":"","author":"","image":"https://dam.mediacorp.sg/image/upload/s--oeHs7ADi--/fl_relative,g_south_east,l_mediacorp:cna:watermark:2024-04:reuters_1,w_0.1/f_auto,q_auto/c_fill,g_auto,h_468,w_830/v1/one-cms/core/2026-12-03T144910Z_2_LYNXMPEMB21B5_RTROPTP_3_MOTOR-F1-UNITED-STATES.JPG?itok=4-EN8aEa","publishedAt":1796307086000,"published":"2026-12-03T14:11:26.000Z","sourceId":"cna","sourceName":"CNA","sourceShort":"CNA","sourceDesk":"Asia","sourceHomepage":"https://www.channelnewsasia.com","sourceRegion":"asiapacific","region":"asiapacific","topics":["world"]},{"id":"6f95702408ab62c16d04","title":"Nvidia computer chips smuggled into China, CEO Jensen Huang admits at U.S. Senate hearing","url":"https://www.cbc.ca/news/world/livestory/nvidia-jensen-huang-us-senate-committee-testimony-alice-spy-9.7444733?cmp=rss","summary":"","author":"","image":"https://i.cbc.ca/ais/ca687f27-35ea-4c05-896f-2cce411fe501,1796310418705/full/max/0/default.jpg?im=Crop%2Crect%3D%280%2C362%2C6000%2C3375%29%3B","publishedAt":1796306430000,"published":"2026-12-03T14:00:30.000Z","sourceId":"cbc-world","sourceName":"CBC News","sourceShort":"CBC","sourceDesk":"World","sourceHomepage":"https://www.cbc.ca/news/world","sourceRegion":"americas","region":"americas","topics":["politics","technology"]},{"id":"595bd871b4c080de6b70","title":"Thai mall shooting: gunman kills pregnant woman, injures boy","url":"https://www.scmp.com/news/asia/southeast-asia/article/3376771/thai-mall-shooting-gunman-kills-pregnant-woman-injures-boy","summary":"A gunman opened fire in a shopping centre in Thailand on Thursday, killing a pregnant woman and wounding a 10-year-old child, a first responder said. The 20-year-old suspect was arrested in the mall in Suphan Buri province north of Bangkok, with senior police official Thongchai Kiatsutee saying that “from our initial…","author":"Agence France-Presse","image":"https://cdn.i-scmp.com/sites/default/files/styles/1280x720/public/d8/images/canvas/2026/12/03/8420ce53-bf48-452b-8839-05cf8c2af1e4_2025a32d.jpg?itok=_btGKNW5&v=1796306146","publishedAt":1796306155000,"published":"2026-12-03T13:55:55.000Z","sourceId":"scmp","sourceName":"South China Morning Post","sourceShort":"SCMP","sourceDesk":"Asia","sourceHomepage":"https://www.scmp.com","sourceRegion":"asiapacific","region":"asiapacific","topics":["conflict"]},{"id":"cb6d4e64ca98edf4aff3","title":"Kenya urges ICC to seek compromise with US, Russia and China to reduce court's powers","url":"https://www.middleeasteye.net/news/kenya-urges-icc-seek-compromise-us-russia-and-china-and-curb-its-jurisdiction","summary":"Kenya urges ICC to seek compromise with US, Russia and China to reduce court's powers Submitted by Sondos Asem on Thu, 12/03/2026 - 12:45 Kenyan foreign minister's proposal branded 'shameful' by rights groups Kenyan Foreign Minister Musalia Mudavadi addresses the ICC Assembly of States Parties in The Hague on 2…","author":"Sondos Asem","image":"","publishedAt":1796306009000,"published":"2026-12-03T13:53:29.000Z","sourceId":"middle-east-eye","sourceName":"Middle East Eye","sourceShort":"MEE","sourceDesk":"Middle East","sourceHomepage":"https://www.middleeasteye.net","sourceRegion":"middleeast","region":"africa","topics":["politics"]},{"id":"f0c1ddf4c37fccfcecd5","title":"Several Syrian soldiers killed in ‘military exercise’ in Saudi Arabia","url":"https://www.aljazeera.com/news/2026/12/3/several-syrian-soldiers-killed-in-military-exercise-in-saudi-arabia","summary":"Saudi Defence Ministry spokesperson says the officers were killed during a 'joint naval exercise'.","author":"","image":"","publishedAt":1796305982000,"published":"2026-12-03T13:53:02.000Z","sourceId":"al-jazeera","sourceName":"Al Jazeera","sourceShort":"AJ","sourceDesk":"World","sourceHomepage":"https://www.aljazeera.com","sourceRegion":"middleeast","region":"middleeast","topics":["conflict"]},{"id":"7fcb1dcb5fbda44637eb","title":"Race to form new Israeli governing coalition hit by ultimatum","url":"https://www.bbc.co.uk/news/articles/cxr5g723j55ro","summary":"Naftali Bennett says he will not join a government that relies on an Arab party's support and set tough conditions for ultra-Orthodox Jewish parties to join.","author":"","image":"https://ichef.bbci.co.uk/ace/standard/240/cpsprodpb/64df/live/76eea8e0-ef15-11f1-99b6-a35a62fa4264.jpg","publishedAt":1796305878000,"published":"2026-12-03T13:51:18.000Z","sourceId":"bbc-world","sourceName":"BBC News","sourceShort":"BBC","sourceDesk":"World","sourceHomepage":"https://www.bbc.co.uk/news/world","sourceRegion":"global","region":"middleeast","topics":["politics"]},{"id":"2b181aa26d959cb5c0a6","title":"Can Ukraine Break the Deadlock at the Front? These Commanders Have a Plan.","url":"https://www.nytimes.com/2026/12/03/world/europe/ukraine-war-battlefield-tanks-tactics.html","summary":"Two military innovators say they have a formula to advance through the drone-infested battlefield while minimizing losses.","author":"Constant Méheut and Olha Konovalova","image":"https://static01.nyt.com/images/2026/12/03/multimedia/03int-ukraine-tactics-filatov-jkmp/03int-ukraine-tactics-filatov-jkmp-mediumSquareAt3X.jpg","publishedAt":1796305692000,"published":"2026-12-03T13:48:12.000Z","sourceId":"nyt-world","sourceName":"The New York Times","sourceShort":"NYT","sourceDesk":"World","sourceHomepage":"https://www.nytimes.com/section/world","sourceRegion":"global","region":"europe","topics":["conflict"]},{"id":"a314b44316658fd9e116","title":"Indonesia rights group urges restraint after deadly Papua riots","url":"https://www.scmp.com/news/asia/southeast-asia/article/3376768/indonesia-rights-group-urges-restraint-after-deadly-papua-riots","summary":"Indonesia’s human rights commission urged restraint on Thursday following the deaths of at least 13 people, including a policeman, in riots linked to the independence ambitions of the country’s easternmost Papua island. Violence has been reported in Papua and elsewhere in Indonesia in recent days following an attack…","author":"Agence France-Presse","image":"https://cdn.i-scmp.com/sites/default/files/styles/1280x720/public/d8/images/canvas/2026/12/03/dc88723d-6520-4988-bab2-01539954028e_3a910947.jpg?itok=KzCMG1pd&v=1796305347","publishedAt":1796305349000,"published":"2026-12-03T13:42:29.000Z","sourceId":"scmp","sourceName":"South China Morning Post","sourceShort":"SCMP","sourceDesk":"Asia","sourceHomepage":"https://www.scmp.com","sourceRegion":"asiapacific","region":"asiapacific","topics":["conflict"]},{"id":"7e4630b8a74ff5c64d28","title":"Pakistan: Two rare white lion cubs steal the show at Peshawar Zoo","url":"https://www.euronews.com/video/2026/12/03/pakistan-two-rare-white-lion-cubs-steal-the-show-at-peshawar-zoo","summary":"Two rare white lion cubs are charming visitors at Peshawar Zoo in northwestern Pakistan. The two-month-old brothers were filmed playfully wrestling and following their mother around their enclosure.","author":"","image":"","publishedAt":1796305081000,"published":"2026-12-03T13:38:01.000Z","sourceId":"euronews","sourceName":"Euronews","sourceShort":"EUR","sourceDesk":"World","sourceHomepage":"https://www.euronews.com","sourceRegion":"europe","region":"asiapacific","topics":["world"]},{"id":"23a8eea3521d2b96c5ad","title":"Nicolas Sarkozy’s legal labyrinth: Former French president has two convictions and three pending cases","url":"https://english.elpais.com/international/2026-12-03/nicolas-sarkozys-legal-labyrinth-former-french-president-has-two-convictions-and-three-pending-cases.html","summary":"The former conservative leader has been implicated in six other investigations in which he has been cleared of wrongdoing or has testified only as a witness","author":"Raquel Villaécija","image":"https://images.english.elpais.com/resizer/v2/ECDPFHDMS5OXLEHYLQHK3CGE44.jpg?auth=b7efcc64908480e96fe6b39d5fb42bda6513f0b563d83dfeee48c04f553ca3a1","publishedAt":1796304943000,"published":"2026-12-03T13:35:43.000Z","sourceId":"el-pais","sourceName":"El País","sourceShort":"EP","sourceDesk":"English edition","sourceHomepage":"https://english.elpais.com","sourceRegion":"europe","region":"europe","topics":["politics"]},{"id":"9db46e93efd3d448cdab","title":"Unvaccinated 3-year-old boy becomes fourth child fatality of Hong Kong flu season","url":"https://www.scmp.com/news/hong-kong/health-environment/article/3376766/unvaccinated-3-year-old-boy-becomes-fourth-child-fatality-hong-kong-flu-season","summary":"A three-year-old boy died from influenza on Thursday after spending more than a month in hospital, marking the fourth death of a child recorded by Hong Kong’s health authorities this flu season. Twenty-nine cases of severe paediatric influenza infection, including the four deaths, had already been recorded in a flu…","author":"Edith Lin","image":"https://cdn.i-scmp.com/sites/default/files/styles/1280x720/public/d8/images/canvas/2026/12/03/5dc6e75f-fe72-471f-adb3-90c002d9a507_3f467467.jpg?itok=sYUIeh6f&v=1796304794","publishedAt":1796304805000,"published":"2026-12-03T13:33:25.000Z","sourceId":"scmp","sourceName":"South China Morning Post","sourceShort":"SCMP","sourceDesk":"Asia","sourceHomepage":"https://www.scmp.com","sourceRegion":"asiapacific","region":"asiapacific","topics":["science"]},{"id":"f8ab97b60f638f3d6402","title":"Russian strike on Kyiv shopping centre kills four","url":"https://www.abc.net.au/news/2026-12-04/russian-strike-on-kyiv-shopping-mall-kills-four/107459536","summary":"A missile hits the roof of a shopping centre in Obolon, in northern Kyiv, damaging the building and setting it on fire, mayor Vitali Klitschko said, with 20 people taken for treatment in the city's hospitals.","author":"","image":"https://live-production.wcms.abc-cdn.net.au/f447becfc51604a88007475f52047962?impolicy=wcms_crop_resize&cropH=2813&cropW=5000&xPos=0&yPos=517&width=862&height=485","publishedAt":1796304609000,"published":"2026-12-03T13:30:09.000Z","sourceId":"abc-australia","sourceName":"ABC News","sourceShort":"ABC","sourceDesk":"Australia","sourceHomepage":"https://www.abc.net.au/news","sourceRegion":"asiapacific","region":"europe","topics":["world"]},{"id":"5d3cea14acb9ef2d1eda","title":"Dubai Airports CEO on why the European aviation industry needs reform","url":"https://www.euronews.com/2026/12/03/dubai-airports-ceo-on-why-the-european-aviation-industry-needs-reform","summary":"Paul Griffiths, who has been in charge of one of the busiest airports around the globe since 2007, sat down with Jane Witherspoon for The World Conversation.","author":"","image":"","publishedAt":1796304038000,"published":"2026-12-03T13:20:38.000Z","sourceId":"euronews","sourceName":"Euronews","sourceShort":"EUR","sourceDesk":"World","sourceHomepage":"https://www.euronews.com","sourceRegion":"europe","region":"europe","topics":["world"]},{"id":"84c333f08694d5e5cb7f","title":"Mexican couple grows 12 cattle into 14,000-acre New Mexico ranch, wins $10,000 conservation award","url":"https://timesofindia.indiatimes.com/world/us/a-mexican-couple-moved-to-the-us-in-1989-and-worked-as-ranch-hands-before-leasing-land-for-just-12-cattle-today-their-family-manages-14000-acres-in-new-mexico-and-has-won-a-10000-conservation-award/articleshow/136419296.cms","summary":"In 1989, Carlos and Nelia Armendariz transitioned from Mexico to the United States, igniting their ranching ambitions. Starting as ranch hands, they saved diligently to ultimately oversee a thriving 14,000-acre ranch across four counties in New Mexico. Their sustainable ranching practices earned them the prestigious…","author":"TOI World Desk","image":"https://static.toiimg.com/photo/msid-136419584,imgsize-1727829.cms","publishedAt":1796303994000,"published":"2026-12-03T13:19:54.000Z","sourceId":"times-india","sourceName":"The Times of India","sourceShort":"TOI","sourceDesk":"World","sourceHomepage":"https://timesofindia.indiatimes.com/world","sourceRegion":"asiapacific","region":"americas","topics":["climate"]},{"id":"d47eb68e57020dc28a88","title":"Niger: How Abdourahamane Tiani is securing Niamey, and his grip on power","url":"https://www.theafricareport.com/438494/niger-how-abdourahamane-tiani-is-securing-niamey-and-his-grip-on-power/","summary":"Following the attempted coup in August, the leader of Niger’s junta has built a cordon of security around himself through arrests, army appointments, increased Russian support and physical barriers.","author":"Mathieu Olivier","image":"","publishedAt":1796303821000,"published":"2026-12-03T13:17:01.000Z","sourceId":"africa-report","sourceName":"The Africa Report","sourceShort":"TAR","sourceDesk":"Africa","sourceHomepage":"https://www.theafricareport.com","sourceRegion":"africa","region":"africa","topics":["world"]},{"id":"94484163dcb8722e350a","title":"Cyber security and quantum warning - how worried should we be?","url":"https://www.bbc.co.uk/news/articles/c6wy4gxvxnj1o","summary":"The US government warns firms should upgrade their cyber-security in response to advances in technology.","author":"","image":"https://ichef.bbci.co.uk/ace/standard/240/cpsprodpb/da62/live/d7b90700-eefd-11f1-a5b4-fff2d6983830.jpg","publishedAt":1796302108000,"published":"2026-12-03T12:48:28.000Z","sourceId":"bbc-technology","sourceName":"BBC News","sourceShort":"BBC","sourceDesk":"Technology","sourceHomepage":"https://www.bbc.co.uk/news/technology","sourceRegion":"global","region":"americas","topics":["technology"]},{"id":"8b95d892726dd913c71e","title":"Jaguarundi: Scientists race to protect a little-known Latin American wildcat","url":"https://news.mongabay.com/2026/12/jaguarundi-scientists-race-to-protect-a-little-known-latin-american-wildcat/","summary":"The jaguarundi (Herpailurus yagouaroundi) is one of Latin America’s least-studied felines. With an elegant body nearly twice the size of a domestic cat, small ears and a long tail, many people often compare it to an otter. Although its range stretches from northern Argentina to Mexico, much about the species and its…","author":"Mongabay Latam","image":"https://imgs.mongabay.com/wp-content/uploads/sites/20/2026/12/03115846/00_Banner-Herpailurus_yagouaroundi_black-jaguarundi_323451602-768x512.jpg","publishedAt":1796302046000,"published":"2026-12-03T12:47:26.000Z","sourceId":"mongabay","sourceName":"Mongabay","sourceShort":"MB","sourceDesk":"Environment","sourceHomepage":"https://news.mongabay.com","sourceRegion":"global","region":"americas","topics":["climate","science"]},{"id":"affd6fc192b46c93d58b","title":"Queensland lawyer wins A$44,577 after employer cuts hours and fires her following client rescue","url":"https://timesofindia.indiatimes.com/world/australia/a-queensland-lawyer-helped-save-a-clients-a33000-property-deposit-before-her-employer-cut-her-working-days-and-later-fired-her-australias-fair-work-commission-has-awarded-her-a44577-in-compensation/articleshow/136416369.cms","summary":"A senior lawyer from the Gold Coast was awarded A$44,577.13 in compensation after being unlawfully dismissed from her position at Aditum Lawyers. The Fair Work Commission found that her employer failed to adhere to proper procedures during her termination. With unauthorized changes to her working hours and prior…","author":"TOI World Desk","image":"https://static.toiimg.com/photo/msid-136419267,imgsize-1097870.cms","publishedAt":1796301771000,"published":"2026-12-03T12:42:51.000Z","sourceId":"times-india","sourceName":"The Times of India","sourceShort":"TOI","sourceDesk":"World","sourceHomepage":"https://timesofindia.indiatimes.com/world","sourceRegion":"asiapacific","region":"asiapacific","topics":["world"]},{"id":"11e9c3acfb454563cb95","title":"Palestinians engage in Israeli politics without illusions that it will dismantle colonialism","url":"https://www.middleeasteye.net/opinion/palestinians-engage-israeli-politics-without-illusions-dismantle-colonialism","summary":"Palestinians engage in Israeli politics without illusions that it will dismantle colonialism Submitted by Ghada Majadli on Wed, 12/02/2026 - 19:39 In the face of intensifying repression, Knesset participation is one of the few tools through which Arab parties can contest and mitigate the reality of apartheid Mansour…","author":"Ghada Majadli","image":"","publishedAt":1796301210000,"published":"2026-12-03T12:33:30.000Z","sourceId":"middle-east-eye","sourceName":"Middle East Eye","sourceShort":"MEE","sourceDesk":"Middle East","sourceHomepage":"https://www.middleeasteye.net","sourceRegion":"middleeast","region":"middleeast","topics":["world"]},{"id":"0d6db441e59288b03990","title":"SCOTUS skeptical in gun case. And, Nolan Wells' parents discuss fight for answers","url":"https://www.npr.org/2026/12/03/g-s1-156758/up-first-newsletter-ar-15-scotus-faa-duffy-jensen-huang-nolan-wells","summary":"The conservative Supreme Court majority appears inclined to bar state and local governments from adopting bans on semi-automatic weapons. And, Nolan Wells' parents sit down for an interview with NPR.","author":"Brittney Melton","image":"","publishedAt":1796300642000,"published":"2026-12-03T12:24:02.000Z","sourceId":"npr-world","sourceName":"NPR","sourceShort":"NPR","sourceDesk":"World","sourceHomepage":"https://www.npr.org/sections/world","sourceRegion":"americas","region":"americas","topics":["world"]},{"id":"8bdfda5a877351614cda","title":"BHP and Lundin approve US$8.7-billion copper mine in Argentina","url":"https://www.batimes.com.ar/news/economy/bhp-and-lundin-approve-us87-billion-copper-mine-in-argentina.phtml","summary":"Production at the Vicuña site, in Argentina’s emerging copper belt, is slated to start in the second half of 2030. Leer más","author":"James Grainger","image":"https://fotos.perfil.com/2026/12/03/trim/540/304/vicunna-mine-2371894.jpg","publishedAt":1796300344000,"published":"2026-12-03T12:19:04.000Z","sourceId":"batimes","sourceName":"Buenos Aires Times","sourceShort":"BAT","sourceDesk":"World","sourceHomepage":"https://www.batimes.com.ar","sourceRegion":"americas","region":"americas","topics":["world"]},{"id":"8ae65c0d8af43f7987d1","title":"Hezbollah draws red line as Lebanon pushes ahead with explosives case","url":"https://www.middleeasteye.net/news/hezbollah-draws-red-line-lebanon-pushes-ahead-explosive-case","summary":"Hezbollah draws red line as Lebanon pushes ahead with explosives case Submitted by MEE correspondent on Thu, 12/03/2026 - 09:54 As tensions spill onto the streets, the party says government is bowing to western and Saudi pressure Riot police stand guard during a protest by Hezbollah supporters in Beirut, 2 December…","author":"MEE correspondent","image":"","publishedAt":1796299747000,"published":"2026-12-03T12:09:07.000Z","sourceId":"middle-east-eye","sourceName":"Middle East Eye","sourceShort":"MEE","sourceDesk":"Middle East","sourceHomepage":"https://www.middleeasteye.net","sourceRegion":"middleeast","region":"middleeast","topics":["politics"]},{"id":"887ffa323e864479d926","title":"Tech companies issue joint encryption warning amid supercomputer fears","url":"https://www.abc.net.au/news/2026-12-03/tech-companies-ai-warning-about-encryption/107459512","summary":"Global technology companies have called for the bolstering of internet security systems with a form of encryption aimed at limiting quantum computers from accessing sensitive data.","author":"","image":"https://live-production.wcms.abc-cdn.net.au/2712736f08685bddaedf719cfc35252b?impolicy=wcms_crop_resize&cropH=1193&cropW=2121&xPos=0&yPos=110&width=862&height=485","publishedAt":1796299472000,"published":"2026-12-03T12:04:32.000Z","sourceId":"abc-australia","sourceName":"ABC News","sourceShort":"ABC","sourceDesk":"Australia","sourceHomepage":"https://www.abc.net.au/news","sourceRegion":"asiapacific","region":"asiapacific","topics":["business","technology"]},{"id":"557c76a3aa85f6bcde4e","title":"UN condemns drone strike on humanitarian guesthouse in Sudan","url":"https://news.un.org/feed/view/en/story/2026/12/1168923","summary":"The top United Nations official in Sudan urged warring parties to protect aid workers after a drone hit a humanitarian guesthouse in Nyala on Wednesday night.&nbsp;","author":"","image":"https://global.unitednations.entermediadb.net/assets/mediadb/services/module/asset/downloads/preset/Collections/Embargoed/2026/12/03-12-2026-sudan-OCHA-4.jpeg/image560x340cropped.jpg","publishedAt":1796299200000,"published":"2026-12-03T12:00:00.000Z","sourceId":"un-news","sourceName":"UN News","sourceShort":"UN","sourceDesk":"Global","sourceHomepage":"https://news.un.org/en","sourceRegion":"global","region":"africa","topics":["conflict"]},{"id":"0f1213c41977554ea25f","title":"Strongest El Niño on record pushes temperatures into uncharted territory, UN warns","url":"https://news.un.org/feed/view/en/story/2026/12/1168922","summary":"The strongest El Niño on record is already taking its toll on communities worldwide and the worst may be yet to come, the UN weather agency warned on Thursday.","author":"","image":"https://global.unitednations.entermediadb.net/assets/mediadb/services/module/asset/downloads/preset/Collections/Embargoed/2026/08/21-08-2026-UNICEF-Viet-Nam-02.jpg/image560x340cropped.jpg","publishedAt":1796299200000,"published":"2026-12-03T12:00:00.000Z","sourceId":"un-news","sourceName":"UN News","sourceShort":"UN","sourceDesk":"Global","sourceHomepage":"https://news.un.org/en","sourceRegion":"global","region":"global","topics":["climate"]},{"id":"32d2959b82c0a44e570b","title":"New plan centres persons with disabilities at heart of aid response","url":"https://news.un.org/feed/view/en/story/2026/12/1168921","summary":"Persons with disabilities must be at the heart of humanitarian action, the UN aid coordination office, OCHA, said on Thursday, launching a new initiative that promotes disability inclusion even as funding cuts threaten support to those most in need.","author":"","image":"https://global.unitednations.entermediadb.net/assets/mediadb/services/module/asset/downloads/preset/Collections/Embargoed/2026/07/31-07-2026_UNICEF_Gaza.jpg/image560x340cropped.jpg","publishedAt":1796299200000,"published":"2026-12-03T12:00:00.000Z","sourceId":"un-news","sourceName":"UN News","sourceShort":"UN","sourceDesk":"Global","sourceHomepage":"https://news.un.org/en","sourceRegion":"global","region":"global","topics":["world"]},{"id":"74fefdd094ad8d5d2e5b","title":"Digital photography and AI help researchers document humpback whales’ comeback in Rio","url":"https://news.mongabay.com/2026/12/digital-photography-and-ai-help-researchers-document-humpback-whales-comeback-in-rio/","summary":"RIO DE JANEIRO, Brazil — “It fluked, it fluked!,” members of the crew shout while researcher Liliane Lodi chases the “perfect” tail photo of a humpback whale. She snaps some shots before the tail slips back below the waves. Then the crew resume watching for signs of humpbacks (Megaptera novaeangliae) as their sailboat…","author":"Karla Mendes","image":"https://imgs.mongabay.com/wp-content/uploads/sites/20/2026/12/02135749/BANNER-%C2%A9-owl1031-original-768x512.jpg","publishedAt":1796298449000,"published":"2026-12-03T11:47:29.000Z","sourceId":"mongabay","sourceName":"Mongabay","sourceShort":"MB","sourceDesk":"Environment","sourceHomepage":"https://news.mongabay.com","sourceRegion":"global","region":"americas","topics":["climate","technology"]},{"id":"c4e66ebc1eeedad72be8","title":"Marco Rubio says Russia-Ukraine war could spill into other countries","url":"https://www.npr.org/2026/12/03/nx-s1-6062210/marco-rubio-says-russia-ukraine-war-could-spill-into-other-countries","summary":"Secretary of State Marco Rubio warns Russia's war on Ukraine could spill beyond its borders as escalating drone attacks raise fears of a wider NATO conflict.","author":"Teri Schultz","image":"https://media.npr.org/include/images/tracking/npr-rss-pixel.png?story=nx-s1-6062210","publishedAt":1796298282000,"published":"2026-12-03T11:44:42.000Z","sourceId":"npr-world","sourceName":"NPR","sourceShort":"NPR","sourceDesk":"World","sourceHomepage":"https://www.npr.org/sections/world","sourceRegion":"americas","region":"europe","topics":["conflict"]},{"id":"c592f45b99041eb28746","title":"Are African banks under a fresh wave of cyberattacks?","url":"https://www.theafricareport.com/438455/are-african-banks-under-a-fresh-wave-of-cyberattacks/","summary":"Ghana’s banking disruptions expose the vulnerabilities of the continent’s digital financial revolution.","author":"Kent MensahNicholas Norbrook","image":"","publishedAt":1796298176000,"published":"2026-12-03T11:42:56.000Z","sourceId":"africa-report","sourceName":"The Africa Report","sourceShort":"TAR","sourceDesk":"Africa","sourceHomepage":"https://www.theafricareport.com","sourceRegion":"africa","region":"africa","topics":["business"]},{"id":"93ca322c276fd9a0a26c","title":"The death penalty around the world: Fewer countries impose it, but more people are executed","url":"https://english.elpais.com/international/2026-12-03/the-death-penalty-around-the-world-fewer-countries-impose-it-but-more-people-are-executed.html","summary":"The planned execution in Texas of a convicted prisoner has reignited the debate surrounding a criminal justice mechanism that the US shares with dictatorships","author":"Carolina de Lima","image":"https://images.english.elpais.com/resizer/v2/OD2ZBY7T5FG2FECADF5MIU5OJU.jpg?auth=8e8fc6eee5250137c7a6431c175622b955a6412aea642c15ce90c17e46adba71","publishedAt":1796297564000,"published":"2026-12-03T11:32:44.000Z","sourceId":"el-pais","sourceName":"El País","sourceShort":"EP","sourceDesk":"English edition","sourceHomepage":"https://english.elpais.com","sourceRegion":"europe","region":"americas","topics":["world"]},{"id":"05c29a7d2ea36ef3a685","title":"Ghana: From Wall Street to the oil board, 10 things about Solomon Quaynor","url":"https://www.theafricareport.com/438453/ghana-from-wall-street-to-the-oil-board-10-things-about-solomon-quaynor/","summary":"With oil output nearly halved since 2019, Ghana President John Mahama is betting on a Wall Street veteran and international financier to revive the country’s petroleum ambitions.","author":"Kent Mensah","image":"","publishedAt":1796297400000,"published":"2026-12-03T11:30:00.000Z","sourceId":"africa-report","sourceName":"The Africa Report","sourceShort":"TAR","sourceDesk":"Africa","sourceHomepage":"https://www.theafricareport.com","sourceRegion":"africa","region":"africa","topics":["business"]},{"id":"bd6b83eaa454ad9787d1","title":"Sweeping cuts, lower tax collection in mid-year budget update","url":"https://www.abc.net.au/news/2026-12-03/lower-tax-collection-sweeping-cuts-in-mid-year-budget/107456538","summary":"Treasurer Jim Chalmers will hand down the mid-year budget later this month, in what he describes as a \"difficult period\" for the economy.","author":"Tom Crowley","image":"https://live-production.wcms.abc-cdn.net.au/6c5a59526dcec2e9f3cdce36f762e420?impolicy=wcms_crop_resize&cropH=2813&cropW=5000&xPos=0&yPos=1&width=862&height=485","publishedAt":1796297400000,"published":"2026-12-03T11:30:00.000Z","sourceId":"abc-australia","sourceName":"ABC News","sourceShort":"ABC","sourceDesk":"Australia","sourceHomepage":"https://www.abc.net.au/news","sourceRegion":"asiapacific","region":"asiapacific","topics":["business"]},{"id":"094c39545f6fb5b0b3ef","title":"A conservative exodus? Some Republican voters consider leaving Texas after Democratic victory","url":"https://english.elpais.com/usa/2026-12-03/a-conservative-exodus-some-republican-voters-consider-leaving-texas-after-democratic-victory.html","summary":"People who moved here because of the values upheld by the state are now fearful about potential changes when Democrats take office in January. Florida, which remains firmly red, is one of their top choices","author":"Patricia Clarembaux","image":"https://images.english.elpais.com/resizer/v2/KRWBJHQJ5VKO3IFQUMZUBFEP3M.jpg?auth=c53c56e2bfaae9855e11862cb3c9998039b4990330d413a4bdcb5d5321bc1fe9","publishedAt":1796297399000,"published":"2026-12-03T11:29:59.000Z","sourceId":"el-pais","sourceName":"El País","sourceShort":"EP","sourceDesk":"English edition","sourceHomepage":"https://english.elpais.com","sourceRegion":"europe","region":"americas","topics":["world"]},{"id":"abf75ac0d8bdf2810959","title":"U.K. to ban schools and hospitals from paying ransomware demands","url":"https://www.japantimes.co.jp/news/2026/12/03/world/uk-ban-schools-hospitals-ransomware/","summary":"The announcement comes after the government's Department for Work and Pensions experienced a cyberattack last week.","author":"","image":"https://www.japantimes.co.jp/japantimes/uploads/images/2026/12/03/thumbs/400x400/577408.jpg","publishedAt":1796297340000,"published":"2026-12-03T11:29:00.000Z","sourceId":"japan-times","sourceName":"The Japan Times","sourceShort":"JT","sourceDesk":"Asia","sourceHomepage":"https://www.japantimes.co.jp","sourceRegion":"asiapacific","region":"asiapacific","topics":["world"]},{"id":"60a3aca7d66353034354","title":"US sentences Guatemalan ex-mayor Romeo Ramos Cruz to nearly seven years behind bars over drug trafficking","url":"https://english.elpais.com/international/2026-12-03/us-sentences-guatemalan-ex-mayor-romeo-ramos-cruz-to-nearly-seven-years-behind-bars-over-drug-trafficking.html","summary":"The Department of Justice said he used his municipal position to cover up cocaine shipments, passing them off as cement donations. He also appointed a known drug trafficker to an influential role within the local police force","author":"Carlos Salinas Maldonado","image":"https://images.english.elpais.com/resizer/v2/D4ELKKB4BFCXFBADUVLNB64OVA.jpeg?auth=438a0d986a1196126f3bddcca8a0ed5bf252be5fc3e4892ced6ec0d59b1b176f","publishedAt":1796296794000,"published":"2026-12-03T11:19:54.000Z","sourceId":"el-pais","sourceName":"El País","sourceShort":"EP","sourceDesk":"English edition","sourceHomepage":"https://english.elpais.com","sourceRegion":"europe","region":"americas","topics":["world"]},{"id":"34b3d3a8e340c989445e","title":"Iran is testing the limits of Trump’s blockade, but struggling to break through","url":"https://www.washingtonpost.com/world/2026/12/03/iran-is-testing-limits-trumps-blockade-struggling-break-through/","summary":"As it attacks shipping and U.S. bases, Tehran says it is ready to break the blockade on its ports. In practice, it has done little more than sneak around the edges.","author":"Rachel Chason, Susannah George, Suzan Haidamous","image":"","publishedAt":1796295912000,"published":"2026-12-03T11:05:12.000Z","sourceId":"wapo-world","sourceName":"The Washington Post","sourceShort":"WP","sourceDesk":"World","sourceHomepage":"https://www.washingtonpost.com/world/","sourceRegion":"americas","region":"americas","topics":["world"]},{"id":"9caef2ada109a854061d","title":"China: Kim Jong Un concludes state visit with economic tour of Tianjin","url":"https://www.euronews.com/video/2026/12/03/china-kim-jong-un-concludes-state-visit-with-economic-tour-of-tianjin","summary":"North Korean leader Kim Jong Un has visited the Chinese port city of Tianjin on 2 and 3 December 2026, marking the final leg of his state visit to the country. The trip placed particular emphasis on economic development and urban planning.","author":"","image":"","publishedAt":1796295829000,"published":"2026-12-03T11:03:49.000Z","sourceId":"euronews","sourceName":"Euronews","sourceShort":"EUR","sourceDesk":"World","sourceHomepage":"https://www.euronews.com","sourceRegion":"europe","region":"asiapacific","topics":["business"]},{"id":"da8ca6a9e2a6162febbc","title":"Latest news bulletin | December 3rd, 2026 – Midday","url":"https://www.euronews.com/video/2026/12/03/latest-news-bulletin-december-3rd-2026-midday","summary":"Catch up with the most important stories from around Europe and beyond this December 3rd, 2026 - latest news, breaking news, World, Business, Entertainment, Politics, Culture, Travel.","author":"","image":"","publishedAt":1796295615000,"published":"2026-12-03T11:00:15.000Z","sourceId":"euronews","sourceName":"Euronews","sourceShort":"EUR","sourceDesk":"World","sourceHomepage":"https://www.euronews.com","sourceRegion":"europe","region":"europe","topics":["world"]},{"id":"9b9aaf7bda1649551f78","title":"Why does L.A.'s supercar tribe need a $400,000 plug-in hybrid?","url":"https://www.latimes.com/business/story/2026-12-03/why-does-l-a-s-supercar-tribe-need-400-000-hybrid","summary":"The Italian supercar maker Lamborghini unveiled its newest vehicle, a plug-in hybrid, in Los Angeles.","author":"Caroline Petrow-Cohen","image":"","publishedAt":1796295600000,"published":"2026-12-03T11:00:00.000Z","sourceId":"latimes-world","sourceName":"Los Angeles Times","sourceShort":"LAT","sourceDesk":"World","sourceHomepage":"https://www.latimes.com/world-nation","sourceRegion":"americas","region":"americas","topics":["world"]},{"id":"89b11ae531c5f71e6158","title":"The AI backlash has arrived. Silicon Valley refuses to blink","url":"https://www.latimes.com/business/story/2026-12-03/ai-backlash-has-arrived-silicon-valley-refuses-to-blink","summary":"Tech stocks remain volatile as Nvidia faces more scrutiny this week from lawmakers.","author":"Queenie Wong","image":"","publishedAt":1796295600000,"published":"2026-12-03T11:00:00.000Z","sourceId":"latimes-world","sourceName":"Los Angeles Times","sourceShort":"LAT","sourceDesk":"World","sourceHomepage":"https://www.latimes.com/world-nation","sourceRegion":"americas","region":"americas","topics":["technology"]},{"id":"265ebd177fa39e7e1417","title":"Gadi Eisenkot may ask Israeli president for more time to form new government","url":"https://www.middleeasteye.net/news/gadi-eisenkot-may-ask-israeli-president-more-time-forming-new-government","summary":"Gadi Eisenkot may ask Israeli president for more time to form new government Submitted by MEE staff on Thu, 12/03/2026 - 09:54 Naftali Bennett scuppers coalition talks, saying he would not join a government reliant on parties led by Palestinians Former Israeli military chief Gadi Eisenkot (R), leader of the Yashar…","author":"MEE staff","image":"","publishedAt":1796295414000,"published":"2026-12-03T10:56:54.000Z","sourceId":"middle-east-eye","sourceName":"Middle East Eye","sourceShort":"MEE","sourceDesk":"Middle East","sourceHomepage":"https://www.middleeasteye.net","sourceRegion":"middleeast","region":"middleeast","topics":["politics"]},{"id":"f1b7c1afce30a8b7c308","title":"Can a SpaceX-Tesla merger help Elon Musk achieve the impossible?","url":"https://www.dw.com/en/can-a-spacex-tesla-merger-help-elon-musk-achieve-the-impossible/a-79937088?maca=en-rss-en-world-4025-rdf","summary":"A plan to merge SpaceX and Tesla is reportedly moving toward a potential year-end deadline. Any deal is set to face fierce shareholder opposition and regulatory hurdles — and not just in the US.","author":"","image":"","publishedAt":1796294940000,"published":"2026-12-03T10:49:00.000Z","sourceId":"dw-world","sourceName":"DW","sourceShort":"DW","sourceDesk":"World","sourceHomepage":"https://www.dw.com/en","sourceRegion":"europe","region":"europe","topics":["technology"]},{"id":"c22115be54b5ba8dff40","title":"Trump’s immigration policies will accelerate the first population decline in US history, according to a study","url":"https://english.elpais.com/usa/2026-12-03/trumps-immigration-policies-will-accelerate-the-first-population-decline-in-us-history-according-to-a-study.html","summary":"The report predicts that negative net immigration will continue through 2028, reducing the country’s population by up to 700,000 people","author":"Patricia Caro,Javier Figueroa","image":"https://images.english.elpais.com/resizer/v2/3C5EKM4SYBBOVFGAMX5BAMGLH4.jpg?auth=e13bd36986c0b40a53f98ca8f9462c0c9510ebdbca17fc01760fea9afa9db114","publishedAt":1796294875000,"published":"2026-12-03T10:47:55.000Z","sourceId":"el-pais","sourceName":"El País","sourceShort":"EP","sourceDesk":"English edition","sourceHomepage":"https://english.elpais.com","sourceRegion":"europe","region":"americas","topics":["science"]},{"id":"4a34e802aa2aee7c9650","title":"Senior Israeli rabbi calls Jewish settler attacks on Palestinian churches a ‘prank’","url":"https://www.middleeasteye.net/news/senior-israeli-rabbi-calls-jewish-settler-attacks-palestinian-churches-prank","summary":"Senior Israeli rabbi calls Jewish settler attacks on Palestinian churches a ‘prank’ Submitted by Elis Gjevori on Thu, 12/03/2026 - 09:49 Attacks on churches form part of a wider pattern of violence against Palestinian Christians and their places of worship Graffiti reads 'religious war' and depicts a Star of David on…","author":"Elis Gjevori","image":"","publishedAt":1796294483000,"published":"2026-12-03T10:41:23.000Z","sourceId":"middle-east-eye","sourceName":"Middle East Eye","sourceShort":"MEE","sourceDesk":"Middle East","sourceHomepage":"https://www.middleeasteye.net","sourceRegion":"middleeast","region":"middleeast","topics":["conflict"]},{"id":"b5f00d6055843ce1f88f","title":"Modi's bills to dramatically expand parliament cleared by lawmakers","url":"https://www.bbc.co.uk/news/articles/c6d91e88kv40o","summary":"The delimitation bill is considered to be one of India's most significant electoral reforms in decades.","author":"","image":"https://ichef.bbci.co.uk/ace/standard/240/cpsprodpb/9f78/live/e3bdd240-eedc-11f1-9070-231887bae8fd.jpg","publishedAt":1796294477000,"published":"2026-12-03T10:41:17.000Z","sourceId":"bbc-world","sourceName":"BBC News","sourceShort":"BBC","sourceDesk":"World","sourceHomepage":"https://www.bbc.co.uk/news/world","sourceRegion":"global","region":"asiapacific","topics":["politics"]},{"id":"3a62ffc9e280d35f2bf1","title":"Dan Murphy's customer information accessed in membership platform breach","url":"https://www.abc.net.au/news/2026-12-03/dan-murphys-my-dans-customer-information-data-breach/107459406","summary":"The personal information of thousands of Dan Murphy's customers has been breached in an \"unauthorised access\" of the brand's membership platform.","author":"Luke Cooper","image":"https://live-production.wcms.abc-cdn.net.au/732e8db35a3514068d4837fb66543fa4?impolicy=wcms_crop_resize&cropH=2268&cropW=4032&xPos=0&yPos=378&width=862&height=485","publishedAt":1796294124000,"published":"2026-12-03T10:35:24.000Z","sourceId":"abc-australia","sourceName":"ABC News","sourceShort":"ABC","sourceDesk":"Australia","sourceHomepage":"https://www.abc.net.au/news","sourceRegion":"asiapacific","region":"asiapacific","topics":["world"]},{"id":"9312361dda8849dfcec4","title":"Focus on fossil fuels a ‘diversionary tactic’ at COP 31, Climate Action Network’s Janet Milongo","url":"https://news.mongabay.com/2026/12/focus-on-fossil-fuels-a-diversionary-tactic-at-cop-31-climate-action-networks-janet-milongo/","summary":"Janet Milongo, a senior manager for Energy Transition at Climate Action Network International, a coalition of civil society organizations, spoke to Mongabay from Antalya, Turkey where she attended the latest round of climate negotiations, referred to as COP 31. She explained why she considers the talks a flop beyond…","author":"Malavika Vyawahare","image":"https://imgs.mongabay.com/wp-content/uploads/sites/20/2026/12/03094148/DSC08565-1-768x512.jpg","publishedAt":1796293840000,"published":"2026-12-03T10:30:40.000Z","sourceId":"mongabay","sourceName":"Mongabay","sourceShort":"MB","sourceDesk":"Environment","sourceHomepage":"https://news.mongabay.com","sourceRegion":"global","region":"middleeast","topics":["climate","science"]},{"id":"4e2f7a12e6c175ad6b46","title":"Nepal declares nearly 4,000 missing in August floods dead, clearing way for death certificates","url":"https://www.cbc.ca/news/world/nepal-death-certificates-9.7446057?cmp=rss","summary":"Nepal's government has officially declared dead thousands of people missing from devastating floods that struck the country last August, allowing families to seek compensation and death benefits, as well as closure.","author":"","image":"https://i.cbc.ca/ais/692f4973-0590-4695-b06b-5721ac08b0c5,1796287461623/full/max/0/default.jpg?im=Crop%2Crect%3D%280%2C450%2C8640%2C4860%29%3B","publishedAt":1796293625000,"published":"2026-12-03T10:27:05.000Z","sourceId":"cbc-world","sourceName":"CBC News","sourceShort":"CBC","sourceDesk":"World","sourceHomepage":"https://www.cbc.ca/news/world","sourceRegion":"americas","region":"asiapacific","topics":["climate"]},{"id":"e83172b144a4696965f8","title":"Suspected China spy Alice Huang asked Jensen Huang for Nvidia job, says lawmaker","url":"https://www.bbc.co.uk/news/articles/ckqx5ywn9r5lo","summary":"The revelation came from Democratic congressman Gregory Meeks ahead of more testimony on Thursday by Jensen Huang.","author":"","image":"https://ichef.bbci.co.uk/ace/standard/240/cpsprodpb/f701/live/9f60ef70-eefe-11f1-a094-5fdc692f3e33.jpg","publishedAt":1796293110000,"published":"2026-12-03T10:18:30.000Z","sourceId":"bbc-business","sourceName":"BBC News","sourceShort":"BBC","sourceDesk":"Business","sourceHomepage":"https://www.bbc.co.uk/news/business","sourceRegion":"global","region":"asiapacific","topics":["business","technology"]},{"id":"fca2ad42341e97fa215d","title":"No explanation for WA teenager's detention in adult prison","url":"https://www.abc.net.au/news/2026-12-03/teenager-held-in-adult-prison-for-two-months-kalgoorlie-wa/107458546","summary":"A WA court heard that the 17-year-old boy had mistakenly spent two months in custody at Eastern Goldfields Regional Prison before officials realised his age.","author":"Daniel Holmes","image":"https://live-production.wcms.abc-cdn.net.au/1845cb1295daaeeef8d6948c22dd1bc0?impolicy=wcms_crop_resize&cropH=1080&cropW=1920&xPos=0&yPos=0&width=862&height=485","publishedAt":1796293050000,"published":"2026-12-03T10:17:30.000Z","sourceId":"abc-australia","sourceName":"ABC News","sourceShort":"ABC","sourceDesk":"Australia","sourceHomepage":"https://www.abc.net.au/news","sourceRegion":"asiapacific","region":"asiapacific","topics":["world"]},{"id":"616d94712a5ee10920b4","title":"Police raid South Korean man's home over threats against Anthropic made to AI chatbot","url":"https://www.euronews.com/2026/12/03/police-raid-south-korean-mans-home-over-threats-against-anthropic-made-to-ai-chatbot","summary":"The operation followed a conversation with Claude in which the man threatened to blow up Anthropic's California headquarters after growing frustrated with the chatbot's responses.","author":"","image":"","publishedAt":1796292499000,"published":"2026-12-03T10:08:19.000Z","sourceId":"euronews","sourceName":"Euronews","sourceShort":"EUR","sourceDesk":"World","sourceHomepage":"https://www.euronews.com","sourceRegion":"europe","region":"asiapacific","topics":["technology"]},{"id":"02d9ea91ba0e3f1a2c4e","title":"Exclusive: Iraq's Jurf al-Sakhar takeover was 'illusory', documents appear to show","url":"https://www.middleeasteye.net/news/iraq-jurf-al-sakhar-takeover-kataeb-hezbollah-illusory-documents-appear-show","summary":"Exclusive: Iraq's Jurf al-Sakhar takeover was 'illusory', documents appear to show Submitted by Reem Aouir on Mon, 11/30/2026 - 08:57 Kataeb Hezbollah's positions remain largely unchanged despite Iraqi forces - backed by the Popular Mobilisation Forces - entering the oil smuggling hotspot, documents suggest Iraqi…","author":"Reem Aouir","image":"","publishedAt":1796292048000,"published":"2026-12-03T10:00:48.000Z","sourceId":"middle-east-eye","sourceName":"Middle East Eye","sourceShort":"MEE","sourceDesk":"Middle East","sourceHomepage":"https://www.middleeasteye.net","sourceRegion":"middleeast","region":"middleeast","topics":["world"]},{"id":"f35903b136e3f0e61ef9","title":"With Lula reelected, Brazil is ready to end diplomatic standoff with U.S.","url":"https://www.washingtonpost.com/world/2026/12/03/with-lula-reelected-brazil-is-ready-end-diplomatic-standoff-with-us/","summary":"The row began when Brazil denied entry to two senior State Department officials it said were coming to sow doubt about the country's elections.","author":"Marina Dias","image":"","publishedAt":1796292000000,"published":"2026-12-03T10:00:00.000Z","sourceId":"wapo-world","sourceName":"The Washington Post","sourceShort":"WP","sourceDesk":"World","sourceHomepage":"https://www.washingtonpost.com/world/","sourceRegion":"americas","region":"americas","topics":["world"]},{"id":"7f732d6f405b5b18a5ba","title":"Where in the world is Alice Huang?","url":"https://www.washingtonpost.com/world/2026/12/03/where-world-is-alice-huang/","summary":"As Nvidia CEO Jensen Huang faces questions from Congress about his affair with a Chinese executive alleged to be a spy, she is nowhere to be found.","author":"Joshua Yang","image":"","publishedAt":1796292000000,"published":"2026-12-03T10:00:00.000Z","sourceId":"wapo-world","sourceName":"The Washington Post","sourceShort":"WP","sourceDesk":"World","sourceHomepage":"https://www.washingtonpost.com/world/","sourceRegion":"americas","region":"americas","topics":["world"]}],"warnings":[],"stale":false,"snapshot":true};

    const REGIONS = [
      { id: 'americas', labelKey: 'regionAmericas' },
      { id: 'europe', labelKey: 'regionEurope' },
      { id: 'africa', labelKey: 'regionAfrica' },
      { id: 'middleeast', labelKey: 'regionMiddleEast' },
      { id: 'asiapacific', labelKey: 'regionAsiaPacific' },
      { id: 'global', labelKey: 'regionGlobal' },
    ];

    const TOPICS = [
      { id: 'conflict', labelKey: 'topicConflict' },
      { id: 'politics', labelKey: 'topicPolitics' },
      { id: 'business', labelKey: 'topicBusiness' },
      { id: 'technology', labelKey: 'topicTechnology' },
      { id: 'climate', labelKey: 'topicClimate' },
      { id: 'science', labelKey: 'topicScience' },
      { id: 'culture', labelKey: 'topicCulture' },
      { id: 'sport', labelKey: 'topicSport' },
      { id: 'world', labelKey: 'topicWorld' },
    ];

    const EN = {
      panel: 'Global newsstand',
      masthead: 'The Global Newsstand',
      edition: 'International edition',
      kicker: 'The world, in one front page',
      subtitle: 'A live front page from {n} newsrooms on six continents. Open any headline for the brief and the full story at its source.',
      live: 'Live',
      updating: 'Updating',
      connecting: 'Connecting to newsrooms',
      offline: 'Offline',
      savedEdition: 'Saved edition',
      cachedEdition: 'Cached edition',
      updated: 'Updated {time}',
      refresh: 'Refresh',
      retry: 'Try again',
      newsroomCount: '{n} newsrooms',
      storyCount: '{n} stories',
      sourceWarning: '1 feed unavailable',
      sourceWarnings: '{n} feeds unavailable',
      savedFilteredCount: '{shown} of {total} saved match these filters',
      savedLimitNote: 'The reading list holds up to 120 stories; saving another removes the oldest.',
      emptyEditionTitle: 'No stories are available',
      emptyEditionBody: 'The newsroom feeds returned no stories for this edition. Try again in a moment.',
      viewsLabel: 'Newsstand views',
      credits: 'Reporting by the listed newsrooms',
      wireLabel: 'News wire',
      pauseWire: 'Pause the news wire',
      resumeWire: 'Resume the news wire',
      errorTitle: 'The newsstand could not connect',
      errorBody: 'The host route did not return an edition. Check the newsroom feeds and try again.',
      offlineBanner: 'Live newsrooms could not be reached. Showing the saved edition from {time}.',
      cachedBanner: 'The last live update failed. Showing the edition loaded at {time}.',
      staleBanner: 'The host is serving its cached edition from {time}.',
      frontPage: 'Front page',
      readingList: 'Reading list',
      savedCount: '{n} saved',
      searchPlaceholder: 'Search headlines, sources, regions',
      searchLabel: 'Search the edition',
      clearSearch: 'Clear search',
      allRegions: 'All regions',
      regionLabel: 'Region',
      regionGlobal: 'Global',
      regionAmericas: 'Americas',
      regionEurope: 'Europe',
      regionAfrica: 'Africa',
      regionMiddleEast: 'Middle East',
      regionAsiaPacific: 'Asia-Pacific',
      topicsLabel: 'Topics',
      topicAll: 'All topics',
      topicConflict: 'Conflict',
      topicPolitics: 'Politics',
      topicBusiness: 'Business',
      topicTechnology: 'Technology',
      topicClimate: 'Climate',
      topicScience: 'Science & health',
      topicCulture: 'Culture',
      topicSport: 'Sport',
      topicWorld: 'General',
      clearFilters: 'Clear filters',
      filteredEdition: 'Filtered edition',
      searchResultsFor: 'Results for “{q}”',
      resultCount: '{n} stories',
      loadMore: 'Load more stories',
      noResultsTitle: 'No stories match this edition',
      noResultsBody: 'Try a broader search term or another region and topic.',
      emptySavedTitle: 'Your reading list is empty',
      emptySavedBody: 'Save any headline with the bookmark button and it will wait for you here.',
      browseFront: 'Browse the front page',
      leadLabel: 'Lead story',
      alsoToday: 'Also on the front page',
      theBrief: 'The brief',
      briefHint: 'The next stories in the queue',
      newsroomMix: 'Newsroom mix',
      newsroomMixHint: '{shown} of {total} newsrooms with stories',
      aroundWorld: 'Around the world',
      aroundWorldHint: 'The latest from each regional desk',
      savedOn: 'Saved {date}',
      undated: 'Time not given',
      justNow: 'Just now',
      minutesAgo: '{n}m ago',
      hoursAgo: '{n}h ago',
      daysAgo: '{n}d ago',
      readBrief: 'Read brief',
      saveStory: 'Save to reading list',
      removeStory: 'Remove from reading list',
      closeBrief: 'Close brief',
      openSource: 'Read the full story at {source}',
      byline: 'By {author}',
      noSummary: 'No summary was provided by this newsroom.',
      articleBrief: 'Article brief',
      relatedTitle: 'Elsewhere in {topic}',
      relatedHint: 'More coverage from this edition',
      drawerHint: 'Headlines and summaries are shown as published by the source. The full story opens on the newsroom’s site.',
      footerNote: 'Headlines and summaries link to their original newsrooms. This page stores only your reading list in this browser.',
      editionMeta: 'Edition updated {time}',
    };

    /* ---------- icons ---------- */

    function icon(children, size) {
      return h('svg', {
        width: size || 16,
        height: size || 16,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: false,
      }, children);
    }

    function IconSearch({ size }) {
      return icon([
        h('circle', { key: 'c', cx: 11, cy: 11, r: 6.5 }),
        h('path', { key: 'l', d: 'M16 16L21 21' }),
      ], size);
    }

    function IconRefresh({ size, spinning }) {
      return h('svg', {
        className: spinning ? 'gns-spin' : undefined,
        width: size || 15,
        height: size || 15,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('path', { key: 'a', d: 'M20 7v5h-5' }),
      h('path', { key: 'b', d: 'M4 17v-5h5' }),
      h('path', { key: 'c', d: 'M6.1 8.5A7 7 0 0 1 19 10.1' }),
      h('path', { key: 'd', d: 'M17.9 15.5A7 7 0 0 1 5 13.9' }));
    }

    function IconBookmark({ size, filled }) {
      return h('svg', {
        width: size || 15,
        height: size || 15,
        viewBox: '0 0 24 24',
        fill: filled ? 'currentColor' : 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      }, h('path', { d: 'M6 4.5h12v16l-6-4.3-6 4.3z' }));
    }

    function IconClose({ size }) {
      return icon([
        h('path', { key: 'a', d: 'M6 6l12 12' }),
        h('path', { key: 'b', d: 'M18 6L6 18' }),
      ], size);
    }

    function IconArrow({ size }) {
      return icon([
        h('path', { key: 'a', d: 'M5 12h14' }),
        h('path', { key: 'b', d: 'M13 6l6 6-6 6' }),
      ], size);
    }

    function IconExternal({ size }) {
      return icon([
        h('path', { key: 'a', d: 'M14 5h5v5' }),
        h('path', { key: 'b', d: 'M19 5l-8 8' }),
        h('path', { key: 'c', d: 'M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10' }),
      ], size);
    }

    function IconPause({ size }) {
      return icon([
        h('path', { key: 'a', d: 'M9 5v14' }),
        h('path', { key: 'b', d: 'M15 5v14' }),
      ], size);
    }

    function IconPlay({ size }) {
      return h('svg', {
        width: size || 13,
        height: size || 13,
        viewBox: '0 0 24 24',
        fill: 'currentColor',
        'aria-hidden': true,
      }, h('path', { d: 'M7 4.6l12 7.4-12 7.4z' }));
    }

    function IconInfo({ size }) {
      return icon([
        h('circle', { key: 'a', cx: 12, cy: 12, r: 8.5 }),
        h('path', { key: 'b', d: 'M12 11v5' }),
        h('path', { key: 'c', d: 'M12 8h.01' }),
      ], size);
    }

    function IconGlobe({ size }) {
      return icon([
        h('circle', { key: 'a', cx: 12, cy: 12, r: 8.5 }),
        h('path', { key: 'b', d: 'M3.8 9h16.4M3.8 15h16.4' }),
        h('path', { key: 'c', d: 'M12 3.5c2.3 2.3 3.5 5.1 3.5 8.5S14.3 18.2 12 20.5c-2.3-2.3-3.5-5.1-3.5-8.5S9.7 5.8 12 3.5z' }),
      ], size);
    }

    function IconNewspaper({ size }) {
      return h('svg', {
        width: size || 18,
        height: size || 18,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('path', { key: 'a', d: 'M4 5.5h13.5A2.5 2.5 0 0 1 20 8v11H6.5A2.5 2.5 0 0 1 4 16.5z' }),
      h('path', { key: 'b', d: 'M7 8.5h6M7 11.5h6M7 14.5h3.5' }),
      h('path', { key: 'c', d: 'M15.5 8.5H18v3h-2.5z' }));
    }

    /* ---------- formatting ---------- */

    function appBase() {
      const scripts = document.querySelectorAll('script[src*="/plugins/"]');
      for (let index = 0; index < scripts.length; index += 1) {
        const source = scripts[index].src;
        const at = source.indexOf('/plugins/');
        if (at !== -1) return source.slice(0, at + 1);
      }
      return new URL('/', document.location.href).href;
    }

    const CLOCK = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
    const FULL_DATE = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    const SHORT_DATE = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
    const LONG_DATE = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

    function parseTime(value) {
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? null : date;
    }

    function formatClock(value) {
      const date = parseTime(value);
      return date === null ? '—' : CLOCK.format(date);
    }

    function formatEditionTime(value, includeDate) {
      const date = parseTime(value);
      if (date === null) return '—';
      const clock = CLOCK.format(date);
      return includeDate ? SHORT_DATE.format(date) + ' · ' + clock : clock;
    }

    function fold(value) {
      return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    }

    function formatLongDate(value) {
      const date = parseTime(value);
      return date === null ? '—' : LONG_DATE.format(date);
    }

    function timeAgo(ms, now, t) {
      if (!Number.isFinite(ms)) return t('undated');
      const diff = Math.max(0, now - ms);
      const minutes = Math.floor(diff / 60000);
      if (minutes < 1) return t('justNow');
      if (minutes < 60) return t('minutesAgo', { n: minutes });
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return t('hoursAgo', { n: hours });
      const days = Math.floor(hours / 24);
      if (days < 7) return t('daysAgo', { n: days });
      return SHORT_DATE.format(new Date(ms));
    }

    function leadScore(story, reference) {
      const ageHours = story.publishedAt ? Math.max(0, reference - story.publishedAt) / 3600000 : 24;
      const recency = ageHours < 1 ? 4 : ageHours < 3 ? 3 : ageHours < 6 ? 2 : ageHours < 12 ? 1 : 0;
      const weights = { conflict: 3, politics: 2.4, business: 2, climate: 2, technology: 1.6, science: 1.6, culture: 1.2, sport: 0.8, world: 1 };
      const topic = (Array.isArray(story.topics) ? story.topics : ['world'])[0];
      const image = story.image ? 0.6 : 0;
      const summary = story.summary && story.summary.length > 80 ? 0.3 : 0;
      return recency + (weights[topic] || 1) + image + summary;
    }

    function regionLabel(t, id) {
      const found = REGIONS.find(region => region.id === id);
      return found ? t(found.labelKey) : id;
    }

    function topicLabel(t, id) {
      const found = TOPICS.find(topic => topic.id === id);
      return found ? t(found.labelKey) : id;
    }

    function isHttpUrl(value) {
      return typeof value === 'string' && /^https?:\/\//i.test(value);
    }

    function isStorySnapshot(value) {
      return value !== null && typeof value === 'object'
        && typeof value.id === 'string'
        && typeof value.title === 'string'
        && isHttpUrl(value.url)
        && typeof value.sourceName === 'string';
    }

    function storySnapshot(story) {
      return {
        id: story.id,
        title: story.title,
        url: story.url,
        summary: story.summary || '',
        author: story.author || '',
        image: story.image || '',
        published: story.published || null,
        publishedAt: story.publishedAt || null,
        sourceId: story.sourceId || '',
        sourceName: story.sourceName,
        sourceShort: story.sourceShort || story.sourceName.slice(0, 2),
        sourceDesk: story.sourceDesk || '',
        sourceHomepage: story.sourceHomepage || '',
        sourceRegion: story.sourceRegion || 'global',
        region: story.region || 'global',
        topics: Array.isArray(story.topics) ? story.topics.slice(0, 3) : ['world'],
        savedAt: Date.now(),
      };
    }

    function readSaved() {
      if (typeof window === 'undefined') return [];
      try {
        const parsed = JSON.parse(window.localStorage.getItem(SAVED_KEY) || '[]');
        if (!Array.isArray(parsed)) return [];
        const seen = new Set();
        return parsed.filter(item => {
          if (!isStorySnapshot(item) || seen.has(item.id)) return false;
          seen.add(item.id);
          return true;
        });
      } catch {
        return [];
      }
    }

    function storeSaved(items) {
      if (typeof window === 'undefined') return;
      try {
        window.localStorage.setItem(SAVED_KEY, JSON.stringify(items));
      } catch {
        // A full or blocked localStorage must not take the page down.
      }
    }

    function useEdition() {
      const initial = FALLBACK !== null && Array.isArray(FALLBACK.items) && FALLBACK.items.length > 0
        ? { status: 'refreshing', data: { ...FALLBACK, snapshot: true }, error: null, fromSnapshot: true }
        : { status: 'loading', data: null, error: null, fromSnapshot: false };
      const [state, setState] = useState(initial);
      const requestSeq = useRef(0);

      const load = useCallback(async force => {
        const seq = requestSeq.current + 1;
        requestSeq.current = seq;
        setState(current => ({
          ...current,
          status: current.data === null ? 'loading' : 'refreshing',
          error: null,
        }));
        try {
          const response = await fetch(appBase() + DATA_PATH + (force ? '?refresh=1' : ''), {
            cache: 'no-store',
            headers: { accept: 'application/json' },
          });
          const body = await response.json().catch(() => null);
          if (!response.ok) {
            const detail = body && (body.detail || body.error);
            throw new Error(detail || 'HTTP ' + response.status);
          }
          if (body === null || !Array.isArray(body.items)) throw new Error('The edition response was not valid');
          if (requestSeq.current !== seq) return;
          setState({ status: 'ready', data: body, error: null, fromSnapshot: false });
        } catch (error) {
          if (requestSeq.current !== seq) return;
          const message = error instanceof Error ? error.message : String(error);
          setState(current => {
            if (current.data !== null) {
              return { ...current, status: 'ready', error: message };
            }
            if (FALLBACK !== null && Array.isArray(FALLBACK.items)) {
              return { status: 'ready', data: { ...FALLBACK, snapshot: true }, error: message, fromSnapshot: true };
            }
            return { status: 'error', data: null, error: message, fromSnapshot: false };
          });
        }
      }, []);

      useEffect(() => { void load(false); }, [load]);

      useEffect(() => {
        const timer = window.setInterval(() => { void load(false); }, 6 * 60 * 1000);
        return () => { window.clearInterval(timer); };
      }, [load]);

      return { ...state, refresh: () => { void load(true); } };
    }

    function useSavedStories() {
      const [saved, setSaved] = useState(readSaved);
      const toggle = useCallback(story => {
        setSaved(current => {
          const exists = current.some(item => item.id === story.id);
          const next = exists
            ? current.filter(item => item.id !== story.id)
            : [storySnapshot(story), ...current].slice(0, 120);
          storeSaved(next);
          return next;
        });
      }, []);
      return { saved, toggle };
    }

    /* ---------- styles ---------- */

    const CSS = `
.gns-root{position:relative;display:flex;flex-direction:column;height:100%;min-height:0;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);}
.gns-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;}
.gns-scroll.is-locked{overflow:hidden;}
.gns-page{box-sizing:border-box;max-width:1180px;margin:0 auto;padding:26px clamp(18px,3.4vw,44px) 64px;display:flex;flex-direction:column;}
html[data-platform="darwin"] .gns-page{padding-top:calc(26px + var(--dsh-frame-top-clearance,0px));}
.gns-masthead{position:relative;display:flex;flex-direction:column;gap:14px;padding-bottom:17px;border-bottom:2px solid var(--dsw-alias-label-primary);}
.gns-masthead::after{content:"";position:absolute;left:0;right:0;bottom:-6px;height:.5px;background:var(--dsw-alias-border-l2);}
.gns-mastline{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:10px;line-height:14px;letter-spacing:.13em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.gns-brand-row{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;flex-wrap:wrap;}
.gns-brand-text{min-width:0;flex:1 1 520px;}
.gns-kicker{display:inline-flex;align-items:center;gap:6px;font-size:10px;line-height:14px;letter-spacing:.13em;text-transform:uppercase;color:var(--dsw-alias-state-business-primary);font-weight:600;}
.gns-mast-title{margin:3px 0 0;font-family:Georgia,"Iowan Old Style","Palatino Linotype","Book Antiqua",serif;font-size:clamp(34px,5vw,54px);font-weight:700;line-height:1.01;letter-spacing:-.025em;text-wrap:balance;}
.gns-mast-sub{margin:8px 0 0;max-width:680px;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);text-wrap:pretty;}
.gns-mast-actions{display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;}
.gns-status{display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:132px;}
.gns-status-main{display:inline-flex;align-items:center;gap:7px;font-size:11px;line-height:16px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;}
.gns-status-time{font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;text-align:right;}
.gns-live-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-success-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-success-primary) 16%,transparent);flex:none;}
.gns-live-dot.is-warn{background:var(--dsw-alias-state-warn-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-warn-primary) 16%,transparent);}
.gns-mastmeta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);}
.gns-mastmeta strong{font-weight:500;color:var(--dsw-alias-label-secondary);}
.gns-warn-details{position:relative;display:inline-block;}
.gns-warn-details summary{cursor:pointer;list-style:none;text-decoration:underline dotted;text-underline-offset:2px;}
.gns-warn-details summary::-webkit-details-marker{display:none;}
.gns-warn-details summary:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px;border-radius:2px;}
.gns-warn-details[open] summary{color:var(--dsw-alias-label-primary);}
.gns-warn-panel{position:absolute;top:calc(100% + 6px);left:0;z-index:10;display:flex;flex-direction:column;gap:8px;width:min(320px,calc(100vw - 40px));padding:10px 12px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);box-shadow:var(--dsw-elevation-prominent);}
.gns-warn-row{display:flex;flex-direction:column;gap:1px;font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);white-space:normal;}
.gns-warn-row strong{font-size:11px;font-weight:600;color:var(--dsw-alias-label-secondary);}
.gns-meta-dot{color:var(--dsw-alias-border-l4);}
.gns-mast-credit{margin-left:auto;font-style:italic;}
.gns-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 11px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:16px;cursor:pointer;white-space:nowrap;text-decoration:none;}
.gns-btn:hover{background:var(--dsw-alias-interactive-bg-hover);}
.gns-btn:focus-visible,.gns-tab:focus-visible,.gns-region:focus-visible,.gns-topic:focus-visible,.gns-wire-item:focus-visible,.gns-wire-toggle:focus-visible,.gns-related-item:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px;}
.gns-btn:disabled{opacity:.55;cursor:default;}
.gns-btn-primary{background:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);}
.gns-btn-primary:hover{background:var(--dsw-alias-button-primary-hover,var(--dsw-alias-label-primary));}
.gns-btn-ghost{background:transparent;border-color:transparent;color:var(--dsw-alias-label-secondary);}
.gns-btn-ghost:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover);}
.gns-btn-sm{height:27px;padding:0 8px;font-size:11px;line-height:15px;}
.gns-banner{display:flex;align-items:flex-start;gap:8px;margin-top:14px;padding:9px 11px;border:.5px solid var(--dsw-alias-state-warn-primary);border-radius:var(--dsw-radius-md);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 7%,var(--dsw-alias-bg-base));font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}
.gns-banner .gns-btn{margin-left:auto;flex:none;}
.gns-toolbar{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:17px 0 11px;}
.gns-tabs{display:flex;align-items:center;gap:20px;}
.gns-tab{display:inline-flex;align-items:center;gap:6px;padding:4px 0 6px;border:0;border-bottom:2px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;line-height:18px;cursor:pointer;}
.gns-tab:hover{color:var(--dsw-alias-label-primary);}
.gns-tab.is-on{color:var(--dsw-alias-label-primary);font-weight:600;border-bottom-color:var(--dsw-alias-label-primary);}
.gns-tab-count{display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 4px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:10px;line-height:12px;font-weight:500;}
.gns-search{display:inline-flex;align-items:center;gap:7px;flex:1 1 230px;max-width:360px;min-width:180px;height:33px;padding:0 7px 0 10px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-tertiary);}
.gns-search:focus-within{border-color:var(--dsw-alias-state-business-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-state-business-primary) 14%,transparent);}
.gns-search input{flex:1;min-width:0;height:31px;padding:0;border:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:16px;outline:none;}
.gns-search input::placeholder{color:var(--dsw-alias-label-tertiary);}
.gns-search input::-webkit-search-cancel-button{display:none;}
.gns-search-clear{display:inline-flex;align-items:center;justify-content:center;flex:none;width:20px;height:20px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;}
.gns-search-clear:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.gns-filterbar{display:flex;flex-direction:column;gap:7px;padding:0 0 14px;border-bottom:.5px solid var(--dsw-alias-border-l2);}
.gns-regions{display:flex;align-items:center;gap:2px;overflow-x:auto;scrollbar-width:none;}
.gns-regions::-webkit-scrollbar,.gns-topics::-webkit-scrollbar{display:none;}
.gns-region{flex:none;height:26px;padding:0 9px;border:0;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:16px;cursor:pointer;}
.gns-region:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover);}
.gns-region.is-on{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);box-shadow:inset 0 0 0 .5px var(--dsw-alias-border-l2);}
.gns-topics{display:flex;align-items:center;gap:5px;overflow-x:auto;scrollbar-width:none;}
.gns-topic{flex:none;height:23px;padding:0 8px;border:.5px solid var(--dsw-alias-border-l2);border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11px;line-height:15px;cursor:pointer;}
.gns-topic:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover);}
.gns-topic.is-on{background:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);}
.gns-clear-inline{margin-left:auto;flex:none;padding:0 2px;border:0;background:transparent;color:var(--dsw-alias-state-business-primary);font:inherit;font-size:11px;line-height:16px;cursor:pointer;}
.gns-clear-inline:hover{text-decoration:underline;text-underline-offset:2px;}
.gns-wire{display:flex;align-items:center;gap:12px;height:38px;margin:14px 0 18px;border-top:.5px solid var(--dsw-alias-border-l2);border-bottom:.5px solid var(--dsw-alias-border-l2);overflow:hidden;}
.gns-wire-label{display:inline-flex;align-items:center;gap:6px;flex:none;padding-right:2px;font-size:10px;line-height:14px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);}
.gns-wire-viewport{flex:1;min-width:0;overflow:hidden;}
.gns-wire-track{display:flex;width:max-content;animation:gns-marquee 64s linear infinite;}
.gns-wire:hover .gns-wire-track,.gns-wire:focus-within .gns-wire-track,.gns-wire-track.is-paused{animation-play-state:paused;}
.gns-wire-group{display:flex;align-items:center;flex:none;}
.gns-wire-item{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 13px;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:16px;cursor:pointer;white-space:nowrap;}
.gns-wire-item:hover{color:var(--dsw-alias-label-primary);}
.gns-wire-item:hover .gns-wire-headline{text-decoration:underline;text-underline-offset:2px;}
.gns-wire-source{font-size:9px;line-height:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.gns-wire-headline{max-width:400px;overflow:hidden;text-overflow:ellipsis;}
.gns-wire-time{font-size:10px;line-height:13px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;}
.gns-wire-sep{width:3px;height:3px;border-radius:50%;background:var(--dsw-alias-border-l4);flex:none;}
.gns-wire-toggle{display:inline-flex;align-items:center;justify-content:center;flex:none;width:24px;height:24px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;}
.gns-wire-toggle:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
@keyframes gns-marquee{from{transform:translateX(0);}to{transform:translateX(-50%);}}
.gns-front{display:grid;grid-template-columns:minmax(0,1fr) 292px;gap:34px;padding-bottom:28px;}
.gns-front-main{min-width:0;display:flex;flex-direction:column;}
.gns-lead{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(220px,.88fr);gap:24px;align-items:start;padding-top:14px;border-top:2px solid var(--dsw-alias-label-primary);}
.gns-lead-body{min-width:0;display:flex;flex-direction:column;gap:12px;}
.gns-story-kicker{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);letter-spacing:.02em;}
.gns-story-kicker .gns-source-name{font-weight:600;color:var(--dsw-alias-label-secondary);}
.gns-kicker-strong{font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-state-business-primary);}
.gns-story-kicker time{font-variant-numeric:tabular-nums;}
.gns-lead-title{margin:0;font-family:Georgia,"Iowan Old Style","Palatino Linotype","Book Antiqua",serif;font-size:clamp(27px,3.2vw,39px);font-weight:700;line-height:1.08;letter-spacing:-.018em;text-wrap:balance;}
.gns-headline-btn{display:inline;margin:0;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;}
.gns-headline-btn:hover{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;}
.gns-headline-btn:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:3px;border-radius:2px;}
.gns-lead-summary{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);text-wrap:pretty;}
.gns-lead-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:2px;}
.gns-lead-actions{display:flex;align-items:center;gap:6px;}
.gns-lead-media{display:block;width:100%;aspect-ratio:4/3;padding:0;border:0;border-radius:var(--dsw-radius-lg);overflow:hidden;background:var(--dsw-alias-bg-layer-2);cursor:pointer;}
.gns-lead-media:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px;}
.gns-lead-img{display:block;width:100%;height:100%;object-fit:cover;}
.gns-image-fallback{display:flex;align-items:center;justify-content:center;width:100%;height:100%;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-tertiary);font-family:Georgia,"Iowan Old Style",serif;font-size:28px;letter-spacing:.02em;user-select:none;}
.gns-secondary-head{display:flex;align-items:center;gap:10px;margin-top:26px;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l2);}
.gns-secondary-head h2{margin:0;font-size:10px;line-height:14px;font-weight:600;letter-spacing:.13em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);}
.gns-secondary-head::after{content:"";flex:1;height:.5px;background:var(--dsw-alias-border-l2);}
.gns-secondary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 26px;margin-top:16px;}
.gns-card{display:flex;flex-direction:column;min-width:0;gap:7px;padding-top:10px;border-top:1px solid var(--dsw-alias-border-l3);}
.gns-card-media{display:block;width:100%;aspect-ratio:16/9;padding:0;border:0;border-radius:var(--dsw-radius-md);overflow:hidden;background:var(--dsw-alias-bg-layer-2);cursor:pointer;margin-bottom:2px;}
.gns-card-media:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px;}
.gns-card-media img{display:block;width:100%;height:100%;object-fit:cover;}
.gns-card-title{margin:0;font-family:Georgia,"Iowan Old Style","Palatino Linotype","Book Antiqua",serif;font-size:18px;font-weight:600;line-height:1.2;letter-spacing:-.005em;text-wrap:balance;}
.gns-card-summary{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;}
.gns-card-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:2px;}
.gns-card-topic{font-size:10px;line-height:14px;letter-spacing:.09em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.gns-save{display:inline-flex;align-items:center;justify-content:center;flex:none;width:27px;height:27px;padding:0;border:0;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;}
.gns-save:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.gns-save.is-on{color:var(--dsw-alias-state-business-primary);}
.gns-save-drawer{width:30px;height:30px;}
.gns-save:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px;}
.gns-rail{min-width:0;padding-left:22px;border-left:.5px solid var(--dsw-alias-border-l2);}
.gns-rail-section{display:flex;flex-direction:column;gap:0;}
.gns-rail-section + .gns-rail-section{margin-top:22px;padding-top:17px;border-top:1px solid var(--dsw-alias-border-l2);}
.gns-rail-title{margin:0;font-size:10px;line-height:14px;font-weight:600;letter-spacing:.13em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);}
.gns-rail-sub{margin:3px 0 8px;font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);}
.gns-brief-item{display:grid;grid-template-columns:24px minmax(0,1fr);gap:8px;padding:9px 0;border-top:.5px solid var(--dsw-alias-border-l2);}
.gns-brief-item:first-of-type{border-top:0;}
.gns-brief-num{font-family:Georgia,"Iowan Old Style",serif;font-size:17px;line-height:20px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;}
.gns-brief-body{min-width:0;display:flex;flex-direction:column;gap:3px;}
.gns-brief-title{font-size:12px;line-height:17px;font-weight:500;color:var(--dsw-alias-label-primary);text-align:left;}
.gns-brief-meta{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:10px;line-height:14px;color:var(--dsw-alias-label-tertiary);}
.gns-brief-meta .gns-source-name{font-weight:500;color:var(--dsw-alias-label-secondary);}
.gns-mix-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;padding:7px 0;border-top:.5px solid var(--dsw-alias-border-l2);text-decoration:none;color:inherit;}
.gns-mix-row:first-of-type{border-top:0;}
.gns-mix-row:hover .gns-mix-name{text-decoration:underline;text-underline-offset:2px;}
.gns-mix-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;line-height:15px;color:var(--dsw-alias-label-secondary);}
.gns-mix-count{font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;}
.gns-mix-bar{grid-column:1/-1;height:2px;border-radius:2px;background:var(--dsw-alias-bg-layer-2);overflow:hidden;}
.gns-mix-fill{display:block;height:100%;background:var(--dsw-alias-state-business-primary);opacity:.55;border-radius:2px;}
.gns-regions-section{display:flex;flex-direction:column;margin-top:2px;padding-top:22px;border-top:2px solid var(--dsw-alias-label-primary);}
.gns-section-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;}
.gns-section-title{margin:0;font-family:Georgia,"Iowan Old Style","Palatino Linotype","Book Antiqua",serif;font-size:25px;line-height:1.15;letter-spacing:-.01em;font-weight:700;}
.gns-section-sub{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);}
.gns-region-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:22px 20px;}
.gns-region-col{min-width:0;padding-top:9px;border-top:1px solid var(--dsw-alias-border-l3);}
.gns-region-name{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 0 8px;font-size:10px;line-height:14px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);}
.gns-region-lead{display:flex;flex-direction:column;gap:6px;margin-bottom:2px;}
.gns-region-lead-media{display:block;width:100%;aspect-ratio:16/9;padding:0;border:0;border-radius:var(--dsw-radius-sm);overflow:hidden;background:var(--dsw-alias-bg-layer-2);cursor:pointer;}
.gns-region-lead-media img{display:block;width:100%;height:100%;object-fit:cover;}
.gns-region-lead-title{margin:0;font-family:Georgia,"Iowan Old Style","Palatino Linotype","Book Antiqua",serif;font-size:16px;font-weight:600;line-height:1.22;}
.gns-region-item{display:flex;flex-direction:column;gap:3px;padding:9px 0;border-top:.5px solid var(--dsw-alias-border-l2);}
.gns-region-item:first-of-type{border-top:0;}
.gns-region-item-title{margin:0;font-family:Georgia,"Iowan Old Style",serif;font-size:14px;font-weight:500;line-height:1.25;}
.gns-region-meta{font-size:10px;line-height:14px;color:var(--dsw-alias-label-tertiary);}
.gns-results{display:flex;flex-direction:column;padding-top:12px;}
.gns-results-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px;padding-bottom:10px;border-bottom:1px solid var(--dsw-alias-border-l2);}
.gns-results-title{margin:0;font-family:Georgia,"Iowan Old Style",serif;font-size:24px;line-height:1.2;font-weight:700;}
.gns-results-sub{display:block;margin-top:3px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);}
.gns-results-note{color:var(--dsw-alias-label-tertiary);}
.gns-results-title:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:3px;border-radius:2px;}
.gns-results-actions{display:flex;align-items:center;gap:6px;}
.gns-results-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:23px 22px;}
.gns-empty{display:flex;flex-direction:column;align-items:center;gap:7px;padding:54px 20px;border-top:.5px solid var(--dsw-alias-border-l2);text-align:center;}
.gns-empty-icon{display:flex;align-items:center;justify-content:center;width:40px;height:40px;margin-bottom:2px;border-radius:50%;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-tertiary);}
.gns-empty h2,.gns-empty strong{margin:0;font-family:Georgia,"Iowan Old Style",serif;font-size:20px;line-height:1.2;font-weight:600;}
.gns-empty p{max-width:430px;margin:0 0 5px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);}
.gns-error{display:flex;flex-direction:column;align-items:center;gap:8px;padding:54px 20px;border-top:.5px solid var(--dsw-alias-border-l2);text-align:center;}
.gns-error strong{margin:0;font-family:Georgia,"Iowan Old Style",serif;font-size:20px;line-height:1.2;}
.gns-error p{margin:0;max-width:520px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}
.gns-error code{max-width:100%;font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;}
.gns-footer{display:flex;align-items:flex-start;justify-content:space-between;gap:18px;flex-wrap:wrap;margin-top:30px;padding-top:13px;border-top:.5px solid var(--dsw-alias-border-l2);font-size:10px;line-height:16px;color:var(--dsw-alias-label-tertiary);}
.gns-footer p{margin:0;max-width:680px;}
.gns-footer-meta{display:flex;align-items:center;gap:7px;flex-wrap:wrap;white-space:nowrap;}
.gns-loadmore{display:flex;justify-content:center;margin-top:22px;}
.gns-drawer-layer{position:fixed;inset:0;z-index:60;display:flex;justify-content:flex-end;}
.gns-drawer-backdrop{position:absolute;inset:0;background:var(--dsw-alias-bg-mask-1,color-mix(in srgb,var(--dsw-alias-label-primary) 24%,transparent));}
.gns-drawer{position:relative;z-index:1;display:flex;flex-direction:column;width:min(560px,100%);height:100%;background:var(--dsw-alias-bg-layer-1);border-left:.5px solid var(--dsw-alias-border-l2);box-shadow:var(--dsw-elevation-prominent);animation:gns-slide-in .18s ease-out;outline:none;}
@keyframes gns-slide-in{from{transform:translateX(20px);opacity:.55;}to{transform:translateX(0);opacity:1;}}
.gns-drawer-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:15px 18px 11px;border-bottom:.5px solid var(--dsw-alias-border-l2);}
.gns-drawer-label{display:inline-flex;align-items:center;gap:6px;font-size:10px;line-height:14px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.gns-drawer-actions{display:flex;align-items:center;gap:2px;}
.gns-drawer-scroll{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:18px 22px 36px;}
.gns-drawer-scroll:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px;}
.gns-drawer-kicker{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);}
.gns-drawer-kicker .gns-source-name{font-weight:600;color:var(--dsw-alias-label-secondary);}
.gns-drawer-title{margin:8px 0 0;font-family:Georgia,"Iowan Old Style","Palatino Linotype","Book Antiqua",serif;font-size:clamp(27px,3.5vw,34px);font-weight:700;line-height:1.1;letter-spacing:-.018em;text-wrap:balance;}
.gns-drawer-byline{margin:8px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);}
.gns-drawer-media{width:100%;aspect-ratio:16/9;margin:16px 0 14px;border-radius:var(--dsw-radius-lg);overflow:hidden;background:var(--dsw-alias-bg-layer-2);}
.gns-drawer-media img{display:block;width:100%;height:100%;object-fit:cover;}
.gns-drawer-summary{margin:0 0 14px;font-size:14px;line-height:22px;color:var(--dsw-alias-label-secondary);text-wrap:pretty;}
.gns-drawer-actions-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 12px;}
.gns-drawer-note{margin:0;font-size:11px;line-height:17px;color:var(--dsw-alias-label-tertiary);}
.gns-drawer-related{margin-top:22px;padding-top:15px;border-top:1px solid var(--dsw-alias-border-l2);}
.gns-drawer-related h3{margin:0 0 3px;font-family:Georgia,"Iowan Old Style",serif;font-size:17px;line-height:1.25;font-weight:600;}
.gns-related-hint{margin:0 0 9px;font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);}
.gns-related-item{display:flex;flex-direction:column;gap:3px;width:100%;padding:9px 0;border:0;border-top:.5px solid var(--dsw-alias-border-l2);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;}
.gns-related-item:first-of-type{border-top:0;}
.gns-related-item:hover .gns-related-title{text-decoration:underline;text-underline-offset:2px;}
.gns-related-title{font-family:Georgia,"Iowan Old Style",serif;font-size:14px;line-height:1.25;font-weight:500;}
.gns-related-meta{font-size:10px;line-height:14px;color:var(--dsw-alias-label-tertiary);}
.gns-skeleton{position:relative;overflow:hidden;background:var(--dsw-alias-bg-skeleton);border-radius:var(--dsw-radius-sm);}
.gns-skeleton::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,var(--dsw-alias-interactive-bg-hover),transparent);animation:gns-pulse 1.4s ease-in-out infinite;}
.gns-skeleton-mast{height:88px;margin:16px 0 0;border-radius:var(--dsw-radius-md);}
.gns-skeleton-grid{display:grid;grid-template-columns:2fr 1fr;gap:26px;margin-top:26px;}
.gns-skeleton-lead{height:330px;}
.gns-skeleton-side{display:flex;flex-direction:column;gap:12px;}
.gns-skeleton-line{height:16px;}
.gns-skeleton-line:nth-child(2n){width:86%;}
.gns-skeleton-line:nth-child(3n){width:72%;}
.gns-skeleton-card{height:150px;}
@keyframes gns-pulse{0%{transform:translateX(-100%);}100%{transform:translateX(100%);}}
.gns-spin{animation:gns-rotate .9s linear infinite;transform-origin:center;}
@keyframes gns-rotate{to{transform:rotate(360deg);}}
.gns-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
@media (max-width:1024px){.gns-front{grid-template-columns:minmax(0,1fr);gap:24px;}.gns-rail{padding-left:0;border-left:0;border-top:1px solid var(--dsw-alias-border-l2);padding-top:18px;display:grid;grid-template-columns:1fr 1fr;gap:22px;}.gns-rail-section + .gns-rail-section{margin-top:0;padding-top:0;border-top:0;}.gns-skeleton-grid{grid-template-columns:1fr;}.gns-skeleton-side{display:none;}}
@media (max-width:820px){.gns-lead{grid-template-columns:1fr;gap:16px;}.gns-lead-media{max-height:360px;order:-1;}.gns-region-grid{grid-template-columns:repeat(2,minmax(0,1fr));}.gns-mast-credit{display:none;}}
@media (max-width:640px){.gns-page{padding:18px 16px 48px;}.gns-mastline{font-size:9px;}.gns-mast-title{font-size:36px;}.gns-brand-row{gap:14px;}.gns-mast-actions{width:100%;align-items:center;justify-content:space-between;}.gns-status{align-items:flex-start;}.gns-status-time{text-align:left;}.gns-toolbar{gap:10px;padding-top:14px;}.gns-tabs{gap:14px;}.gns-search{max-width:none;flex-basis:100%;}.gns-secondary{grid-template-columns:1fr;gap:18px;}.gns-rail{grid-template-columns:1fr;}.gns-region-grid{grid-template-columns:1fr;}.gns-mastmeta{gap:6px;font-size:10px;}.gns-drawer{border-left:0;}.gns-drawer-title{font-size:27px;}.gns-wire-label{font-size:9px;}.gns-wire-headline{max-width:250px;}.gns-results-grid{grid-template-columns:1fr;}.gns-footer{flex-direction:column;}}
@media (prefers-reduced-motion:reduce){.gns-wire-track{animation:none;}.gns-wire-viewport{overflow-x:auto;scrollbar-width:none;}.gns-wire-dup{display:none;}.gns-wire-toggle{display:none;}.gns-drawer{animation:none;}.gns-skeleton::after{animation:none;}.gns-spin{animation:none;}}
`;

    function installStyles() {
      const tagId = '@local/global-newsstand/styles';
      if (document.querySelector('style[data-plugin-css="' + tagId + '"]') !== null) return () => {};
      const style = document.createElement('style');
      style.dataset.plugin = '@local/global-newsstand';
      style.dataset.pluginCss = tagId;
      style.textContent = CSS;
      document.head.appendChild(style);
      return () => { style.remove(); };
    }

    /* ---------- shared pieces ---------- */

    function SaveButton({ saved, onToggle, t, className }) {
      return h('button', {
        type: 'button',
        className: 'gns-save' + (saved ? ' is-on' : '') + (className ? ' ' + className : ''),
        'aria-pressed': saved,
        'aria-label': saved ? t('removeStory') : t('saveStory'),
        title: saved ? t('removeStory') : t('saveStory'),
        onClick: event => { event.stopPropagation(); onToggle(event); },
      }, h(IconBookmark, { size: 15, filled: saved }));
    }

    function StoryImage({ story, className, eager }) {
      const [failed, setFailed] = useState(false);
      const image = story && story.image;
      useEffect(() => { setFailed(false); }, [image]);
      if (!image || failed) {
        return h('span', { className: 'gns-image-fallback' + (className ? ' ' + className : ''), 'aria-hidden': true },
          h('span', null, story && story.sourceShort ? story.sourceShort : 'N'));
      }
      return h('img', {
        className,
        src: image,
        alt: '',
        loading: eager ? 'eager' : 'lazy',
        decoding: 'async',
        referrerPolicy: 'no-referrer',
        onError: () => setFailed(true),
      });
    }

    function StoryKicker({ story, now, t, label }) {
      return h('div', { className: 'gns-story-kicker' },
        label ? h('span', { className: 'gns-kicker-strong' }, label) : null,
        label ? h('span', { className: 'gns-meta-dot' }, '·') : null,
        h('span', { className: 'gns-source-name' }, story.sourceName),
        h('span', { className: 'gns-meta-dot' }, '·'),
        h('span', null, regionLabel(t, story.region)),
        h('span', { className: 'gns-meta-dot' }, '·'),
        h('time', {
          dateTime: story.published || undefined,
          title: story.published ? formatLongDate(story.published) : undefined,
        }, timeAgo(story.publishedAt, now, t)));
    }

    function LeadStory({ story, onOpen, saved, onToggleSave, now, t }) {
      return h('article', { className: 'gns-lead' },
        h('div', { className: 'gns-lead-body' },
          h(StoryKicker, { story, now, t, label: t('leadLabel') }),
          h('h2', { className: 'gns-lead-title' },
            h('button', {
              type: 'button',
              className: 'gns-headline-btn',
              onClick: event => onOpen(story, event),
            }, story.title)),
          story.summary ? h('p', { className: 'gns-lead-summary' }, story.summary) : null,
          h('div', { className: 'gns-lead-foot' },
            h('span', { className: 'gns-card-topic' }, topicLabel(t, (story.topics || ['world'])[0])),
            h('div', { className: 'gns-lead-actions' },
              h('button', { type: 'button', className: 'gns-btn gns-btn-sm', onClick: event => onOpen(story, event) },
                t('readBrief'), h(IconArrow, { size: 13 })),
              h(SaveButton, { saved, onToggle: () => onToggleSave(story), t })))),
        h('button', {
          type: 'button',
          tabIndex: -1,
          className: 'gns-lead-media',
          'aria-label': t('readBrief') + ': ' + story.title,
          onClick: event => onOpen(story, event),
        }, h(StoryImage, { story, className: 'gns-lead-img', eager: true })));
    }

    function StoryCard({ story, onOpen, saved, onToggleSave, now, t, savedMode }) {
      const handleToggle = event => {
        const button = event.currentTarget;
        const grid = button.closest('.gns-results-grid');
        const card = button.closest('.gns-card');
        const index = grid !== null && card !== null ? [...grid.querySelectorAll('.gns-card')].indexOf(card) : -1;
        const wasSaved = saved;
        onToggleSave(story);
        if (!savedMode || !wasSaved) return;
        window.requestAnimationFrame(() => {
          const cards = grid !== null && grid.isConnected ? [...grid.querySelectorAll('.gns-card')] : [];
          const next = index >= 0 && index < cards.length ? cards[index] : null;
          const target = next !== null ? next.querySelector('.gns-save') : document.getElementById('gns-results-title');
          if (target !== null && typeof target.focus === 'function') target.focus();
        });
      };
      return h('article', { className: 'gns-card' },
        h('button', {
          type: 'button',
          tabIndex: -1,
          className: 'gns-card-media',
          'aria-label': t('readBrief') + ': ' + story.title,
          onClick: event => onOpen(story, event),
        }, h(StoryImage, { story })),
        h(StoryKicker, { story, now, t }),
        h('h3', { className: 'gns-card-title' },
          h('button', {
            type: 'button',
            className: 'gns-headline-btn',
            onClick: event => onOpen(story, event),
          }, story.title)),
        story.summary ? h('p', { className: 'gns-card-summary' }, story.summary) : null,
        h('div', { className: 'gns-card-foot' },
          h('span', { className: 'gns-card-topic' }, savedMode && story.savedAt
            ? t('savedOn', { date: SHORT_DATE.format(new Date(story.savedAt)) })
            : topicLabel(t, (story.topics || ['world'])[0])),
          h(SaveButton, { saved, onToggle: handleToggle, t })));
    }

    function Brief({ stories, onOpen, now, t }) {
      if (stories.length === 0) return null;
      return h('section', { className: 'gns-rail-section', 'aria-labelledby': 'gns-brief-title' },
        h('h2', { className: 'gns-rail-title', id: 'gns-brief-title' }, t('theBrief')),
        h('p', { className: 'gns-rail-sub' }, t('briefHint')),
        stories.map((story, index) => h('div', { className: 'gns-brief-item', key: story.id },
          h('span', { className: 'gns-brief-num', 'aria-hidden': true }, String(index + 1).padStart(2, '0')),
          h('div', { className: 'gns-brief-body' },
            h('button', {
              type: 'button',
              className: 'gns-headline-btn gns-brief-title',
              onClick: event => onOpen(story, event),
            }, story.title),
            h('div', { className: 'gns-brief-meta' },
              h('span', { className: 'gns-source-name' }, story.sourceName),
              h('span', { className: 'gns-meta-dot' }, '·'),
              h('time', {
                dateTime: story.published || undefined,
                title: story.published ? formatLongDate(story.published) : undefined,
              }, timeAgo(story.publishedAt, now, t)))))));
    }

    function SourceMix({ edition, newsrooms, t }) {
      const sources = useMemo(() => {
        if (edition === null || !Array.isArray(edition.items)) return [];
        const map = new Map();
        for (const story of edition.items) {
          const key = story.sourceName;
          const current = map.get(key) || {
            id: key,
            name: story.sourceName,
            homepage: story.sourceHomepage,
            count: 0,
          };
          current.count += 1;
          map.set(key, current);
        }
        return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
      }, [edition]);
      if (sources.length === 0) return null;
      const max = Math.max(1, ...sources.map(source => source.count));
      return h('section', { className: 'gns-rail-section', 'aria-labelledby': 'gns-mix-title' },
        h('h2', { className: 'gns-rail-title', id: 'gns-mix-title' }, t('newsroomMix')),
        h('p', { className: 'gns-rail-sub' }, t('newsroomMixHint', { shown: sources.length, total: newsrooms || sources.length })),
        sources.slice(0, 8).map(source => h('a', {
          key: source.id,
          className: 'gns-mix-row',
          href: source.homepage || undefined,
          target: source.homepage ? '_blank' : undefined,
          rel: source.homepage ? 'noopener noreferrer' : undefined,
          title: source.name,
        },
        h('span', { className: 'gns-mix-name' }, source.name),
        h('span', { className: 'gns-mix-count' }, String(source.count)),
        h('span', { className: 'gns-mix-bar', 'aria-hidden': true },
          h('span', { className: 'gns-mix-fill', style: { width: Math.max(6, Math.round((source.count / max) * 100)) + '%' } })))));
    }

    function Skeleton() {
      return h('div', { 'aria-busy': 'true' },
        h('div', { className: 'gns-skeleton gns-skeleton-mast' }),
        h('div', { className: 'gns-skeleton-grid' },
          h('div', { className: 'gns-skeleton gns-skeleton-lead' }),
          h('div', { className: 'gns-skeleton-side' },
            h('div', { className: 'gns-skeleton gns-skeleton-line', style: { width: '52%' } }),
            h('div', { className: 'gns-skeleton gns-skeleton-line' }),
            h('div', { className: 'gns-skeleton gns-skeleton-line' }),
            h('div', { className: 'gns-skeleton gns-skeleton-line' }),
            h('div', { className: 'gns-skeleton gns-skeleton-card' }))));
    }

    function EmptyState({ iconNode, title, body, action }) {
      return h('div', { className: 'gns-empty' },
        iconNode ? h('div', { className: 'gns-empty-icon' }, iconNode) : null,
        h('h2', null, title),
        body ? h('p', null, body) : null,
        action || null);
    }

    function ErrorState({ message, onRetry, t }) {
      return h('div', { className: 'gns-error' },
        h(IconInfo, { size: 20 }),
        h('strong', null, t('errorTitle')),
        h('p', null, t('errorBody')),
        message ? h('code', null, message) : null,
        h('button', { type: 'button', className: 'gns-btn', onClick: onRetry }, t('retry')));
    }

    /* ---------- main page ---------- */

    function GlobalNewsstandPage(props) {
      const t = props.t;
      const editionState = useEdition();
      const { saved, toggle: toggleSave } = useSavedStories();
      const [mode, setMode] = useState('front');
      const [region, setRegion] = useState('all');
      const [topic, setTopic] = useState('all');
      const [query, setQuery] = useState('');
      const [limit, setLimit] = useState(PAGE_SIZE);
      const [now, setNow] = useState(() => Date.now());
      const [selected, setSelected] = useState(null);
      const lastFocusRef = useRef(null);
      const edition = editionState.data;

      useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 60 * 1000);
        return () => { window.clearInterval(timer); };
      }, []);

      useEffect(() => {
        setLimit(PAGE_SIZE);
      }, [mode, region, topic, query]);

      const savedIds = useMemo(() => new Set(saved.map(item => item.id)), [saved]);
      const isSaved = useCallback(story => story !== null && savedIds.has(story.id), [savedIds]);

      const matches = useCallback(story => {
        if (region !== 'all' && story.region !== region) return false;
        if (topic !== 'all' && !(Array.isArray(story.topics) ? story.topics : []).includes(topic)) return false;
        const term = fold(query.trim());
        if (term === '') return true;
        const topics = Array.isArray(story.topics) ? story.topics : [];
        const haystack = [
          story.title,
          story.summary,
          story.sourceName,
          story.sourceDesk,
          story.region,
          regionLabel(t, story.region),
          ...topics,
          ...topics.map(item => topicLabel(t, item)),
        ].filter(Boolean).join(' ');
        return fold(haystack).includes(term);
      }, [region, topic, query, t]);

      const filtered = useMemo(() => {
        if (edition === null || !Array.isArray(edition.items)) return [];
        return edition.items
          .filter(matches)
          .slice()
          .sort((a, b) => (b.publishedAt || 0) - (a.publishedAt || 0));
      }, [edition, matches]);

      const savedStories = useMemo(() => {
        if (saved.length === 0) return [];
        const live = new Map((edition && Array.isArray(edition.items) ? edition.items : []).map(story => [story.id, story]));
        return saved
          .map(snapshot => {
            const current = live.get(snapshot.id);
            return current ? { ...snapshot, ...current, savedAt: snapshot.savedAt } : snapshot;
          })
          .filter(matches)
          .slice()
          .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
      }, [saved, edition, matches]);

      const scopedStories = mode === 'saved' ? savedStories : filtered;
      const visibleStories = scopedStories.slice(0, limit);
      const hasFilters = region !== 'all' || topic !== 'all' || query.trim() !== '';
      const showResults = mode === 'saved' || hasFilters;
      const frontNow = edition && edition.asOf ? parseTime(edition.asOf)?.getTime() || now : now;
      const lead = useMemo(() => {
        const pool = filtered.slice(0, 32);
        return pool.slice().sort((a, b) => leadScore(b, frontNow) - leadScore(a, frontNow))[0] || null;
      }, [filtered, frontNow]);
      const secondary = useMemo(() => {
        const excludeLead = lead === null ? filtered : filtered.filter(story => story.id !== lead.id);
        return excludeLead.slice(0, 4);
      }, [filtered, lead]);
      const briefStories = useMemo(() => {
        const used = new Set([lead, ...secondary].filter(Boolean).map(story => story.id));
        return filtered.filter(story => !used.has(story.id)).slice(0, 6);
      }, [filtered, lead, secondary]);
      const frontIds = useMemo(() => new Set([lead, ...secondary, ...briefStories].filter(Boolean).map(story => story.id)), [lead, secondary, briefStories]);
      const wireItems = useMemo(() => edition && Array.isArray(edition.items) ? edition.items.slice(0, 8) : [], [edition]);
      const selectedStory = useMemo(() => {
        if (selected === null) return null;
        const live = edition && Array.isArray(edition.items)
          ? edition.items.find(story => story.id === selected.id)
          : null;
        return live ? { ...selected, ...live } : selected;
      }, [selected, edition]);

      const related = useMemo(() => {
        if (selectedStory === null || edition === null || !Array.isArray(edition.items)) return [];
        const words = new Set(selectedStory.title.toLowerCase().split(/[^a-z0-9]+/).filter(word => word.length > 4));
        const targetTopics = Array.isArray(selectedStory.topics) ? selectedStory.topics : [];
        return edition.items
          .filter(story => story.id !== selectedStory.id)
          .map(story => {
            const otherWords = story.title.toLowerCase().split(/[^a-z0-9]+/).filter(word => word.length > 4);
            const shared = otherWords.reduce((total, word) => total + (words.has(word) ? 1 : 0), 0);
            const topicMatch = (Array.isArray(story.topics) ? story.topics : []).some(item => targetTopics.includes(item));
            return { story, score: shared * 2 + (topicMatch ? 1 : 0) + (story.region === selectedStory.region ? 1 : 0) };
          })
          .filter(row => row.score > 0)
          .sort((a, b) => b.score - a.score || (b.story.publishedAt || 0) - (a.story.publishedAt || 0))
          .slice(0, 3)
          .map(row => row.story);
      }, [selectedStory, edition]);

      const openStory = useCallback((story, event) => {
        const target = event && event.currentTarget ? event.currentTarget : document.activeElement;
        lastFocusRef.current = target;
        setSelected(story);
      }, []);

      const closeStory = useCallback(() => {
        setSelected(null);
        window.requestAnimationFrame(() => {
          const target = lastFocusRef.current;
          if (target && target.isConnected && typeof target.focus === 'function') target.focus();
          else {
            const root = document.querySelector('.gns-root');
            if (root !== null && typeof root.focus === 'function') root.focus();
          }
        });
      }, []);

      const openRelated = useCallback(story => {
        setSelected(story);
      }, []);

      const clearFilters = useCallback(() => {
        setRegion('all');
        setTopic('all');
        setQuery('');
      }, []);

      const onSearchKeyDown = event => {
        if (event.key === 'Escape' && query !== '') {
          event.preventDefault();
          setQuery('');
        }
      };

      const switchMode = next => {
        setMode(next);
      };

      const dateLabel = FULL_DATE.format(now);
      const fromSnapshot = editionState.fromSnapshot || (edition !== null && edition.snapshot === true);
      const isRefreshing = editionState.status === 'refreshing';
      const isStale = edition !== null && edition.stale === true;
      const isLoading = edition === null && editionState.error === null;
      const showEditionDate = fromSnapshot || isStale;
      const editionDate = edition && edition.asOf ? parseTime(edition.asOf) : null;
      const dateInMasthead = showEditionDate && editionDate !== null ? FULL_DATE.format(editionDate) : dateLabel;
      const editionTime = includeDate => edition && edition.asOf ? formatEditionTime(edition.asOf, includeDate) : '—';
      const totalWarnings = edition && Array.isArray(edition.warnings)
        ? edition.warnings.length
        : edition && edition.counts && Number.isFinite(edition.counts.warnings) ? edition.counts.warnings : 0;
      const statusLabel = isLoading
        ? t('connecting')
        : isRefreshing
          ? t('updating')
          : fromSnapshot
            ? t('savedEdition')
            : edition === null && editionState.error !== null
              ? t('offline')
              : editionState.error !== null || isStale
                ? t('cachedEdition')
                : t('live');
      const statusTime = edition && edition.asOf
        ? t('updated', { time: editionTime(showEditionDate) })
        : isLoading ? t('connecting') : t('offline');
      const banner = editionState.error !== null
        ? (fromSnapshot
          ? t('offlineBanner', { time: editionTime(showEditionDate) })
          : t('cachedBanner', { time: editionTime(true) }))
        : edition && edition.stale
          ? t('staleBanner', { time: editionTime(true) })
          : null;
      const activeNewsrooms = useMemo(() => {
        if (edition === null) return 0;
        if (Array.isArray(edition.sources)) {
          return new Set(edition.sources.filter(source => source.ok).map(source => source.name)).size;
        }
        return edition.counts && Number.isFinite(edition.counts.newsrooms) ? edition.counts.newsrooms : 0;
      }, [edition]);
      const resultTitle = mode === 'saved'
        ? t('readingList')
        : query.trim() !== ''
          ? t('searchResultsFor', { q: query.trim() })
          : t('filteredEdition');
      const resultCount = mode === 'saved'
        ? savedStories.length === saved.length
          ? t('savedCount', { n: saved.length })
          : t('savedFilteredCount', { shown: savedStories.length, total: saved.length })
        : t('resultCount', { n: scopedStories.length });
      const emptyEdition = !hasFilters && filtered.length === 0;

      return h('div', { className: 'gns-root', tabIndex: -1 },
        h('div', {
          className: 'gns-scroll' + (selectedStory !== null ? ' is-locked' : ''),
          'aria-hidden': selectedStory !== null ? true : undefined,
          inert: selectedStory !== null,
        },
          h('div', { className: 'gns-page' },
            h('header', { className: 'gns-masthead' },
              h('div', { className: 'gns-mastline' },
                h('span', null, t('edition')),
                h('span', null, dateInMasthead)),
              h('div', { className: 'gns-brand-row' },
                h('div', { className: 'gns-brand-text' },
                  h('span', { className: 'gns-kicker' }, h(IconGlobe, { size: 13 }), t('kicker')),
                  h('h1', { className: 'gns-mast-title' }, t('masthead')),
                  h('p', { className: 'gns-mast-sub' }, t('subtitle', { n: activeNewsrooms || 23 }))),
                h('div', { className: 'gns-mast-actions' },
                  h('div', { className: 'gns-status', 'aria-live': 'polite' },
                    h('span', { className: 'gns-status-main' },
                      h('span', { className: 'gns-live-dot' + (fromSnapshot || edition === null || editionState.error !== null || isStale ? ' is-warn' : ''), 'aria-hidden': true }),
                      statusLabel),
                    h('span', { className: 'gns-status-time' }, statusTime)),
                  h('button', {
                    type: 'button',
                    className: 'gns-btn',
                    onClick: editionState.refresh,
                    disabled: isRefreshing,
                  }, h(IconRefresh, { size: 14, spinning: isRefreshing }), t('refresh')))),
              h('div', { className: 'gns-mastmeta' },
                edition && edition.counts
                  ? h('span', null, h('strong', null, t('newsroomCount', { n: activeNewsrooms })))
                  : null,
                edition && edition.counts ? h('span', { className: 'gns-meta-dot' }, '·') : null,
                edition && edition.counts
                  ? h('span', null, h('strong', null, t('storyCount', { n: edition.counts.stories })))
                  : null,
                totalWarnings > 0 ? h('span', { className: 'gns-meta-dot' }, '·') : null,
                totalWarnings > 0
                  ? h('details', { className: 'gns-warn-details' },
                    h('summary', null, t(totalWarnings === 1 ? 'sourceWarning' : 'sourceWarnings', { n: totalWarnings })),
                    h('div', { className: 'gns-warn-panel' },
                      (edition.warnings || []).map(warning => h('div', { className: 'gns-warn-row', key: warning.sourceId },
                        h('strong', null, warning.sourceName),
                        h('span', null, warning.message)))))
                  : null,
                h('span', { className: 'gns-mast-credit' }, t('credits')))),
            banner !== null
              ? h('div', { className: 'gns-banner', role: 'status' },
                h(IconInfo, { size: 14 }),
                h('span', null, banner),
                h('button', { type: 'button', className: 'gns-btn gns-btn-sm', onClick: editionState.refresh }, t('retry')))
              : null,
            edition === null && editionState.status === 'loading'
              ? h(Skeleton)
              : edition === null && editionState.status === 'error'
                ? h(ErrorState, { message: editionState.error, onRetry: editionState.refresh, t })
                : h(React.Fragment, null,
                  h('div', { className: 'gns-toolbar' },
                    h('div', { className: 'gns-tabs', role: 'group', 'aria-label': t('viewsLabel') },
                      h('button', {
                        type: 'button',
                        id: 'gns-tab-front',
                        'aria-pressed': mode === 'front',
                        className: 'gns-tab' + (mode === 'front' ? ' is-on' : ''),
                        onClick: () => switchMode('front'),
                      }, t('frontPage')),
                      h('button', {
                        type: 'button',
                        id: 'gns-tab-saved',
                        'aria-pressed': mode === 'saved',
                        className: 'gns-tab' + (mode === 'saved' ? ' is-on' : ''),
                        onClick: () => switchMode('saved'),
                      }, t('readingList'), saved.length > 0 ? h('span', { className: 'gns-tab-count' }, String(saved.length)) : null)),
                    h('div', { className: 'gns-search' },
                      h(IconSearch, { size: 15 }),
                      h('label', { className: 'gns-sr-only', htmlFor: 'gns-search-input' }, t('searchLabel')),
                      h('input', {
                        id: 'gns-search-input',
                        type: 'search',
                        value: query,
                        placeholder: t('searchPlaceholder'),
                        onChange: event => setQuery(event.target.value),
                        onKeyDown: onSearchKeyDown,
                      }),
                      query !== ''
                        ? h('button', { type: 'button', className: 'gns-search-clear', 'aria-label': t('clearSearch'), onClick: () => setQuery('') }, h(IconClose, { size: 12 }))
                        : null)),
                  h('div', { className: 'gns-filterbar' },
                    h('div', { className: 'gns-regions', role: 'group', 'aria-label': t('regionLabel') },
                      h('button', {
                        type: 'button',
                        className: 'gns-region' + (region === 'all' ? ' is-on' : ''),
                        'aria-pressed': region === 'all',
                        onClick: () => setRegion('all'),
                      }, t('allRegions')),
                      REGIONS.map(item => h('button', {
                        key: item.id,
                        type: 'button',
                        className: 'gns-region' + (region === item.id ? ' is-on' : ''),
                        'aria-pressed': region === item.id,
                        onClick: () => setRegion(item.id),
                      }, t(item.labelKey)))),
                    h('div', { className: 'gns-topics', role: 'group', 'aria-label': t('topicsLabel') },
                      h('button', {
                        type: 'button',
                        className: 'gns-topic' + (topic === 'all' ? ' is-on' : ''),
                        'aria-pressed': topic === 'all',
                        onClick: () => setTopic('all'),
                      }, t('topicAll')),
                      TOPICS.map(item => h('button', {
                        key: item.id,
                        type: 'button',
                        className: 'gns-topic' + (topic === item.id ? ' is-on' : ''),
                        'aria-pressed': topic === item.id,
                        onClick: () => setTopic(item.id),
                      }, t(item.labelKey))),
                      hasFilters ? h('button', { type: 'button', className: 'gns-clear-inline', onClick: clearFilters }, t('clearFilters')) : null)),
                  h('div', { className: 'gns-wire', role: 'region', 'aria-label': t('wireLabel') },
                    h('span', { className: 'gns-wire-label' },
                      h('span', { className: 'gns-live-dot' + (fromSnapshot || edition === null || editionState.error !== null || isStale ? ' is-warn' : ''), 'aria-hidden': true }),
                      fromSnapshot ? t('savedEdition') : editionState.error !== null || isStale ? t('cachedEdition') : t('live')),
                    h(Wire, { items: wireItems, onOpen: openStory, now, t, pausedLabel: t('pauseWire'), playLabel: t('resumeWire') })),
                  showResults
                    ? h('section', { className: 'gns-results', 'aria-labelledby': 'gns-results-title' },
                      h('div', { className: 'gns-results-head' },
                        h('div', null,
                          h('h2', { className: 'gns-results-title', id: 'gns-results-title', tabIndex: -1 }, resultTitle),
                          h('span', { className: 'gns-results-sub', role: 'status' },
                            resultCount,
                            mode === 'saved' && saved.length >= 120
                              ? h('span', { className: 'gns-results-note' }, ' · ' + t('savedLimitNote'))
                              : null)),
                        h('div', { className: 'gns-results-actions' },
                          hasFilters ? h('button', { type: 'button', className: 'gns-btn gns-btn-sm gns-btn-ghost', onClick: clearFilters }, t('clearFilters')) : null)),
                      scopedStories.length === 0
                        ? h(EmptyState, {
                          iconNode: mode === 'saved' ? h(IconBookmark, { size: 20 }) : h(IconSearch, { size: 20 }),
                          title: mode === 'saved' && saved.length === 0 ? t('emptySavedTitle') : t('noResultsTitle'),
                          body: mode === 'saved' && saved.length === 0 ? t('emptySavedBody') : t('noResultsBody'),
                          action: mode === 'saved' && saved.length === 0
                            ? h('button', { type: 'button', className: 'gns-btn gns-btn-sm', onClick: () => switchMode('front') }, t('browseFront'))
                            : h('button', { type: 'button', className: 'gns-btn gns-btn-sm', onClick: clearFilters }, t('clearFilters')),
                        })
                        : h(React.Fragment, null,
                          h('div', { className: 'gns-results-grid' },
                            visibleStories.map(story => h(StoryCard, {
                              key: story.id,
                              story,
                              onOpen: openStory,
                              saved: isSaved(story),
                              onToggleSave: toggleSave,
                              now,
                              t,
                              savedMode: mode === 'saved',
                            }))),
                          scopedStories.length > visibleStories.length
                            ? h('div', { className: 'gns-loadmore' },
                              h('button', { type: 'button', className: 'gns-btn', onClick: () => setLimit(current => current + PAGE_SIZE) },
                                t('loadMore')))
                            : null))
                    : h(React.Fragment, null,
                      h('div', { className: 'gns-front' },
                        h('div', { className: 'gns-front-main' },
                          lead !== null
                            ? h(LeadStory, {
                              story: lead,
                              onOpen: openStory,
                              saved: isSaved(lead),
                              onToggleSave: toggleSave,
                              now,
                              t,
                            })
                            : h(EmptyState, {
                              iconNode: h(IconNewspaper, { size: 22 }),
                              title: emptyEdition ? t('emptyEditionTitle') : t('noResultsTitle'),
                              body: emptyEdition ? t('emptyEditionBody') : t('noResultsBody'),
                              action: h('button', { type: 'button', className: 'gns-btn gns-btn-sm', onClick: editionState.refresh }, t('retry')),
                            }),
                          secondary.length > 0
                            ? h(React.Fragment, null,
                              h('div', { className: 'gns-secondary-head' },
                                h('h2', null, t('alsoToday'))),
                              h('div', { className: 'gns-secondary' },
                              secondary.map(story => h(StoryCard, {
                                key: story.id,
                                story,
                                onOpen: openStory,
                                saved: isSaved(story),
                                onToggleSave: toggleSave,
                                now,
                                t,
                                savedMode: false,
                              }))))
                            : null),
                        h('aside', { className: 'gns-rail' },
                          h(Brief, { stories: briefStories, onOpen: openStory, now, t }),
                          h(SourceMix, { edition, newsrooms: activeNewsrooms, t }))),
                      h(RegionSections, {
                        edition,
                        exclude: frontIds,
                        onOpen: openStory,
                        now,
                        t,
                      }))),
            h('footer', { className: 'gns-footer' },
              h('p', null, t('footerNote')),
              h('div', { className: 'gns-footer-meta' },
                edition && edition.counts ? h('span', null, t('newsroomCount', { n: activeNewsrooms })) : null,
                edition && edition.counts ? h('span', { className: 'gns-meta-dot' }, '·') : null,
                h('span', null, edition && edition.asOf ? t('editionMeta', { time: formatEditionTime(edition.asOf, true) }) : t('connecting')))))),
        selectedStory !== null
          ? h(StoryDrawer, {
            story: selectedStory,
            related,
            saved: isSaved(selectedStory),
            onToggleSave: toggleSave,
            onClose: closeStory,
            onOpenRelated: openRelated,
            now,
            t,
          })
          : null);
    }

    function Wire({ items, onOpen, now, t, pausedLabel, playLabel }) {
      const [paused, setPaused] = useState(false);
      if (items.length === 0) return null;
      const renderGroup = duplicate => h('div', {
        className: 'gns-wire-group' + (duplicate ? ' gns-wire-dup' : ''),
        'aria-hidden': duplicate ? true : undefined,
      }, items.map(story => h('button', {
        key: (duplicate ? 'wire-dup-' : '') + story.id,
        type: 'button',
        className: 'gns-wire-item',
        tabIndex: duplicate ? -1 : 0,
        onClick: event => onOpen(story, event),
        title: story.title,
      },
      h('span', { className: 'gns-wire-source' }, story.sourceShort || story.sourceName),
      h('span', { className: 'gns-wire-headline' }, story.title),
      h('span', { className: 'gns-wire-time' }, timeAgo(story.publishedAt, now, t)),
      h('span', { className: 'gns-wire-sep', 'aria-hidden': true }))));
      return h(React.Fragment, null,
        h('div', { className: 'gns-wire-viewport' },
          h('div', {
            className: 'gns-wire-track' + (paused ? ' is-paused' : ''),
            style: { animationDuration: Math.max(48, items.length * 7) + 's' },
          },
          renderGroup(false),
          renderGroup(true))),
        h('button', {
          type: 'button',
          className: 'gns-wire-toggle',
          'aria-label': paused ? playLabel : pausedLabel,
          'aria-pressed': paused,
          title: paused ? playLabel : pausedLabel,
          onClick: () => setPaused(current => !current),
        }, paused ? h(IconPlay, { size: 12 }) : h(IconPause, { size: 13 })));
    }

    function RegionSections({ edition, exclude, onOpen, now, t }) {
      const items = edition && Array.isArray(edition.items) ? edition.items : [];
      const sections = REGIONS.filter(item => item.id !== 'global').map(item => {
        const available = items.filter(story => story.region === item.id && !exclude.has(story.id));
        return { id: item.id, label: t(item.labelKey), stories: available.slice(0, 3) };
      }).filter(section => section.stories.length > 0);
      if (sections.length === 0) return null;
      return h('section', { className: 'gns-regions-section', 'aria-labelledby': 'gns-regions-title' },
        h('div', { className: 'gns-section-head' },
          h('h2', { className: 'gns-section-title', id: 'gns-regions-title' }, t('aroundWorld')),
          h('span', { className: 'gns-section-sub' }, t('aroundWorldHint'))),
        h('div', { className: 'gns-region-grid' },
          sections.map(section => h('div', { className: 'gns-region-col', key: section.id },
            h('h3', { className: 'gns-region-name' }, section.label),
            section.stories.map((story, index) => index === 0
              ? h('div', { className: 'gns-region-lead', key: story.id },
                h('button', {
                  type: 'button',
                  tabIndex: -1,
                  className: 'gns-region-lead-media',
                  'aria-label': t('readBrief') + ': ' + story.title,
                  onClick: event => onOpen(story, event),
                }, h(StoryImage, { story })),
                h('h4', { className: 'gns-region-lead-title' },
                  h('button', { type: 'button', className: 'gns-headline-btn', onClick: event => onOpen(story, event) }, story.title)),
                h('div', { className: 'gns-region-meta' }, story.sourceName, ' · ', timeAgo(story.publishedAt, now, t)))
              : h('div', { className: 'gns-region-item', key: story.id },
                h('h4', { className: 'gns-region-item-title' },
                  h('button', { type: 'button', className: 'gns-headline-btn', onClick: event => onOpen(story, event) }, story.title)),
                h('div', { className: 'gns-region-meta' }, story.sourceName, ' · ', timeAgo(story.publishedAt, now, t))))))));
    }

    function StoryDrawer({ story, related, saved, onToggleSave, onClose, onOpenRelated, now, t }) {
      const drawerRef = useRef(null);
      const closeRef = useRef(null);
      const bodyRef = useRef(null);

      useEffect(() => {
        if (bodyRef.current !== null) {
          bodyRef.current.focus();
          bodyRef.current.scrollTop = 0;
        } else if (closeRef.current !== null) {
          closeRef.current.focus();
        }
      }, [story.id]);

      useEffect(() => {
        const onKeyDown = event => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            onClose();
            return;
          }
          if (event.key !== 'Tab' || drawerRef.current === null) return;
          const focusable = [...drawerRef.current.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])')]
            .filter(element => element.offsetParent !== null);
          if (focusable.length === 0) return;
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        };
        document.addEventListener('keydown', onKeyDown, true);
        return () => { document.removeEventListener('keydown', onKeyDown, true); };
      }, [onClose]);

      const relatedTopic = topicLabel(t, (story.topics || ['world'])[0]);

      return h('div', { className: 'gns-drawer-layer' },
        h('div', { className: 'gns-drawer-backdrop', onClick: onClose, 'aria-hidden': true }),
        h('aside', {
          className: 'gns-drawer',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'gns-drawer-title',
          ref: drawerRef,
        },
        h('div', { className: 'gns-drawer-head' },
          h('span', { className: 'gns-drawer-label' }, h(IconNewspaper, { size: 14 }), t('articleBrief')),
          h('div', { className: 'gns-drawer-actions' },
            h(SaveButton, { saved, onToggle: () => onToggleSave(story), t, className: 'gns-save-drawer' }),
            h('button', {
              type: 'button',
              ref: closeRef,
              className: 'gns-btn gns-btn-ghost gns-btn-sm',
              'aria-label': t('closeBrief'),
              title: t('closeBrief'),
              onClick: onClose,
            }, h(IconClose, { size: 14 })))),
        h('div', { className: 'gns-drawer-scroll', ref: bodyRef, tabIndex: -1 },
          h('div', { className: 'gns-drawer-kicker' },
            h('span', { className: 'gns-source-name' }, story.sourceName),
            h('span', { className: 'gns-meta-dot' }, '·'),
            h('span', null, regionLabel(t, story.region)),
            story.sourceDesk ? h(React.Fragment, null, h('span', { className: 'gns-meta-dot' }, '·'), h('span', null, story.sourceDesk)) : null,
            h('span', { className: 'gns-meta-dot' }, '·'),
            h('time', {
              dateTime: story.published || undefined,
              title: story.published ? formatLongDate(story.published) : undefined,
            }, story.published ? formatLongDate(story.published) : timeAgo(story.publishedAt, now, t))),
          h('h2', { className: 'gns-drawer-title', id: 'gns-drawer-title' }, story.title),
          story.author ? h('p', { className: 'gns-drawer-byline' }, t('byline', { author: story.author })) : null,
          story.image ? h('div', { className: 'gns-drawer-media' }, h(StoryImage, { story, eager: true })) : null,
          h('p', { className: 'gns-drawer-summary' }, story.summary || t('noSummary')),
          h('div', { className: 'gns-drawer-actions-row' },
            isHttpUrl(story.url)
              ? h('a', {
                className: 'gns-btn gns-btn-primary gns-btn-sm',
                href: story.url,
                target: '_blank',
                rel: 'noopener noreferrer',
              }, t('openSource', { source: story.sourceName }), h(IconExternal, { size: 13 }))
              : null),
          h('p', { className: 'gns-drawer-note' }, t('drawerHint')),
          related.length > 0
            ? h('section', { className: 'gns-drawer-related' },
              h('h3', null, t('relatedTitle', { topic: relatedTopic })),
              h('p', { className: 'gns-related-hint' }, t('relatedHint')),
              related.map(item => h('button', {
                key: item.id,
                type: 'button',
                className: 'gns-related-item',
                onClick: () => onOpenRelated(item),
              },
              h('span', { className: 'gns-related-title' }, item.title),
              h('span', { className: 'gns-related-meta' }, item.sourceName, ' · ', timeAgo(item.publishedAt, now, t)))))
            : null)));
    }

    function PanelIcon({ size }) {
      return h(IconNewspaper, { size: size || 18 });
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en: EN }), 'global-newsstand: dictionaries');
        ctx.effect(installStyles, 'global-newsstand: styles');
        const t = ctx.locale.bind(NS);
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, GlobalNewsstandPage));
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 15,
          label: () => t('panel'),
          locale: NS,
        }, PanelIcon));
      },
    };
  },
});
