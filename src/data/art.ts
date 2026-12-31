import { theme } from './outils';
import Architecture from './art/architecture';
import Musique from './art/musique';
import Litterature from './art/litterature';
import Films from './art/films';
import Musees from './art/musees';
import Mouvements from './art/mouvements';

export const art = theme({
  id: 'art',
  name: 'Art',
  icon: '🎨',
  color: '#a855f7',
  blurb: 'Peinture, musées, cinéma, littérature, musique, architecture',
  subthemes: [
    Mouvements,
    Musees,
    Films,
    Litterature,
    Musique,
    Architecture,
  ],
});
