import { theme } from './outils';
import Philosophie from './theologie/philosophie';
import Autres from './theologie/autres';
import Monotheismes from './theologie/monotheismes';

export const theologie = theme({
  id: 'theologie',
  name: 'Théologie',
  icon: '🕊️',
  color: '#eab308',
  blurb: 'Monothéismes, autres spiritualités, philosophie',
  subthemes: [
    Monotheismes,
    Autres,
    Philosophie,
  ],
});
