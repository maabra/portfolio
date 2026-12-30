import { useState } from 'react';
import { Presets, tone, useT } from '../lib.jsx';
import QUIZ from './quiz.json';
const NAMES = { python: 'Python', javascript: 'JavaScript', css: 'CSS', git: 'Git', docker: 'Docker', sql: 'SQL' };
export default function Quiz() {
  const t = useT();
  const [topic, setTopic] = useState('git');
  const [n, setN] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState([0, 0]);
  const q = QUIZ[topic][n];
  const answer = (o) => {
    if (pick) return;
    const ok = o === q.a;
    setPick(o);
    setScore([score[0] + ok, score[1] + 1]);
    ok ? [660, 880].forEach((f, i) => tone(f, 0.18, { when: i * 0.09, vol: 0.08 })) : tone(170, 0.25, { type: 'square', vol: 0.03 });
  };
  return (
    <>
      <div className="toy-stage quiz">
        <div className="quiz-win">
          <header>AbraQuizDabra<i>×</i></header>
          <div className="quiz-in">
            <p className="quiz-top"><b>{NAMES[topic]}</b><span>{score[0]} / {score[1]}</span></p>
            <p className="quiz-q">{q.q}</p>
            <div className="quiz-o">{q.o.map((o) => <button key={o} type="button" onClick={() => answer(o)} className={pick ? (o === q.a ? 'yes' : o === pick ? 'nope' : 'rest') : ''}>{o}</button>)}</div>
            <div className="quiz-foot">{pick && <><p>{q.e}</p><button type="button" onClick={() => { setPick(null); setN((n + 1) % QUIZ[topic].length); }}>{t('Next', 'Dalje')}</button></>}</div>
          </div>
        </div>
      </div>
      <Presets label={t('Topics', 'Teme')} value={topic} onPick={(i) => { setTopic(i); setN(0); setPick(null); }} items={Object.keys(NAMES).map((k) => ({ id: k, name: NAMES[k] }))} />
    </>
  );
}
