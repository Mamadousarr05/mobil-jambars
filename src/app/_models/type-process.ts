import { Equipe } from './equipe';
import { Instance } from './instance';

export interface TypeProcess {
  id: number;
  nom: string;
  private: boolean;
  instances?: Instance[];
  equipe?: Equipe;
}
