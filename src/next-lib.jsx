import { useContext } from 'react';
import { Lang, useT } from './lib.jsx';
export { Arrow } from './lib.jsx';
export const useContextLang = () => ({ t: useT(), lang: useContext(Lang).lang });
