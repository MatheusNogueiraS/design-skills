// Protótipo fictício: perfis de teste, ativados pelo CPF digitado no fluxo
import type { Scenario } from './types';

export const defaultScenario: Scenario = { nome: 'Padrão', temConta: false, idade: 62 };

export const scenarios: Record<string, Scenario> = {
  '111.111.111-11': { nome: 'Já tem conta', temConta: true, idade: 58 },
  '222.222.222-22': { nome: 'Sem conta', temConta: false, idade: 66 },
};
