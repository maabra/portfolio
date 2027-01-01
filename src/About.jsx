import { useState } from 'react';
import { Reveal, useT } from './lib.jsx';

const MAIL = 'matej.abramovic4@gmail.com';

export default function About() {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(MAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      location.href = `mailto:${MAIL}`;
    }
  };
  const years = [
    ['2026', t('Master of Engineering in Computer Science', 'Magistar inženjer računarstva'), t('Juraj Dobrila University of Pula. The thesis is the bottle belt between my eyes.', 'Sveučilište Jurja Dobrile u Puli. Diplomski je ona traka s bocama među očima.')],
    ['2026', t('Second published paper', 'Drugi objavljeni rad'), 'Comparative Evaluation of Classical Vision Procedures for Relative Liquid Fill-Level Estimation in Bottles under Uncontrolled Imaging Conditions'],
    ['2023', t('First published paper', 'Prvi objavljeni rad'), 'Edge Detection Using Vector Quantization And Local Entropy Measures Applied To Spectrogram Component Extraction'],
    [t('since 2021', 'od 2021.'), t('Kennel owner', 'Vlasnik uzgajivačnice'), t('Matej’s Angels, Cavaliers and Pomeranians. Dogs, customers and paperwork.', 'Matej’s Angels, kavaliri i pomeranci. Psi, kupci i papirologija.')],
    ['2019', t('IT assistant', 'IT asistent'), t('Vodovod Pula. Networked software. I helped people with it in person or by phone.', 'Vodovod Pula. Umreženi softver i pomoć korisnicima, uživo i telefonom.')],
    [t('since 2018', 'od 2018.'), t('Apartment rental owner', 'Vlasnik apartmana za najam'), t('Vila Sanja in Premantura. Guests, schedules and whatever breaks.', 'Vila Sanja u Premanturi. Gosti, raspored i sve što se pokvari.')],
    ['2018', t('Archivist', 'Arhivist'), t('City planning office in Zagreb. I archived letters and tender documents.', 'Gradski ured za prostorno uređenje, Zagreb. Arhivirao sam dopise i natječajnu dokumentaciju.')],
  ];
  return (
    <div className="about">
      <div className="who">
        <h2>{t('Who made this?', 'Tko je ovo napravio?')}</h2>
        <p>{t('I’m Matej. I finished computer science in Pula, published two papers on computer vision and run two small businesses beside the code. So I am used to talking with people and to fixing whatever breaks. This 3D model is actually a model of a 3D print of my head!', 'Ja sam Matej. Završio sam računarstvo u Puli, objavio dva rada iz računalnog vida i uz kod vodim dva mala posla. Zato sam navikao na razgovor s ljudima i na popravljanje svega što se pokvari. Ovaj 3D model je zapravo model 3D printa moje glave!')}</p>
        <button type="button" className="mail" onClick={copy}><span>{MAIL}</span><em>{copied ? t('Copied', 'Kopirano') : t('Tap to copy', 'Dodirni za kopiranje')}</em></button>
        <div className="keys">
          <a className="key" href={`mailto:${MAIL}`}>{t('Write to me', 'Piši mi')}</a>
          <a className="key thin" href="https://linkedin.com/in/matej-abramovic-msc/" target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="key thin" href="https://github.com/maabra" target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </div>
      <ol className="years">
        {years.map(([y, h, p]) => <Reveal as="li" key={h}><time>{y}</time><h3>{h}</h3><p>{p}</p></Reveal>)}
      </ol>
      <Reveal className="works-with">
        <p><b>{t('I work with', 'Radim s')}</b> Python, JavaScript, C#, Java, C, C++, PHP, SQL, Haskell, React, Vue, Node.js, FastAPI, .NET, Docker, OpenCV, NumPy, Unity.</p>
        <p><b>{t('I speak', 'Govorim')}</b> {t('Croatian, English (C1 to C2), German (A2 to B1) and a little Italian.', 'hrvatski, engleski (C1 do C2), njemački (A2 do B1) i malo talijanski.')}</p>
      </Reveal>
    </div>
  );
}
