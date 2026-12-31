import { theme } from './outils';
import Economie from './droit/economie';
import Justice from './droit/justice';
import Civique from './droit/civique';

export const droit = theme({
  id: 'droit',
  name: 'Droit',
  icon: '⚖️',
  color: '#3b82f6',
  blurb: 'Institutions françaises, justice, économie',
  subthemes: [
    Civique,
    Justice,
    Economie,
  ],
});
