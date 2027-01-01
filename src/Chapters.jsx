import { useState } from 'react';
import { asset } from './lib.jsx';

const GH = 'https://github.com/maabra/';
const IO = 'https://maabra.github.io/';

const Pick = ({ label, items, value, onPick }) => (
  <div className="pick" role="group" aria-label={label}>
    {items.map(([id, name]) => <button key={id} type="button" aria-pressed={id === value} onClick={() => onPick(id)}>{name}</button>)}
  </div>
);
const Out = ({ href, children }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>;
const Links = ({ children }) => <div className="links">{children}</div>;
const Say = ({ children }) => <p className="say" role="status">{children}</p>;

// ---------- 1: under the hair ----------
function Meadow({ t, s, act, more }) {
  return (
    <>
      <p>{t('Right under the hair grows a meadow. It belongs to my card game with an abundance of levels. Tap a card that is one higher or one lower than yours.', 'Odmah ispod kose raste livada. Pripada mojoj kartaškoj igri s obiljem razina. Dodirni kartu koja je za jedan veća ili manja od tvoje.')}</p>
      <Say>{s.won ? t('The meadow is empty. Tap it for a new hand.', 'Livada je prazna. Dodirni je za novu ruku.') : s.stuck ? t('Nothing left. Press “Solve it” and watch how it goes.', 'Nema više poteza. Pritisni „Riješi” i gledaj kako ide.') : s.auto ? t('This is the hand the cards were dealt from.', 'Od ove su ruke karte podijeljene.') : s.run > 1 ? t(`${s.run} in a row`, `${s.run} u nizu`) : s.none ? t('Nothing fits. Take a card from the pile.', 'Ništa ne pristaje. Uzmi kartu s hrpe.') : t(`${s.left ?? 11} cards on the grass`, `Na travi: ${s.left ?? 11}`)}</Say>
      <div className="keys">
        <button type="button" className="key" onClick={() => act('solve')}>{s.auto ? t('Stop', 'Stani') : t('Solve it', 'Riješi')}</button>
        <button type="button" className="key thin" onClick={() => act('new')}>{t('New hand', 'Nova ruka')}</button>
      </div>
      <Links><Out href={`${IO}solitaire-tri-peaks-unlimited/`}>{t('Play the full game', 'Zaigraj cijelu igru')}</Out><button type="button" onClick={more}>{t('How it works', 'Kako radi')}</button><Out href={`${GH}solitaire-tri-peaks-unlimited`}>{t('Code', 'Kod')}</Out></Links>
    </>
  );
}
const MeadowStory = ({ t }) => (
  <>
    <p>{t('Shuffled cards are often impossible. So the game does it the other way round. It walks through a winning hand first, writes down every card on the way and only then puts them on the table. “Solve it” shows you that hand.', 'Promiješane karte često se ne mogu riješiti. Zato igra radi obrnuto. Prvo prođe kroz dobitnu ruku, zapiše svaku kartu usput i tek ih onda stavi na stol. „Riješi” ti pokaže tu ruku.')}</p>
    <p>{t('10,000 levels in 100 chapters, a garden to restore, a bird called Pip. Made in JavaScript, free to play in the browser.', '10 000 razina u 100 poglavlja, vrt koji obnavljaš i ptica Pip. Napravljeno u JavaScriptu, besplatno u pregledniku.')}</p>
    <div className="shots">{['home', 'map', 'garden'].map((n) => <img key={n} src={asset(`cards/shot-${n}.webp`)} alt={t('Screenshot of the game', 'Slika igre')} loading="lazy" />)}</div>
  </>
);

// ---------- 2: behind the forehead ----------
function Race({ t, s, act, more }) {
  const [setup, setSetup] = useState('rubber');
  const [held, setHeld] = useState(false);
  const hold = (v) => () => { setHeld(v); act('gas', v); };
  const sec = (v) => `${v.toFixed(2)} s`;
  return (
    <>
      <p>{t('This game drives round my brain all day. Open world in Unity and C#, with raycast suspension, line-of-sight police AI and data-driven vehicles.', 'Ova mi se igra po cijele dane mota oko glave. Otvoreni svijet, Unity i C#, raycast ovjes, policijski AI s provjerom vidljivosti i vozila iz konfiguracijskih datoteka.')}</p>
      <Say>{s.off ? t('Out of my head. One moment.', 'Izletio mi je iz glave. Trenutak.') : s.laps ? t(`Lap ${s.laps}: ${sec(s.last)}. Best ${sec(s.best)}.`, `Krug ${s.laps}: ${sec(s.last)}. Najbolji ${sec(s.best)}.`) : s.going ? t('Let go before the bends.', 'Pusti prije zavoja.') : t('Hold to drive, let go before the bends.', 'Drži za vožnju, pusti prije zavoja.')}</Say>
      <div className="keys">
        <button type="button" data-hold className={`key gas ${held ? 'held' : ''}`} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); hold(true)(); }} onPointerUp={hold(false)} onPointerCancel={hold(false)} onLostPointerCapture={hold(false)}
          onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) hold(true)(); } }} onKeyUp={hold(false)} onBlur={hold(false)} onContextMenu={(e) => e.preventDefault()}>{t('Hold to drive', 'Drži za vožnju')}</button>
      </div>
      <Pick label={t('Tyres', 'Gume')} value={setup} onPick={(id) => { setSetup(id); act('setup', id); }} items={[['rubber', t('Rubber', 'Guma')], ['ice', t('Ice', 'Led')], ['rocket', t('Rocket', 'Raketa')]]} />
      <Links><button type="button" onClick={more}>{t('See the real game', 'Pogledaj pravu igru')}</button></Links>
    </>
  );
}
const RaceStory = ({ t }) => (
  <>
    <div className="clips">{['chase', 'ice'].map((n) => <video key={n} src={asset(`game/${n}.mp4`)} poster={asset(`game/${n}.webp`)} muted loop playsInline autoPlay />)}</div>
    <p>{t('The real thing runs in Unity with C#. These clips are recorded straight from it.', 'Prava igra radi u Unityju, pisana u C#. Ove snimke dolaze ravno iz nje.')}</p>
    <p>{t('Every car is a text file. I change a number, press F5 and the car that is already driving changes under me. There is no ready-made wheel physics. Four rays point down and each one is a spring.', 'Svaki auto je tekstualna datoteka. Promijenim broj, pritisnem F5 i auto koji već vozi promijeni se poda mnom. Gotove fizike kotača nema. Četiri zrake gledaju dolje i svaka je opruga.')}</p>
    <p>{t('The police do not know where you are. A patrol needs a clear line of sight. Hide behind a house for thirteen seconds and they search in the wrong street.', 'Policija ne zna gdje si. Patroli treba čist pogled. Sakrij se iza kuće na trinaest sekundi i tražit će te u krivoj ulici.')}</p>
  </>
);

// ---------- 3: between the eyes ----------
function Bottles({ t, s, act, more }) {
  const y = s.you ?? { ok: 0, bad: 0 };
  const p = s.program ?? { ok: 0, bad: 0 };
  const mode = s.mode ?? 'you';
  return (
    <>
      <p>{t('My thesis. A program looks at a bottle and says how full it is. Tap the ones below the red line before they get back into the machine.', 'Moj diplomski. Program pogleda bocu i kaže koliko je puna. Dodirni one ispod crvene crte prije nego što se vrate u stroj.')}</p>
      <div className="score"><div><b>{y.ok}</b><span>{t('You', 'Ti')}</span><em>{t(`${y.bad} wrong`, `krivo: ${y.bad}`)}</em></div><div><b>{p.ok}</b><span>{t('My program', 'Moj program')}</span><em>{t(`${p.bad} wrong`, `krivo: ${p.bad}`)}</em></div></div>
      <Pick label={t('Who is looking', 'Tko gleda')} value={mode} onPick={(id) => act('mode', id)} items={[['you', t('I am looking', 'Gledam ja')], ['program', t('Let the program look', 'Neka gleda program')]]} />
      <Say>{s.note === 'fine' ? t('That one was full enough.', 'Ta je bila dovoljno puna.') : s.note === 'missed' ? t('One slipped through.', 'Jedna je prošla.') : s.note === 'hit' ? t('Right, out with it.', 'Tako je, van s njom.') : mode === 'program' ? t('It makes the same mistakes as in the thesis.', 'Griješi isto kao u diplomskom.') : t('The eyes help a little.', 'Oči malo pomažu.')}</Say>
      <Links><button type="button" onClick={more}>{t('How it works', 'Kako radi')}</button><Out href={`${GH}bottle-fill-level-detection`}>{t('Code and data', 'Kod i podaci')}</Out></Links>
    </>
  );
}
const BottlesStory = ({ t }) => (
  <>
    <p>{t('No model training, on purpose. I wanted to know how far four classical methods get with 36 phone photos taken in ordinary rooms. I marked 65 bottles by hand, ran every method on every photo and counted.', 'Bez treniranja modela, namjerno. Htio sam znati dokle četiri klasične metode dođu s 36 fotografija s mobitela, slikanih u običnim sobama. Ručno sam označio 65 boca, pustio svaku metodu na svaku sliku i brojao.')}</p>
    <p>{t('With an average error of 14 to 17 points none of them is ready for a real line. A fixed camera, even light and one type of bottle would help more than a fifth method.', 'S prosječnom pogreškom od 14 do 17 bodova nijedna nije spremna za pravu traku. Nepomična kamera, ravnomjerno svjetlo i jedna vrsta boce pomogli bi više od pete metode.')}</p>
    <p>{t('On this belt each bottle gets a real result from the thesis, with its real error. That is why the program sometimes throws out a full one.', 'Na ovoj traci svaka boca dobije pravi rezultat iz diplomskog, s pravom pogreškom. Zato program ponekad izbaci punu.')}</p>
  </>
);

// ---------- 4: from ear to ear ----------
function Pipes({ t, s, act, more }) {
  return (
    <>
      <p>{t('In one ear, out the other. A genetic algorithm in Haskell that composes melodies, with a population of 20, elitist selection, one-point crossover and mutation. Tap a pipe to change its note.', 'Na jedno uho unutra, na drugo van. Genetski algoritam u Haskellu za skladanje melodija: populacija od 20, elitistička selekcija, križanje u jednoj točki i mutacija. Dodirni cijev da joj promijeniš notu.')}</p>
      <Say>{s.gen !== undefined ? t(`Generation ${s.gen} of 100`, `Generacija ${s.gen} od 100`) : s.which === 'own' ? t('Your own melody', 'Tvoja melodija') : t('A melody the program really saved', 'Melodija koju je program stvarno spremio')}</Say>
      <div className="keys">
        <button type="button" className="key" onClick={() => act('evolve')}>{t('Breed a new one', 'Uzgoji novu')}</button>
        <button type="button" className="key thin" aria-pressed={!!s.sound} onClick={() => act('sound')}>{s.sound ? t('Mute', 'Utišaj') : t('Listen', 'Slušaj')}</button>
      </div>
      <Pick label={t('Saved melodies', 'Spremljene melodije')} value={s.which} onPick={(id) => act('melody', id)} items={[['m1', t('Saved melody 1', 'Spremljena 1')], ['v3', t('Saved melody 2', 'Spremljena 2')]]} />
      <Links><button type="button" onClick={more}>{t('How it works', 'Kako radi')}</button><Out href={`${GH}algorithmic_music_composition`}>{t('Code', 'Kod')}</Out></Links>
    </>
  );
}
const PipesStory = ({ t }) => (
  <>
    <p>{t('A university project with Loris Lukić and Daniel Vorić. Each melody has eight notes. A child is cut from two parents and gets one new note.', 'Projekt za faks s Lorisom Lukićem i Danielom Vorićem. Svaka melodija ima osam nota. Dijete se izreže iz dva roditelja i dobije jednu novu notu.')}</p>
    <p>{t('With our first rule, small steps are good, everything slid towards one note. So we took points away for repeating and gave some for variety.', 'Po prvom pravilu, mali koraci su dobri, sve je klizilo prema jednoj noti. Zato smo oduzeli bodove za ponavljanje i dodali ih za raznolikost.')}</p>
  </>
);

// ---------- 5: on the tongue ----------
function Chat({ t, s, act, more }) {
  const say = {
    hello: t('Tap a machine to switch it off. Then send something.', 'Dodirni stroj da ga ugasiš. Onda pošalji nešto.'),
    twice: t('Saved twice, once in each database.', 'Spremljeno dvaput, u svaku bazu jednom.'),
    server: t(`Server ${s.n} is off. The message is gone and nobody is told.`, `Server ${s.n} je ugašen. Poruka je nestala i nitko ne javlja.`),
    db1: t('Database 1 is off. Nothing is saved. It does not switch to number 2.', 'Baza 1 je ugašena. Ništa se ne sprema, a na bazu 2 se ne prebacuje.'),
    db2: t('Saved in database 1. The copy failed and it will not catch up later.', 'Spremljeno u bazu 1. Kopija nije uspjela i kasnije se neće nadoknaditi.'),
    off: t('Off. Now send something.', 'Ugašeno. Sad pošalji nešto.'),
    on: t('Back on.', 'Opet radi.'),
    ten: t(`${s.n} of 10 arrived.`, `Stiglo je ${s.n} od 10.`),
    busy: t('Ten messages at once…', 'Deset poruka odjednom…'),
  }[s.log ?? 'hello'];
  return (
    <>
      <p>{t('What I say passes three servers and two databases before it reaches you. A chat for a university course, built to be broken.', 'Što kažem prođe kroz tri servera i dvije baze prije nego što stigne do tebe. Chat za kolegij, napravljen da ga se pokvari.')}</p>
      <Say>{say}</Say>
      <div className="keys">
        <button type="button" className="key" onClick={() => act('send', t('hello', 'halo'))}>{t('Send a message', 'Pošalji poruku')}</button>
        <button type="button" className="key thin" onClick={() => act('ten')}>{t('Send ten', 'Pošalji deset')}</button>
      </div>
      <Links><button type="button" onClick={more}>{t('How it works', 'Kako radi')}</button><Out href={`${GH}Chatakadabra`}>{t('Code', 'Kod')}</Out></Links>
    </>
  );
}
const ChatStory = ({ t }) => (
  <>
    <p>{t('One page, three copies of the server and two databases, for a course on distributed systems. The machines in my mouth fail in the same places as the original.', 'Jedna stranica, tri kopije servera i dvije baze, za kolegij o raspodijeljenim sustavima. Strojevi u mojim ustima pucaju na istim mjestima kao original.')}</p>
    <p>{t('The second database is a copy, not a rescue. If the first one stops, everything stops. That is the part I would build differently today.', 'Druga baza je kopija, a ne spas. Ako prva stane, stane sve. Taj bih dio danas napravio drukčije.')}</p>
    <p>{t('It looks like retro software on purpose. A comment in the CSS says “I’m afraid I spent too much time on the design”.', 'Namjerno izgleda kao retro softver. U CSS-u piše komentar „Bojim se da sam previše vremena potrošio na design”.')}</p>
  </>
);

// ---------- 6: on the shoulders ----------
export const SITES = (t) => [
  { name: 'Vila Sanja', shots: 'vila', url: 'www.vilasanja.com', code: 'vila-sanja-web', text: t('My apartments in Premantura. Plain HTML, CSS and JavaScript, with one translation dictionary for three languages. A Python script generates WebP images in several sizes for srcset.', 'Moji apartmani u Premanturi. Čisti HTML, CSS i JavaScript, uz jedan rječnik prijevoda za tri jezika. Python skripta generira WebP slike u više veličina za srcset.') },
  { name: 'Matej’s Angels', shots: 'angels', url: 'www.matejsangels.com', code: 'matejs-angels-web', text: t('My kennel. A Python generator builds the pages from templates and JSON. GitHub Actions checks links and hreflang pairs. A page without its twin does not pass.', 'Moja uzgajivačnica. Generator u Pythonu slaže stranice iz predložaka i JSON-a. GitHub Actions provjerava poveznice i hreflang parove. Stranica bez blizanke ne prolazi.') },
  { name: 'A.S. Metal', shots: 'metal', url: 'www.asmetal.hr', code: 'testasmetal', text: t('A metalwork shop from Pula. Seven HTML pages and a gallery in JavaScript that reads an image manifest, with preloading and keyboard control. It did not need more, so it did not get more.', 'Bravarija iz Pule. Sedam HTML stranica i galerija u JavaScriptu koja čita manifest slika, uz predučitavanje i upravljanje tipkovnicom. Više joj nije trebalo pa više nije ni dobila.') },
];
function Sites({ t, s, act, more }) {
  const on = s.on ?? 0;
  const list = SITES(t);
  const x = list[on];
  return (
    <>
      <p>{t('Three static websites without a framework. Their users book a room, meet a dog and ask for a new gate.', 'Tri statičke stranice bez frameworka. Korisnici preko njih rezerviraju sobu, upoznaju psa i traže novu ogradu.')}</p>
      <Pick label={t('Websites', 'Web stranice')} value={on} onPick={(i) => act('pick', i)} items={list.map((q, i) => [i, q.name])} />
      <p className="note" key={x.name}>{x.text}</p>
      <div className="keys"><a className="key" href={`https://${x.url}`} target="_blank" rel="noreferrer">{x.url}</a><button type="button" className="key thin" onClick={more}>{t('Preview', 'Pregled')}</button></div>
      <Links><Out href={GH + x.code}>{t('Code', 'Kod')}</Out></Links>
    </>
  );
}
function SitesStory({ t, s }) {
  const [on, setOn] = useState(s.on ?? 0);
  const [page, setPage] = useState(0);
  const list = SITES(t);
  const x = list[on];
  return (
    <>
      <Pick label={t('Websites', 'Web stranice')} value={on} onPick={(i) => { setOn(i); setPage(0); }} items={list.map((q, i) => [i, q.name])} />
      <div className="devices" key={x.shots}>
        <figure className="desktop"><div><i /><i /><i /><span>{x.url}</span></div><img src={asset(`web/${x.shots}${page}.webp`)} width="1100" height="688" alt={t(`${x.name} on a computer`, `${x.name} na računalu`)} /></figure>
        <figure className="phone"><img src={asset(`web/${x.shots}m.webp`)} width="420" height="840" alt={t(`${x.name} on a phone`, `${x.name} na mobitelu`)} /></figure>
      </div>
      <div className="pages" role="group" aria-label={t('Pages', 'Stranice')}>{[0, 1, 2].map((n) => <button key={n} type="button" aria-pressed={n === page} aria-label={t(`Page ${n + 1}`, `Stranica ${n + 1}`)} onClick={() => setPage(n)}><img src={asset(`web/${x.shots}${n}.webp`)} alt="" /></button>)}</div>
      <div className="keys"><a className="key" href={`https://${x.url}`} target="_blank" rel="noreferrer">{t('Open the real one', 'Otvori pravu')}</a></div>
    </>
  );
}

// ---------- 7: in the chest ----------
export const SMALL = (t) => [
  { name: 'Controller Studio', live: `${IO}dualsense-customizer/`, code: 'dualsense-customizer', text: t('Paint a game controller, all 25 separate pieces of it.', 'Oboji kontroler, svih 25 zasebnih dijelova.') },
  { name: 'White Icon Maker', code: 'white_icon_maker', text: t('Since 2015 I drew white desktop icons by hand. Then I got tired and wrote a program for it.', 'Od 2015. sam bijele ikone za desktop crtao ručno. Onda mi je dosadilo pa sam napisao program.') },
  { name: 'Paperplane', live: `${IO}paperplane/`, code: 'paperplane', text: t('A poster maker for people who don’t design. 12 layouts, 18 kinds of poster, no account.', 'Izrada plakata za ljude koji nisu dizajneri. 12 rasporeda, 18 vrsta plakata, bez računa.') },
  { name: 'AbraQuizDabra', live: `${IO}abraquizdabra/`, code: 'abraquizdabra', text: t('6,800 programming questions in 34 topics, inside retro software.', '6800 pitanja iz programiranja u 34 teme, u ruhu retro softvera.') },
  { name: 'Strabrata', code: 'strabrata', text: t('A small database in plain Python, written to understand what “saved” really means.', 'Mala baza podataka u čistom Pythonu, napisana da shvatim što zapravo znači „spremljeno”.') },
  { name: 'Abra Tools', live: 'https://abra-tools.onrender.com', code: 'abra-tools', text: t('PDFs, pictures, videos and GIFs. The first visit takes a while, the server sleeps.', 'PDF-ovi, slike, videi i GIF-ovi. Prvi posjet malo traje, server spava.') },
  { name: 'TrayCharge', live: `${GH}Battery-Taskbar-Indicator/releases/latest`, code: 'Battery-Taskbar-Indicator', text: t('Battery levels of all your devices in the taskbar.', 'Baterije svih uređaja u programskoj traci.') },
  { name: 'Orbit', live: `${IO}saas-project/`, code: 'saas-project', text: t('Projects and tasks, plus a lab where you repair broken support cases.', 'Projekti i zadaci, plus laboratorij u kojem popravljaš slučajeve iz podrške.') },
  { name: 'Taskbra', live: `${IO}taskbra/`, code: 'taskbra', text: t('A task list in strict TypeScript.', 'Popis zadataka u strogom TypeScriptu.') },
  { name: t('Pedigree database', 'Baza rodovnica'), code: 'WA_PedigreeDatabase_FRONTEND', text: t('Family trees for purebred dogs. A university project in Vue.', 'Obiteljska stabla čistokrvnih pasa. Projekt za faks u Vueu.') },
];
function Pocket({ t, s, act }) {
  const list = SMALL(t);
  const on = s.on ?? 0;
  const x = list[on];
  return (
    <>
      <p>{t('Smaller things I keep close. Tap one of them.', 'Manje stvari koje držim blizu. Dodirni neku.')}</p>
      <div className="note thing" key={x.code}><h3>{x.name}</h3><p>{x.text}</p></div>
      <div className="keys">
        {x.live ? <a className="key" href={x.live} target="_blank" rel="noreferrer">{t('Open it', 'Otvori')}</a> : <a className="key" href={GH + x.code} target="_blank" rel="noreferrer">{t('See the code', 'Pogledaj kod')}</a>}
        <button type="button" className="key thin" onClick={() => act('pick', (on + 1) % list.length)}>{t('Next thing', 'Sljedeća stvar')}</button>
      </div>
      <Links>{x.live && <Out href={GH + x.code}>{t('Code', 'Kod')}</Out>}</Links>
    </>
  );
}

export const CHAPTERS = [
  { id: 'cards', name: () => 'Meadow Peaks', Body: Meadow, Story: MeadowStory },
  { id: 'cars', name: () => 'Honkatsu Revolo', Body: Race, Story: RaceStory },
  { id: 'bottles', name: (t) => t('Bottle levels', 'Razina u boci'), Body: Bottles, Story: BottlesStory },
  { id: 'melodies', name: (t) => t('Melodies', 'Melodije'), Body: Pipes, Story: PipesStory },
  { id: 'chat', name: () => 'Chatakadabra', Body: Chat, Story: ChatStory },
  { id: 'websites', name: (t) => t('Three websites', 'Tri stranice'), Body: Sites, Story: SitesStory, wide: true },
  { id: 'small', name: (t) => t('Smaller things', 'Manje stvari'), Body: Pocket },
];
