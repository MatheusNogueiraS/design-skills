# Spec template

Write the spec in the user's language, following this structure. Number problems across the whole journey (①, ② …), so each number is unique and matches one marker in the corrected copy.

```
# Análise 50+ · <journey name>

Fonte: <design file, measured | screenshots, estimated | description>
Público: 50+, classes C e D · Regras: <team rules document | defaults of the skill>
Objetivo assumido: <goal, when the user did not give one>

## Resumo
Veredito: <passa | passa com ajustes | não passa>
Os 3 problemas mais graves: ①, ④, ⑦, one line each.
Proposta: <where the corrected copy is>

## Jornada
| Verificação | Resultado | Problemas |
| J1 Passos | 6 telas; 2 podem virar 1 | ⑨ (proposta de fluxo) |
| J2 Indicador de etapa | Falta | ⑩ |
| … | | |

## Tela 1 · <screen name>
Teste dos 5 segundos: <passa | não passa>
- Entende: "…"
- Precisa entender: "…"

Checklist: ✓ / ✗ / ? for each question in rules.md

Problemas
① BLOQUEIA · <element>
   Regra: R1.1, R1.5 · Evidência: <value>, <medido | estimado>
   Correção: <concrete fix>
② IMPORTANTE · …

Textos
| Antes | Depois |
| "Prosseguir com a contratação" | "Pegar R$ 3.000" |

## Tela 2 · …

## Propostas de fluxo (aguardando resposta)
⑨ Dividir "Dados e documentos" em "Seus dados" e "Foto do documento"
   Por quê: 3 tarefas numa tela; não passa no teste dos 5 segundos
   Impacto: +1 tela, mesmas regras de negócio

## Não verificado
- Comportamento com fonte do sistema no máximo (só há screenshot)
- Estados de erro do envio da foto (não existem no arquivo)

## Fontes
NN/g, WCAG 2.2, Inaf 2024 (see sources.md)
```

Write only what helps the designer act: no general advice, no rule that passed unless the checklist line needs it.
