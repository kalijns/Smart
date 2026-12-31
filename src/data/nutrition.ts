import { theme } from './outils';
import Bienetre from './nutrition/bienetre';
import Aliments from './nutrition/aliments';

export const nutrition = theme({
  id: 'nutrition',
  name: 'Nutrition',
  icon: '🥗',
  color: '#22c55e',
  blurb: 'Aliments, leur histoire et leurs vertus, bien-être physique',
  subthemes: [
    Aliments,
    Bienetre,
  ],
});
