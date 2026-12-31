import { theme } from './outils';
import Nature from './sciences/nature';
import Mecanismes from './sciences/mecanismes';
import Physique from './sciences/physique';
import Maths from './sciences/maths';

export const sciences = theme({
  id: 'sciences',
  name: 'Sciences',
  icon: '🔬',
  color: '#06b6d4',
  blurb: 'Mathématiques, physique-chimie, mécanismes, nature',
  subthemes: [
    Maths,
    Physique,
    Mecanismes,
    Nature,
  ],
});
