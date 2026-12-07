/**
 * Browser half of the World radio bundle.
 *
 * Adds a "World radio" entry to the left sidebar and the tuner panel it opens
 * in the main column: a virtual global band with station ticks, a
 * transport and spectrum for the live stream, region and search filters, and
 * a station list. The station directory comes from the bundle's same-origin
 * Host route; a saved band baked into this file keeps the panel useful while
 * the first live pull is in flight or the directory is unreachable.
 */
window.__ModuleLoader__.load({
  id: '@local/world-radio',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useMemo, useRef, useState } = React;

    /* ---------- constants ---------- */

    const NS = 'world-radio';
    const PANEL_ID = 'world-radio';
    const DATA_PATH = 'dsh-radio/stations';
    const POLL_MS = 15 * 60 * 1000;
    const PAGE_SIZE = 60;
    const LOAD_LIMIT = 300;
    const MAX_FAVORITES = 200;
    const PREFS_KEY = 'dsh.world-radio.prefs.v1';
    const FAVORITES_KEY = 'dsh.world-radio.favorites.v1';
    const FALLBACK = {"version":3,"asOf":"2026-12-05T17:02:45.445Z","fetchedAt":1796490159002,"source":"saved","counts":{"stations":320,"countries":228,"regions":5,"failedCountries":0},"regions":[{"id":"americas","count":98},{"id":"europe","count":99},{"id":"africa","count":56},{"id":"middleeast","count":14},{"id":"asiapacific","count":53}],"stations":[{"id":"e593ce86-310b-4bf7-9b03-5ef76899cfbc","name":"Vibz FM","url":"https://testvibz-silcomwireless.radioca.st/stream.mp3","homepage":"https://vibzfm.familyfm.ltd/","country":"Antigua And Barbuda","countryCode":"AG","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":96,"votes":151,"lat":null,"lon":null},{"id":"d9fdce73-a7f9-4721-9e42-5acdb85e24c8","name":"Radio La Senda Antigua","url":"https://play10.tikast.com/proxy/lasenda?mp=/stream","homepage":"https://www.iglesialasendaantigua.com/","country":"Antigua And Barbuda","countryCode":"AG","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":55,"lat":null,"lon":null},{"id":"e085b71b-aa0f-43f1-b24a-2bead9a8238c","name":"Radio Rivadavia","url":"https://playerservices.streamtheworld.com/api/livestream-redirect/RIVADAVIA.mp3","homepage":"","country":"Argentina","countryCode":"AR","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":96,"votes":6828,"lat":null,"lon":null},{"id":"bcb3b03a-f0ec-4ceb-b22f-922138858800","name":"Rock And Pop FM 95.9 (Rock & Pop) Ciudad de Buenos Aires","url":"https://playerservices.streamtheworld.com/api/livestream-redirect/ROCKANDPOPAAC.aac","homepage":"https://fmrockandpop.com/","country":"Argentina","countryCode":"AR","region":"americas","language":"","tags":[],"codec":"AAC+","bitrate":64,"votes":6359,"lat":null,"lon":null},{"id":"3246de9b-bcfe-4bfd-b091-8982d456027d","name":"Canal90 FM","url":"https://stream.canal90.fm/live","homepage":"https://canal90fm.aw/","country":"Aruba","countryCode":"AW","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":218,"lat":null,"lon":null},{"id":"41b48ea3-9d7f-434c-998f-4fab1424f36f","name":"MasFM 105.1","url":"https://c13.radioboss.fm:8647/live?type=.mp3","homepage":"https://masfmaruba.com/","country":"Aruba","countryCode":"AW","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":12,"lat":null,"lon":null},{"id":"9c863a9c-e941-44a9-aec0-c54a2c430955","name":"VOB 92.9 FM","url":"https://ice66.securenetsystems.net:80/VOB929","homepage":"https://vob929.com/","country":"Barbados","countryCode":"BB","region":"americas","language":"english","tags":["call-in","calypso","news","soca","talk"],"codec":"AAC","bitrate":48,"votes":2007,"lat":null,"lon":null},{"id":"9bb54bbb-10ca-4c97-a379-7170ab22070b","name":"VOB 92.9 FM","url":"https://ice66.securenetsystems.net/VOB929","homepage":"https://vob929.com/","country":"Barbados","countryCode":"BB","region":"americas","language":"english","tags":["various"],"codec":"AAC","bitrate":48,"votes":603,"lat":13.09578051624992,"lon":-59.60954189300538},{"id":"1c49165c-70f5-4ef7-8743-633a0cdc6b5d","name":"Riddim Radio","url":"https://stream.zeno.fm/nw7xmuzasyduv","homepage":"https://riddimradio.com/","country":"Belize","countryCode":"BZ","region":"americas","language":"","tags":["reggae"],"codec":"MP3","bitrate":128,"votes":33,"lat":null,"lon":null},{"id":"86ad000f-bc33-4f30-bc10-d5b9d1deb52b","name":"Antenna Web Belmopan","url":"https://tinyurl.com/Antenna-Web-Belmopan","homepage":"https://tinyurl.com/","country":"Belize","countryCode":"BZ","region":"americas","language":"english","tags":["belize","bz","central-america"],"codec":"MP3","bitrate":320,"votes":0,"lat":17.1899,"lon":-88.4976},{"id":"a6b1cd92-1d80-406c-bb3a-7bd2f8dc65e7","name":"Irie 98 FM","url":"https://usa19.fastcast4u.com:7430/;?type=http&nocache=1711133099","homepage":"https://www.irie98.com/","country":"Bermuda","countryCode":"BM","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":320,"votes":115,"lat":null,"lon":null},{"id":"13ff3a2c-0b64-4298-9247-3a6aa52dee41","name":"Dr. Dick's Dub Shack","url":"https://streamer.radio.co/s0635c8b0d/listen","homepage":"https://drdicksdubshack.com/","country":"Bermuda","countryCode":"BM","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":192,"votes":38,"lat":null,"lon":null},{"id":"73fc2a69-f1a0-41c0-a2ea-fc5405e4476d","name":"Radio La Romantica","url":"https://stream.zeno.fm/28hgnyp8568uv","homepage":"https://zeno.fm/radio/radiolaromantica/","country":"Bolivarian Republic Of Venezuela","countryCode":"VE","region":"americas","language":"spanish","tags":["amor","baladas en español","musica romantica","música en español"],"codec":"MP3","bitrate":128,"votes":1452,"lat":null,"lon":null},{"id":"29f27302-3772-4b97-be1e-4405d22a6f7e","name":"DJ Shaggy Venezuela Radio","url":"https://laradiossl.online:9226/;","homepage":"https://djshaggyvenezuela.com/","country":"Bolivarian Republic Of Venezuela","countryCode":"VE","region":"americas","language":"spanish","tags":["music","música en español e inglés","música variada","variety"],"codec":"AAC+","bitrate":128,"votes":1447,"lat":null,"lon":null},{"id":"8042b312-1b60-471b-bf6e-aabdbb4c2512","name":"Radio Cumbia 90s","url":"https://emiteradio.com/proxy/cumbia90s?mp=/stream","homepage":"https://cumbia90.emisora.info/","country":"Bolivia","countryCode":"BO","region":"americas","language":"spanish","tags":["90s","bailable","cumbia","latino"],"codec":"MP3","bitrate":128,"votes":7505,"lat":-16.494838647988793,"lon":-68.13890218734743},{"id":"81d58170-2f06-47fb-be37-e6c638f09bdf","name":"Radio Gigante Bolivia","url":"https://cloudstream2032.conectarhosting.com:7311/;","homepage":"https://radiogigantebolivia.com.bo/","country":"Bolivia","countryCode":"BO","region":"americas","language":"spanish","tags":["cumbia","folklore","música","nacional","tropical"],"codec":"MP3","bitrate":128,"votes":5017,"lat":-16.502267989253124,"lon":-68.13772201538087},{"id":"4cc8aaeb-b624-42e1-8b87-69f18950b65f","name":"TROPICAL SPICE RADIO","url":"https://auds1.intacs.com/tropicalspiceradio","homepage":"https://tropicalspiceradio.com/","country":"Bonaire","countryCode":"BQ","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":71,"lat":null,"lon":null},{"id":"b04fd5c7-8f94-406f-b9ff-1c1fea28e3da","name":"Solid FM 93.1","url":"https://caribspy.com/proxy/solidfm/stream/;?type=http&amp;nocache=107036","homepage":"https://solidfm.com/","country":"Bonaire","countryCode":"BQ","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":13,"lat":null,"lon":null},{"id":"345cc08c-a5e3-43d9-9543-0626f2081177","name":"Bons Tempos FM","url":"https://server02.ouvir.radio.br:8050/stream?1609720768800","homepage":"https://www.radios.com.br/aovivo/bons-tempos-fm/37027","country":"Brazil","countryCode":"BR","region":"americas","language":"brazilian portuguese,portuguese","tags":["nostalgia","nostalgic","rock","romantic"],"codec":"AAC","bitrate":48,"votes":8122,"lat":null,"lon":null},{"id":"84a51775-4137-48c8-b72b-85f4b5edc7e5","name":"Super Radio Tupi 96.5","url":"https://8923.brasilstream.com.br/stream","homepage":"https://tupi.fm/","country":"Brazil","countryCode":"BR","region":"americas","language":"brazilian portuguese,português brasil","tags":["local news","news talk","variety"],"codec":"AAC","bitrate":32,"votes":5704,"lat":null,"lon":null},{"id":"bde2c64b-f062-4f8f-a171-4e3ffc2a3695","name":"Soggy Dollar Radio","url":"https://samcloud.spacial.com/api/listen?sid=71281","homepage":"https://www.soggydollar.com/","country":"British Virgin Islands","countryCode":"VG","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":192,"votes":26,"lat":18.443053680668225,"lon":-64.76381875591409},{"id":"f85f92b5-7a8b-4d1b-a907-5ebce693507d","name":"Soggy Dollar Radio","url":"https://playerservices.streamtheworld.com/api/livestream-redirect/SAM06AAC287_SC","homepage":"https://www.soggydollar.com/radio","country":"British Virgin Islands","countryCode":"VG","region":"americas","language":"","tags":["pop music"],"codec":"MP3","bitrate":192,"votes":3,"lat":18.443979060402743,"lon":-64.76043635943094},{"id":"7afae7e3-8d06-42f5-b59e-a52d6e09e60e","name":"# RdMix Classic Rock 70s 80s 90s","url":"https://cast1.torontocast.com:4610/stream","homepage":"https://radiodimensionemix.torontocast.stream/","country":"Canada","countryCode":"CA","region":"americas","language":"english","tags":["60s","60s and 70s.","70's","70er","70s","80's"],"codec":"MP3","bitrate":128,"votes":5313,"lat":43.63789777781491,"lon":-79.38755268995014},{"id":"d60869db-46e8-445f-8aaf-d09816e1d73e","name":"70 80 90 Vibrazioni Rock Radio","url":"https://maggie.torontocast.com:2020/stream/vibrazionirockradio","homepage":"https://radiosuitenetwork.torontocast.stream/vibrazioni-rock-radio/","country":"Canada","countryCode":"CA","region":"americas","language":"english","tags":["70s","80s","90s","blues","blues rock","classic rock"],"codec":"MP3","bitrate":128,"votes":3796,"lat":null,"lon":null},{"id":"b669063c-05f3-4386-91f4-cb9ffc722be9","name":"La Retro 80s Chile","url":"https://s2.radio.co:80/s9ecef4f68/listen","homepage":"https://www.laretro.cl/","country":"Chile","countryCode":"CL","region":"americas","language":"spanish","tags":["1980s","80s","80s en español"],"codec":"MP3","bitrate":128,"votes":6551,"lat":null,"lon":null},{"id":"b2aa99d2-e1f7-4c4a-bd77-74f256463b86","name":"BioBio Chile","url":"https://unlimited3-cl.dps.live/biobiosantiago/aac/icecast.audio","homepage":"https://www.biobiochile.cl/","country":"Chile","countryCode":"CL","region":"americas","language":"spanish","tags":["news"],"codec":"AAC+","bitrate":0,"votes":5112,"lat":null,"lon":null},{"id":"cd4f771b-04b6-41ed-ba97-74d23d9f6e59","name":"Olímpica Stereo (Medellín) 104.9-FM","url":"https://playerservices.streamtheworld.com/api/livestream-redirect/OLP_MEDELLINAAC.aac","homepage":"https://olimpicastereo.com.co/","country":"Colombia","countryCode":"CO","region":"americas","language":"espanish","tags":["salsa","vallenato","various"],"codec":"AAC+","bitrate":64,"votes":7022,"lat":null,"lon":null},{"id":"6f022fbe-c202-4c7d-bd6c-b14953f9163a","name":"La Mega (Medellín) 92.9 FM","url":"https://us-b4-p-e-qg12-audio.cdn.mdstrm.com/live-audio-aw/632cb48f613bac0856b931ab","homepage":"http://www.lamega.com.co/medellin","country":"Colombia","countryCode":"CO","region":"americas","language":"spanish","tags":["entretenimiento","music","pop","reggaeton","urbano"],"codec":"AAC","bitrate":125,"votes":6801,"lat":null,"lon":null},{"id":"cdad4475-158f-4f4c-827a-6a4589e582db","name":"Urbano 106 - 105.9 FM - San José, Costa Rica","url":"https://usa18.fastcast4u.com/proxy/rmoohhrw?mp=/1","homepage":"https://www.urbano106.com/","country":"Costa Rica","countryCode":"CR","region":"americas","language":"spanish","tags":["105.9 fm","américa","centroamérica","costa rica","dancehall","entretenimiento"],"codec":"AAC+","bitrate":64,"votes":1502,"lat":9.934955669920658,"lon":-84.07957077026369},{"id":"78566076-394c-4619-9715-ecbe780e301f","name":"1047hit","url":"https://live.turadio.stream:7004/stream;","homepage":"https://1047hit.com/","country":"Costa Rica","countryCode":"CR","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":64,"votes":773,"lat":9.90846497693732,"lon":-84.00690972805025},{"id":"80b438a6-537d-468f-b365-1e376289247b","name":"Prensa Latina","url":"https://cdn4.onstream.audio:9267/stream","homepage":"https://radio.prensa-latina.cu/","country":"Cuba","countryCode":"CU","region":"americas","language":"","tags":["classical"],"codec":"MP3","bitrate":128,"votes":941,"lat":null,"lon":null},{"id":"6a4e16db-a938-4288-afc5-d5779e4ae035","name":"Prensa Latina - Agencia Informativa Latinoamericana","url":"https://cdn4.onstream.audio:9267/stream?download=false","homepage":"https://www.prensa-latina.cu/","country":"Cuba","countryCode":"CU","region":"americas","language":"español internacional,latinoamerica","tags":["che guevara","cuba","eduardo galeano","gabriel garcia marquez","julio cortazar","latinoamerica"],"codec":"MP3","bitrate":128,"votes":628,"lat":null,"lon":null},{"id":"da169b36-d453-450e-90c9-274c65c15b2c","name":"Radio Mas 99.7 FM","url":"https://kadushi.westream.cloud/listen/mas99/live","homepage":"https://www.mas99.cw/","country":"Curacao","countryCode":"CW","region":"americas","language":"willemstad","tags":["music","pop","top40","world"],"codec":"MP3","bitrate":128,"votes":246,"lat":null,"lon":null},{"id":"dfd8b19d-76bc-4d6b-bb41-d5b452d01cdc","name":"Radio Active 104.5 FM","url":"https://kadushi.westream.cloud/listen/radioactive/RadioActive","homepage":"http://active.fm/","country":"Curacao","countryCode":"CW","region":"americas","language":"willemstad","tags":["music","pop","talk","variety"],"codec":"MP3","bitrate":96,"votes":174,"lat":null,"lon":null},{"id":"42aaf446-c042-4c0d-8fff-966b4d8773f6","name":"Fabulosa 96.7","url":"https://bostonstreaminge.net/8006/stream","homepage":"https://fabulosafm.com/","country":"Dominica","countryCode":"DM","region":"americas","language":"spanish","tags":["96.7","96.7 fm","music"],"codec":"AAC+","bitrate":128,"votes":208,"lat":null,"lon":null},{"id":"12347e64-99d2-42d4-8b67-7dcabef19665","name":"DBS Radio","url":"https://stream.dbcradio.net:8005/live","homepage":"https://dbcradio.net/","country":"Dominica","countryCode":"DM","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":96,"votes":49,"lat":null,"lon":null},{"id":"324a797f-7298-456f-8d19-b3a3928a784e","name":"Tropik FM Live St Barth","url":"https://stream10.vestaradio.com/TROPIKFM","homepage":"http://www.tropikfm.com/","country":"Dutch Part Sint Maarten","countryCode":"SX","region":"americas","language":"french","tags":[],"codec":"MP3","bitrate":128,"votes":17,"lat":17.907424953767766,"lon":-62.85022279805796},{"id":"133abe4f-85e5-4a3c-9752-d46efd03cad4","name":"Radio La Otra - 91.3 FM","url":"https://laotrafm.makrodigital.com/stream/laotrafmquito","homepage":"https://web.laotrafm.com/","country":"Ecuador","countryCode":"EC","region":"americas","language":"","tags":[],"codec":"AAC+","bitrate":64,"votes":3684,"lat":null,"lon":null},{"id":"4402d9dc-6092-418a-8d6f-a837fd2d0cc5","name":"Radio Canela Pichincha","url":"https://canelaradio.makrodigital.com:9280/stream","homepage":"https://web.canelaradio.com/","country":"Ecuador","countryCode":"EC","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":96,"votes":3472,"lat":-0.206636934558138,"lon":-78.49868774414064},{"id":"9a2b2498-c09b-4b8e-b058-6bc02f8251ee","name":"Radio Láser Inglés","url":"https://sp4.colombiatelecom.com.co/8032/stream","homepage":"https://www.laser.com.sv/","country":"El Salvador","countryCode":"SV","region":"americas","language":"","tags":[],"codec":"AAC","bitrate":128,"votes":2714,"lat":13.712169960507389,"lon":-89.18426513671876},{"id":"d982090b-b0e6-449b-9973-c8d427727591","name":"Restauracion / 100.5 FM - Mision Cristiana Elim","url":"https://ssl.rockhost.com/proxy/restauracion?mp=/mp3_320","homepage":"https://www.elim.org.sv/restauracion/","country":"El Salvador","countryCode":"SV","region":"americas","language":"espanish","tags":[],"codec":"MP3","bitrate":320,"votes":2083,"lat":null,"lon":null},{"id":"2bd4cf82-d195-11e9-a861-52543be04c81","name":"Guyane 1ère","url":"https://guyane.ice.infomaniak.ch/guyane-128.mp3","homepage":"https://la1ere.francetvinfo.fr/guyane/","country":"French Guiana","countryCode":"GF","region":"americas","language":"creole,french","tags":[],"codec":"MP3","bitrate":128,"votes":1633,"lat":null,"lon":null},{"id":"975e0a32-aee2-4aa4-9474-93867cb80f09","name":"Métis FM","url":"https://str0.creacast.com/metisfm.mp3","homepage":"https://metis.fm/","country":"French Guiana","countryCode":"GF","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":397,"lat":null,"lon":null},{"id":"cf7861e6-bd17-11e8-aaf2-52543be04c81","name":"Dfm rtv int160k","url":"https://stereo.dfm.nu/","homepage":"http://dfm.nu/","country":"Greenland","countryCode":"GL","region":"americas","language":"dutch","tags":[],"codec":"MP3","bitrate":0,"votes":432,"lat":null,"lon":null},{"id":"500614c3-98ff-46e5-8a96-8b2398a9ee8a","name":"KNR Live Radio","url":"https://i1.cdn.jetstre.am:8000/sz=knr=audio192?token=ea282bc02bb373156231dd1522a33943&time=6a184ec2","homepage":"https://knr.gl/en/live-radio","country":"Greenland","countryCode":"GL","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":192,"votes":77,"lat":null,"lon":null},{"id":"9c2c5d0e-89ac-4231-8995-ffc01047ce77","name":"Wee FM 93.3/93.9 - Grenada","url":"https://usa8.fastcast4u.com/proxy/weefm2?mp=/1","homepage":"https://www.weefmgrenada.com/","country":"Grenada","countryCode":"GD","region":"americas","language":"","tags":["caribbean","reggae","talk"],"codec":"MP3","bitrate":128,"votes":618,"lat":null,"lon":null},{"id":"dbfd0142-0a08-4342-b66f-54838a6e1ea2","name":"Boss FM 104.1-104.9 - Grenada","url":"https://usa8.fastcast4u.com/proxy/bossfm2?mp=/1","homepage":"https://www.bossfmgrenada.net/","country":"Grenada","countryCode":"GD","region":"americas","language":"","tags":["caribbean","reggae","talk"],"codec":"MP3","bitrate":128,"votes":286,"lat":null,"lon":null},{"id":"7e9e4c3f-9692-4c62-af52-6437ad9cbbc1","name":"Antilles Média - Kompa Gold","url":"https://antillesmedia.pro-fhi.net/antillesmediakompa","homepage":"https://ca.radio.net/s/antillesmediakompa","country":"Guadeloupe","countryCode":"GP","region":"americas","language":"creole","tags":["antilles","carribean","guadeloupe","kompa","stereo"],"codec":"MP3","bitrate":128,"votes":35,"lat":16.240232356721418,"lon":-61.55261993408204},{"id":"7d827f0e-85bc-4601-80d4-77d4391f60cf","name":"📻 Radio Shatta Movement","url":"https://stream-178.zeno.fm/pbnss8oxyluuv","homepage":"https://medias.karibshebdo.info/2026/02/radio-shatta-movement.html","country":"Guadeloupe","countryCode":"GP","region":"americas","language":"creole,french","tags":["kompa","konpa","shatta","zouk"],"codec":"MP3","bitrate":128,"votes":19,"lat":null,"lon":null},{"id":"4bf762a7-cb07-485a-8772-4cab077a5a3c","name":"Emisoras Unidas 89.7","url":"https://stream.zenolive.com/z96sq8tndseuv","homepage":"https://emisorasunidas.com/","country":"Guatemala","countryCode":"GT","region":"americas","language":"spanish","tags":["news"],"codec":"MP3","bitrate":160,"votes":7741,"lat":null,"lon":null},{"id":"1ca7d4e3-6a92-4d72-b97f-3c585c8b3195","name":"Kiss FM 97.7","url":"https://stream.zenolive.com/1sgzkhhm8ueuv","homepage":"https://emisorasunidas.com/kiss977/","country":"Guatemala","countryCode":"GT","region":"americas","language":"spanish","tags":["70s","80s","90s"],"codec":"MP3","bitrate":192,"votes":2922,"lat":null,"lon":null},{"id":"4fecec89-df93-4bc7-ac73-5506ed313128","name":"Radio Guyana Inc - Georgetown 89.5 FM | Essequibo 89.3 FM | Berbice 89.7 FM","url":"https://stream.radio.co/s9668e2ab5/listen","homepage":"https://rgi89fm.com/","country":"Guyana","countryCode":"GY","region":"americas","language":"english","tags":["89.3 fm","89.5 fm","89.7 fm","berbice","essequibo","estación"],"codec":"AAC","bitrate":192,"votes":948,"lat":6.816290186796732,"lon":-58.16222190856934},{"id":"782cffa5-b5a2-4a1d-bcc3-85a9a3c06ee7","name":"102.5 FM Voice of Guyana","url":"https://cast4.asurahosting.com/proxy/ncn1025/stream","homepage":"https://ncnguyana.com/2023/vogradio/","country":"Guyana","countryCode":"GY","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":144,"lat":6.802948713457344,"lon":-58.141188025474555},{"id":"9a2c072e-fda1-4b31-ae42-599fd6eb2902","name":"Caraibes FM","url":"https://stream.zeno.fm/54k0v7x14neuv","homepage":"https://www.radiotelecaraibes.com/","country":"Haiti","countryCode":"HT","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":1154,"lat":null,"lon":null},{"id":"3125613c-4ac8-4c05-bfce-97cfa75bfb4d","name":"Caraibes FM","url":"https://stream-21.zeno.fm/avr8uenbm1duv?zs=HEEdTMZyQ6uSZRff0P3ubg","homepage":"https://www.radiotelecaraibes.com/","country":"Haiti","countryCode":"HT","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":576,"lat":null,"lon":null},{"id":"4e9c7844-5451-4a54-8bad-1174baba92fa","name":"Radio HRN 670 AM","url":"https://ice42.securenetsystems.net/HRN","homepage":"https://radiohrn.hn/","country":"Honduras","countryCode":"HN","region":"americas","language":"spanish","tags":["information","news","talk radio"],"codec":"AAC","bitrate":32,"votes":6686,"lat":null,"lon":null},{"id":"fbe82907-cfb0-4fd8-b54d-0074ccda7ea1","name":"ROCK N' POP","url":"https://ice42.securenetsystems.net/ROCKNPOP","homepage":"https://streamdb3web.securenetsystems.net/cirrusencore/ROCKNPOP","country":"Honduras","countryCode":"HN","region":"americas","language":"","tags":["pop"],"codec":"MP3","bitrate":64,"votes":1283,"lat":null,"lon":null},{"id":"5283ecd5-d4b6-4487-82ce-9d64dd086089","name":"Gospel FM Jamaica","url":"https://stream-37.zeno.fm/zpksre88rm0uv","homepage":"https://www.gospelfmjamaica.com/","country":"Jamaica","countryCode":"JM","region":"americas","language":"english","tags":["christian","christian music","christian-gospel","gospel","gospel music"],"codec":"MP3","bitrate":128,"votes":1953,"lat":null,"lon":null},{"id":"ae6f8fcb-b1d7-4876-8476-4c8db9b10da6","name":"SunCity 104.9 FM","url":"https://edge.mixlr.com/channel/ibrdq","homepage":"https://www.suncityradio.fm/","country":"Jamaica","countryCode":"JM","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":0,"votes":1537,"lat":null,"lon":null},{"id":"fb524c25-2794-4e57-9e9d-5569bac6f906","name":"Radio Zoukla","url":"https://ecmanager4.pro-fhi.net:2605/stream","homepage":"https://www.telezoukla.com/","country":"Martinique","countryCode":"MQ","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":320,"votes":194,"lat":null,"lon":null},{"id":"27cc994b-d521-4a69-9ec0-112d42c557c8","name":"Radio Mojito","url":"https://fmcpmediatest.ice.infomaniak.ch/fmcp-128.mp3","homepage":"https://www.ckradio.fr/","country":"Martinique","countryCode":"MQ","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":52,"lat":null,"lon":null},{"id":"d95ad5e2-417c-4969-a533-c2d9c696d58c","name":"El Fonógrafo, Música las 24 horas (elfonografo.mx) - Online - Grupo Radio Centro - Ciudad de México","url":"https://26283.live.streamtheworld.com:443/XEJP_AM_SC","homepage":"https://www.elfonografo.mx/","country":"Mexico","countryCode":"MX","region":"americas","language":"spanish","tags":["ciudad de mexico","ciudad de méxico","ciudad mexico","el fonógrafo","español","estación"],"codec":"MP3","bitrate":48,"votes":7329,"lat":19.434866819701945,"lon":-99.1318702697754},{"id":"daa9dfac-9b2a-41ff-b65e-3090a2b26cee","name":"UNIVERSAL Ciudad de México - 88.1 FM - XHRED-FM - Grupo Radio Centro - Ciudad de México","url":"https://playerservices.streamtheworld.com/api/livestream-redirect/XERED_AMAAC.aac","homepage":"https://www.universal881.com/","country":"Mexico","countryCode":"MX","region":"americas","language":"spanish","tags":["88.1","88.1 fm","adult contemporary","cdmx","ciudad de mexico","ciudad de méxico"],"codec":"AAC+","bitrate":128,"votes":7246,"lat":19.43349589121079,"lon":-99.1318702697754},{"id":"a852d89e-8047-4312-8c61-0115f0d0365a","name":"ZJB Radio","url":"https://stream.radiojar.com/mmbg3hfk2v8uv","homepage":"https://www.zjbradio.com/","country":"Montserrat","countryCode":"MS","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":0,"votes":78,"lat":null,"lon":null},{"id":"349e1ca6-d008-4f84-8952-8d50561d82f3","name":"Radio Vandalica Nicaragua","url":"https://stream.zeno.fm/caq3fwn1fnruv","homepage":"https://zeno.fm/radio-vandalica-nicaragua/","country":"Nicaragua","countryCode":"NI","region":"americas","language":"spanish","tags":[],"codec":"MP3","bitrate":128,"votes":1085,"lat":null,"lon":null},{"id":"7aed25ec-e767-48be-ac2c-854fef23656a","name":"La Voz del Norte","url":"https://stream.zeno.fm/cbd1wweamzzuv","homepage":"https://www.radiolavozdelnorte.com/","country":"Nicaragua","countryCode":"NI","region":"americas","language":"spanish","tags":["news","noticias"],"codec":"MP3","bitrate":128,"votes":945,"lat":null,"lon":null},{"id":"7560d23e-8605-4032-a0df-a8fe37242a7b","name":"Estéreo Azul 100.9 FM","url":"https://playerservices.streamtheworld.com/api/livestream-redirect/ESTEREOAZULAAC.aac","homepage":"https://www.estereoazul.com/","country":"Panama","countryCode":"PA","region":"americas","language":"spanish","tags":["entretenimiento","latino","merengue","salsa","tropical"],"codec":"AAC+","bitrate":128,"votes":342,"lat":null,"lon":null},{"id":"1e586ac9-e78b-4522-b7ad-5cbf483257d1","name":"Fabulosa Estéreo 100.5 FM","url":"https://www.streaming507.net:8130/stream","homepage":"https://fabulosaestereo.com/","country":"Panama","countryCode":"PA","region":"americas","language":"spanish","tags":["bachata","dj","latino","mix","reggae","reggaeton"],"codec":"AAC+","bitrate":128,"votes":233,"lat":null,"lon":null},{"id":"98073eff-a00a-42ce-b855-715770e5cd87","name":"Rock&Pop Paraguay","url":"https://cp9.serverse.com/proxy/rockandpop/stream","homepage":"https://rockandpop.com.py/","country":"Paraguay","countryCode":"PY","region":"americas","language":"","tags":[],"codec":"AAC+","bitrate":128,"votes":862,"lat":-25.300012836598857,"lon":-57.59406298398972},{"id":"55a28761-fb75-44da-abdd-9026134905a6","name":"Monumental 1080 AM","url":"https://mdstrm.com/audio/62d81ca6a459e4082203c95b/icecast.audio","homepage":"https://monumental.com.py/en-vivo/","country":"Paraguay","countryCode":"PY","region":"americas","language":"","tags":[],"codec":"AAC","bitrate":93,"votes":694,"lat":null,"lon":null},{"id":"320f8ba3-2d7b-422c-af88-09b0b526eca5","name":"Radio RPP Noticias","url":"https://mdstrm.com/audio/5fab3416b5f9ef165cfab6e9/icecast.audio","homepage":"https://rpp.pe/audio/","country":"Peru","countryCode":"PE","region":"americas","language":"","tags":[],"codec":"AAC","bitrate":128,"votes":5183,"lat":null,"lon":null},{"id":"c6fa893b-8530-4d7c-803e-724e1575239f","name":"Radio Huancayo","url":"https://cloud9.ldwebstudios.net:7000/;","homepage":"https://www.radiohuancayo.com.pe/","country":"Peru","countryCode":"PE","region":"americas","language":"spanish","tags":["peruvian cumbia","pop music","raggaeton"],"codec":"AAC+","bitrate":128,"votes":3847,"lat":null,"lon":null},{"id":"d11f4ae1-8302-4883-b4b3-f02d308e3dda","name":"Hot 102","url":"https://server7.servistreaming.com/proxy/hot?mp=%2Fstream%3Ftype%3D.mp3&_=1","homepage":"https://hot102pr.com/","country":"Puerto Rico","countryCode":"PR","region":"americas","language":"english,spanish","tags":["mainstream","pop music"],"codec":"MP3","bitrate":96,"votes":1099,"lat":18.456032561247593,"lon":-66.09718322753908},{"id":"17deb4cf-c0fc-4fa0-bd1e-5414815c95b5","name":"Fidelity 95.7 fm PR","url":"https://server7.servistreaming.com/proxy/fidelity?mp=%2Fstream%3Ftype%3D.mp3&_=1","homepage":"https://fidelitypr.com/","country":"Puerto Rico","countryCode":"PR","region":"americas","language":"spanish","tags":[],"codec":"MP3","bitrate":128,"votes":616,"lat":null,"lon":null},{"id":"40269b96-f948-42a3-ab3f-cf7071ad8bdb","name":"REV-UP SLU","url":"https://caribspy.com/proxy/revupslu/stream","homepage":"https://revupslu.com/","country":"Saint Lucia","countryCode":"LC","region":"americas","language":"english","tags":["reggae","soca","zouk"],"codec":"MP3","bitrate":128,"votes":255,"lat":13.73855133748402,"lon":-60.87524414062501},{"id":"c1056cd6-a7c1-461e-9b53-72ecfd7a250e","name":"BLAZIN 99.3FM","url":"https://streams.radio.co/s5f11a7ef9/listen","homepage":"https://www.blazin993.com/","country":"Saint Lucia","countryCode":"LC","region":"americas","language":"english,saint lucian creole","tags":[],"codec":"MP3","bitrate":192,"votes":113,"lat":14.016347409192038,"lon":-60.9889966249466},{"id":"9431e482-e831-4c69-b132-13f174e126ea","name":"La 1ere Saint Pierre et Miquelon (975)","url":"https://saint-pierreetmiquelon.ice.infomaniak.ch/saint-pierreetmiquelon-128.mp3","homepage":"https://la1ere.francetvinfo.fr/saintpierremiquelon/","country":"Saint Pierre And Miquelon","countryCode":"PM","region":"americas","language":"","tags":["public radio"],"codec":"MP3","bitrate":128,"votes":134,"lat":46.7831779322444,"lon":-56.173428297042854},{"id":"d82e6d9b-ff59-462e-957e-49fa6df1d521","name":"Hot 97.1 FM SVG","url":"https://usa7.fastcast4u.com/proxy/hot97svg?mp=/1","homepage":"http://www.hot97svg.com/","country":"Saint Vincent And The Grenadines","countryCode":"VC","region":"americas","language":"english","tags":["hits","soca"],"codec":"MP3","bitrate":320,"votes":103,"lat":null,"lon":null},{"id":"76025416-742b-443e-bf73-10fb5201b411","name":"Old School 94.1 FM","url":"https://ec3.yesstreaming.net:4245/stream","homepage":"https://oldschoolfm784.wixsite.com/live","country":"Saint Vincent And The Grenadines","countryCode":"VC","region":"americas","language":"english","tags":["80s","90s","dance","disco","gospel","reggae"],"codec":"AAC","bitrate":128,"votes":80,"lat":null,"lon":null},{"id":"95a9b1b1-548c-41ce-8001-bc4e5be30ddc","name":"Radio 10 Magic FM","url":"https://s5.radio.co/s85a633f73/listen","homepage":"https://www.radio10.sr/","country":"Suriname","countryCode":"SR","region":"americas","language":"","tags":[],"codec":"AAC","bitrate":96,"votes":263,"lat":null,"lon":null},{"id":"a13bdba3-add9-4b9c-a35d-0afaa3c6830e","name":"Radio Shruti","url":"https://rs.suricloud.com/radio/8000/radio.mp3","homepage":"https://rs.suricloud.com/radio/8000/radio.mp3","country":"Suriname","countryCode":"SR","region":"americas","language":"hindi","tags":["music"],"codec":"MP3","bitrate":192,"votes":182,"lat":null,"lon":null},{"id":"50d40505-0930-4068-b96a-4cf5cf0444bc","name":"Bahamianor Nuttin 92.5 FM","url":"https://s2.reliastream.com/proxy/rumcayme?mp=/stream","homepage":"https://www.bahamianornuttin.com/","country":"The Bahamas","countryCode":"BS","region":"americas","language":"english","tags":["caribbean","junkanoo"],"codec":"MP3","bitrate":128,"votes":162,"lat":25.07138815758652,"lon":-77.35336303710939},{"id":"4240ed04-41af-4a4c-bca4-419976cb0a67","name":"103 The Beat","url":"https://stream.radiojar.com/01d8c449cyduv","homepage":"https://103beat.com/","country":"The Bahamas","countryCode":"BS","region":"americas","language":"english","tags":["pop"],"codec":"MP3","bitrate":0,"votes":46,"lat":25.078447091841248,"lon":-77.34134674072266},{"id":"63b06607-97d8-487e-975b-82ef2fe0bb0b","name":"Z99 Grand Cayman","url":"https://z99-hurleysmedia.radioca.st/stream","homepage":"https://www.z99.ky/","country":"The Cayman Islands","countryCode":"KY","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":192,"votes":176,"lat":null,"lon":null},{"id":"17eac980-f297-4680-b2b9-1314c2376d18","name":"X107.1","url":"https://ice23.securenetsystems.net/X1071?playSessionID=C8803655-9BCC-E3A9-EB64CD924FCD83A6","homepage":"https://dmsbroadcasting.ky/","country":"The Cayman Islands","countryCode":"KY","region":"americas","language":"english","tags":["pop"],"codec":"AAC","bitrate":64,"votes":123,"lat":null,"lon":null},{"id":"bf07bc8a-3afe-4a20-847b-d8428bcad3cb","name":"Top Merengue Radio","url":"https://radio.dominiserver.com/proxy/topmerengueradio?mp=/stream","homepage":"https://latina104.net/top-merengue-radio/","country":"The Dominican Republic","countryCode":"DO","region":"americas","language":"español internacional","tags":["merengue"],"codec":"MP3","bitrate":128,"votes":2554,"lat":null,"lon":null},{"id":"d46cbf35-8828-452f-9498-8c7838064644","name":"Top Salsa Radio","url":"https://radio.dominiserver.com/proxy/topsalsaradio?mp=/stream","homepage":"https://latina104.net/top-salsa-radio/","country":"The Dominican Republic","countryCode":"DO","region":"americas","language":"espanish","tags":["salsa"],"codec":"MP3","bitrate":128,"votes":2545,"lat":null,"lon":null},{"id":"97887f52-540f-409e-a625-967e4698d829","name":"Falklands Radio 530 Stanley","url":"https://streaming.broadcastradio.com:8332/flklnd","homepage":"https://radio.co.fk/","country":"The Falkland Islands Malvinas","countryCode":"FK","region":"americas","language":"english","tags":["bbc news","local news weather","music"],"codec":"MP3","bitrate":0,"votes":125,"lat":-51.721583890010585,"lon":-57.81005859375001},{"id":"873e8220-51cd-43ca-96bd-6dcd09ecc884","name":"BFBS Falklands","url":"https://listen-ssvcbfbs.sharp-stream.com/ssvcbfbs6.aac","homepage":"https://radio.bfbs.com/stations/bfbs-falklands/","country":"The Falkland Islands Malvinas","countryCode":"FK","region":"americas","language":"british english,english","tags":["bfbs","contemporary","contemporary music","military","speech","talk & speech"],"codec":"AAC+","bitrate":64,"votes":45,"lat":null,"lon":null},{"id":"18827b28-7e25-44c3-9529-30d1c4b347e2","name":"RADYO 42 FM Medya Konya Pr Music","url":"https://a8.asurahosting.com:8270/radio.mp3","homepage":"https://radyo42fm.com.tr/","country":"The Turks And Caicos Islands","countryCode":"TC","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":192,"votes":2,"lat":null,"lon":null},{"id":"d1a54d2e-623e-4970-ab11-35f7b56c5ec3","name":"Classic Vinyl HD","url":"https://icecast.walmradio.com:8443/classic","homepage":"https://walmradio.com/classic","country":"The United States Of America","countryCode":"US","region":"americas","language":"english","tags":["1930","1940","1950","1960","beautiful music","big band"],"codec":"MP3","bitrate":320,"votes":314633,"lat":40.75166,"lon":-73.97538},{"id":"64bb1467-2585-4454-a96f-34cfbc864d41","name":"WALM 2 HD","url":"https://icecast.walmradio.com:8443/walm2","homepage":"https://walmradio.com/walm2","country":"The United States Of America","countryCode":"US","region":"americas","language":"english","tags":["choral","christian","christian music","classical music","hymns","orchestral"],"codec":"MP3","bitrate":320,"votes":107296,"lat":40.75166,"lon":-73.97538},{"id":"8894897e-b8ce-4424-b7b8-791b3bc11ae9","name":"TAMBRIN","url":"https://ice42.securenetsystems.net/TAMBRIN","homepage":"","country":"Trinidad And Tobago","countryCode":"TT","region":"americas","language":"","tags":["pop"],"codec":"AAC","bitrate":32,"votes":346,"lat":null,"lon":null},{"id":"238407a3-5642-4bac-8e22-610225383985","name":"BOOM 94FM","url":"https://s8.yesstreaming.net:17103/stream","homepage":"https://boomchampionstt.com/","country":"Trinidad And Tobago","countryCode":"TT","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":320,"votes":331,"lat":null,"lon":null},{"id":"ee04add0-4028-49ca-b59d-57a74e5e4a77","name":"Radio Pipí Cucú","url":"https://comodin.uy/radio/8000/320.mp3","homepage":"https://fediverse.blog/~/RadioPip%C3%ADCuc%C3%BA","country":"Uruguay","countryCode":"UY","region":"americas","language":"spanish","tags":["argentina","brasil","música","popular","uruguay"],"codec":"MP3","bitrate":0,"votes":1181,"lat":null,"lon":null},{"id":"51a267e2-7fe4-480c-8500-50795f7d86a3","name":"Radio Uruguay 1050","url":"https://radios.iwstreaming.uy/8036/stream","homepage":"https://radiouruguay.uy/","country":"Uruguay","countryCode":"UY","region":"americas","language":"spanish","tags":["información","radio pública","uruguay"],"codec":"MP3","bitrate":64,"votes":684,"lat":null,"lon":null},{"id":"98c19a49-660e-4508-9f44-73fabc11f189","name":"Beach Bar Radio","url":"https://streaming.radio.co/s23d2a636c/listen","homepage":"https://beachbarstjohn.com/","country":"US Virgin Islands","countryCode":"VI","region":"americas","language":"american english","tags":["adult contemporary"],"codec":"MP3","bitrate":192,"votes":199,"lat":null,"lon":null},{"id":"da79fd00-e2bc-4ca1-84d3-99e135805316","name":"WTJX","url":"https://quarrel.streamguys1.com:7405/wtjxfm","homepage":"https://quarrel.streamguys1.com:7405/wtjxfm","country":"US Virgin Islands","countryCode":"VI","region":"americas","language":"","tags":[],"codec":"MP3","bitrate":192,"votes":45,"lat":null,"lon":null},{"id":"c2a284d3-1c1f-4eb8-b49c-4f5dff952d5a","name":"Radio Shqip - Tirana 92.0 MHz","url":"https://cp1.sednastream.com/proxy/radioshqip?mp=/stream","homepage":"http://shqipfm.al/","country":"Albania","countryCode":"AL","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":4364,"lat":null,"lon":null},{"id":"fc1d94ce-d7bf-4953-aac8-1180c5372f19","name":"My Music Radio - Tirana 97.3 FM","url":"https://live.top-media.al/mmr","homepage":"http://www.topalbaniaradio.com/v7/live/mymusicradio/","country":"Albania","countryCode":"AL","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":3694,"lat":null,"lon":null},{"id":"b06e68ea-8a7f-44bd-b66d-7783b4252958","name":"Flaix FM Andorra","url":"https://streaming.giraweb.com/8020/stream","homepage":"https://flaixfm.cat/","country":"Andorra","countryCode":"AD","region":"europe","language":"catalan","tags":["hits","pop"],"codec":"MP3","bitrate":320,"votes":31,"lat":null,"lon":null},{"id":"dab0a369-d2b8-473c-a896-e2e1c80426b4","name":"Rádio Ondas de Portugal","url":"https://ssl.ndvendas.eu:9538/stream.mp3/;","homepage":"","country":"Andorra","countryCode":"AD","region":"europe","language":"portuguese","tags":["fado","folclore","pimba","pop"],"codec":"MP3","bitrate":128,"votes":17,"lat":null,"lon":null},{"id":"062547d8-728f-11e9-af37-52543be04c81","name":"Armenian Christian Radio - Bashde Radio","url":"https://streams.radio.co/sa0bf8ec29/listen?sid=1","homepage":"http://bashde.org/","country":"Armenia","countryCode":"AM","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":192,"votes":1461,"lat":null,"lon":null},{"id":"3b82cb4a-840b-4c3c-99bc-e0ba2ea4aa26","name":"Radio Marshall","url":"https://eu.stream4cast.com/proxy/marshallfm/stream","homepage":"https://www.radiomarshall.am/","country":"Armenia","countryCode":"AM","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":358,"lat":null,"lon":null},{"id":"206f93c5-5f3c-4ba1-82c2-19a42582fcc2","name":"FM4 | ORF","url":"https://orf-live.ors-shoutcast.at/fm4-q1a","homepage":"https://fm4.orf.at/","country":"Austria","countryCode":"AT","region":"europe","language":"english,german","tags":["orf","alternative mainstream","electronic","pop","rock","public radio"],"codec":"MP3","bitrate":128,"votes":2602,"lat":48.1776994,"lon":16.2877707},{"id":"e723f7f8-0db1-4bc5-a64c-64d8377f9f9a","name":"ORF Hitradio Ö3 | HQ","url":"https://orf-live.ors-shoutcast.at/oe3-q2a","homepage":"http://oe3.orf.at/","country":"Austria","countryCode":"AT","region":"europe","language":"german","tags":["orf","pop"],"codec":"MP3","bitrate":192,"votes":2488,"lat":48.1776994,"lon":16.2877707},{"id":"aeb8bc72-b103-46c5-b9dd-4ebbb96af3fb","name":"Yurd FM","url":"https://icecast.livetv.az/yurdfm","homepage":"http://www.yurdfm.az/","country":"Azerbaijan","countryCode":"AZ","region":"europe","language":"azerbaijani","tags":["folk music"],"codec":"MP3","bitrate":192,"votes":6598,"lat":null,"lon":null},{"id":"33e4041e-714d-402a-b7ee-cbdbadee670f","name":"Xezer FM","url":"https://s40.myradiostream.com/:22546/listen.mp3?","homepage":"http://xezerfm.az/","country":"Azerbaijan","countryCode":"AZ","region":"europe","language":"azerbaijani,russian","tags":["classic hits","hits"],"codec":"MP3","bitrate":160,"votes":4691,"lat":null,"lon":null},{"id":"e785d4f6-4c5d-4789-b3ee-932860569abd","name":"Русское радио Минск 98.9 FM","url":"https://stream.rusradio.by:8443/live128","homepage":"https://radiobitva.ru/gorod/russkoe-radio-minsk-98-9-fm","country":"Belarus","countryCode":"BY","region":"europe","language":"russian","tags":["belarus","minsk","music","pop","russkoe radio"],"codec":"MP3","bitrate":128,"votes":2421,"lat":null,"lon":null},{"id":"9ebf344d-3885-49fa-8b1e-29f5367fda0f","name":"Мелодии Века 96.2fm","url":"https://radiorecord.hostingradio.ru/sd9096.aacp","homepage":"https://wwv.zvuch.com/radio-online/melodii-veka","country":"Belarus","countryCode":"BY","region":"europe","language":"english,russian","tags":["70-90-х","ретро"],"codec":"AAC","bitrate":0,"votes":2143,"lat":null,"lon":null},{"id":"961d37d6-0601-11e8-ae97-52543be04c81","name":"RTBF La Première","url":"https://radios.rtbf.be/laprem1ere-64.aac","homepage":"https://www.rtbf.be/lapremiere/","country":"Belgium","countryCode":"BE","region":"europe","language":"french","tags":["news","rtbf","variety"],"codec":"MP3","bitrate":0,"votes":7256,"lat":null,"lon":null},{"id":"960ee5c9-0601-11e8-ae97-52543be04c81","name":"Fun Radio","url":"https://funradiobe.ice.infomaniak.ch/funradiobe-high.mp3","homepage":"http://funradio.be/","country":"Belgium","countryCode":"BE","region":"europe","language":"french","tags":[],"codec":"MP3","bitrate":128,"votes":3083,"lat":null,"lon":null},{"id":"08963e11-87c0-4a7b-8c05-4eb2321f29ef","name":"Antena Radio, Jelah Tešanj","url":"https://radio.tnt.ba/radio/8020/live?1616060583","homepage":"http://www.antena-radio.ba/","country":"Bosnia And Herzegovina","countryCode":"BA","region":"europe","language":"bosnian","tags":[],"codec":"MP3","bitrate":128,"votes":513,"lat":null,"lon":null},{"id":"60607676-de23-44cd-8e05-aecbce5332c9","name":"Radiopostaja Mir - Međugorje","url":"https://mirm.live/mir.mp3","homepage":"https://radio-medjugorje.com/","country":"Bosnia And Herzegovina","countryCode":"BA","region":"europe","language":"croatian","tags":["catholic","christian","religious"],"codec":"MP3","bitrate":192,"votes":358,"lat":43.190659573987475,"lon":17.677639259699358},{"id":"736c9d38-8947-4d73-b5d8-347c592654fc","name":"Extreme Deep House Radio","url":"https://whsh4u-panel.com/proxy/yfryujzw/stream","homepage":"https://www.extremedeephouse.com/","country":"Bulgaria","countryCode":"BG","region":"europe","language":"","tags":["deep house","nu disco","vocal house"],"codec":"MP3","bitrate":128,"votes":1645,"lat":null,"lon":null},{"id":"3f107ac4-949c-4c65-8bea-d1cba3a7e728","name":"Vanilla","url":"https://play.global.audio/vanillahi.aac","homepage":"https://radioplay.bg/","country":"Bulgaria","countryCode":"BG","region":"europe","language":"bulgarian","tags":["chill out"],"codec":"AAC","bitrate":160,"votes":1479,"lat":42.6977,"lon":23.3219},{"id":"82214351-bd2f-4826-9b4c-c8bc5459c789","name":"Top Radio","url":"https://c5.hostingcentar.com/streams/topradio/","homepage":"https://topradio.hr/","country":"Croatia","countryCode":"HR","region":"europe","language":"","tags":[],"codec":"AAC+","bitrate":96,"votes":4575,"lat":null,"lon":null},{"id":"ac78d4f5-ac2b-4d9e-8f33-2187a41fb539","name":"Yammat FM","url":"https://stream.yammat.fm/radio/8000/yammat.mp3","homepage":"https://www.yammat.fm/","country":"Croatia","countryCode":"HR","region":"europe","language":"croatia","tags":[],"codec":"AAC","bitrate":320,"votes":4545,"lat":null,"lon":null},{"id":"0b42d20d-3351-4005-82bb-21a0de5b1233","name":"塞浦路斯中文广播","url":"https://cdn.istoikona.com/ccnradio/ccnradio/icecast.audio","homepage":"https://ccnnetwork.cn/","country":"Cyprus","countryCode":"CY","region":"europe","language":"chinese","tags":["chinese"],"codec":"MP3","bitrate":128,"votes":523,"lat":null,"lon":null},{"id":"a440e2d9-37cf-4b4e-adb3-b94e65541f60","name":"Radio Sfera 102.2","url":"https://securestreams3.autopo.st:1417/sfera","homepage":"https://sfera.com.cy/","country":"Cyprus","countryCode":"CY","region":"europe","language":"greek","tags":["greek pop"],"codec":"MP3","bitrate":128,"votes":255,"lat":null,"lon":null},{"id":"960ec4c7-0601-11e8-ae97-52543be04c81","name":"Rádio Blaník živé","url":"https://ice.abradio.cz/blanikfm128.mp3","homepage":"http://www.radioblanik.cz/","country":"Czechia","countryCode":"CZ","region":"europe","language":"czech","tags":[],"codec":"MP3","bitrate":128,"votes":8152,"lat":null,"lon":null},{"id":"964e8c15-0601-11e8-ae97-52543be04c81","name":"Rádio Blaník CZ Webové rádio","url":"https://ice.abradio.cz/blanikcz128.mp3","homepage":"http://www.radioblanik.cz/","country":"Czechia","countryCode":"CZ","region":"europe","language":"czech","tags":[],"codec":"MP3","bitrate":128,"votes":4878,"lat":null,"lon":null},{"id":"d1aff0af-3e9e-4ad2-a9d6-cfed3ffd6a66","name":"Tango Copenhagen Radio","url":"https://tangocopenhagen.stream.laut.fm/tangocopenhagen?t302=2021-01-15_18-47-40&uuid=64db9a91-4a6e-4bc8-ba24-26a2fa7f24d0","homepage":"https://tangocopenhagen.radio/","country":"Denmark","countryCode":"DK","region":"europe","language":"english","tags":[],"codec":"MP3","bitrate":128,"votes":835,"lat":null,"lon":null},{"id":"0d939aa0-cce8-4841-92fe-1a03d36da0d3","name":"Classic Rock Danmark","url":"https://netradio.classicfm.dk/classicrock","homepage":"https://classicrock.dk/station/dk","country":"Denmark","countryCode":"DK","region":"europe","language":"danish","tags":["classic rock","hard rock","progressive rock","punk rock","retro","rock fra dit liv!"],"codec":"MP3","bitrate":192,"votes":297,"lat":null,"lon":null},{"id":"208c966b-0df4-4939-943f-1ac7bfe9d2ee","name":"Rock FM","url":"https://edge02.cdn.bitflip.ee:8888/rck?_i=5f5ab186","homepage":"https://sky.ee/rockfm","country":"Estonia","countryCode":"EE","region":"europe","language":"","tags":["rock"],"codec":"MP3","bitrate":320,"votes":5275,"lat":59.43348416306439,"lon":24.746429426595572},{"id":"5e498e8c-9025-4b6d-b49a-e0d5ed9285f2","name":"FinEst Radio","url":"https://shoutcast.finestfm.fi/stream/1/:80/;stream","homepage":"https://finestfm.fi/","country":"Estonia","countryCode":"EE","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":192,"votes":1434,"lat":null,"lon":null},{"id":"595687e1-9fa0-49d7-8cb7-d6ed63f6d8b3","name":"Christmas FM Non-stop!","url":"https://xmas-node1.zip.wf/live.aac","homepage":"https://armisa.it/natale","country":"Finland","countryCode":"FI","region":"europe","language":"italian","tags":["advent","canti natalizi","canzoni di natale","carols","chansons de noël","christmas"],"codec":"AAC","bitrate":128,"votes":47613,"lat":66.5039,"lon":25.7294},{"id":"960c6812-0601-11e8-ae97-52543be04c81","name":"Sveriges Radio - SR Sisuradio","url":"https://live1.sr.se/finska-aac-320","homepage":"https://sverigesradio.se/","country":"Finland","countryCode":"FI","region":"europe","language":"finnish,swedish","tags":["finnish","music","news","public radio","sveriges radio"],"codec":"AAC","bitrate":312,"votes":728,"lat":null,"lon":null},{"id":"60ceaabd-4efd-4f47-b961-0dab6f475731","name":"EuroDance 90 radio","url":"https://stream-eurodance90.fr/radio/8000/128.mp3?1627933323","homepage":"https://eurodance90.fr/","country":"France","countryCode":"FR","region":"europe","language":"french","tags":["dancefloor","electronic dance music","eurodance","pop dance","pop music"],"codec":"MP3","bitrate":128,"votes":45314,"lat":null,"lon":null},{"id":"12e68964-5928-4623-b82e-4bf9a4963780","name":"RMC Info Talk Sport","url":"https://audio.bfmtv.com/rmcradio_128.mp3?aw_0_1st.playerId=RMC_audio_web&aggregator=RMC_audio_web","homepage":"https://rmc.bfmtv.com/","country":"France","countryCode":"FR","region":"europe","language":"french","tags":["sports news"],"codec":"MP3","bitrate":128,"votes":7070,"lat":47.27922900257085,"lon":3.1640625000000004},{"id":"01ff6b67-75cc-4d62-b54c-28f7cf7d4a11","name":"რადიო იმედი (Radio Imedi)","url":"https://tv.cdn.xsg.ge/radioimedi/stream01/shoutcast","homepage":"https://www.imedi.ge/","country":"Georgia","countryCode":"GE","region":"europe","language":"georgian","tags":[],"codec":"AAC+","bitrate":134,"votes":1114,"lat":41.76921360764239,"lon":44.776777801008656},{"id":"ef9f7a61-bb7d-43eb-8d66-1504895b5621","name":"რადიო პოზიტივი (Radio Positive)","url":"https://stream.radiojar.com/sr4vzamzfnruv","homepage":"https://www.positive.ge/","country":"Georgia","countryCode":"GE","region":"europe","language":"georgian","tags":[],"codec":"MP3","bitrate":0,"votes":689,"lat":41.722008866332665,"lon":44.80086362853513},{"id":"78012206-1aa1-11e9-a80b-52543be04c81","name":"MANGORADIO","url":"https://mangoradio.stream.laut.fm/mangoradio","homepage":"https://mangoradio.de/","country":"Germany","countryCode":"DE","region":"europe","language":"english,german","tags":["music","variety"],"codec":"MP3","bitrate":128,"votes":833245,"lat":null,"lon":null},{"id":"240d28b9-7858-48d2-a816-9cf8e1875fe8","name":"SWR3","url":"https://liveradio.swr.de/sw282p3/swr3/play.mp3","homepage":"https://swr3.de/","country":"Germany","countryCode":"DE","region":"europe","language":"german","tags":["news","pop","rock"],"codec":"MP3","bitrate":128,"votes":20629,"lat":null,"lon":null},{"id":"a0d83caf-a3c2-489c-af9d-f50c5b8e34c5","name":"GBC Radio Gibraltar","url":"https://sh.uk.audio-stream.com/proxy/gibralta?mp=/stream","homepage":"https://www.gbc.gi/radio","country":"Gibraltar","countryCode":"GI","region":"europe","language":"english","tags":[],"codec":"MP3","bitrate":128,"votes":710,"lat":null,"lon":null},{"id":"a9f842e9-b9aa-4e1b-a7f3-57a287314e21","name":"Radio Gibraltar Plus 100.5","url":"https://s2.myradiostream.com/32910/listen.mp3","homepage":"https://www.gbc.gi/radio/#RadioGibraltarPlusFM","country":"Gibraltar","countryCode":"GI","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":192,"votes":45,"lat":null,"lon":null},{"id":"1e59df64-fe9a-4f40-924b-0659391dbec6","name":"Vanilla Radio Smooth Flavors","url":"https://smooth.vanillaradio.com:8032/live","homepage":"https://www.vanillaradio.com/listen-smooth-flavors/","country":"Greece","countryCode":"GR","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":5917,"lat":null,"lon":null},{"id":"370b93b5-f279-4b19-9b57-29049adffe00","name":"Easy FM 972","url":"https://stream.radiojar.com/cthtwxk5yvduv.mp3","homepage":"https://www.easy972.gr/","country":"Greece","countryCode":"GR","region":"europe","language":"greek","tags":["alternative","alternative rock","pop","pop rock","rock"],"codec":"MP3","bitrate":0,"votes":2481,"lat":null,"lon":null},{"id":"93641447-cd25-435f-bb2e-3c7072336d0d","name":"Riduna-radio.com","url":"https://stream.radio.co/sa70b464db/listen","homepage":"https://www.riduna-radio.com/","country":"Guernsey","countryCode":"GG","region":"europe","language":"","tags":["country","local news","local radio","pop music","rock","smooth"],"codec":"MP3","bitrate":128,"votes":218,"lat":49.716072265334674,"lon":-2.2031074762344365},{"id":"bc910109-8c16-45dd-a337-83b631b51888","name":"Oxygen The 80s Hits","url":"https://oxygenmusic.hu:8443/oxygenthe80shits","homepage":"https://oxygenmusic.hu/","country":"Hungary","countryCode":"HU","region":"europe","language":"","tags":["80's","80s","classic hits"],"codec":"MP3","bitrate":320,"votes":11499,"lat":null,"lon":null},{"id":"98b22cd2-0ec8-4bb1-a5f6-f168de7548b5","name":"Retro Rádió","url":"https://icast.connectmedia.hu/5001/live.mp3","homepage":"http://www.retroradio.hu/","country":"Hungary","countryCode":"HU","region":"europe","language":"hungarian","tags":["pop","rock","retro","80s","90s","2000s"],"codec":"MP3","bitrate":128,"votes":11113,"lat":47.4888558,"lon":19.0335664},{"id":"365a410b-cd82-4410-b351-6f443c3e8c1e","name":"Flashback 60s","url":"https://ice-11.spilarinn.is/60flashback","homepage":"https://www.spilarinn.is/60's%20FlashBack","country":"Iceland","countryCode":"IS","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":0,"votes":124,"lat":null,"lon":null},{"id":"4123d652-36c9-41fd-b780-238cd3717f43","name":"Útvarp Saga","url":"https://stream.utvarpsaga.is/Hljodver","homepage":"https://utvarpsaga.is/","country":"Iceland","countryCode":"IS","region":"europe","language":"icelandic","tags":["news talk","talk & speech","talk radio"],"codec":"MP3","bitrate":192,"votes":115,"lat":64.14003957306845,"lon":-21.90259306150723},{"id":"d0a1da9f-46b3-11e9-aa55-52543be04c81","name":"Today FM","url":"https://stream.audioxi.com/TD","homepage":"https://www.todayfm.com/","country":"Ireland","countryCode":"IE","region":"europe","language":"english","tags":["alternative","pop","rock"],"codec":"MP3","bitrate":128,"votes":2079,"lat":null,"lon":null},{"id":"91868544-2e2e-421d-b1ba-a67ac155d1c3","name":"8radio","url":"https://edge4.audioxi.com/8RADIO","homepage":"https://8radio.com/","country":"Ireland","countryCode":"IE","region":"europe","language":"english","tags":["alternative","alternative rock","indie rock"],"codec":"MP3","bitrate":128,"votes":1124,"lat":null,"lon":null},{"id":"0b3b3d2e-da13-43ca-9063-880174892737","name":"EnergyFM","url":"https://ukwesta.streaming.broadcast.radio/energyfm","homepage":"https://www.energyfm.net/","country":"Isle Of Man","countryCode":"IM","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":256,"votes":77,"lat":54.205930143885446,"lon":-4.564819335937501},{"id":"1cd0cfad-6dcf-4491-b9ec-d695ae763926","name":"Isle of Man Free Radio","url":"https://play.radioking.io/ian-byrne","homepage":"https://sites.google.com/view/isleofmanfreeradio/home","country":"Isle Of Man","countryCode":"IM","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":28,"lat":null,"lon":null},{"id":"b1201e74-2979-44d8-866e-02f74347a8d0","name":"Radio Armisa","url":"https://onair.armisa.it/listen/armisa/radio.mp3","homepage":"https://armisa.it/","country":"Italy","countryCode":"IT","region":"europe","language":"english,italian","tags":["anni 80","anni 90","balera","dance","folk","italiana"],"codec":"MP3","bitrate":0,"votes":44168,"lat":46.332278,"lon":10.235862},{"id":"f428a295-760d-11ea-b1cf-52543be04c81","name":"ITALIA Italia 70","url":"https://icy.unitedradio.it/um020.mp3","homepage":"http://www.unitedmusic.it/","country":"Italy","countryCode":"IT","region":"europe","language":"italian","tags":["70s","italian","mediaset"],"codec":"MP3","bitrate":128,"votes":6233,"lat":null,"lon":null},{"id":"42280119-54e3-48d4-ab57-05f766075827","name":"Channel 103","url":"https://n02-eu.rcs.revma.com/1b7wddebanzuv?rj-ttl=5&rj-tok=AAABnuSkRnsAKAPV9xwJDgAhEA&rp_source=1&___cb=931531437397347","homepage":"https://www.channel103.com/","country":"Jersey","countryCode":"JE","region":"europe","language":"british english","tags":["hits","local","pop"],"codec":"MP3","bitrate":0,"votes":8,"lat":49.19516658452546,"lon":-2.1147149798487064},{"id":"781ab069-19e6-49dc-b676-d600051fb442","name":"Soleil Radio","url":"https://stream.rcs.revma.com/sa3ccwa9yy8uv?rp_source=1&=&&___cb=396383825633501","homepage":"https://www.soleilradio.com/","country":"Jersey","countryCode":"JE","region":"europe","language":"british english","tags":["hits","pop music"],"codec":"MP3","bitrate":0,"votes":7,"lat":49.185922250841394,"lon":-2.1086743347935255},{"id":"7a9f9737-0270-4b28-a681-5cb422325f45","name":"Radio Plus","url":"https://cast2.my-control-panel.com/proxy/radiopl1/stream","homepage":"https://www.radioplus.fm/","country":"Kosovo","countryCode":"XK","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":181,"lat":null,"lon":null},{"id":"b7f2d67d-36b8-4fac-ae4e-5e0bf71b0e87","name":"Glam Radio","url":"https://stream.glamradio.fm:8443/glamradio","homepage":"https://glamradio.fm/","country":"Kosovo","countryCode":"XK","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":192,"votes":97,"lat":null,"lon":null},{"id":"962cea00-0601-11e8-ae97-52543be04c81","name":"Ретро FM Рига (Retro FM)","url":"https://live.retrofm.lv/retrofmlatvia","homepage":"http://retrofm.lv/","country":"Latvia","countryCode":"LV","region":"europe","language":"russian","tags":["classic hits","hits"],"codec":"AAC+","bitrate":96,"votes":5039,"lat":null,"lon":null},{"id":"4746a29f-2beb-499a-af1d-ec5391d31632","name":"Авторадио Латвия","url":"https://live.relaxfm.lv/03","homepage":"http://avtoradio.lv/","country":"Latvia","countryCode":"LV","region":"europe","language":"russian","tags":["pop"],"codec":"AAC","bitrate":96,"votes":2139,"lat":null,"lon":null},{"id":"0e837c0b-7b98-4e5c-b4e4-27b8b12c506d","name":"Radio Vaterland","url":"https://radiostream.radiobutler.com/7e9d5eb6-9249-4c7a-9f1c-6d4b9c7a48a8","homepage":"https://www.vaterland.li/","country":"Liechtenstein","countryCode":"LI","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":0,"votes":30,"lat":47.132648150913866,"lon":9.52300661804579},{"id":"a9a560b7-8b3e-4370-8ca6-34b57baab04f","name":"Radio 2Go","url":"https://stream.radio2go.li/","homepage":"https://www.radio2go.li/","country":"Liechtenstein","countryCode":"LI","region":"europe","language":"","tags":["eclectic programming"],"codec":"AAC","bitrate":0,"votes":3,"lat":null,"lon":null},{"id":"311716b6-a375-4342-81da-3ae2c6fca8ad","name":"RELAX FM Lietuva","url":"https://stream1.relaxfm.lt/relaxfm128.mp3","homepage":"https://relaxfm.lt/","country":"Lithuania","countryCode":"LT","region":"europe","language":"lithuanian","tags":["lithuania","pop"],"codec":"MP3","bitrate":128,"votes":4534,"lat":null,"lon":null},{"id":"38129622-6899-11ea-9d09-52543be04c81","name":"Easy FM","url":"https://netradio.ziniur.lt/easyfm.mp3","homepage":"https://www.ziniuradijas.lt/easy-fm/","country":"Lithuania","countryCode":"LT","region":"europe","language":"english,lithuanian","tags":["classic rock","jazz","lounge","smooth jazz"],"codec":"MP3","bitrate":256,"votes":3488,"lat":null,"lon":null},{"id":"971f6221-4fee-11e9-a4d7-52543be04c81","name":"Free Radio Luxembourg FRL","url":"https://www.radioking.com/play/rfm-luxembourg/137599","homepage":"https://www.radioking.com/play/rfm-luxembourg/137599","country":"Luxembourg","countryCode":"LU","region":"europe","language":"luxembourgish","tags":["pop","rock"],"codec":"MP3","bitrate":320,"votes":452,"lat":null,"lon":null},{"id":"80f07344-504e-48dd-8775-ab60c4a82068","name":"Radio 100komma7","url":"https://stream.100komma7.lu/100komma7/live/mp3/128/stream.mp3","homepage":"https://100komma7.lu/","country":"Luxembourg","countryCode":"LU","region":"europe","language":"french,luxembourgish","tags":[],"codec":"MP3","bitrate":128,"votes":151,"lat":49.622130114339306,"lon":6.15212380886078},{"id":"bc95a0d2-666d-400d-9d9b-bba9f50277b3","name":"Calypso Radio","url":"https://s4.radio.co/sf3aa4c25a/listen","homepage":"https://www.calypsomalta.com/","country":"Malta","countryCode":"MT","region":"europe","language":"maltese","tags":["music","talk"],"codec":"AAC","bitrate":192,"votes":1449,"lat":null,"lon":null},{"id":"c1346103-8b8f-4960-bea9-5f86708a8ae8","name":"MALTIN BISS","url":"https://s4.voscast.com:8837/default","homepage":"","country":"Malta","countryCode":"MT","region":"europe","language":"","tags":["country"],"codec":"MP3","bitrate":128,"votes":235,"lat":null,"lon":null},{"id":"469a80f5-755e-11e9-af37-52543be04c81","name":"Radio Monte Carlo Italia","url":"https://icy.unitedradio.it/rmcweb005","homepage":"https://www.radiomontecarlo.net/sezioni/478/rmc-italia","country":"Monaco","countryCode":"MC","region":"europe","language":"italian","tags":["italian","italian oldies","italian pop"],"codec":"MP3","bitrate":128,"votes":874,"lat":null,"lon":null},{"id":"6bb794f1-cdae-401b-9094-8fd1c91e9137","name":"Yellow Riviera","url":"https://yellowradio.ice.infomaniak.ch/yellow01.mp3","homepage":"https://yellow.radio/radiochannel/yellow-riviera/","country":"Monaco","countryCode":"MC","region":"europe","language":"french","tags":["deep house","soulfull"],"codec":"MP3","bitrate":128,"votes":30,"lat":43.73286965486682,"lon":7.424563765525819},{"id":"edf8f62c-4d8f-47fa-a220-48ef8f4ab3ee","name":"Radio S1 Crna Gora","url":"https://stream.radios.rs:9008/;","homepage":"https://www.radios.rs/","country":"Montenegro","countryCode":"ME","region":"europe","language":"montenegro","tags":["zabavna"],"codec":"AAC+","bitrate":64,"votes":304,"lat":null,"lon":null},{"id":"40294b7d-0e2e-4f1f-b3f4-a487f57ad5f5","name":"Radio Elmag Pop Rock EX YU","url":"https://radio.elmag.me/poprock.mp3","homepage":"https://www.elmag.me/","country":"Montenegro","countryCode":"ME","region":"europe","language":"montenegro","tags":["pop-rock"],"codec":"MP3","bitrate":128,"votes":248,"lat":null,"lon":null},{"id":"f8c657d3-5221-4e32-96d6-15db1cd1a662","name":"P5 Nonstop Hits (AAC HQ)","url":"https://p5n.p4groupaudio.com/P05AAH","homepage":"https://www.lydenavnorge.no/p5-nonstop-hits","country":"Norway","countryCode":"NO","region":"europe","language":"norwegian","tags":["p4","hits","pop"],"codec":"AAC","bitrate":192,"votes":1147,"lat":61.120930879735546,"lon":10.462401226998631},{"id":"8ea65019-e270-4737-868c-b4fc754cb4f1","name":"P4 Norge (AAC HQ)","url":"https://p4.p4groupaudio.com/P04_AH","homepage":"https://www.p4.no/","country":"Norway","countryCode":"NO","region":"europe","language":"norwegian","tags":["p4","hits","music","pop","news"],"codec":"AAC","bitrate":192,"votes":684,"lat":61.120930879735546,"lon":10.462401226998631},{"id":"d377fdb9-9136-47de-a1f4-6b02a1bc7f72","name":"Radio 357","url":"https://n-11-21.dcs.redcdn.pl/sc/o2/radio357/live/radio357_pr.livx?preroll=0","homepage":"https://radio357.pl/","country":"Poland","countryCode":"PL","region":"europe","language":"polish","tags":["adult contemporary"],"codec":"AAC","bitrate":128,"votes":12216,"lat":null,"lon":null},{"id":"621f9bd0-b91e-414d-b72b-7b8f2374183f","name":"Radio ZET","url":"https://r.dcs.redcdn.pl/sc/o2/Eurozet/live/audio.livx?audio=5","homepage":"","country":"Poland","countryCode":"PL","region":"europe","language":"","tags":["misc"],"codec":"MP3","bitrate":128,"votes":10541,"lat":null,"lon":null},{"id":"856155ee-f434-4a45-9225-391c0e618b8b","name":"RFM","url":"https://23603.live.streamtheworld.com/RFMAAC.aac","homepage":"https://rfm.sapo.pt/","country":"Portugal","countryCode":"PT","region":"europe","language":"portuguese","tags":["64kbps"],"codec":"AAC+","bitrate":64,"votes":12094,"lat":null,"lon":null},{"id":"4694a5fd-c9e9-439d-94c6-c2aeb8f17171","name":"Radio Fado de Coimbra","url":"https://nl.digitalrm.pt:8048/stream","homepage":"https://www.radiofadodecoimbra.pt/","country":"Portugal","countryCode":"PT","region":"europe","language":"portuguese","tags":["fado"],"codec":"MP3","bitrate":128,"votes":1402,"lat":null,"lon":null},{"id":"24075e72-a24c-4baf-a9e2-eaf6c788a4e1","name":"Just Music Radio","url":"https://radiostream.neotel.mk/justmusicradio","homepage":"https://justmusicradio.mk/","country":"Republic Of North Macedonia","countryCode":"MK","region":"europe","language":"english,macedonian","tags":["blues","disco","funk","funky","fusion","jazz"],"codec":"MP3","bitrate":256,"votes":610,"lat":null,"lon":null},{"id":"434f2c63-da2d-4a48-85e9-f7c927122f4d","name":"Metropolis Radio Network","url":"https://eu4.fastcast4u.com/proxy/metradio?mp=/1","homepage":"http://www.metropolisradio.com.mk/","country":"Republic Of North Macedonia","countryCode":"MK","region":"europe","language":"macedonian","tags":["club","electronic","pop","rock"],"codec":"MP3","bitrate":128,"votes":429,"lat":41.99516239662422,"lon":21.43655776977539},{"id":"99ac4423-0307-11ea-bbf2-52543be04c81","name":"Kiss Fm Ro","url":"https://live.kissfm.ro/kissfm.aacp","homepage":"https://www.kissfm.ro/","country":"Romania","countryCode":"RO","region":"europe","language":"romanian","tags":["romanian pop"],"codec":"AAC","bitrate":80,"votes":14130,"lat":null,"lon":null},{"id":"0c7f9b48-f144-413c-a223-4758100d3e19","name":"One FM Dance","url":"https://live.onefm.ro/onefm.aacp","homepage":"https://www.onefm.ro/","country":"Romania","countryCode":"RO","region":"europe","language":"english","tags":[],"codec":"AAC","bitrate":96,"votes":2437,"lat":null,"lon":null},{"id":"c97e2821-9f9e-4ee3-b043-25823e459832","name":"OK radio","url":"https://sslstream.okradio.net/;?type=http&nocache=8804","homepage":"https://www.okradio.net/","country":"Serbia","countryCode":"RS","region":"europe","language":"serbian","tags":[],"codec":"AAC+","bitrate":128,"votes":10928,"lat":null,"lon":null},{"id":"4e2dee09-d692-42b7-aff6-7caced5b14d3","name":"Radio S3 Južni","url":"https://stream.radios.rs:9038/;*.mp3","homepage":"https://www.radios.rs/digitalni-radio/20/juzni","country":"Serbia","countryCode":"RS","region":"europe","language":"serbian","tags":[],"codec":"AAC+","bitrate":32,"votes":5299,"lat":44.38512114194132,"lon":20.769653320312504},{"id":"90ad59d7-68b5-4a49-addd-9498843da6f2","name":"Radio Slovensko","url":"https://icecast.stv.livebox.sk/slovensko_128.mp3","homepage":"https://slovensko.rtvs.sk/","country":"Slovakia","countryCode":"SK","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":1817,"lat":48.15403355097454,"lon":17.11382389068604},{"id":"0ab0056c-6b80-11ea-b1cf-52543be04c81","name":"Pátria Rádió","url":"https://icecast.stv.livebox.sk/patria_128.mp3","homepage":"https://patria.rtvs.sk/","country":"Slovakia","countryCode":"SK","region":"europe","language":"hungarian,slovak","tags":["minority","public radio","talk"],"codec":"MP3","bitrate":128,"votes":1512,"lat":null,"lon":null},{"id":"fd7d0ef0-3227-4215-bfb8-a82ec4fa420a","name":"Radio KRka","url":"https://live.radio.si/Krka","homepage":"https://radiokrka.si/","country":"Slovenia","countryCode":"SI","region":"europe","language":"slovenian,slovenski","tags":["balkan","mix","pop","rock"],"codec":"MP3","bitrate":128,"votes":1647,"lat":45.814383844698945,"lon":15.154566764831545},{"id":"649bf9c2-9a73-45ef-b9a7-7be9bfa256dc","name":"Best FM Ljubljana","url":"https://live.radio.si/BestFM","homepage":"https://bestfm.svet24.si/live/radio.html","country":"Slovenia","countryCode":"SI","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":0,"votes":1495,"lat":null,"lon":null},{"id":"de39fc19-0636-4d05-acbb-2aba2c0d1f7a","name":"LOS40 Classic","url":"https://playerservices.streamtheworld.com/api/livestream-redirect/LOS40_CLASSIC.mp3","homepage":"https://play.los40.com/emisora/los40_classic/","country":"Spain","countryCode":"ES","region":"europe","language":"spanish","tags":["pop rock"],"codec":"MP3","bitrate":128,"votes":9006,"lat":null,"lon":null},{"id":"07dbb40c-f3a8-4f45-925d-c16ef08c7293","name":"Radio Marca Madrid","url":"https://playerservices.streamtheworld.com/api/livestream-redirect/RADIOMARCA_NACIONAL_SC","homepage":"https://www.marca.com/radio.html","country":"Spain","countryCode":"ES","region":"europe","language":"spanish","tags":["sports"],"codec":"MP3","bitrate":128,"votes":6873,"lat":40.419291805837446,"lon":-3.693069219589234},{"id":"960c660b-0601-11e8-ae97-52543be04c81","name":"Sveriges Radio - P1","url":"https://live1.sr.se/p1-aac-320","homepage":"https://sverigesradio.se/","country":"Sweden","countryCode":"SE","region":"europe","language":"swedish","tags":["news","public radio","sveriges radio"],"codec":"AAC","bitrate":312,"votes":3456,"lat":null,"lon":null},{"id":"960c4e01-0601-11e8-ae97-52543be04c81","name":"Sveriges Radio - P3","url":"https://live1.sr.se/p3-aac-320","homepage":"https://sverigesradio.se/","country":"Sweden","countryCode":"SE","region":"europe","language":"swedish","tags":["public radio","sveriges radio","youth"],"codec":"AAC","bitrate":128,"votes":1697,"lat":null,"lon":null},{"id":"32fed468-cfe3-11e9-a861-52543be04c81","name":"80s Forever - We Keep The 80s Alive","url":"https://premium.shoutcastsolutions.com/radio/8050/256.mp3","homepage":"https://www.80sforever.radio/","country":"Switzerland","countryCode":"CH","region":"europe","language":"english","tags":["80s","alternative rock","eighties","gothic","indie","indie pop"],"codec":"MP3","bitrate":256,"votes":2612,"lat":null,"lon":null},{"id":"00c9219e-61be-4972-ba96-cfa083cc9ac2","name":"1.fm Otto's Classical music","url":"https://strm112.1.fm/classical_mobile_aac","homepage":"https://www.1.fm/station/classical","country":"Switzerland","countryCode":"CH","region":"europe","language":"","tags":[],"codec":"MP3","bitrate":256,"votes":1538,"lat":null,"lon":null},{"id":"f2ebe5fe-8d89-4a53-a012-6249f2ad3ada","name":"Norðlýsið","url":"https://liveradio.stream.fo/listen/nordlysid/web","homepage":"https://nordlysid.fo/","country":"The Faroe Islands","countryCode":"FO","region":"europe","language":"faroese","tags":["klaksvík","local radio","nordlysid"],"codec":"MP3","bitrate":128,"votes":17,"lat":62.231334308425666,"lon":-6.597982048988343},{"id":"5e5546ea-e811-4351-bb90-1cef3ed5be71","name":"Radio Vaticana English","url":"https://radio.vaticannews.va/stream-en","homepage":"https://www.vaticannews.va/en.html","country":"The Holy See","countryCode":"VA","region":"europe","language":"english","tags":["catholic","christian","news","talk"],"codec":"MP3","bitrate":128,"votes":752,"lat":41.90341413845876,"lon":12.452917098999023},{"id":"af6f51b1-0ca9-11ea-a87e-52543be04c81","name":"Intense Radio - We love Dance 256K","url":"https://secure.live-streams.nl/main","homepage":"https://www.intenseradio.net/","country":"The Netherlands","countryCode":"NL","region":"europe","language":"belarusian,dutch,english","tags":["clubhouse","dance","electronic","house","melodic","techno"],"codec":"MP3","bitrate":256,"votes":52153,"lat":52.00352,"lon":4.16072},{"id":"d86169ad-3b18-4c84-a330-9dd5b0a0e2a5","name":"Radio Noroc Moldova","url":"https://stream.noroc.tv/radionoroc_aac","homepage":"https://www.radionoroc.md/","country":"The Republic Of Moldova","countryCode":"MD","region":"europe","language":"","tags":[],"codec":"AAC+","bitrate":96,"votes":1592,"lat":null,"lon":null},{"id":"63688c44-e90b-11e8-a471-52543be04c81","name":"РАДИО ВАНЯ","url":"https://icecast-radiovanya.cdnvideo.ru/radiovanya","homepage":"http://www.radiovanya.ru/","country":"The Russian Federation","countryCode":"RU","region":"europe","language":"russian","tags":["pop"],"codec":"AAC+","bitrate":64,"votes":59250,"lat":null,"lon":null},{"id":"c4077677-dc2f-11e9-a8ba-52543be04c81","name":"Heart 80s","url":"https://media-ssl.musicradio.com/Heart80sMP3","homepage":"https://www.heart.co.uk/80s","country":"The United Kingdom Of Great Britain And Northern Ireland","countryCode":"GB","region":"europe","language":"english","tags":["80s","national","pop","public radio","variety"],"codec":"MP3","bitrate":128,"votes":37315,"lat":null,"lon":null},{"id":"1e0dcee9-bfb6-41a4-8356-e8c4540dfcf0","name":"Radyo Şiran","url":"https://live.radyositesihazir.com/8078/stream","homepage":"https://live.radyositesihazir.com/8078/stream","country":"Türkiye","countryCode":"TR","region":"europe","language":"","tags":["folk"],"codec":"MP3","bitrate":128,"votes":14366,"lat":null,"lon":null},{"id":"8fae0da6-d485-4e98-8860-d71720a49dcc","name":"Kiss FM Ukrainian","url":"https://online.kissfm.ua/KissFM_Ukr","homepage":"https://www.kissfm.ua/","country":"Ukraine","countryCode":"UA","region":"europe","language":"ukrainian","tags":["dance"],"codec":"MP3","bitrate":128,"votes":9605,"lat":50.482840660446655,"lon":30.485866806375277},{"id":"f2d01650-b84f-4d85-aa3f-4c085bf211ff","name":"Hits 1 Algérie","url":"https://radio12.pro-fhi.net/listen/whmnrlow/stream","homepage":"https://www.hits1radio.com/","country":"Algeria","countryCode":"DZ","region":"africa","language":"french","tags":["pop","top40"],"codec":"MP3","bitrate":192,"votes":37049,"lat":null,"lon":null},{"id":"50f9adb4-ecf9-4e83-b06d-7a89d5f74b9b","name":"Radio Luanda","url":"https://paineldj5.com.br:20089/stream","homepage":"https://rna.ao/","country":"Angola","countryCode":"AO","region":"africa","language":"","tags":[],"codec":"AAC","bitrate":64,"votes":495,"lat":-8.826883152309717,"lon":13.235435485839846},{"id":"66996f7c-623f-484d-810c-db1ef62241b9","name":"Saint.FM","url":"https://orbit.citrus3.com:8306/stream","homepage":"http://www.saint.fm/","country":"Ascension And Tristan Da Cunha Saint Helena","countryCode":"SH","region":"africa","language":"","tags":["community radio"],"codec":"AAC","bitrate":80,"votes":19,"lat":-15.632955745681755,"lon":-5.822753906250001},{"id":"666d0d87-f0fb-4b3b-8842-9753b817e3fd","name":"Radio Cotonou 94.3","url":"https://stream.zeno.fm/o9bspgm4y78vv","homepage":"https://www.facebook.com/radiocotonou","country":"Benin","countryCode":"BJ","region":"africa","language":"french","tags":["african music","general"],"codec":"MP3","bitrate":128,"votes":847,"lat":null,"lon":null},{"id":"4b55e126-ebed-4530-9616-d65aaba2af50","name":"JazzySoul Radio Nata","url":"https://az13.yesstreaming.net:8360/radio.mp3","homepage":"","country":"Botswana","countryCode":"BW","region":"africa","language":"english,tswana","tags":["africa","botswana","bw"],"codec":"MP3","bitrate":128,"votes":3,"lat":-22.3285,"lon":24.6849},{"id":"a24bae67-6b31-42f0-b2c8-be36149e3b5f","name":"Horizon FM 104.4 Ouagadougou","url":"https://stream.zeno.fm/0945crn4bf9uv","homepage":"https://www.facebook.com/profile.php?id=100027654896551","country":"Burkina Faso","countryCode":"BF","region":"africa","language":"french","tags":["african music"],"codec":"MP3","bitrate":128,"votes":958,"lat":null,"lon":null},{"id":"853e169b-bb5c-44b4-9306-9e959a138ac9","name":"Antenna Web Gitega","url":"https://tinyurl.com/AntennaWebGitega","homepage":"https://tinyurl.com/","country":"Burundi","countryCode":"BI","region":"africa","language":"french,kirundi","tags":["africa","bi","burundi"],"codec":"MP3","bitrate":320,"votes":1,"lat":-3.3731,"lon":29.9189},{"id":"83144f00-2e72-43a8-853e-a3a2f5643413","name":"Caboradio","url":"https://listen.radioking.com/radio/281506/stream/327253","homepage":"https://caboradio.wixsite.com/caboradio","country":"Cabo Verde","countryCode":"CV","region":"africa","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":940,"lat":15.909168583480565,"lon":-23.444824218750004},{"id":"077fa4a5-f45a-4715-af89-b9b5d358efaf","name":"CRTV Poste National","url":"https://10gb1.acangroup.org:8000/postenational","homepage":"https://crtv.cm/radio/poste-nationale","country":"Cameroon","countryCode":"CM","region":"africa","language":"english","tags":["news","talk"],"codec":"AAC","bitrate":0,"votes":26,"lat":null,"lon":null},{"id":"41bcc450-6cce-4c33-bf61-da9fd7dd5b7b","name":"Radio Tchad","url":"https://strhls.streamakaci.tv/str_tchad_radio/str_tchad_radio/icecast.audio?fbclid=IwAR32Ir_eHaV-HSrh46OVT_VeTZt5KoNggoq8qzeSiAeZTJNBKKUtsSNUtcY","homepage":"https://onama.td/","country":"Chad","countryCode":"TD","region":"africa","language":"french","tags":["african music"],"codec":"MP3","bitrate":125,"votes":2684,"lat":null,"lon":null},{"id":"196a749d-d9ce-4961-ba74-d9e416103ee5","name":"Radio Maria Ivory Coast","url":"https://dreamsiteradiocp6.com/proxy/rmcosta?mp=/stream","homepage":"https://www.radiomaria.ci/","country":"Coted Ivoire","countryCode":"CI","region":"africa","language":"","tags":[],"codec":"AAC+","bitrate":128,"votes":599,"lat":null,"lon":null},{"id":"eb79344c-a523-4ce4-9b60-3d444efef214","name":"Antenna Web Gibuti","url":"https://tinyurl.com/AntennaWebGibuti","homepage":"https://tinyurl.com/","country":"Djibouti","countryCode":"DJ","region":"africa","language":"arabic,french","tags":["africa","dj","djibouti"],"codec":"MP3","bitrate":320,"votes":1,"lat":11.8251,"lon":42.5903},{"id":"0b14ae20-92b3-4db7-834f-ee6ba39ad080","name":"إذاعة مشاري العفاسي","url":"https://qurango.net/radio/mishary_alafasi","homepage":"http://www.phantomsw.com/","country":"Egypt","countryCode":"EG","region":"africa","language":"arabic","tags":[],"codec":"MP3","bitrate":128,"votes":11695,"lat":null,"lon":null},{"id":"dd9900b9-2ce3-4231-a0f7-b80f95ee24d8","name":"Eritrean/Ethiopian music","url":"https://linuxfreelancer.com:8443/test.mp3","homepage":"https://linuxfreelancer.com/shoutcast-internet-radio","country":"Eritrea","countryCode":"ER","region":"africa","language":"","tags":[],"codec":"AAC+","bitrate":56,"votes":661,"lat":null,"lon":null},{"id":"b2a0862c-3ca7-44e2-87d3-49b1529e096f","name":"Antenna Web Mbabane","url":"https://tinyurl.com/AntennaWebMbabane","homepage":"https://tinyurl.com/","country":"Eswatini","countryCode":"SZ","region":"africa","language":"english,swazi","tags":["africa","eswatini","sz"],"codec":"MP3","bitrate":320,"votes":0,"lat":-26.5225,"lon":31.4659},{"id":"566306b4-6f54-4ab6-a238-adcef2b645fd","name":"Sheger FM 102.1","url":"https://stream.zenolive.com/y91n1vtbaw5tv","homepage":"https://www.shegerfm.com/","country":"Ethiopia","countryCode":"ET","region":"africa","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":5328,"lat":null,"lon":null},{"id":"c93ef0d0-509f-4fb5-9bc1-3a34ecb2da4f","name":"Antenna Web Libreville","url":"https://tinyurl.com/AntennaWebLibreville","homepage":"https://tinyurl.com/","country":"Gabon","countryCode":"GA","region":"africa","language":"french","tags":["africa","ga","gabon"],"codec":"MP3","bitrate":320,"votes":0,"lat":-0.8037,"lon":11.6094},{"id":"7648efa5-304d-47b1-94e1-be6fd718cbd9","name":"ChinaGhana Fm","url":"https://stream.zeno.fm/3w43axr9mg0uv","homepage":"https://www.chinaghana.com/","country":"Ghana","countryCode":"GH","region":"africa","language":"english","tags":["music"],"codec":"MP3","bitrate":128,"votes":1708,"lat":null,"lon":null},{"id":"a8dd839f-0a3c-475f-8892-696284f0307c","name":"LGF TALK GUINEE","url":"https://stream.zeno.fm/xirmzwnnpintv","homepage":"https://zeno.fm/radio/lgf-talk-guinee/","country":"Guinea","countryCode":"GN","region":"africa","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":29,"lat":null,"lon":null},{"id":"d931f97a-2136-41da-a4c5-7f2d66814bf4","name":"Rádio Voz da Guiné","url":"https://stream-179.surfernetwork.com/iwioelqe6qwtv?zt=eyJhbGciOiJIUzI1NiJ9.eyJzdHJlYW0iOiJpd2lvZWxxZTZxd3R2IiwiaG9zdCI6InN0cmVhbS0xNzkuc3VyZmVybmV0d29yay5jb20iLCJ0bSI6ZmFsc2UsInJ0dGwiOjUsImp0aSI6IlZBM1pWam9hUlktanctLW1HZUJjS3ciLCJpYXQiOjE3OTYxNjczODcsImV4cCI6MTc5NjE2NzQ0N30.MWIFLnOlRx2Cp92hid8ORUvKr1MpY5RA1FKFSM0PKMo","homepage":"https://zeno.fm/radio/radio-voz-da-guine/","country":"Guinea Bissau","countryCode":"GW","region":"africa","language":"portuguese","tags":["african music"],"codec":"MP3","bitrate":128,"votes":1502,"lat":null,"lon":null},{"id":"ac15c045-6f16-4021-b35c-00b265b7201d","name":"Kameme FM","url":"https://kamemefm-atunwadigital.streamguys1.com/kamemefm","homepage":"https://www.mediamax.app/kameme-fm","country":"Kenya","countryCode":"KE","region":"africa","language":"","tags":[],"codec":"AAC","bitrate":128,"votes":2653,"lat":null,"lon":null},{"id":"6d02ff25-d00e-4fab-8ae1-2159e3388b43","name":"Radio Maria Lesotho","url":"https://dreamsiteradiocp5.com/proxy/rmlesotho?mp=/stream","homepage":"https://dreamsiteradioplayer.it/wf/wflesotho/","country":"Lesotho","countryCode":"LS","region":"africa","language":"","tags":[],"codec":"AAC+","bitrate":52,"votes":215,"lat":null,"lon":null},{"id":"31db5186-8ec3-4012-aaf3-448717fec84e","name":"TOP FM LIBERIA","url":"https://ny1.radio.serverroom.net/4485/stream","homepage":"https://topfmliberia.com/","country":"Liberia","countryCode":"LR","region":"africa","language":"english","tags":["news"],"codec":"MP3","bitrate":96,"votes":15,"lat":null,"lon":null},{"id":"e5619870-9002-4b2c-9f0f-a6e6664a40dd","name":"راديو فنون طرابلس - Radio Arts Tripoli","url":"https://stream.zeno.fm/z9wfrdpmgg0uv","homepage":"https://mobile.twitter.com/Tripoliarts/status/1305165236023033856","country":"Libya","countryCode":"LY","region":"africa","language":"arabic","tags":[],"codec":"MP3","bitrate":128,"votes":5102,"lat":null,"lon":null},{"id":"14e39ca9-6bf4-4273-96c2-dd00ee862828","name":"Hopefy Radio MG","url":"https://hopefy.fanantenanahoanao.org/listen/hopefy_radio_mg/radio.mp3","homepage":"https://radio.fanantenanahoanao.org/","country":"Madagascar","countryCode":"MG","region":"africa","language":"malagasy","tags":["christian","gospel","religious"],"codec":"MP3","bitrate":128,"votes":555,"lat":-18.9127823783159,"lon":47.553634643554695},{"id":"01f3b100-ff51-4bab-8588-e5b5d17ad905","name":"ZBS Zodiak FM","url":"https://ice31.securenetsystems.net/0079","homepage":"https://zodiakmalawi.com/live-radio","country":"Malawi","countryCode":"MW","region":"africa","language":"english","tags":["entertainment","local music","news","sport"],"codec":"AAC+","bitrate":32,"votes":11266,"lat":null,"lon":null},{"id":"f63b80ba-b74b-4fd9-83a0-8510de2ed3b3","name":"Radio Malijet","url":"https://stream-157.zeno.fm/yerp85sughwtv?zs=bzqHawb1Rha3gGg97iW8xg","homepage":"https://www.facebook.com/malijetactu/","country":"Mali","countryCode":"ML","region":"africa","language":"bambara,french","tags":["african music"],"codec":"MP3","bitrate":128,"votes":2404,"lat":null,"lon":null},{"id":"0355eefc-53de-49e0-a302-9157c937e249","name":"Radio Mauritanie","url":"https://ec6.yesstreaming.net:2760/stream","homepage":"","country":"Mauritania","countryCode":"MR","region":"africa","language":"arabic,french","tags":["africa","mauritania","mr"],"codec":"MP3","bitrate":64,"votes":1,"lat":21.0079,"lon":-10.9408},{"id":"961a681b-0601-11e8-ae97-52543be04c81","name":"Radio Plus Mauritius","url":"https://stream.radioplus.mu:8000/radio.mp3","homepage":"https://live.radioplus.mu/","country":"Mauritius","countryCode":"MU","region":"africa","language":"english,french,macedonian","tags":["news","music"],"codec":"MP3","bitrate":128,"votes":12248,"lat":-20.172583203502946,"lon":57.500985174432216},{"id":"acb6af8a-c8e3-4bdb-ae7d-ceedab23e4b7","name":"Mayotte La 1ère","url":"https://mayotte.ice.infomaniak.ch/mayotte-128.mp3","homepage":"https://la1ere.francetvinfo.fr/mayotte/","country":"Mayotte","countryCode":"YT","region":"africa","language":"french,shimaoré","tags":["french overseas","public radio"],"codec":"MP3","bitrate":128,"votes":2020,"lat":null,"lon":null},{"id":"b019fb4e-adfd-43a9-a00d-68e086e0b06f","name":"MA:-Hit Radio Maroc","url":"https://stream.zeno.fm/une3a02mb","homepage":"https://stream.zeno.fm/une3a02mb","country":"Morocco","countryCode":"MA","region":"africa","language":"","tags":["classical"],"codec":"MP3","bitrate":128,"votes":7360,"lat":null,"lon":null},{"id":"80a56515-a3d8-4e77-95a0-e88962dc0843","name":"Rádio Moçambique Antena Nacional","url":"https://node.stream-africa.com:8443/AntenaNacional","homepage":"https://www.rm.co.mz/rm.co.mz/","country":"Mozambique","countryCode":"MZ","region":"africa","language":"portuguese","tags":["news"],"codec":"MP3","bitrate":0,"votes":9995,"lat":null,"lon":null},{"id":"274dff6e-7019-4dc4-8b19-ec93c6b8140d","name":"Kosmos 94.1","url":"https://edge.iono.fm/xice/88_high.mp3","homepage":"https://kosmos.com.na/","country":"Namibia","countryCode":"NA","region":"africa","language":"afrikaans,english","tags":["community","entertainment","news","talk"],"codec":"MP3","bitrate":0,"votes":1292,"lat":-22.577369247440284,"lon":17.07491683540866},{"id":"dc3c6b97-8f2d-42ba-94b3-effc96dcb49f","name":"METRO FM LAGOS","url":"https://go.webgateready.com/metrofm/radio.mp3","homepage":"https://go.webgateready.com/metrofm/radio.mp3","country":"Nigeria","countryCode":"NG","region":"africa","language":"english","tags":[],"codec":"MP3","bitrate":64,"votes":2082,"lat":null,"lon":null},{"id":"879907df-654a-4a72-989e-b968ab51e818","name":"Réunion La 1ère","url":"https://reunion.ice.infomaniak.ch/reunion-128.mp3","homepage":"https://la1ere.francetvinfo.fr/reunion/","country":"Reunion","countryCode":"RE","region":"africa","language":"creole,french","tags":["french overseas","public radio"],"codec":"MP3","bitrate":128,"votes":3309,"lat":null,"lon":null},{"id":"d05521ae-0b07-4c1e-ac57-939dc30771f0","name":"Radio Rwanda","url":"https://listen.rba.co.rw:8008/rwanda/","homepage":"https://rba.co.rw/","country":"Rwanda","countryCode":"RW","region":"africa","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":1633,"lat":null,"lon":null},{"id":"4ba828bb-ec19-4285-b46d-1a534cddd8a9","name":"RTS 92.5 RSI","url":"https://10gb1.acangroup.org:8000/rsi","homepage":"https://www.rts.sn/","country":"Senegal","countryCode":"SN","region":"africa","language":"french","tags":[],"codec":"AAC","bitrate":0,"votes":5696,"lat":14.711400429396372,"lon":-17.45597949997248},{"id":"1a62a959-f6d9-470e-b3ff-613318262b19","name":"Offshore Radio","url":"https://live.offshoreradio.net/listen/offshore_radio/radio.mp3","homepage":"https://offshoreradio.net/","country":"Seychelles","countryCode":"SC","region":"africa","language":"english","tags":["classic rock","hard rock","rock","seychelles","soft rock"],"codec":"MP3","bitrate":192,"votes":12,"lat":-4.6191,"lon":55.4513},{"id":"9b21961c-15d9-4897-b168-020285dc02da","name":"FOP Radio","url":"https://stream.fopradios.top/main","homepage":"https://fopradios.top/","country":"Sierra Leone","countryCode":"SL","region":"africa","language":"","tags":["culture","general","gospel music","news","traditional"],"codec":"MP3","bitrate":128,"votes":8,"lat":null,"lon":null},{"id":"56e9c7e6-b4b6-4204-8547-ab41e0ef7495","name":"Idaacadda Subaxnimo VOA","url":"https://av.voanews.com/clips/VSO/2021/04/29/20210429-033000-VSO065-program_48k.mp3","homepage":"","country":"Somalia","countryCode":"SO","region":"africa","language":"","tags":["news"],"codec":"MP3","bitrate":0,"votes":1752,"lat":null,"lon":null},{"id":"4520e100-0609-11ea-afd6-52543be04c81","name":"Kaya FM","url":"https://edge.iono.fm/xice/82_medium.aac","homepage":"https://www.kayafm.co.za/","country":"South Africa","countryCode":"ZA","region":"africa","language":"english","tags":["adult contemporary","regional radio","talk"],"codec":"AAC","bitrate":0,"votes":2960,"lat":null,"lon":null},{"id":"b42f40ed-77fd-4bec-a0a5-e5b5501e2964","name":"96.3 Favour FM Juba","url":"https://us5new.listen2myradio.com:2199/listen.php?port=8106&type=ice&mount=live","homepage":"https://favourfmjuba.org/","country":"South Sudan","countryCode":"SS","region":"africa","language":"","tags":[],"codec":"MP3","bitrate":0,"votes":593,"lat":null,"lon":null},{"id":"85d63c4c-4b6e-4336-91af-f877209ccfd2","name":"Mambokadzi DreamRadio","url":"https://cast3.asurahosting.com/proxy/dreamradio/stream.mp3","homepage":"https://www.mambokadzidreamradio.com/","country":"The Central African Republic","countryCode":"CF","region":"africa","language":"","tags":[],"codec":"MP3","bitrate":192,"votes":208,"lat":null,"lon":null},{"id":"b4358b1d-30f4-4a42-974e-a633e49b25e8","name":"Antenna Web Moroni","url":"https://tinyurl.com/AntennaWebcomore","homepage":"https://tinyurl.com/","country":"The Comoros","countryCode":"KM","region":"africa","language":"arabic,comorian,french","tags":["africa","comoros","km"],"codec":"MP3","bitrate":320,"votes":0,"lat":-11.6455,"lon":43.3333},{"id":"5daaeb19-c32c-4733-aa3e-61e2d8c1c484","name":"Radio Maria Democratic Rep. Congo","url":"https://dreamsiteradiocp2.com/proxy/rmrepdemcongo?mp=/stream","homepage":"https://www.radiomaria.cd/","country":"The Congo","countryCode":"CG","region":"africa","language":"","tags":[],"codec":"AAC+","bitrate":64,"votes":724,"lat":null,"lon":null},{"id":"351eaaf0-2d2a-446b-8288-9f850588ba47","name":"Top Congo FM","url":"https://topcongofm2.ice.infomaniak.ch/topcongofm2-64.mp3","homepage":"http://domain.com/","country":"The Democratic Republic Of The Congo","countryCode":"CD","region":"africa","language":"french","tags":["informations"],"codec":"MP3","bitrate":96,"votes":2314,"lat":null,"lon":null},{"id":"82e7a00e-54ec-45ea-8ae7-8a2b459084c2","name":"sensuelle radio","url":"https://forwardmystream.com/sensuelleradio","homepage":"https://sensuelleradio.com/","country":"The French Southern Territories","countryCode":"TF","region":"africa","language":"french","tags":[],"codec":"MP3","bitrate":320,"votes":88,"lat":-21.27568942887999,"lon":55.52310794591904},{"id":"77286cf4-6e4b-4b05-9e8b-9feb166b6793","name":"Boulundala FM","url":"https://listen.radioking.com/radio/594/stream/2165","homepage":"https://radioking.com/","country":"The Gambia","countryCode":"GM","region":"africa","language":"english","tags":["africa","gambia","gm"],"codec":"MP3","bitrate":128,"votes":2,"lat":13.4432,"lon":-15.3101},{"id":"953b845d-2313-4463-b9ab-9fba530080e0","name":"Muziekknallers","url":"https://server-28.stream-server.nl/stream/RadioHitgolficeCast","homepage":"https://www.muziektop50.nl/?i=1503","country":"The Niger","countryCode":"NE","region":"africa","language":"hollands","tags":["80’s hits","piratenhits","polka"],"codec":"MP3","bitrate":320,"votes":7,"lat":69.16255790810501,"lon":93.28125},{"id":"8d0e2e24-22c4-4544-8eb9-5f9fba1c441d","name":"Dabanga Radio","url":"https://stream.dabangasudan.org/","homepage":"https://www.dabangasudan.org/en","country":"The Sudan","countryCode":"SD","region":"africa","language":"","tags":[],"codec":"MP3","bitrate":192,"votes":858,"lat":null,"lon":null},{"id":"257d9018-727c-4253-af99-639879e4d99c","name":"Radio Victoire 96.3 Lomé","url":"https://stream.zeno.fm/vkhv6gl43g5tv","homepage":"https://victoirefm.com/","country":"Togo","countryCode":"TG","region":"africa","language":"french","tags":["music"],"codec":"MP3","bitrate":96,"votes":2592,"lat":null,"lon":null},{"id":"064734c4-5ca8-4b17-b1ad-587e1c2896d6","name":"Mosaique FM Tarab","url":"https://radio.mosaiquefm.net/mosatarab","homepage":"http://mosaiquefm.net/","country":"Tunisia","countryCode":"TN","region":"africa","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":11435,"lat":null,"lon":null},{"id":"b455fce7-a75a-4ea4-b08b-ea5e6444392d","name":"Uganda DJs","url":"https://stream.zeno.fm/muzrp86994zuv","homepage":"http://ugandadjs.com/","country":"Uganda","countryCode":"UG","region":"africa","language":"english","tags":["hiphop","rnb","rumba","soul"],"codec":"MP3","bitrate":128,"votes":6160,"lat":null,"lon":null},{"id":"6127891e-b89d-4424-9e3f-7723b875465e","name":"East Africa Radio FM","url":"https://eatv.radioca.st/stream","homepage":"https://www.eastafricaradio.com/","country":"United Republic Of Tanzania","countryCode":"TZ","region":"africa","language":"swahili","tags":["african music","pop","soccer","sport","talk"],"codec":"MP3","bitrate":64,"votes":4917,"lat":null,"lon":null},{"id":"b6f297bb-0291-4635-a139-79e76c26e10c","name":"One Love Radio","url":"https://usa11.fastcast4u.com/proxy/thidhzuy?mp=/1&1745660099290","homepage":"https://onelovezambia.com/","country":"Zambia","countryCode":"ZM","region":"africa","language":"","tags":[],"codec":"MP3","bitrate":80,"votes":242,"lat":null,"lon":null},{"id":"7ebca806-72d8-41e1-9510-92cb1791c062","name":"Star FM 89.7","url":"https://edge.iono.fm/xice/159_medium.aac","homepage":"https://www.starfm.co.zw/#&panel1-9","country":"Zimbabwe","countryCode":"ZW","region":"africa","language":"","tags":[],"codec":"AAC","bitrate":0,"votes":1781,"lat":null,"lon":null},{"id":"0857be2a-4c33-4f86-910c-0b97e2c83a65","name":".beautiful recitation","url":"https://qurango.net/radio/salma","homepage":"","country":"Bahrain","countryCode":"BH","region":"middleeast","language":"","tags":["classical"],"codec":"MP3","bitrate":128,"votes":581,"lat":null,"lon":null},{"id":"bc1e8eb3-a94e-48d7-892a-e790a1599b60","name":"SumerFm Iraq","url":"https://l3.itworkscdn.net/itwaudio/9012/stream","homepage":"https://www.alsumaria.tv/SumerFm","country":"Iraq","countryCode":"IQ","region":"middleeast","language":"arabic","tags":["arabic music","iraq","iraq radio","music","sumer","sumerfm"],"codec":"MP3","bitrate":128,"votes":6008,"lat":33.305273314646655,"lon":44.38600074200708},{"id":"aa408a3b-3d07-415d-8af1-a60b64e07043","name":"Radio Navahang","url":"https://navairan.com/;stream.nsv","homepage":"https://www.navahang.com/","country":"Islamic Republic Of Iran","countryCode":"IR","region":"middleeast","language":"persian","tags":["middle eastern music","pop"],"codec":"MP3","bitrate":128,"votes":52262,"lat":null,"lon":null},{"id":"91935dcb-e4fb-49fc-81d9-8b8f8e2549d5","name":"Radio 103FM","url":"https://cdn.cybercdn.live/103FM/Live/icecast.audio","homepage":"https://103fm.maariv.co.il/","country":"Israel","countryCode":"IL","region":"middleeast","language":"","tags":[],"codec":"MP3","bitrate":0,"votes":4003,"lat":null,"lon":null},{"id":"d04217b3-11be-4f7e-b6d7-8e238ca27efa","name":"Mazaj FM","url":"https://mazajfm.ice.infomaniak.ch/mazajfm-192.mp3","homepage":"http://www.mazaj.fm/","country":"Jordan","countryCode":"JO","region":"middleeast","language":"","tags":[],"codec":"MP3","bitrate":192,"votes":940,"lat":null,"lon":null},{"id":"0d468016-910f-497f-b75e-26aed21086e9","name":"Quran Radio راديو القرآن - Abdulbasit Abdulsamad - عبدالباسط عبدالصمد","url":"https://radio.mp3islam.com/listen/abdulbasit/radio.mp3","homepage":"https://mp3islam.com/","country":"Kuwait","countryCode":"KW","region":"middleeast","language":"arabic,العربية,عربي","tags":["islam","quran","recitation","religion"],"codec":"AAC","bitrate":64,"votes":2698,"lat":29.35036940428836,"lon":47.9657506942749},{"id":"368ef657-f8b5-47ce-b578-337e401cc744","name":"Voice of Lebanon (Sawtlebnan) Radio","url":"https://l3.itworkscdn.net/itwaudio/9054/stream","homepage":"https://www.vdl.me/","country":"Lebanon","countryCode":"LB","region":"middleeast","language":"arabic","tags":[],"codec":"MP3","bitrate":128,"votes":9604,"lat":null,"lon":null},{"id":"26eb1c40-f314-4976-8969-a70d1fcce1fc","name":"Hala FM","url":"https://listen-halafm.sharp-stream.com/halafmlow.mp3","homepage":"https://halafm.com/","country":"Oman","countryCode":"OM","region":"middleeast","language":"arabic","tags":["arabic","arabic music","arabic songs","muscat"],"codec":"MP3","bitrate":64,"votes":537,"lat":null,"lon":null},{"id":"98688060-6cbe-4f73-be94-da8d8efc2ead","name":"Al araby","url":"https://l3.itworkscdn.net/alarabyradiolive/alarabyradio_audio/icecast.audio","homepage":"https://www.alaraby.com/","country":"Qatar","countryCode":"QA","region":"middleeast","language":"arabic","tags":["news","news talk","world news"],"codec":"AAC+","bitrate":56,"votes":2331,"lat":25.387707746417775,"lon":51.52176439762116},{"id":"f483fc26-d6c7-4d16-8b81-03e4e8683643","name":"AlifAlif FM","url":"https://alifalifjobs.com/radio/8000/AlifAlifLive.mp3","homepage":"https://www.alifaliffm.com/","country":"Saudi Arabia","countryCode":"SA","region":"middleeast","language":"arabic","tags":[],"codec":"MP3","bitrate":128,"votes":3871,"lat":null,"lon":null},{"id":"1ae97ee7-9cff-4f46-b27f-0c299d8e64d7","name":"CAMP Radio","url":"https://listen.camp:9000/campradio.ogg","homepage":"https://listen.camp/","country":"State Of Palestine","countryCode":"PS","region":"middleeast","language":"","tags":[],"codec":"OGG","bitrate":0,"votes":264,"lat":null,"lon":null},{"id":"24ed48da-4715-4bf9-b3fe-e14f8697cdb8","name":"Sham FM","url":"https://radioshamfm.grtvstream.com:8400/;","homepage":"https://sham.fm/ar/index.html","country":"Syrian Arab Republic","countryCode":"SY","region":"middleeast","language":"arabic","tags":[],"codec":"MP3","bitrate":128,"votes":3444,"lat":null,"lon":null},{"id":"f41fc2e8-94ef-4c9e-b799-97b90c99e85a","name":"Exclusively Iron Maiden","url":"https://streaming.exclusive.radio/er/ironmaiden/icecast.audio","homepage":"https://exclusive.radio/","country":"The United Arab Emirates","countryCode":"AE","region":"middleeast","language":"english","tags":["heavy metal","iron maiden"],"codec":"MP3","bitrate":128,"votes":7334,"lat":null,"lon":null},{"id":"ad7f5a16-d660-4587-ba38-871e89419e2a","name":"Sana’a Radio راديو صنعاء","url":"https://dc5.serverse.com/proxy/pbmhbvxs/stream","homepage":"http://www.sanaaradio.net/Programs.aspx","country":"Yemen","countryCode":"YE","region":"middleeast","language":"arabic","tags":[],"codec":"MP3","bitrate":96,"votes":30268,"lat":null,"lon":null},{"id":"bae2c91c-f529-4d05-b8ed-d82c5c791c4d","name":"RADIO NORA OLDIES","url":"https://streams.norawebstreams.de/nora-oldies/mp3-192/homepage/?mode=preroll&aw_0_req.gdpr=true&aw_0_1st.kuid=vhyh95oqv&aw_0_1st.ksg=[%22tsrazhtr3%22,%22tow60dxfp%22,%22s7lqc5jxe%22,%22upxsvbudn%22,%22uphudti45%22,%22tz4swml9u%22,%22s697d7eir%22,%22s7ljhri17%22,%22s7lo2do21%22,%22s7lqvksor%22,%22s7ltd00sq%22,%22s7lul8vls%22,%22s7lvpn712%22,%22s7lwsqck7%22,%22s78nn0wkd%22,%22s71hrmzou%22,%22s8cm9eyzj%22,%22s8siicaeb%22,%22takaaes6u%22,%22ti505y9ml%22,%22tan9djjrm%22,%22ti54veycf%22,%22tow80eky2%22,%22uchw4pz1v%22]&listenerid=05ee3bdeb60ce97b7b5a8d8261306b0b&awparams=companionAds%3Atrue","homepage":"","country":"Afghanistan","countryCode":"AF","region":"asiapacific","language":"","tags":["classical"],"codec":"MP3","bitrate":0,"votes":1373,"lat":null,"lon":null},{"id":"3250a8a8-8697-4aa7-9710-ea1141e846bd","name":"National Public Radio","url":"https://npr-ice.streamguys1.com/live.mp3","homepage":"","country":"American Samoa","countryCode":"AS","region":"asiapacific","language":"","tags":["classical"],"codec":"MP3","bitrate":96,"votes":1132,"lat":null,"lon":null},{"id":"7adf48b1-93a1-44d7-a0a0-97863b1fd692","name":"Gachi Station #1","url":"https://stream.zeno.fm/y513614qvzzuv","homepage":"https://felixfester.neocities.org/","country":"Antarctica","countryCode":"AQ","region":"asiapacific","language":"chinese,english,russian,ukrainian","tags":["chinese","gachibass","gachimuchi","gachiremix","jazz","meme music"],"codec":"MP3","bitrate":128,"votes":246,"lat":null,"lon":null},{"id":"3af3be8d-da3e-4051-a604-d5958f410732","name":"The Prog Rock Machine","url":"https://theproganrockmachine.out.airtime.pro/theproganrockmachine_b","homepage":"https://progrockmachine.com/","country":"Australia","countryCode":"AU","region":"asiapacific","language":"","tags":["progressive rock"],"codec":"MP3","bitrate":64,"votes":3920,"lat":null,"lon":null},{"id":"4d01c3fb-75d8-11ea-b1cf-52543be04c81","name":"A2Z RADIO","url":"https://listen.radioking.com/radio/1743/stream/125","homepage":"https://www.liveonlineradio.net/bangla/a2z-radio.htm","country":"Bangladesh","countryCode":"BD","region":"asiapacific","language":"bengali","tags":[],"codec":"MP3","bitrate":128,"votes":10025,"lat":null,"lon":null},{"id":"4a1caf35-e380-4b0d-8a7b-43c46958cfe5","name":"Bhutan Broadcasting Service","url":"https://radio.bbs.bt/dz-ch","homepage":"https://www.bbs.bt/","country":"Bhutan","countryCode":"BT","region":"asiapacific","language":"english","tags":[],"codec":"MP3","bitrate":128,"votes":16,"lat":null,"lon":null},{"id":"d7d7d761-c2ef-4f79-850e-f9bdf69cd867","name":"Підсунути свиню","url":"https://stream.zenolive.com/u5enyd4c28quv","homepage":"http://www.homeis.com/","country":"British Indian Ocean Territory","countryCode":"IO","region":"asiapacific","language":"english,spanish","tags":[],"codec":"MP3","bitrate":128,"votes":249,"lat":null,"lon":null},{"id":"77c74fc0-db97-4cef-a117-c7353bbc7b11","name":"Kristal FM","url":"https://play.thestreamtech.com:7038/","homepage":"https://www.kristal.fm/","country":"Brunei Darussalam","countryCode":"BN","region":"asiapacific","language":"","tags":[],"codec":"AAC+","bitrate":64,"votes":494,"lat":null,"lon":null},{"id":"5bfc4b1a-def1-44ab-8d6d-e7c63820f781","name":"Pop Radio 21","url":"https://listen.radioking.com/radio/318317/stream/365846","homepage":"","country":"Cambodia","countryCode":"KH","region":"asiapacific","language":"khmer","tags":["asian","folk","khmer","phnom penh","pop"],"codec":"MP3","bitrate":128,"votes":97,"lat":11.5564,"lon":104.9282},{"id":"24711f7f-8ff5-4141-8e0f-ab17f3da1b89","name":"怀集音乐之声","url":"https://lhttp.qingting.fm/live/4804/64k.mp3","homepage":"http://www.hj0758.cn/","country":"China","countryCode":"CN","region":"asiapacific","language":"chinese","tags":["music"],"codec":"MP3","bitrate":0,"votes":10918,"lat":null,"lon":null},{"id":"8ea6b615-9988-4bef-86c0-761127be6ba0","name":"Navidad Grupera","url":"https://radioforte.com/8006/stream","homepage":"https://radioforte.com/8006/stream","country":"Christmas Island","countryCode":"CX","region":"asiapacific","language":"español mexico","tags":["música navideña"],"codec":"MP3","bitrate":128,"votes":33,"lat":null,"lon":null},{"id":"1fab5b71-4287-451d-83d6-8ebc2b9634cb","name":"FM 96","url":"https://n03-us2.rcs.revma.com/q8txpfyyay3vv?rj-ttl=5&rj-tok=AAABoYdWCpMAnffnvaD4Mp_VUw","homepage":"https://www.fm96.com.fj/","country":"Fiji","countryCode":"FJ","region":"asiapacific","language":"english,fijian,fijian hindi","tags":["culture","variety"],"codec":"MP3","bitrate":0,"votes":6,"lat":null,"lon":null},{"id":"c06d6586-9fa8-49cf-9731-7c582430a588","name":"Hiti FM","url":"https://n01.radiojar.com/u0yz7p0mb.mp3","homepage":"https://hiti-fm.com/","country":"French Polynesia","countryCode":"PF","region":"asiapacific","language":"english,french","tags":["pop music"],"codec":"MP3","bitrate":0,"votes":1047,"lat":-17.6460802119512,"lon":-149.48547363281253},{"id":"6a759ad8-330e-11e9-8f31-52543be04c81","name":"KUSG","url":"https://ice10.securenetsystems.net/KUSG","homepage":"http://thepoint.gu/","country":"Guam","countryCode":"GU","region":"asiapacific","language":"english","tags":["news","talk"],"codec":"AAC","bitrate":32,"votes":368,"lat":null,"lon":null},{"id":"67238017-50b9-444b-8f6c-ae17d008f5e4","name":"Fing Radio","url":"https://bluesfan.stream.laut.fm/bluesfan?t302=2020-11-06_13-46-59&uuid=28a2f040-51e1-44fe-899f-3519cbd5d4e9","homepage":"https://onlineradiobox.com/","country":"Hong Kong","countryCode":"HK","region":"asiapacific","language":"","tags":["news","pop","talk"],"codec":"MP3","bitrate":128,"votes":1034,"lat":null,"lon":null},{"id":"e928bf7b-7de2-4447-87ec-369d1be1b9f5","name":"Bollywood Gaane Purane","url":"https://stream.zeno.fm/6n6ewddtad0uv","homepage":"https://gaanepurane.my-free.website/","country":"India","countryCode":"IN","region":"asiapacific","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":43939,"lat":null,"lon":null},{"id":"c3d1e054-d320-47e1-9998-512bf9f90d4f","name":"RRI Pro 3 KBRN","url":"https://stream-node0.rri.co.id/streaming/14/9014/kbrn.mp3","homepage":"https://rri.co.id/","country":"Indonesia","countryCode":"ID","region":"asiapacific","language":"bahasa indonesia,indonesian","tags":["music","national","network","news and talk"],"codec":"AAC+","bitrate":128,"votes":4241,"lat":null,"lon":null},{"id":"248a7684-7e28-4912-9812-efefc2bba2e1","name":"Gensokyo Radio","url":"https://stream.gensokyoradio.net/3","homepage":"https://gensokyoradio.net/","country":"Japan","countryCode":"JP","region":"asiapacific","language":"english","tags":["anime","touhou"],"codec":"MP3","bitrate":256,"votes":2451,"lat":null,"lon":null},{"id":"2c21d6a9-8cf2-4d26-a4bb-712352e918db","name":"Russian Dance Radio","url":"https://lux-radio.com:8015/stream","homepage":"","country":"Kazakhstan","countryCode":"KZ","region":"asiapacific","language":"","tags":["electronic"],"codec":"MP3","bitrate":128,"votes":4232,"lat":null,"lon":null},{"id":"a4335dd7-4b89-449d-ba05-8d4ca9df4a98","name":"Radio Kiribati 1440 kHz","url":"https://streamer5.rightclickitservices.com:19790/stream","homepage":"https://en.wikipedia.org/wiki/Radio_Kiribati","country":"Kiribati","countryCode":"KI","region":"asiapacific","language":"","tags":["music","news"],"codec":"MP3","bitrate":32,"votes":36,"lat":null,"lon":null},{"id":"4fea1367-c881-4e25-b50b-64591ba7b1b8","name":"Coldstar Radio (low quality)","url":"https://ice.coldstar.online/low.mp3","homepage":"https://coldstar.online/","country":"Kyrgyzstan","countryCode":"KG","region":"asiapacific","language":"english,russian","tags":["deep","house","progressive","techno","trance"],"codec":"MP3","bitrate":0,"votes":1159,"lat":42.8746,"lon":74.5698},{"id":"5a7a719f-ed6b-46fc-a25e-b16d5d373b25","name":"CityFM Macau - 90.5 FM","url":"https://lhttp.qtfm.cn/live/20500153/64k.mp3","homepage":"https://m.qtfm.cn/","country":"Macao","countryCode":"MO","region":"asiapacific","language":"chinese,portuguese","tags":["internet radio","music"],"codec":"MP3","bitrate":0,"votes":128,"lat":null,"lon":null},{"id":"7c3927d0-f5c2-4295-82d9-3db0f54fe219","name":"Slow Rock 90'","url":"https://stream.zeno.fm/hiut6cwfoneuv","homepage":"https://zeno.fm/","country":"Malaysia","countryCode":"MY","region":"asiapacific","language":"malay","tags":["90's","classic rock","general","rock","slow rock"],"codec":"MP3","bitrate":128,"votes":5378,"lat":null,"lon":null},{"id":"d22c25aa-3e35-40d3-8f0b-71aa137c3394","name":"Dhivehi FM","url":"https://radio.psm.mv/fmair","homepage":"https://psmnews.mv/stream/radio-dhivehi-fm","country":"Maldives","countryCode":"MV","region":"asiapacific","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":72,"lat":4.174263155811882,"lon":73.5108842804422},{"id":"78ea6284-d457-439a-b133-f35a444d895b","name":"Гэр бүлийн радио 104.5","url":"https://c2.radioboss.fm/stream/394","homepage":"https://1045.mn/","country":"Mongolia","countryCode":"MN","region":"asiapacific","language":"mongolian","tags":["christian","community","culture"],"codec":"MP3","bitrate":128,"votes":171,"lat":null,"lon":null},{"id":"bb5714c1-ca84-46fe-8a2d-c784738eb5fc","name":"MandalayFM","url":"https://edge.mixlr.com/channel/nmtev","homepage":"https://raddio.net/","country":"Myanmar","countryCode":"MM","region":"asiapacific","language":"burmese","tags":[],"codec":"MP3","bitrate":0,"votes":4757,"lat":null,"lon":null},{"id":"22af79c8-294b-49b1-9d76-16ea8103a216","name":"Antenna Web Nauru","url":"https://tinyurl.com/Antenna-Web-Nauru","homepage":"https://tinyurl.com/","country":"Nauru","countryCode":"NR","region":"asiapacific","language":"english,nauruan","tags":["nauru","nr","oceania"],"codec":"MP3","bitrate":320,"votes":0,"lat":-0.5228,"lon":166.9315},{"id":"9620e2a3-0601-11e8-ae97-52543be04c81","name":"Kalika FM 95.2 FM","url":"https://streaming.softnep.net:10828/stream","homepage":"http://www.kalikafm.com.np/","country":"Nepal","countryCode":"NP","region":"asiapacific","language":"nepali","tags":[],"codec":"MP3","bitrate":128,"votes":9726,"lat":null,"lon":null},{"id":"3deff1ed-3854-11e9-9b4e-52543be04c81","name":"Nouvelle-Calédonie La Première","url":"https://nouvelle-caledonie.ice.infomaniak.ch/nouvelle-caledonie-128.mp3","homepage":"http://nouvellecaledonie.la1ere.fr/radio/","country":"New Caledonia","countryCode":"NC","region":"asiapacific","language":"french","tags":["music","talk"],"codec":"MP3","bitrate":128,"votes":661,"lat":null,"lon":null},{"id":"cc9c0708-d100-43cc-a76b-e1fef63d2e43","name":"新西兰中文广播电台 FM90.6 Radio Chinese","url":"https://s26.myradiostream.com:20274/listen.mp3","homepage":"https://fm906.co.nz/","country":"New Zealand","countryCode":"NZ","region":"asiapacific","language":"cantonese,chinese,hakka,hokkien","tags":["chinese","culture","information","lifestyle","music","new zealand"],"codec":"MP3","bitrate":128,"votes":564,"lat":null,"lon":null},{"id":"7a1339a6-c0ef-41b1-9d5b-9fa469ef3463","name":"Radio Pakistan Multan MW","url":"https://whmsonic.radio.gov.pk:8034/stream","homepage":"https://radio.gov.pk/","country":"Pakistan","countryCode":"PK","region":"asiapacific","language":"","tags":[],"codec":"MP3","bitrate":96,"votes":7844,"lat":null,"lon":null},{"id":"51fa8080-c95e-4560-b1ce-5271a63cbaeb","name":"UpBeat Radio","url":"https://live.upbeat.pw/","homepage":"https://upbeatradio.net/v3/UpBeat.Home","country":"Palau","countryCode":"PW","region":"asiapacific","language":"","tags":[],"codec":"MP3","bitrate":192,"votes":8,"lat":null,"lon":null},{"id":"7196a5cc-c53f-422a-ab42-9066bd6d8139","name":"Yumi FM","url":"https://stream.rcs.revma.com/n5vb288kmbpwv","homepage":"https://yumifm.net/","country":"Papua New Guinea","countryCode":"PG","region":"asiapacific","language":"neo-melanesian,pidgin,tok pisin","tags":["pacific island music","reggae"],"codec":"MP3","bitrate":0,"votes":21,"lat":-9.459718349922948,"lon":147.19164894172317},{"id":"42eeff12-0d5b-4e15-b7cb-d212c0f52bdc","name":"Antenna Web Samoa","url":"https://tinyurl.com/Antenna-Web-Apia","homepage":"https://tinyurl.com/","country":"Samoa","countryCode":"WS","region":"asiapacific","language":"english,samoan","tags":["oceania","samoa","ws"],"codec":"MP3","bitrate":320,"votes":0,"lat":-13.759,"lon":-172.1046},{"id":"82102b0e-68e9-411e-87b8-7cae36046096","name":"987FM","url":"https://22393.live.streamtheworld.com/987FM_PREM.aac","homepage":"https://www.melisten.sg/radio/987","country":"Singapore","countryCode":"SG","region":"asiapacific","language":"english","tags":["music","news"],"codec":"AAC+","bitrate":64,"votes":841,"lat":1.2962761196418218,"lon":103.86062622070314},{"id":"6a7c8a21-cb7d-41d2-8c32-99c355e2ac20","name":"SLBC Tamil National Service","url":"https://stream-32.zeno.fm/xekhrn4zetzuv?zs=KXT1gTNYSemcxyslV6-vdA","homepage":"https://radiosindia.com/slbctamil.html","country":"Sri Lanka","countryCode":"LK","region":"asiapacific","language":"","tags":[],"codec":"MP3","bitrate":128,"votes":3673,"lat":null,"lon":null},{"id":"a6c46e5e-c56d-40bc-98b0-a0986e47414d","name":"台北古典廣播","url":"https://stream.zeno.fm/w66d3dp6ynhvv","homepage":"https://zeno.fm/radio/taipei-classical-radio/","country":"Taiwan, Republic Of China","countryCode":"TW","region":"asiapacific","language":"chinese","tags":[],"codec":"MP3","bitrate":128,"votes":675,"lat":null,"lon":null},{"id":"27e6afcb-99be-413c-88fe-fdb6b8bee19e","name":"Kand FM","url":"https://myradio24.org/tamish","homepage":"https://myradio24.org/","country":"Tajikistan","countryCode":"TJ","region":"asiapacific","language":"russian,tajik","tags":["rest-asia","tajikistan","tj"],"codec":"AAC","bitrate":174,"votes":1,"lat":38.861,"lon":71.2761},{"id":"0c1aae6c-8412-464b-91bd-bc06cd396ef9","name":"Cool fahrenheit","url":"https://coolism-web3rd.cdn.byteark.com/stream/1/","homepage":"http://www.coolism.net/","country":"Thailand","countryCode":"TH","region":"asiapacific","language":"thai","tags":[],"codec":"MP3","bitrate":128,"votes":1649,"lat":null,"lon":null},{"id":"da856123-ff2f-4397-ba6c-b149471a1ba9","name":"LA OCHENTERA 91.9 FM","url":"https://tupanel.info:8018/stream","homepage":"https://www.todelarmedellin.com/","country":"The Cocos Keeling Islands","countryCode":"CC","region":"asiapacific","language":"spanish","tags":["1980s","80s","classic hits","hits","music","oldies"],"codec":"AAC+","bitrate":64,"votes":193,"lat":null,"lon":null},{"id":"0a83de69-837b-4a24-8e59-dbe87dc75c9f","name":"Voice of Chongro","url":"https://stream.zeno.fm/oldwnjuma3duv","homepage":"https://sf1buynlarge.wixsite.com/chongronaenara/music","country":"The Democratic Peoples Republic Of Korea","countryCode":"KP","region":"asiapacific","language":"korean","tags":["music"],"codec":"MP3","bitrate":128,"votes":92,"lat":null,"lon":null},{"id":"6f2c8848-d39e-4e07-8a9c-046c2356c5de","name":"Lao National Radio 103.7","url":"https://radio.lnr.org.la/fm103","homepage":"https://lnr.org.la/","country":"The Lao Peoples Democratic Republic","countryCode":"LA","region":"asiapacific","language":"","tags":[],"codec":"MP3","bitrate":96,"votes":195,"lat":null,"lon":null},{"id":"1d623d36-327c-4f45-b532-c83dcd4b3270","name":"Offworld Radio","url":"https://a4.asurahosting.com:7310/radio.mp3","homepage":"https://a4.asurahosting.com:7310/radio.mp3","country":"The Marshall Islands","countryCode":"MH","region":"asiapacific","language":"english","tags":["house","techno"],"codec":"MP3","bitrate":128,"votes":12,"lat":null,"lon":null},{"id":"27993f09-c8ba-4369-9e42-2e4729e8cd45","name":"DYHP 612 RMN Cebu","url":"https://de3.amfmph.com/ssl/rmncebu?mp=%2Fstream","homepage":"http://www.dyhp612.com/","country":"The Philippines","countryCode":"PH","region":"asiapacific","language":"","tags":[],"codec":"MP3","bitrate":64,"votes":5169,"lat":null,"lon":null},{"id":"7a72aa80-3902-4d73-a548-db81ac780240","name":"Big B Radio - Kpop","url":"https://antares.dribbcast.com/proxy/kpop?mp=/s","homepage":"https://bigbradio.net/kpop","country":"The Republic Of Korea","countryCode":"KR","region":"asiapacific","language":"korean","tags":["music","pop"],"codec":"AAC+","bitrate":64,"votes":2729,"lat":null,"lon":null},{"id":"be24f32c-3b6e-4e35-9f52-f72a1d3584ca","name":"Radio Farda","url":"https://stream.radiojar.com/cp13r2cpn3quv","homepage":"https://www.radiofarda.com/","country":"The United States Minor Outlying Islands","countryCode":"UM","region":"asiapacific","language":"","tags":[],"codec":"MP3","bitrate":0,"votes":20882,"lat":22.19249131446977,"lon":46.40625000000001},{"id":"1b452f6a-7b71-48f3-9e46-4b0d03acff25","name":"Kalofiama 'O E 'Amanaki","url":"https://stream.zeno.fm/v4kaet5ab1ntv","homepage":"https://www.facebook.com/kalofiama.o.e.amanaki","country":"Tonga","countryCode":"TO","region":"asiapacific","language":"tonga,tongan","tags":["christian","mrcrosby"],"codec":"MP3","bitrate":128,"votes":13,"lat":-21.1419307,"lon":-175.2182008},{"id":"6e5eaddc-0afa-4e20-817d-3802475d7c07","name":"Uğur Öztürk","url":"https://eu8.fastcast4u.com/proxy/ugur4129?mp=/1","homepage":"https://www.turkuradyo.info/","country":"Turkmenistan","countryCode":"TM","region":"asiapacific","language":"","tags":["greek folk music","türk halk müziği"],"codec":"MP3","bitrate":96,"votes":387,"lat":null,"lon":null},{"id":"7feb6486-b4e9-4f6a-8b7c-2f315c64cf4d","name":"Antenna Web Tuvalu","url":"https://tinyurl.com/Antenna-Web-Tuvalu","homepage":"https://tinyurl.com/","country":"Tuvalu","countryCode":"TV","region":"asiapacific","language":"english,tuvaluan","tags":["oceania","tuvalu","tv"],"codec":"MP3","bitrate":320,"votes":2,"lat":-7.1095,"lon":177.6493},{"id":"8d542c3e-a374-41a0-8daf-b7eb342fba53","name":"Radio O'zbegim Taronasi","url":"https://fm101.uz:9943/fm101_low.aac","homepage":"https://fm101.uz/","country":"Uzbekistan","countryCode":"UZ","region":"asiapacific","language":"uzbek،russian","tags":[],"codec":"AAC+","bitrate":128,"votes":3490,"lat":null,"lon":null},{"id":"c5e9eb71-9b7d-44c0-9cdd-9a1c8a520a26","name":"Paradise 98FM","url":"https://radio.vbtc.vu/paradisefm","homepage":"https://vbtc.vu/radio-2","country":"Vanuatu","countryCode":"VU","region":"asiapacific","language":"bislama,english","tags":["variety"],"codec":"MP3","bitrate":128,"votes":31,"lat":-17.746070780233776,"lon":168.33389282226565},{"id":"3aa9ffce-7476-4e61-93f2-9662ea5d4b93","name":"RFI Tiếng Việt","url":"https://rfienvietnamien64k.ice.infomaniak.ch/rfienvietnamien-64.mp3","homepage":"","country":"Vietnam","countryCode":"VN","region":"asiapacific","language":"","tags":["news"],"codec":"MP3","bitrate":64,"votes":5838,"lat":null,"lon":null},{"id":"af0034da-8e41-478d-8333-803952f9e8ee","name":"Wallis & Futuna 1","url":"https://wallisetfutuna.ice.infomaniak.ch/wallisetfutuna-128.mp3","homepage":"https://la1ere.francetvinfo.fr/wallisfutuna/radio","country":"Wallis And Futuna","countryCode":"WF","region":"asiapacific","language":"","tags":["folk","news"],"codec":"MP3","bitrate":128,"votes":389,"lat":null,"lon":null}],"warnings":[]};

    const REGION_META = [
      { id: 'americas', labelKey: 'regionAmericas', color: '#3ea6ff' },
      { id: 'europe', labelKey: 'regionEurope', color: '#8b8cf8' },
      { id: 'africa', labelKey: 'regionAfrica', color: '#2fbf87' },
      { id: 'middleeast', labelKey: 'regionMiddleEast', color: '#e8a04c' },
      { id: 'asiapacific', labelKey: 'regionAsiaPacific', color: '#e86f92' },
    ];

    // Approximate country centroids for the station's local-time readout when
    // the directory has no coordinate for it (most public entries do not).
    const COUNTRY_LON = {
      US: -98, CA: -106, MX: -102, BR: -47, AR: -58, CO: -74, CL: -71, PE: -75,
      VE: -66, EC: -78, UY: -56, CU: -79,
      GB: 0, DE: 10, FR: 2, IT: 12, ES: -4, NL: 5, PL: 19, SE: 15, NO: 10,
      DK: 10, FI: 25, IE: -8, PT: -8, CH: 8, GR: 22, UA: 31,
      ZA: 24, NG: 8, KE: 37, GH: -1, UG: 32, TZ: 35, ET: 39, SN: -14, MA: -6, EG: 30,
      AE: 54, SA: 45, QA: 51, KW: 48, IL: 35, JO: 36, LB: 35, IR: 53,
      IN: 78, PK: 69, BD: 90, CN: 105, JP: 138, KR: 127, TW: 121, HK: 114,
      SG: 104, MY: 102, ID: 113, TH: 101, VN: 106, PH: 122, AU: 134, NZ: 174,
    };

    const STATUS_META = {
      idle: { labelKey: 'standby', tone: 'idle' },
      connecting: { labelKey: 'tuningIn', tone: 'warn' },
      buffering: { labelKey: 'buffering', tone: 'warn' },
      playing: { labelKey: 'onAir', tone: 'live' },
      paused: { labelKey: 'paused', tone: 'idle' },
      error: { labelKey: 'signalLost', tone: 'error' },
    };

    const EN = {
      panel: 'World radio',
      kicker: 'Global broadcast band',
      bandId: 'Band 01 · World',
      title: 'World radio',
      subtitle: 'Tune across {n} stations in {c} countries. Every stream plays live from its broadcaster.',
      subtitleLoading: 'Reading the global station directory.',
      live: 'Live directory',
      stale: 'Stale',
      saved: 'Saved band',
      offline: 'Offline',
      refreshing: 'Refreshing',
      connectingShort: 'Connecting',
      stationCount: '{n} stations',
      countryCount: '{c} countries',
      updated: 'Updated {time}',
      refresh: 'Refresh the station directory',
      savedBanner: 'The live directory is unreachable. Showing the saved band from {time}.',
      staleBanner: 'The last refresh failed. Showing the directory from {time}.',
      partialBanner: '{n} countries could not be read, so some stations may be missing from the band.',
      retry: 'Try again',
      tunerTitle: 'Tuner',
      virtualBand: 'Virtual band',
      channel: 'CH {n}',
      tuneHint: 'Drag the band or use the arrow keys to tune. Enter starts playback.',
      readingBand: 'Reading the band',
      nowPlaying: 'Now playing',
      standby: 'Standby',
      tuningIn: 'Tuning in',
      buffering: 'Buffering',
      onAir: 'On air',
      paused: 'Paused',
      signalLost: 'Signal lost',
      signalLostBody: 'The stream did not respond. It may be offline right now. Try again or pick another station.',
      directoryUnavailable: 'Directory unavailable',
      noStation: 'No station available',
      noStationBody: 'The station directory could not be loaded.',
      autoplayBlocked: 'The browser blocked playback. Press play to start.',
      skip: 'Skip',
      play: 'Play',
      pause: 'Pause',
      previous: 'Previous station',
      next: 'Next station',
      volume: 'Volume',
      mute: 'Mute',
      unmute: 'Unmute',
      signal: 'Signal',
      format: 'Format',
      localTime: 'Solar time',
      localTimeApprox: 'Solar time approx.',
      localTimeHint: 'Mean solar time at the station location. Civil clocks and daylight saving are not applied.',
      visit: 'Station website',
      unknown: 'Unknown',
      browseTitle: 'The band',
      resultCount: '{n} stations',
      oneResult: '1 station',
      searchPlaceholder: 'Search stations, countries, languages',
      searchLabel: 'Search the band',
      countryFilter: 'Filter by country',
      allCountries: 'All countries ({n})',
      clearSearch: 'Clear search',
      regionFilter: 'Filter by region',
      all: 'All',
      favorites: 'Favorites',
      regionAmericas: 'Americas',
      regionEurope: 'Europe',
      regionAfrica: 'Africa',
      regionMiddleEast: 'Middle East',
      regionAsiaPacific: 'Asia-Pacific',
      stationList: 'Stations on the band',
      loadMore: 'Load more stations',
      loadLimit: 'Showing the first {n}. Use a region, country, or search to narrow the band.',
      emptyFavorites: 'No favorites yet',
      emptyFavoritesBody: 'Star a station to keep it on your dial.',
      emptyResults: 'No stations match',
      emptyResultsBody: 'Try another region, country, or a broader search.',
      clearFilters: 'Clear filters',
      loadingTitle: 'Tuning the band',
      loadingBody: 'Reading the global station directory. This can take a few seconds on the first visit.',
      errorTitle: 'The station directory could not be reached',
      errorBody: 'The station list could not be loaded. Check the connection, then try again.',
      emptyDirectory: 'No stations are available',
      emptyDirectoryBody: 'The directory returned no stations. Try again in a moment.',
      favorite: 'Add to favorites',
      unfavorite: 'Remove from favorites',
      footerSource: 'Station directory by',
      sourceName: 'radio-browser.info',
      footerNote: 'Streams play directly from each broadcaster, so a station may be offline or geo-restricted. Favorites and volume stay in this browser.',
      audioNote: 'Audio plays while this panel is open.',
    };

    /* ---------- helpers ---------- */

    function appBase() {
      const scripts = document.querySelectorAll('script[src*="/plugins/"]');
      for (let index = 0; index < scripts.length; index += 1) {
        const source = scripts[index].src;
        const at = source.indexOf('/plugins/');
        if (at !== -1) return source.slice(0, at + 1);
      }
      return new URL('/', document.location.href).href;
    }

    function readPrefs() {
      try {
        const value = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null');
        return value !== null && typeof value === 'object' && !Array.isArray(value) ? value : {};
      } catch {
        return {};
      }
    }

    function writePrefs(patch) {
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify({ ...readPrefs(), ...patch }));
      } catch {
        // A browser that refuses storage keeps the radio working without persistence.
      }
    }

    function readFavorites() {
      try {
        const value = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
        return Array.isArray(value) ? value.filter(id => typeof id === 'string').slice(0, MAX_FAVORITES) : [];
      } catch {
        return [];
      }
    }

    function writeFavorites(ids) {
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
      } catch {
        // Same as prefs: favorites are a convenience, not a requirement.
      }
    }

    function clamp01(value) {
      const parsed = typeof value === 'number' ? value : Number(value);
      if (!Number.isFinite(parsed)) return 0.7;
      return Math.min(1, Math.max(0, parsed));
    }

    function frequencyAt(index, total) {
      if (total <= 1) return 100;
      return 87.5 + (index / (total - 1)) * 20.5;
    }

    function channelAt(index) {
      return String(index + 1).padStart(3, '0');
    }

    function regionLabel(t, id) {
      const meta = REGION_META.find(region => region.id === id);
      return meta ? t(meta.labelKey) : id;
    }

    const CLOCK = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });
    const STAMP = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    const NUM = new Intl.NumberFormat();
    const REGION_NAMES = typeof Intl.DisplayNames === 'function'
      ? new Intl.DisplayNames(undefined, { type: 'region' })
      : null;

    function countryName(code, fallback) {
      if (REGION_NAMES !== null && typeof code === 'string' && /^[A-Z]{2}$/.test(code)) {
        try {
          const name = REGION_NAMES.of(code);
          if (typeof name === 'string' && name !== code && name !== '') return name;
        } catch {
          // Unknown region codes fall back to the directory's own country text.
        }
      }
      return fallback || code || '—';
    }

    function formatCount(value) {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? NUM.format(parsed) : String(value);
    }

    function clockOf(iso) {
      if (typeof iso !== 'string' && typeof iso !== 'number') return '—';
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return '—';
      const sameDay = date.toDateString() === new Date().toDateString();
      return (sameDay ? CLOCK : STAMP).format(date);
    }

    function stationClock(lon, now) {
      if (typeof lon !== 'number' || !Number.isFinite(lon)) return null;
      const offset = Math.max(-12, Math.min(14, Math.round(lon / 15)));
      const shifted = new Date(now + offset * 3600 * 1000);
      const clock = new Intl.DateTimeFormat(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC',
      }).format(shifted);
      return { clock, offset: 'UTC' + (offset >= 0 ? '+' : '−') + Math.abs(offset) };
    }

    function signalStrength(bitrate) {
      if (!Number.isFinite(bitrate) || bitrate <= 0) return 1;
      if (bitrate >= 192) return 5;
      if (bitrate >= 128) return 4;
      if (bitrate >= 96) return 3;
      if (bitrate >= 64) return 2;
      return 1;
    }

    /* ---------- icons ---------- */

    function PanelIcon({ size, active }) {
      const edge = size || 18;
      return h('svg', {
        width: edge,
        height: edge,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block' },
      },
      h('path', { d: 'M3.4 9.2a12.6 12.6 0 0 1 17.2 0', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', opacity: active ? 1 : 0.7 }),
      h('path', { d: 'M6.6 12.6a7.9 7.9 0 0 1 10.8 0', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', opacity: active ? 1 : 0.7 }),
      h('circle', { cx: 12, cy: 16.4, r: 2.1, fill: 'currentColor' }),
      h('path', { d: 'M12 18.5v2.6', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }));
    }

    function PlayGlyph({ size = 15 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', { d: 'M8 5.4v13.2L19.2 12 8 5.4Z', fill: 'currentColor' }));
    }

    function PauseGlyph({ size = 15 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', { d: 'M7.4 5.2h3.1v13.6H7.4zM13.5 5.2h3.1v13.6h-3.1z', fill: 'currentColor' }));
    }

    function PrevGlyph({ size = 14 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', { d: 'M6.6 5h2.2v14H6.6z', fill: 'currentColor' }),
        h('path', { d: 'M19 5.6v12.8L9.3 12 19 5.6Z', fill: 'currentColor' }));
    }

    function NextGlyph({ size = 14 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', { d: 'M15.2 5h2.2v14h-2.2z', fill: 'currentColor' }),
        h('path', { d: 'M5 5.6v12.8L14.7 12 5 5.6Z', fill: 'currentColor' }));
    }

    function RefreshGlyph({ size = 14, className }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true, className },
        h('path', { d: 'M20 12a8 8 0 1 1-2.34-5.66', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }),
        h('path', { d: 'M20 4.3v4.6h-4.6', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }));
    }

    function VolumeGlyph({ size = 15 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', { d: 'M4 9.4h3.3L12 6v12L7.3 14.6H4z', fill: 'currentColor' }),
        h('path', { d: 'M15.2 9a4.2 4.2 0 0 1 0 6', stroke: 'currentColor', strokeWidth: 1.6, fill: 'none', strokeLinecap: 'round' }),
        h('path', { d: 'M17.8 6.6a7.6 7.6 0 0 1 0 10.8', stroke: 'currentColor', strokeWidth: 1.6, fill: 'none', strokeLinecap: 'round' }));
    }

    function MuteGlyph({ size = 15 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', { d: 'M4 9.4h3.3L12 6v12L7.3 14.6H4z', fill: 'currentColor' }),
        h('path', { d: 'M16 9.6l4.6 4.8M20.6 9.6L16 14.4', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }));
    }

    function StarGlyph({ size = 15, filled }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', {
          d: 'M12 3.5l2.63 5.33 5.88.86-4.25 4.14 1 5.86L12 16.92l-5.26 2.77 1-5.86-4.25-4.14 5.88-.86z',
          fill: filled ? 'currentColor' : 'none',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinejoin: 'round',
        }));
    }

    function SearchGlyph({ size = 14 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
        h('circle', { cx: 10.8, cy: 10.8, r: 6.3, stroke: 'currentColor', strokeWidth: 1.7 }),
        h('path', { d: 'M15.4 15.4L20 20', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }));
    }

    function CloseGlyph({ size = 12 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M6 6l12 12M18 6L6 18', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }));
    }

    function LinkGlyph({ size = 11 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M8 16L16 8M9.5 8H16v6.5', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }));
    }

    function AlertGlyph({ size = 14 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M12 4.2l8.4 15H3.6z', stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round' }),
        h('path', { d: 'M12 9.4v4.6', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }),
        h('circle', { cx: 12, cy: 16.7, r: 0.95, fill: 'currentColor' }));
    }

    function MiniEq({ paused }) {
      return h('span', { className: 'wr-eq-mini' + (paused ? ' is-paused' : ''), 'aria-hidden': true },
        h('span', null), h('span', null), h('span', null));
    }

    function Flag({ code }) {
      const upper = typeof code === 'string' ? code.toUpperCase() : '';
      if (!/^[A-Z]{2}$/.test(upper)) {
        return h('span', { className: 'wr-flag', 'aria-hidden': true }, '🌐');
      }
      const points = [];
      for (const character of upper) points.push(0x1f1e6 + character.charCodeAt(0) - 65);
      return h('span', { className: 'wr-flag', 'aria-hidden': true }, String.fromCodePoint(...points));
    }

    /* ---------- data ---------- */

    function initialDirectory() {
      if (FALLBACK !== null && Array.isArray(FALLBACK.stations) && FALLBACK.stations.length > 0) {
        return { status: 'loading', data: { ...FALLBACK, source: 'saved' }, error: null };
      }
      return { status: 'loading', data: null, error: null };
    }

    function useDirectory() {
      const [state, setState] = useState(initialDirectory);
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
          if (body === null || !Array.isArray(body.stations)) throw new Error('The directory response was not valid');
          if (requestSeq.current !== seq) return;
          setState({ status: 'ready', data: body, error: null });
        } catch (error) {
          if (requestSeq.current !== seq) return;
          const message = error instanceof Error ? error.message : String(error);
          setState(current => {
            if (current.data !== null) return { ...current, status: 'ready', error: message };
            if (FALLBACK !== null && Array.isArray(FALLBACK.stations) && FALLBACK.stations.length > 0) {
              return { status: 'ready', data: { ...FALLBACK, source: 'saved' }, error: message };
            }
            return { status: 'error', data: null, error: message };
          });
        }
      }, []);

      useEffect(() => { void load(false); }, [load]);
      useEffect(() => {
        const timer = window.setInterval(() => { void load(false); }, POLL_MS);
        return () => { window.clearInterval(timer); };
      }, [load]);

      return { ...state, refresh: useCallback(() => { void load(true); }, [load]) };
    }

    /* ---------- band ---------- */

    const BAND_W = 1000;
    const BAND_H = 132;
    const BAND_PAD = 30;

    function Tuner({ stations, selected, onSelect, onTogglePlay, unavailable, t }) {
      const total = stations.length;
      const index = selected === null ? 0 : Math.max(0, stations.findIndex(station => station.id === selected.id));
      const svgRef = useRef(null);
      const draggingRef = useRef(false);

      const xFor = useCallback(i => {
        if (total <= 1) return BAND_W / 2;
        return BAND_PAD + (i / (total - 1)) * (BAND_W - BAND_PAD * 2);
      }, [total]);

      const spacing = (BAND_W - BAND_PAD * 2) / Math.max(1, total - 1);
      // Keep the dial legible: when stations are closer than the tick width,
      // sample the scale instead of drawing an unreadable solid block.
      const tickStride = Math.max(1, Math.ceil(1.8 / spacing));
      const tickPaths = useMemo(() => REGION_META.map(meta => {
        let path = '';
        for (let i = 0; i < total; i += tickStride) {
          if (stations[i].region !== meta.id) continue;
          path += 'M' + xFor(i).toFixed(1) + ' 56V98';
        }
        return { id: meta.id, color: meta.color, path };
      }), [stations, total, xFor, tickStride]);

      const groups = useMemo(() => {
        const found = [];
        let current = null;
        for (let i = 0; i < total; i += 1) {
          const region = stations[i].region;
          if (current === null || current.id !== region) {
            current = { id: region, start: i, end: i };
            found.push(current);
          } else {
            current.end = i;
          }
        }
        return found.map(group => ({
          id: group.id,
          label: regionLabel(t, group.id),
          x: (xFor(group.start) + xFor(group.end)) / 2,
          edge: group.start > 0 ? xFor(group.start) : null,
        }));
      }, [stations, total, xFor, t]);

      const tuneFromEvent = useCallback(event => {
        if (total === 0) return;
        const svg = svgRef.current;
        if (svg === null) return;
        const rect = svg.getBoundingClientRect();
        if (rect.width === 0) return;
        const localX = ((event.clientX - rect.left) / rect.width) * BAND_W;
        const fraction = (localX - BAND_PAD) / (BAND_W - BAND_PAD * 2);
        const nextIndex = Math.max(0, Math.min(total - 1, Math.round(fraction * (total - 1))));
        const station = stations[nextIndex];
        if (station) onSelect(station);
      }, [stations, total, onSelect]);

      const handlePointerDown = event => {
        if (total === 0) return;
        draggingRef.current = true;
        if (typeof event.currentTarget.setPointerCapture === 'function') {
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        tuneFromEvent(event);
      };

      const handlePointerMove = event => {
        if (!draggingRef.current) return;
        event.preventDefault();
        tuneFromEvent(event);
      };

      const handlePointerUp = event => {
        draggingRef.current = false;
        if (typeof event.currentTarget.releasePointerCapture === 'function') {
          try { event.currentTarget.releasePointerCapture(event.pointerId); } catch { /* pointer already released */ }
        }
      };

      const moveBy = useCallback(delta => {
        if (total === 0) return;
        const nextIndex = Math.max(0, Math.min(total - 1, index + delta));
        const station = stations[nextIndex];
        if (station) onSelect(station);
      }, [stations, total, index, onSelect]);

      const handleKeyDown = event => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
          event.preventDefault();
          moveBy(1);
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
          event.preventDefault();
          moveBy(-1);
        } else if (event.key === 'PageUp') {
          event.preventDefault();
          moveBy(10);
        } else if (event.key === 'PageDown') {
          event.preventDefault();
          moveBy(-10);
        } else if (event.key === 'Home') {
          event.preventDefault();
          moveBy(-index);
        } else if (event.key === 'End') {
          event.preventDefault();
          moveBy(total - 1 - index);
        } else if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onTogglePlay();
        }
      };

      const scale = [88, 92, 96, 100, 104, 108];
      const scaleX = value => BAND_PAD + ((value - 87.5) / 20.5) * (BAND_W - BAND_PAD * 2);
      const needleX = xFor(index);
      const frequency = total > 0 ? frequencyAt(index, total).toFixed(2) : '—';
      const selectedPlace = selected === null ? '' : countryName(selected.countryCode, selected.country);

      return h('div', { className: 'wr-tuner-body' },
        h('div', { className: 'wr-tuner-head' },
          h('span', { className: 'wr-mono' }, t('virtualBand')),
          h('span', { className: 'wr-mono' }, total > 0 ? t('channel', { n: channelAt(index) }) + ' / ' + formatCount(total) : t(unavailable ? 'directoryUnavailable' : 'readingBand'))),
        total === 0
          ? h('div', { className: 'wr-band-empty' },
            h('span', { className: 'wr-band-empty-label' }, t(unavailable ? 'directoryUnavailable' : 'readingBand')))
          : h('svg', {
            ref: svgRef,
            viewBox: '0 0 ' + BAND_W + ' ' + BAND_H,
            className: 'wr-band',
            role: 'slider',
            tabIndex: 0,
            'aria-label': t('virtualBand'),
            'aria-orientation': 'horizontal',
            'aria-valuemin': 0,
            'aria-valuemax': Math.max(0, total - 1),
            'aria-valuenow': index,
            'aria-valuetext': selected === null ? '' : (selected.name + (selectedPlace ? ', ' + selectedPlace : '')),
            onPointerDown: handlePointerDown,
            onPointerMove: handlePointerMove,
            onPointerUp: handlePointerUp,
            onPointerCancel: handlePointerUp,
            onKeyDown: handleKeyDown,
          },
          h('line', { x1: BAND_PAD, y1: 101.5, x2: BAND_W - BAND_PAD, y2: 101.5, className: 'wr-band-rule' }),
          h('line', { x1: BAND_PAD, y1: 50.5, x2: BAND_W - BAND_PAD, y2: 50.5, className: 'wr-band-rule is-faint' }),
          scale.map(value => h('g', { key: value },
            h('text', { x: scaleX(value), y: 40, textAnchor: 'middle', className: 'wr-scale-label' }, String(value)),
            h('line', { x1: scaleX(value), y1: 44, x2: scaleX(value), y2: 50, className: 'wr-scale-tick' }))),
          groups.map(group => h('text', {
            key: 'label-' + group.id,
            x: group.x,
            y: 18,
            textAnchor: 'middle',
            className: 'wr-region-label',
          }, group.label)),
          groups.map(group => group.edge === null ? null : h('line', {
            key: 'divider-' + group.id,
            x1: group.edge,
            y1: 54,
            x2: group.edge,
            y2: 100,
            className: 'wr-band-divider',
          })),
          tickPaths.map(region => region.path === '' ? null : h('path', {
            key: 'ticks-' + region.id,
            d: region.path,
            stroke: region.color,
            strokeWidth: 1.15,
            strokeLinecap: 'round',
            opacity: 0.72,
          })),
          h('line', { x1: needleX, y1: 46, x2: needleX, y2: 102, className: 'wr-needle' }),
          h('path', {
            d: 'M' + (needleX - 4.6) + ' 45L' + (needleX + 4.6) + ' 45L' + needleX + ' 54Z',
            className: 'wr-needle-head',
          })),
        h('div', { className: 'wr-readout' },
          h('span', { className: 'wr-freq' }, frequency),
          h('span', { className: 'wr-freq-unit' }, 'MHz'),
          h('span', { className: 'wr-readout-sep' }),
          h('span', { className: 'wr-readout-name' }, selected === null ? '—' : selected.name),
          h('span', { className: 'wr-readout-country' }, selected === null ? '' : countryName(selected.countryCode, selected.country))),
        h('p', { className: 'wr-hint' }, t('tuneHint')));
    }

    /* ---------- now playing ---------- */

    function NowPlaying({ station, status, errorText, volume, muted, unavailable, onToggle, onPrev, onNext, onVolume, onMute, t }) {
      const [now, setNow] = useState(() => Date.now());
      useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 30000);
        return () => { window.clearInterval(timer); };
      }, []);
      const meta = STATUS_META[status] || STATUS_META.idle;
      const live = status === 'playing' || status === 'buffering' || status === 'connecting';
      const usableLon = station === null
        ? null
        : (typeof station.lon === 'number' ? station.lon : (COUNTRY_LON[station.countryCode] ?? null));
      const approximateTime = station !== null && typeof station.lon !== 'number';
      const clock = usableLon === null ? null : stationClock(usableLon, now);
      const strength = station === null ? 0 : signalStrength(station.bitrate);
      const format = station === null
        ? t('unknown')
        : [station.codec || '', station.bitrate > 0 ? station.bitrate + ' kbps' : ''].filter(Boolean).join(' · ') || t('unknown');

      return h('div', { className: 'wr-now-body' },
        h('div', { className: 'wr-now-head' },
          h('span', { className: 'wr-mono wr-label' }, t('nowPlaying')),
          h('span', { className: 'wr-now-status ' + meta.tone, role: 'status' },
            h('span', { className: 'wr-dot is-' + meta.tone }),
            t(meta.labelKey))),
        station === null
          ? h('div', { className: 'wr-now-empty' },
            h('p', null, t(unavailable ? 'noStation' : 'standby')),
            h('span', null, t(unavailable ? 'noStationBody' : 'subtitleLoading')))
          : h(React.Fragment, null,
            h('div', { className: 'wr-station-line' },
              h(Flag, { code: station.countryCode }),
              h('h2', { className: 'wr-station-name', title: station.name }, station.name)),
            h('div', { className: 'wr-station-sub' },
              station.country || station.countryCode ? h('span', null, countryName(station.countryCode, station.country)) : null,
              (station.country || station.countryCode) && station.language ? h('span', { className: 'wr-sub-dot' }, '·') : null,
              station.language ? h('span', null, station.language) : null,
              station.country || station.countryCode || station.language ? h('span', { className: 'wr-sub-dot' }, '·') : null,
              h('span', { className: 'wr-region-value' }, regionLabel(t, station.region))),
            Array.isArray(station.tags) && station.tags.length > 0
              ? h('div', { className: 'wr-tags' }, station.tags.slice(0, 3).map(tag => h('span', { key: tag, className: 'wr-tag' }, tag)))
              : null,
            status === 'error'
              ? h('div', { className: 'wr-now-error', role: 'alert' },
                h('strong', null, t('signalLost')),
                h('span', null, errorText || t('signalLostBody')),
                h('div', { className: 'wr-inline-actions' },
                  h('button', { type: 'button', className: 'wr-btn wr-btn-sm', onClick: onToggle }, t('retry')),
                  h('button', { type: 'button', className: 'wr-btn wr-btn-sm', onClick: onNext }, t('skip'))))
              : null,
            h('div', { className: 'wr-spectrum' + (status === 'playing' ? ' is-on' : ''), 'aria-hidden': true },
              Array.from({ length: 26 }, (_, i) => h('span', {
                key: i,
                className: 'wr-spectrum-bar',
                style: {
                  animationDelay: ((i * 7) % 13) * 0.06 + 's',
                  animationDuration: (0.6 + ((i * 3) % 7) * 0.12) + 's',
                },
              }))),
            h('div', { className: 'wr-transport' },
              h('button', { type: 'button', className: 'wr-skip', onClick: onPrev, 'aria-label': t('previous'), title: t('previous') }, h(PrevGlyph)),
              h('button', {
                type: 'button',
                className: 'wr-play',
                onClick: onToggle,
                'aria-label': live ? t('pause') : t('play'),
                title: live ? t('pause') : t('play'),
              }, live ? h(PauseGlyph, { size: 16 }) : h(PlayGlyph, { size: 17 })),
              h('button', { type: 'button', className: 'wr-skip', onClick: onNext, 'aria-label': t('next'), title: t('next') }, h(NextGlyph)),
              h('div', { className: 'wr-volume' },
                h('button', { type: 'button', className: 'wr-mute', onClick: onMute, 'aria-label': muted ? t('unmute') : t('mute'), title: muted ? t('unmute') : t('mute') }, muted ? h(MuteGlyph) : h(VolumeGlyph)),
                h('input', {
                  type: 'range',
                  min: 0,
                  max: 100,
                  step: 1,
                  value: Math.round((muted ? 0 : volume) * 100),
                  'aria-label': t('volume'),
                  onChange: event => onVolume(Number(event.target.value) / 100),
                }))),
            h('div', { className: 'wr-meters' },
              h('div', { className: 'wr-meter' },
                h('span', { className: 'wr-meter-label' }, t('signal')),
                h('span', { className: 'wr-signal', 'aria-hidden': true },
                  Array.from({ length: 5 }, (_, i) => h('span', { key: i, className: i < strength ? 'is-on' : '' })))),
              h('div', { className: 'wr-meter' },
                h('span', { className: 'wr-meter-label' }, t('format')),
                h('span', { className: 'wr-meter-value' }, format)),
              h('div', { className: 'wr-meter' },
                h('span', { className: 'wr-meter-label', title: t('localTimeHint') }, approximateTime ? t('localTimeApprox') : t('localTime')),
                h('span', { className: 'wr-meter-value' }, clock === null ? '—' : clock.clock + ' ' + clock.offset))),
            station.homepage
              ? h('a', { className: 'wr-link', href: station.homepage, target: '_blank', rel: 'noopener noreferrer' },
                t('visit'), h(LinkGlyph))
              : null));
    }

    /* ---------- station row ---------- */

    function StationRow({ station, selected, active, paused, favorite, onPlay, onToggleFavorite, t }) {
      return h('li', { className: 'wr-row' + (selected ? ' is-selected' : '') },
        h('button', {
          type: 'button',
          className: 'wr-row-main',
          onClick: () => onPlay(station),
          'aria-current': selected ? 'true' : undefined,
          title: station.name + (station.country ? ' · ' + station.country : ''),
        },
        h('span', { className: 'wr-row-flag' }, h(Flag, { code: station.countryCode })),
        h('span', { className: 'wr-row-text' },
          h('span', { className: 'wr-row-name' },
            active ? h(MiniEq, { paused }) : null,
            h('span', null, station.name)),
          h('span', { className: 'wr-row-meta' },
            [countryName(station.countryCode, station.country) || regionLabel(t, station.region), station.language, Array.isArray(station.tags) ? station.tags[0] : ''].filter(Boolean).join(' · '))),
        h('span', { className: 'wr-row-side' },
          station.bitrate > 0 ? h('span', { className: 'wr-row-kbps' }, station.bitrate + 'k') : null)),
        h('button', {
          type: 'button',
          className: 'wr-star' + (favorite ? ' is-on' : ''),
          onClick: () => onToggleFavorite(station.id),
          'aria-pressed': favorite,
          'aria-label': favorite ? t('unfavorite') : t('favorite'),
          title: favorite ? t('unfavorite') : t('favorite'),
        }, h(StarGlyph, { filled: favorite })));
    }

    /* ---------- page ---------- */

    function WorldRadioPage(props) {
      const t = props.t;
      const directory = useDirectory();
      const data = directory.data;
      const stations = data !== null && Array.isArray(data.stations) ? data.stations : [];
      const [storedPrefs] = useState(readPrefs);

      const [selectedId, setSelectedId] = useState(null);
      const [playingId, setPlayingId] = useState(null);
      const [status, setStatus] = useState('idle');
      const [errorText, setErrorText] = useState('');
      const [volume, setVolume] = useState(() => clamp01(storedPrefs.volume));
      const [muted, setMuted] = useState(storedPrefs.muted === true);
      const [region, setRegion] = useState('all');
      const [country, setCountry] = useState('all');
      const [query, setQuery] = useState('');
      const [favorites, setFavorites] = useState(readFavorites);
      const [visible, setVisible] = useState(PAGE_SIZE);
      const audioRef = useRef(null);
      const tuneTimerRef = useRef(null);
      const prefsRef = useRef({ volume, muted });
      prefsRef.current = { volume, muted };

      const selected = useMemo(() => {
        if (stations.length === 0) return null;
        return stations.find(station => station.id === selectedId) || stations[0];
      }, [stations, selectedId]);

      useEffect(() => {
        if (stations.length === 0) return;
        setSelectedId(current => {
          if (current !== null && stations.some(station => station.id === current)) return current;
          const prefs = readPrefs();
          if (typeof prefs.lastId === 'string' && stations.some(station => station.id === prefs.lastId)) return prefs.lastId;
          return stations[0].id;
        });
      }, [stations]);

      useEffect(() => {
        const audio = audioRef.current;
        if (audio === null) return;
        try { audio.volume = muted ? 0 : volume; } catch { /* volume is read-only on some mobile browsers */ }
      }, [volume, muted]);

      useEffect(() => {
        const timer = window.setTimeout(() => writePrefs(prefsRef.current), 250);
        return () => { window.clearTimeout(timer); };
      }, [volume, muted]);

      useEffect(() => () => { writePrefs(prefsRef.current); }, []);

      useEffect(() => {
        if (playingId === null || stations.some(station => station.id === playingId)) return;
        const audio = audioRef.current;
        if (audio !== null) {
          audio.pause();
          audio.removeAttribute('src');
          audio.load();
        }
        setPlayingId(null);
        setStatus('idle');
      }, [stations, playingId]);

      useEffect(() => () => {
        if (tuneTimerRef.current !== null) window.clearTimeout(tuneTimerRef.current);
      }, []);

      useEffect(() => { setVisible(PAGE_SIZE); }, [region, country, query]);

      useEffect(() => {
        if (status !== 'paused' && status !== 'error' && status !== 'idle') return;
        if (tuneTimerRef.current !== null) {
          window.clearTimeout(tuneTimerRef.current);
          tuneTimerRef.current = null;
        }
      }, [status]);

      useEffect(() => {
        const deadline = status === 'connecting' ? 15000 : status === 'buffering' ? 25000 : null;
        if (deadline === null) return undefined;
        const timer = window.setTimeout(() => {
          const audio = audioRef.current;
          if (audio !== null) audio.pause();
          setStatus('error');
          setErrorText(t('signalLostBody'));
        }, deadline);
        return () => { window.clearTimeout(timer); };
      }, [status, playingId, t]);

      const saveLast = useCallback(station => {
        if (station !== null) writePrefs({ lastId: station.id });
      }, []);

      const start = useCallback(station => {
        if (station === null) return;
        const audio = audioRef.current;
        if (audio === null) return;
        if (tuneTimerRef.current !== null) {
          window.clearTimeout(tuneTimerRef.current);
          tuneTimerRef.current = null;
        }
        setSelectedId(station.id);
        setPlayingId(station.id);
        setStatus('connecting');
        setErrorText('');
        saveLast(station);
        try {
          audio.pause();
          audio.src = station.url;
          audio.load();
          const attempt = audio.play();
          if (attempt && typeof attempt.then === 'function') {
            attempt.then(() => setStatus('playing')).catch(error => {
              if (error && error.name === 'AbortError') return;
              setStatus('error');
              setErrorText(error && error.name === 'NotAllowedError' ? t('autoplayBlocked') : t('signalLostBody'));
            });
          }
        } catch {
          setStatus('error');
          setErrorText(t('signalLostBody'));
        }
      }, [saveLast, t]);

      const step = useCallback(delta => {
        if (stations.length === 0) return;
        const index = Math.max(0, stations.findIndex(station => station.id === (selected === null ? '' : selected.id)));
        const next = stations[(index + delta + stations.length) % stations.length];
        start(next);
      }, [stations, selected, start]);

      const toggle = useCallback(() => {
        const audio = audioRef.current;
        if (audio === null || selected === null) return;
        if (status === 'playing' || status === 'buffering' || status === 'connecting') {
          if (tuneTimerRef.current !== null) {
            window.clearTimeout(tuneTimerRef.current);
            tuneTimerRef.current = null;
          }
          audio.pause();
          setStatus('paused');
          return;
        }
        if (status === 'paused' && playingId === selected.id) {
          setStatus('connecting');
          setErrorText('');
          const attempt = audio.play();
          if (attempt && typeof attempt.then === 'function') {
            attempt.then(() => setStatus('playing')).catch(error => {
              if (error && error.name === 'AbortError') return;
              setStatus('error');
              setErrorText(error && error.name === 'NotAllowedError' ? t('autoplayBlocked') : t('signalLostBody'));
            });
          }
          return;
        }
        start(selected);
      }, [selected, status, playingId, start, t]);

      const playStation = useCallback(station => {
        if (station === null) return;
        if (station.id === playingId && (status === 'playing' || status === 'buffering' || status === 'connecting')) {
          toggle();
          return;
        }
        start(station);
      }, [playingId, status, toggle, start]);

      const selectStation = useCallback(station => {
        if (station === null) return;
        setSelectedId(station.id);
        const tuning = status === 'playing' || status === 'buffering' || status === 'connecting';
        // The dial is a continuous control: wait for the sweep to settle
        // before moving the stream, so dragging does not fire a stream per tick.
        if (tuneTimerRef.current !== null) {
          window.clearTimeout(tuneTimerRef.current);
          tuneTimerRef.current = null;
        }
        if (!tuning || station.id === playingId) return;
        tuneTimerRef.current = window.setTimeout(() => {
          tuneTimerRef.current = null;
          start(station);
        }, 380);
      }, [status, start, playingId]);

      const changeVolume = useCallback(value => {
        const next = clamp01(value);
        setVolume(next);
        setMuted(next === 0);
      }, []);

      const toggleMute = useCallback(() => {
        setMuted(current => !current);
      }, []);

      const toggleFavorite = useCallback(stationId => {
        setFavorites(current => {
          const next = current.includes(stationId)
            ? current.filter(id => id !== stationId)
            : [stationId, ...current].slice(0, MAX_FAVORITES);
          writeFavorites(next);
          return next;
        });
      }, []);

      const countries = useMemo(() => {
        const found = new Map();
        for (const station of stations) {
          if (region === 'favorites' && !favorites.includes(station.id)) continue;
          if (region !== 'all' && region !== 'favorites' && station.region !== region) continue;
          const code = station.countryCode;
          if (typeof code !== 'string' || !/^[A-Z]{2}$/.test(code)) continue;
          const entry = found.get(code) || {
            code,
            name: countryName(code, station.country),
            count: 0,
          };
          entry.count += 1;
          found.set(code, entry);
        }
        return [...found.values()].sort((left, right) => left.name.localeCompare(right.name));
      }, [stations, region, favorites]);

      useEffect(() => { setCountry('all'); }, [region]);

      useEffect(() => {
        if (country === 'all') return;
        if (countries.some(entry => entry.code === country)) return;
        setCountry('all');
      }, [countries, country]);

      const stationIds = useMemo(() => new Set(stations.map(station => station.id)), [stations]);
      const favoriteCount = useMemo(() => favorites.filter(id => stationIds.has(id)).length, [favorites, stationIds]);
      const regionCounts = useMemo(() => {
        const counts = {};
        for (const station of stations) counts[station.region] = (counts[station.region] || 0) + 1;
        return counts;
      }, [stations]);

      const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return stations.filter(station => {
          if (region === 'favorites' && !favorites.includes(station.id)) return false;
          if (region !== 'all' && region !== 'favorites' && station.region !== region) return false;
          if (country !== 'all' && station.countryCode !== country) return false;
          if (needle === '') return true;
          const haystack = [
            station.name,
            countryName(station.countryCode, station.country),
            station.country,
            station.countryCode,
            station.language,
            station.region,
            ...(Array.isArray(station.tags) ? station.tags : []),
          ].join(' ').toLowerCase();
          return haystack.includes(needle);
        });
      }, [stations, region, country, query, favorites]);

      const shown = filtered.slice(0, visible);
      const loading = directory.status === 'loading' && stations.length === 0;
      const failed = directory.status === 'error' && stations.length === 0;
      const unavailable = stations.length === 0 && !loading;
      const saved = data !== null && data.source === 'saved';
      const stale = data !== null && data.stale === true;
      const savedBanner = saved && (directory.status === 'ready' || directory.error !== null);
      const partialBanner = !saved && !stale && directory.error === null && data !== null && data.counts && data.counts.failedCountries > 0;
      const refreshFailed = stale || (directory.error !== null && data !== null);
      const asOf = data === null ? '—' : clockOf(data.asOf);
      const countryCount = data !== null && data.counts && typeof data.counts.countries === 'number' ? data.counts.countries : 0;
      const headerLabel = directory.status === 'error' ? t('offline') : loading ? t('connectingShort') : directory.status === 'refreshing' ? t('refreshing') : saved ? t('saved') : refreshFailed ? t('stale') : t('live');
      const headerDot = directory.status === 'error' ? 'error' : refreshFailed || loading || saved ? 'warn' : 'live';
      const pendingTune = selected !== null && playingId !== null && selected.id !== playingId
        && (status === 'playing' || status === 'buffering' || status === 'connecting');
      const displayStatus = pendingTune ? 'connecting' : status;
      const activeStationId = pendingTune && selected !== null ? selected.id : playingId;

      return h('div', { className: 'wr-root' },
        h('audio', {
          ref: audioRef,
          preload: 'none',
          playsInline: true,
          className: 'wr-audio',
          onPlaying: () => { setStatus('playing'); setErrorText(''); },
          onWaiting: () => setStatus(current => (current === 'playing' ? 'buffering' : current)),
          onStalled: () => setStatus(current => (current === 'playing' ? 'buffering' : current)),
          onPause: () => setStatus(current => (current === 'playing' || current === 'buffering' ? 'paused' : current)),
          onError: () => {
            setStatus(current => (current === 'idle' ? current : 'error'));
            setErrorText(t('signalLostBody'));
          },
        }),
        h('div', { className: 'wr-scroll' },
          h('div', { className: 'wr-page' },
            h('header', { className: 'wr-head' },
              h('div', { className: 'wr-eyebrow' },
                h('span', { className: 'wr-brandline' }, h(PanelIcon, { size: 14, active: true }), t('kicker')),
                h('span', { className: 'wr-mono' }, t('bandId'))),
              h('div', { className: 'wr-title-row' },
                h('div', { className: 'wr-title-block' },
                  h('h1', { className: 'wr-title' }, t('title')),
                  h('p', { className: 'wr-sub' }, stations.length > 0
                    ? t('subtitle', { n: formatCount(stations.length), c: formatCount(countryCount) })
                    : t('subtitleLoading'))),
                h('div', { className: 'wr-head-actions' },
                  h('span', { className: 'wr-status' },
                    h('span', { className: 'wr-dot is-' + headerDot }),
                    headerLabel),
                  h('button', {
                    type: 'button',
                    className: 'wr-refresh',
                    onClick: directory.refresh,
                    disabled: directory.status === 'refreshing' || loading,
                    'aria-label': t('refresh'),
                    title: t('refresh'),
                  }, h(RefreshGlyph, { className: (directory.status === 'refreshing' ? 'wr-spin' : ''), size: 14 })))),
              h('div', { className: 'wr-meta-line' },
                h('span', null, t('stationCount', { n: formatCount(stations.length) })),
                h('span', null, t('countryCount', { c: formatCount(countryCount) })),
                h('span', null, t('updated', { time: asOf })))),

            savedBanner || partialBanner || refreshFailed
              ? h('div', { className: 'wr-banner', title: directory.error || undefined },
                h(AlertGlyph),
                h('span', null, savedBanner
                  ? t('savedBanner', { time: asOf })
                  : partialBanner
                    ? t('partialBanner', { n: formatCount(data.counts.failedCountries) })
                    : t('staleBanner', { time: asOf })),
                h('button', { type: 'button', className: 'wr-btn wr-btn-sm', onClick: directory.refresh }, t('retry')))
              : null,

            h('section', { className: 'wr-console' },
              h('div', { className: 'wr-panel wr-tuner' },
                h('div', { className: 'wr-panel-head' },
                  h('span', { className: 'wr-mono wr-label' }, t('tunerTitle')),
                  h('span', { className: 'wr-mono wr-panel-id' }, 'RX-01')),
                h(Tuner, {
                  stations,
                  selected,
                  onSelect: selectStation,
                  onTogglePlay: toggle,
                  unavailable,
                  t,
                })),
              h('div', { className: 'wr-panel wr-now' },
                h(NowPlaying, {
                  station: selected,
                  status: displayStatus,
                  errorText,
                  volume,
                  muted,
                  unavailable,
                  onToggle: toggle,
                  onPrev: () => step(-1),
                  onNext: () => step(1),
                  onVolume: changeVolume,
                  onMute: toggleMute,
                  t,
                }))),

            h('section', { className: 'wr-browse' },
              h('div', { className: 'wr-browse-head' },
                h('h2', { className: 'wr-section-title' }, t('browseTitle')),
                h('span', { className: 'wr-section-sub', role: 'status', 'aria-live': 'polite' }, filtered.length === 1 ? t('oneResult') : t('resultCount', { n: formatCount(filtered.length) }))),
              h('div', { className: 'wr-toolbar' },
                h('div', { className: 'wr-chips', role: 'group', 'aria-label': t('regionFilter') },
                  h('button', {
                    type: 'button',
                    className: 'wr-chip' + (region === 'all' ? ' is-on' : ''),
                    onClick: () => setRegion('all'),
                    'aria-pressed': region === 'all',
                  }, t('all'), h('span', { className: 'wr-chip-count' }, formatCount(stations.length))),
                  REGION_META.map(meta => h('button', {
                    key: meta.id,
                    type: 'button',
                    className: 'wr-chip' + (region === meta.id ? ' is-on' : ''),
                    onClick: () => setRegion(meta.id),
                    'aria-pressed': region === meta.id,
                  },
                  h('span', { className: 'wr-chip-dot', style: { background: meta.color } }),
                  t(meta.labelKey),
                  h('span', { className: 'wr-chip-count' }, formatCount(regionCounts[meta.id] || 0)))),
                  h('button', {
                    type: 'button',
                    className: 'wr-chip' + (region === 'favorites' ? ' is-on' : ''),
                    onClick: () => setRegion('favorites'),
                    'aria-pressed': region === 'favorites',
                  }, h(StarGlyph, { size: 11, filled: region === 'favorites' }), t('favorites'), h('span', { className: 'wr-chip-count' }, formatCount(favoriteCount)))),
                h('div', { className: 'wr-search-row' },
                  h('label', { className: 'wr-search' },
                    h(SearchGlyph),
                    h('input', {
                      type: 'search',
                      value: query,
                      placeholder: t('searchPlaceholder'),
                      'aria-label': t('searchLabel'),
                      onChange: event => setQuery(event.target.value),
                    }),
                    query === ''
                      ? null
                      : h('button', { type: 'button', className: 'wr-search-clear', onClick: () => setQuery(''), 'aria-label': t('clearSearch') }, h(CloseGlyph))),
                  h('label', { className: 'wr-country' },
                    h('span', { className: 'wr-sr-only' }, t('countryFilter')),
                    h('select', {
                      value: country,
                      'aria-label': t('countryFilter'),
                      onChange: event => setCountry(event.target.value),
                    },
                    h('option', { value: 'all' }, t('allCountries', { n: formatCount(countries.length) })),
                    countries.map(entry => h('option', { key: entry.code, value: entry.code },
                      countryName(entry.code, entry.name) + ' (' + formatCount(entry.count) + ')')))))),

              failed
                ? h('div', { className: 'wr-empty wr-error', title: directory.error || undefined },
                  h('span', { className: 'wr-empty-icon' }, h(AlertGlyph, { size: 20 })),
                  h('strong', null, t('errorTitle')),
                  h('p', null, t('errorBody')),
                  h('button', { type: 'button', className: 'wr-btn', onClick: directory.refresh }, t('retry')))
                : loading
                  ? h('div', { className: 'wr-empty' },
                    h('span', { className: 'wr-loading-dot' }),
                    h('strong', null, t('loadingTitle')),
                    h('p', null, t('loadingBody')))
                  : stations.length === 0
                    ? h('div', { className: 'wr-empty' },
                      h('span', { className: 'wr-empty-icon' }, h(AlertGlyph, { size: 18 })),
                      h('strong', null, t('emptyDirectory')),
                      h('p', null, t('emptyDirectoryBody')),
                      h('button', { type: 'button', className: 'wr-btn', onClick: directory.refresh }, t('retry')))
                    : filtered.length === 0
                    ? h('div', { className: 'wr-empty' },
                      h('span', { className: 'wr-empty-icon' }, region === 'favorites' ? h(StarGlyph, { size: 18 }) : h(SearchGlyph, { size: 18 })),
                      h('strong', null, region === 'favorites' && favoriteCount === 0 ? t('emptyFavorites') : t('emptyResults')),
                      h('p', null, region === 'favorites' && favoriteCount === 0 ? t('emptyFavoritesBody') : t('emptyResultsBody')),
                      h('button', {
                        type: 'button',
                        className: 'wr-btn',
                        onClick: () => { setRegion('all'); setCountry('all'); setQuery(''); },
                      }, t('clearFilters')))
                    : h(React.Fragment, null,
                      h('ul', { className: 'wr-list', 'aria-label': t('stationList') },
                        shown.map(station => h(StationRow, {
                          key: station.id,
                          station,
                          selected: selected !== null && selected.id === station.id,
                          active: activeStationId === station.id && (displayStatus === 'playing' || displayStatus === 'buffering' || displayStatus === 'connecting'),
                          paused: displayStatus !== 'playing',
                          favorite: favorites.includes(station.id),
                          onPlay: playStation,
                          onToggleFavorite: toggleFavorite,
                          t,
                        }))),
                      filtered.length > visible
                        ? visible < LOAD_LIMIT
                          ? h('div', { className: 'wr-loadmore' },
                            h('button', {
                              type: 'button',
                              className: 'wr-btn',
                              onClick: () => setVisible(current => Math.min(LOAD_LIMIT, current + PAGE_SIZE)),
                            }, t('loadMore')))
                          : h('p', { className: 'wr-loadlimit' }, t('loadLimit', { n: formatCount(visible) }))
                        : null)),

            h('footer', { className: 'wr-footer' },
              h('p', null,
                t('footerSource') + ' ',
                h('a', { href: 'https://www.radio-browser.info/', target: '_blank', rel: 'noopener noreferrer' }, t('sourceName')),
                '. ',
                t('footerNote')),
              h('span', { className: 'wr-footer-meta' }, t('audioNote'))))));
    }

    /* ---------- styles ---------- */

    const CSS = `
.wr-root{position:relative;display:flex;flex-direction:column;height:100%;min-height:0;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);--wr-americas:#3ea6ff;--wr-europe:#8b8cf8;--wr-africa:#2fbf87;--wr-middleeast:#e8a04c;--wr-asiapacific:#e86f92;--wr-mono:ui-monospace,"SF Mono","Cascadia Mono","Roboto Mono",Menlo,Consolas,monospace;}
.wr-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;}
.wr-page{box-sizing:border-box;max-width:1120px;margin:0 auto;padding:24px clamp(18px,3.2vw,40px) 56px;display:flex;flex-direction:column;}
html[data-platform="darwin"] .wr-page{padding-top:calc(24px + var(--dsh-frame-top-clearance,0px));}
.wr-audio{display:none;}
.wr-mono{font-family:var(--wr-mono);}
.wr-head{display:flex;flex-direction:column;gap:12px;padding-bottom:15px;border-bottom:1px solid var(--dsw-alias-border-l2);}
.wr-eyebrow{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;font-family:var(--wr-mono);font-size:10px;line-height:14px;letter-spacing:.14em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.wr-brandline{display:inline-flex;align-items:center;gap:7px;color:var(--dsw-alias-label-secondary);}
.wr-title-row{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;flex-wrap:wrap;}
.wr-title-block{min-width:0;flex:1 1 460px;}
.wr-title{margin:0;font-size:clamp(30px,4vw,41px);line-height:1.02;font-weight:650;letter-spacing:-.03em;text-wrap:balance;}
.wr-sub{margin:7px 0 0;max-width:640px;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);text-wrap:pretty;}
.wr-head-actions{display:flex;align-items:center;gap:9px;flex:none;}
.wr-status{display:inline-flex;align-items:center;gap:7px;height:29px;padding:0 10px;border:.5px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-1);font-family:var(--wr-mono);font-size:10px;line-height:14px;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);white-space:nowrap;}
.wr-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-idle-primary);flex:none;}
.wr-dot.is-live{background:var(--dsw-alias-state-success-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-success-primary) 18%,transparent);}
.wr-dot.is-warn{background:var(--dsw-alias-state-warn-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-warn-primary) 16%,transparent);}
.wr-dot.is-error{background:var(--dsw-alias-state-error-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-error-primary) 16%,transparent);}
.wr-refresh{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border:.5px solid var(--dsw-alias-border-l2);border-radius:50%;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);cursor:pointer;flex:none;}
.wr-refresh:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.wr-refresh:disabled{opacity:.55;cursor:default;}
.wr-meta-line{display:flex;align-items:center;gap:16px;flex-wrap:wrap;font-family:var(--wr-mono);font-size:10px;line-height:15px;letter-spacing:.05em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.wr-warn-text{color:var(--dsw-alias-state-warn-primary);}
.wr-banner{display:flex;align-items:center;gap:8px;margin-top:14px;padding:8px 11px;border:.5px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 55%,var(--dsw-alias-border-l2));border-radius:var(--dsw-radius-md);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 7%,var(--dsw-alias-bg-base));font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}
.wr-banner span{flex:1;min-width:0;}
.wr-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:30px;padding:0 11px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:16px;cursor:pointer;white-space:nowrap;}
.wr-btn:hover{background:var(--dsw-alias-interactive-bg-hover);}
.wr-btn-sm{height:26px;padding:0 9px;font-size:11px;}
.wr-console{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(288px,.95fr);gap:14px;margin-top:18px;}
.wr-panel{position:relative;display:flex;flex-direction:column;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-1);overflow:hidden;}
.wr-panel-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:11px 14px 0;}
.wr-label{font-family:var(--wr-mono);font-size:10px;line-height:14px;letter-spacing:.14em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.wr-panel-id{font-family:var(--wr-mono);font-size:9px;line-height:14px;letter-spacing:.12em;color:var(--dsw-alias-label-tertiary);}
.wr-tuner{padding-bottom:12px;}
.wr-tuner-body{display:flex;flex-direction:column;gap:6px;justify-content:space-between;flex:1;padding:6px 14px 0;}
.wr-tuner-head{display:flex;align-items:center;justify-content:space-between;gap:10px;font-family:var(--wr-mono);font-size:9px;line-height:14px;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.wr-band{display:block;width:100%;height:auto;margin-top:2px;touch-action:none;cursor:ew-resize;outline:none;user-select:none;}
.wr-band:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:3px;border-radius:var(--dsw-radius-sm);}
.wr-band-rule{stroke:var(--dsw-alias-border-l2);stroke-width:1;}
.wr-band-rule.is-faint{stroke:var(--dsw-alias-border-l1);}
.wr-scale-label{font-family:var(--wr-mono);font-size:20px;letter-spacing:.03em;fill:var(--dsw-alias-label-tertiary);}
.wr-scale-tick{stroke:var(--dsw-alias-border-l3);stroke-width:1;}
.wr-region-label{font-family:var(--wr-mono);font-size:18px;letter-spacing:.1em;text-transform:uppercase;fill:var(--dsw-alias-label-secondary);opacity:.85;}
.wr-band-divider{stroke:var(--dsw-alias-border-l2);stroke-width:1;stroke-dasharray:2 4;}
.wr-needle{stroke:var(--dsw-alias-brand-primary);stroke-width:2;filter:drop-shadow(0 0 4px color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,transparent));}
.wr-needle-head{fill:var(--dsw-alias-brand-primary);}
.wr-band-empty{display:flex;align-items:center;justify-content:center;height:100px;margin-top:4px;border-top:.5px solid var(--dsw-alias-border-l1);border-bottom:.5px solid var(--dsw-alias-border-l1);background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent),transparent) 0 0/40% 100% no-repeat;animation:wr-scan 2.4s ease-in-out infinite;overflow:hidden;}
.wr-band-empty-label{font-family:var(--wr-mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
@keyframes wr-scan{0%{background-position:-40% 0;}100%{background-position:140% 0;}}
.wr-readout{display:flex;align-items:baseline;gap:7px;min-width:0;padding:4px 2px 0;flex-wrap:wrap;}
.wr-freq{min-width:74px;font-family:var(--wr-mono);font-size:29px;line-height:1;font-weight:600;letter-spacing:-.02em;font-variant-numeric:tabular-nums;}
.wr-freq-unit{font-family:var(--wr-mono);font-size:9px;letter-spacing:.13em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.wr-readout-sep{width:1px;height:18px;background:var(--dsw-alias-border-l2);align-self:center;margin:0 3px;}
.wr-readout-name{flex:1;min-width:0;font-size:14px;line-height:20px;font-weight:550;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.wr-readout-country{font-family:var(--wr-mono);font-size:9px;line-height:14px;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);white-space:nowrap;}
.wr-hint{margin:2px 0 0;font-family:var(--wr-mono);font-size:9px;line-height:14px;letter-spacing:.02em;color:var(--dsw-alias-label-tertiary);}
.wr-now-body{display:flex;flex-direction:column;gap:8px;min-width:0;padding:10px 14px 12px;height:100%;}
.wr-now-head{display:flex;align-items:center;justify-content:space-between;gap:8px;}
.wr-now-status{display:inline-flex;align-items:center;gap:6px;font-family:var(--wr-mono);font-size:9px;line-height:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);white-space:nowrap;}
.wr-now-status.live{color:var(--dsw-alias-state-success-primary);}
.wr-now-status.warn{color:var(--dsw-alias-state-warn-primary);}
.wr-now-status.error{color:var(--dsw-alias-state-error-primary);}
.wr-station-line{display:flex;align-items:center;gap:8px;min-width:0;}
.wr-flag{flex:none;font-size:17px;line-height:1;filter:saturate(.92);}
.wr-station-name{margin:0;font-size:17px;line-height:21px;font-weight:600;letter-spacing:-.01em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-width:0;}
.wr-station-sub{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-family:var(--wr-mono);font-size:10px;line-height:14px;color:var(--dsw-alias-label-tertiary);}
.wr-sub-dot{color:var(--dsw-alias-label-tertiary);opacity:.6;}
.wr-tags{display:flex;align-items:center;gap:4px;flex-wrap:wrap;}
.wr-tag{font-family:var(--wr-mono);font-size:8.5px;line-height:12px;letter-spacing:.05em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);border:.5px solid var(--dsw-alias-border-l2);border-radius:3px;padding:2px 4px;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.wr-spectrum{display:flex;align-items:flex-end;gap:2px;height:24px;margin-top:2px;overflow:hidden;}
.wr-spectrum-bar{flex:1;height:100%;transform:scaleY(.1);transform-origin:bottom;border-radius:1px;background:linear-gradient(to top,color-mix(in srgb,var(--dsw-alias-brand-primary) 35%,transparent),var(--dsw-alias-brand-primary));opacity:.42;animation:wr-eq 1.1s ease-in-out infinite alternate;animation-play-state:paused;}
.wr-spectrum.is-on .wr-spectrum-bar{animation-play-state:running;opacity:.92;}
@keyframes wr-eq{from{transform:scaleY(.08);}to{transform:scaleY(1);}}
.wr-transport{display:flex;align-items:center;gap:7px;margin-top:2px;}
.wr-play{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border:.5px solid var(--dsw-alias-label-primary);border-radius:50%;background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);cursor:pointer;flex:none;}
.wr-play:hover{background:var(--dsw-alias-button-primary-hover,var(--dsw-alias-label-primary));}
.wr-skip{display:inline-flex;align-items:center;justify-content:center;width:29px;height:29px;padding:0;border:.5px solid var(--dsw-alias-border-l2);border-radius:50%;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);cursor:pointer;flex:none;}
.wr-skip:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.wr-volume{display:flex;align-items:center;gap:5px;margin-left:auto;flex:1;min-width:86px;max-width:132px;}
.wr-mute{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;flex:none;}
.wr-mute:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.wr-volume input{flex:1;min-width:0;height:16px;accent-color:var(--dsw-alias-brand-primary);cursor:pointer;}
.wr-meters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:2px;padding-top:8px;border-top:.5px solid var(--dsw-alias-border-l1);}
.wr-meter{display:flex;flex-direction:column;gap:3px;min-width:0;}
.wr-meter-label{font-family:var(--wr-mono);font-size:8.5px;line-height:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.wr-meter-value{font-family:var(--wr-mono);font-size:10px;line-height:14px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.wr-signal{display:inline-flex;align-items:flex-end;gap:2px;height:13px;}
.wr-signal span{display:block;width:4px;border-radius:1px;background:var(--dsw-alias-border-l3);}
.wr-signal span:nth-child(1){height:20%;}
.wr-signal span:nth-child(2){height:40%;}
.wr-signal span:nth-child(3){height:60%;}
.wr-signal span:nth-child(4){height:80%;}
.wr-signal span:nth-child(5){height:100%;}
.wr-signal span.is-on{background:var(--dsw-alias-state-success-primary);}
.wr-link{display:inline-flex;align-items:center;gap:4px;align-self:flex-start;font-family:var(--wr-mono);font-size:9.5px;line-height:14px;letter-spacing:.04em;color:var(--dsw-alias-label-tertiary);text-decoration:none;}
.wr-link:hover{color:var(--dsw-alias-label-primary);text-decoration:underline;text-underline-offset:2px;}
.wr-now-error{display:flex;flex-direction:column;gap:5px;padding:7px 9px;border:.5px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 50%,var(--dsw-alias-border-l2));border-radius:var(--dsw-radius-md);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 7%,var(--dsw-alias-bg-layer-1));font-size:11px;line-height:15px;color:var(--dsw-alias-label-secondary);}
.wr-now-error strong{font-family:var(--wr-mono);font-size:9px;line-height:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-state-error-primary);}
.wr-inline-actions{display:flex;gap:5px;margin-top:1px;}
.wr-now-empty{margin:auto 0;display:flex;flex-direction:column;gap:4px;padding:16px 0;}
.wr-now-empty p{margin:0;font-size:14px;line-height:20px;color:var(--dsw-alias-label-secondary);}
.wr-now-empty span{font-family:var(--wr-mono);font-size:10px;line-height:14px;color:var(--dsw-alias-label-tertiary);}
.wr-browse{margin-top:24px;display:flex;flex-direction:column;}
.wr-browse-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:9px;}
.wr-section-title{margin:0;font-family:var(--wr-mono);font-size:10px;line-height:14px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);}
.wr-section-sub{font-family:var(--wr-mono);font-size:10px;line-height:14px;letter-spacing:.04em;color:var(--dsw-alias-label-tertiary);}
.wr-toolbar{display:flex;flex-direction:column;gap:7px;padding:0 0 10px;border-bottom:.5px solid var(--dsw-alias-border-l2);}
.wr-chips{display:flex;align-items:center;gap:2px;flex-wrap:wrap;}
.wr-chip{display:inline-flex;align-items:center;gap:5px;flex:none;height:27px;padding:0 9px;border:0;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:16px;cursor:pointer;}
.wr-chip:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.wr-chip.is-on{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);box-shadow:inset 0 0 0 .5px var(--dsw-alias-border-l2);}
.wr-chip-dot{width:6px;height:6px;border-radius:50%;flex:none;}
.wr-chip-count{font-family:var(--wr-mono);font-size:9px;line-height:12px;color:var(--dsw-alias-label-tertiary);}
.wr-search-row{display:flex;align-items:center;gap:8px;}
.wr-country{display:inline-flex;align-items:center;flex:none;}
.wr-country select{height:32px;max-width:220px;padding:0 8px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:16px;cursor:pointer;}
.wr-country select:hover{background:var(--dsw-alias-interactive-bg-hover);}
.wr-country select:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:1px;}
.wr-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
.wr-search{display:flex;align-items:center;gap:7px;flex:1;height:32px;padding:0 7px 0 10px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-tertiary);}
.wr-search:focus-within{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent);}
.wr-search input{flex:1;min-width:0;height:30px;padding:0;border:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:16px;outline:none;}
.wr-search input::placeholder{color:var(--dsw-alias-label-tertiary);}
.wr-search input::-webkit-search-cancel-button{display:none;}
.wr-search-clear{display:inline-flex;align-items:center;justify-content:center;flex:none;width:20px;height:20px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;}
.wr-search-clear:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.wr-list{list-style:none;margin:0;padding:0;border-top:1px solid var(--dsw-alias-border-l2);}
.wr-row{display:flex;align-items:stretch;border-bottom:.5px solid var(--dsw-alias-border-l1);min-width:0;}
.wr-row:hover{background:var(--dsw-alias-interactive-bg-hover);}
.wr-row.is-selected{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 6%,transparent);}
.wr-row.is-selected .wr-row-main{box-shadow:inset 2px 0 0 var(--dsw-alias-brand-primary);}
.wr-row-main{display:grid;grid-template-columns:22px minmax(0,1fr) auto;align-items:center;gap:10px;flex:1;min-width:0;padding:8px 6px 8px 10px;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;}
.wr-row-flag{font-size:15px;line-height:1;}
.wr-row-text{display:flex;flex-direction:column;gap:1px;min-width:0;}
.wr-row-name{display:flex;align-items:center;gap:6px;min-width:0;font-size:13px;line-height:18px;font-weight:500;}
.wr-row-name>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.wr-row-meta{font-family:var(--wr-mono);font-size:9.5px;line-height:14px;letter-spacing:.02em;color:var(--dsw-alias-label-tertiary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.wr-row-side{display:flex;align-items:center;gap:4px;}
.wr-row-kbps{font-family:var(--wr-mono);font-size:9px;line-height:12px;color:var(--dsw-alias-label-tertiary);white-space:nowrap;}
.wr-star{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;margin-right:2px;padding:0;border:0;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;flex:none;align-self:center;}
.wr-star:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.wr-star.is-on{color:var(--dsw-alias-state-warn-primary);}
.wr-eq-mini{display:inline-flex;align-items:flex-end;gap:1px;height:10px;flex:none;}
.wr-eq-mini span{display:block;width:2px;border-radius:1px;background:var(--dsw-alias-brand-primary);animation:wr-eq-mini .8s ease-in-out infinite alternate;}
.wr-eq-mini span:nth-child(1){height:5px;animation-delay:0s;}
.wr-eq-mini span:nth-child(2){height:9px;animation-delay:.18s;}
.wr-eq-mini span:nth-child(3){height:6px;animation-delay:.36s;}
.wr-eq-mini.is-paused span{animation-play-state:paused;}
@keyframes wr-eq-mini{from{transform:scaleY(.5);}to{transform:scaleY(1.1);}}
.wr-empty{display:flex;flex-direction:column;align-items:center;gap:6px;padding:42px 20px 46px;border-top:.5px solid var(--dsw-alias-border-l2);text-align:center;}
.wr-empty-icon{display:flex;align-items:center;justify-content:center;width:38px;height:38px;margin-bottom:2px;border-radius:50%;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-tertiary);}
.wr-empty strong{font-size:14px;line-height:19px;font-weight:600;}
.wr-empty p{max-width:430px;margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);}
.wr-empty code{max-width:100%;font-family:var(--wr-mono);font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;}
.wr-empty .wr-btn{margin-top:4px;}
.wr-loading-dot{width:8px;height:8px;margin-bottom:4px;border-radius:50%;background:var(--dsw-alias-brand-primary);animation:wr-blink 1.1s ease-in-out infinite alternate;}
@keyframes wr-blink{from{opacity:.25;}to{opacity:1;}}
.wr-loadmore{display:flex;justify-content:center;padding:16px 0 2px;}
.wr-loadlimit{margin:0;padding:16px 0 2px;text-align:center;font-family:var(--wr-mono);font-size:9.5px;line-height:15px;color:var(--dsw-alias-label-tertiary);}
.wr-footer{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:26px;padding-top:12px;border-top:.5px solid var(--dsw-alias-border-l2);font-family:var(--wr-mono);font-size:9.5px;line-height:15px;letter-spacing:.01em;color:var(--dsw-alias-label-tertiary);}
.wr-footer p{margin:0;max-width:700px;}
.wr-footer a{color:var(--dsw-alias-label-secondary);text-decoration:underline;text-underline-offset:2px;}
.wr-footer a:hover{color:var(--dsw-alias-label-primary);}
.wr-footer-meta{white-space:nowrap;}
.wr-spin{animation:wr-spin .9s linear infinite;transform-origin:center;}
@keyframes wr-spin{to{transform:rotate(360deg);}}
.wr-chip:focus-visible,.wr-btn:focus-visible,.wr-refresh:focus-visible,.wr-play:focus-visible,.wr-skip:focus-visible,.wr-mute:focus-visible,.wr-star:focus-visible,.wr-row-main:focus-visible,.wr-search-clear:focus-visible,.wr-link:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:2px;}
@media (max-width:1180px){.wr-console{grid-template-columns:minmax(0,1fr);}.wr-now-body{height:auto;}}
@media (max-width:640px){.wr-search-row{flex-wrap:wrap;}.wr-search{flex-basis:100%;}.wr-country{width:100%;}.wr-country select{width:100%;max-width:none;}.wr-page{padding:18px 16px 44px;}.wr-title-row{gap:12px;}.wr-head-actions{width:100%;justify-content:space-between;}.wr-meta-line{gap:10px;font-size:9px;}.wr-readout-name{flex-basis:100%;}.wr-hint{display:none;}.wr-meters{grid-template-columns:1fr 1fr;}.wr-row-main{grid-template-columns:20px minmax(0,1fr);}.wr-row-side{display:none;}.wr-footer{flex-direction:column;gap:6px;}}
@media (max-width:960px){.wr-region-label{display:none;}}
@media (prefers-reduced-motion:reduce){.wr-spectrum-bar,.wr-eq-mini span,.wr-band-empty,.wr-loading-dot,.wr-spin{animation:none;}.wr-band-empty{background:none;}}
`;

    function installStyles() {
      const tagId = '@local/world-radio/styles';
      if (document.querySelector('style[data-plugin-css="' + tagId + '"]') !== null) return () => {};
      const style = document.createElement('style');
      style.dataset.plugin = '@local/world-radio';
      style.dataset.pluginCss = tagId;
      style.textContent = CSS;
      document.head.appendChild(style);
      return () => { style.remove(); };
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en: EN }), 'world-radio: dictionaries');
        ctx.effect(installStyles, 'world-radio: styles');
        const t = ctx.locale.bind(NS);
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, WorldRadioPage));
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 12,
          label: () => t('panel'),
          locale: NS,
        }, PanelIcon));
      },
    };
  },
});
