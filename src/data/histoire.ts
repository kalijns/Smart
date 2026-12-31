import { theme } from './outils';
import Congo from './histoire/congo';
import Thailande from './histoire/thailande';
import Egypte from './histoire/egypte';
import Grece from './histoire/grece';
import Europe from './histoire/europe';
import Usa from './histoire/usa';
import France from './histoire/france';
import Empires from './histoire/empires';

export const histoire = theme({
  id: 'histoire',
  name: 'Histoire / Géo',
  icon: '🌍',
  color: '#f97316',
  blurb: 'Grands empires, France, États-Unis, Europe, Grèce, Égypte, Thaïlande, Congo',
  subthemes: [
    Empires,
    France,
    Usa,
    Europe,
    Grece,
    Egypte,
    Thailande,
    Congo,
  ],
});
