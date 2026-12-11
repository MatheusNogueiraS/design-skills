## O que é

<!-- Uma frase que dá para entender sem abrir o código. Link da issue, se houver. -->

## O que muda

<!-- Uma linha por mudança, do ponto de vista de quem lê, não arquivo por arquivo. -->

-

## Em números

<!-- De: git diff --shortstat origin/main...HEAD -->

| Arquivos | Linhas que entram | Linhas que saem |
| --- | --- | --- |
|  |  |  |

## Depende de

<!-- "Nada", ou a PR que precisa entrar antes. Uma PR nunca muda outra que ainda está aberta. -->

## Como foi testado

<!-- npm run check e, para uma skill, o resumo das evals (.eval-results/<skill>/<hora>/summary.md, com e sem a skill). "n/a" para o que nenhum teste cobre. -->

## Checklist

- [ ] `npm run check` passa
- [ ] Testada numa tarefa real com `npx skills add . --skill <nome>` (o que rodou e o que saiu)
- [ ] Resumo das evals colado acima (`npm run eval -- <nome>`); 3 rodadas se a PR publica uma skill
- [ ] Nada específico de empresa: nomes, URLs internas, links de arquivos de design privados, telas reais não lançadas
- [ ] A `description` diz o que a skill faz e quando usar
- [ ] Agnóstica: não supõe empresa, ferramenta de design, agente, sistema operacional ou tamanho de time; passos que dependem de uma ferramenta têm alternativa
- [ ] Se uma skill foi publicada: `README.md` e `CHANGELOG.md` atualizados
