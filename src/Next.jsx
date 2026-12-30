import { Arrow, useContextLang } from './next-lib.jsx';
import { floors } from './routes.js';
export default function Next({ floor }) {
  const { t, lang } = useContextLang();
  const n = floors[floor % (floors.length - 1) + 1];
  return <a className="next" href={n.hash}><span>{t('Next floor', 'Sljedeći kat')}</span><b>{n.name[lang]}<Arrow /></b></a>;
}
