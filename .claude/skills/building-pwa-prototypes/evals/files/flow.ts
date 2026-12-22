// Protótipo fictício: passos e condicionais do fluxo de empréstimo
import type { Flow } from './types';

export const flow: Flow = {
  start: 'boas-vindas',
  steps: {
    'boas-vindas': { next: [{ goTo: 'informar-cpf' }] },
    'informar-cpf': { next: [{ goTo: 'dados-pessoais' }] },
    'dados-pessoais': {
      next: [
        // Regra: quem já tem conta pula a abertura de conta
        { when: (c) => c.temConta, goTo: 'simulacao' },
        { goTo: 'abrir-conta' },
      ],
    },
    'abrir-conta': { next: [{ goTo: 'simulacao' }] },
    simulacao: { next: [{ goTo: 'confirmacao' }] },
    confirmacao: { next: [] },
    'fora-da-politica': { next: [] },
  },
};
