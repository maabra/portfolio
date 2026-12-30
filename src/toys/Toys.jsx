import { useRef, useState } from 'react';
import { useT } from '../lib.jsx';
import Pad from './Pad.jsx';
import Melody from './Melody.jsx';
import Icons from './Icons.jsx';
import Posters from './Posters.jsx';
import Quiz from './Quiz.jsx';
import Log from './Log.jsx';
import './toys.css';

const GH = 'https://github.com/maabra/';
const IO = 'https://maabra.github.io/';
export default function Toys() {
  const t = useT();
  const [n, setN] = useState(0);
  const toys = [
    { name: 'Controller Studio', el: Pad, text: t('Paint a game controller. Tap a part, pick a colour. The real one is a 3D model with 25 separate pieces.', 'Oboji kontroler. Dodirni dio i odaberi boju. Pravi je 3D model s 25 zasebnih dijelova.'), live: `${IO}dualsense-customizer/`, code: 'dualsense-customizer' },
    { name: t('Melodies', 'Melodije'), el: Melody, text: t('Melodies that breed, in Haskell. A university project with Loris Lukić and Daniel Vorić. With our first rule everything slid towards one note, so we added points for variety.', 'Melodije koje se razmnožavaju, u Haskellu. Projekt za faks s Lorisom Lukićem i Danielom Vorićem. Po prvom je pravilu sve klizilo prema jednoj noti pa smo dodali bodove za raznolikost.'), code: 'algorithmic_music_composition' },
    { name: 'White Icon Maker', el: Icons, text: t('Since 2015 I drew white desktop icons by hand. Then I got tired and wrote a program for it.', 'Od 2015. sam bijele ikone za desktop crtao ručno. Onda mi je dosadilo pa sam napisao program.'), code: 'white_icon_maker' },
    { name: 'Paperplane', el: Posters, text: t('A poster maker for people who don’t design. 12 layouts, 18 kinds of poster, no account.', 'Izrada plakata za ljude koji nisu dizajneri. 12 rasporeda, 18 vrsta plakata, bez računa.'), live: `${IO}paperplane/`, code: 'paperplane' },
    { name: 'AbraQuizDabra', el: Quiz, text: t('6,800 programming questions in 34 topics, inside retro software. These are from the real set.', '6800 pitanja iz programiranja u 34 teme, u ruhu retro softvera. Ova su iz pravog skupa.'), live: `${IO}abraquizdabra/`, code: 'abraquizdabra' },
    { name: 'Strabrata', el: Log, text: t('A small database in plain Python, written to understand what “saved” really means.', 'Mala baza podataka u čistom Pythonu, napisana da shvatim što zapravo znači „spremljeno”.'), code: 'strabrata' },
  ];
  const T = toys[n];
  const go = (i) => setN((i + toys.length) % toys.length);
  const row = useRef(null);
  const tab = (i) => {
    go(i);
    const el = row.current.children[i];
    row.current.scrollTo({ left: el.offsetLeft - row.current.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  };
  const more = [
    ['Abra Tools', t('PDFs, pictures, videos and GIFs. The first visit takes a while, the server sleeps.', 'PDF-ovi, slike, videi i GIF-ovi. Prvi posjet malo traje, server spava.'), 'https://abra-tools.onrender.com', 'abra-tools'],
    ['TrayCharge', t('Battery levels of all your devices in the taskbar.', 'Baterije svih uređaja u programskoj traci.'), `${GH}Battery-Taskbar-Indicator/releases/latest`, 'Battery-Taskbar-Indicator'],
    ['Orbit', t('Projects and tasks, plus a lab where you repair broken support cases.', 'Projekti i zadaci, plus laboratorij u kojem popravljaš slučajeve iz podrške.'), `${IO}saas-project/`, 'saas-project'],
    ['Taskbra', t('A task list in strict TypeScript.', 'Popis zadataka u strogom TypeScriptu.'), `${IO}taskbra/`, 'taskbra'],
    [t('Pedigree database', 'Baza rodovnica'), t('Family trees for purebred dogs. A university project in Vue.', 'Obiteljska stabla čistokrvnih pasa. Projekt za faks u Vueu.'), null, 'WA_PedigreeDatabase_FRONTEND'],
  ];
  return (
    <>
      <div className="cabinet" data-magnet>
        <div className="tabs" role="tablist" ref={row}>{toys.map((x, i) => <button key={x.code} type="button" role="tab" aria-selected={i === n} onClick={() => tab(i)}>{x.name}</button>)}</div>
        <div className="toy" key={T.code} role="tabpanel">
          <div className="toy-play"><T.el /></div>
          <div className="toy-text">
            <h3>{T.name}</h3>
            <p>{T.text}</p>
            <div>{T.live && <a className="go" href={T.live} target="_blank" rel="noreferrer">{t('Open the real one', 'Otvori pravi')}</a>}<a className="plain" href={GH + T.code} target="_blank" rel="noreferrer">{t('Code', 'Kod')}</a></div>
          </div>
        </div>
      </div>
      <ul className="more">{more.map(([name, text, live, code]) => <li key={code}><h3>{name}</h3><p>{text}</p><div>{live && <a href={live} target="_blank" rel="noreferrer">{t('Open', 'Otvori')}</a>}<a href={GH + code} target="_blank" rel="noreferrer">{t('Code', 'Kod')}</a></div></li>)}</ul>
    </>
  );
}
