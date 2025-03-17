import { Equipe } from './equipe';
import { Instance } from './instance';

export interface TypeProcess {
  id: string;
  nom: string;
  private: boolean;
  instances?: Instance[];
  equipe?: Equipe;
}
