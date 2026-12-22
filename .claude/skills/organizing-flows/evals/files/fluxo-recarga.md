# Fluxo: Recarga de celular (exportado do arquivo de design)

Section "Recarga de celular". Todas as telas têm 360 × 800. Decisores têm 240 × 240. Coordenadas relativas à Section.

## Elementos de primeiro nível

| id | nome | tipo | x | y |
| --- | --- | --- | --- | --- |
| A | Início recarga | tela | 1900 | 300 |
| B | Digitar número | tela | 120 | 1400 |
| C | Número válido? | decisor | 900 | 900 |
| D | Escolher valor | tela | 2600 | 1500 |
| E | Erro: número inválido | tela | 400 | 300 |
| F | Saldo insuficiente? | decisor | 3300 | 200 |
| G | Confirmar recarga | tela | 1500 | 2200 |
| H | Erro: saldo insuficiente | tela | 3900 | 1700 |
| I | Recarga feita | tela | 4400 | 400 |
| J | Ajuda recarga | tela | 5200 | 2600 |

## Conectores (origem → destino, rótulo, cor atual)

1. A → B, preta
2. B → C, azul
3. C → D, rótulo "Sim", azul
4. C → E, rótulo "Não", verde
5. E → B (volta para digitar de novo), preta, sólida
6. D → F, azul
7. F → H, rótulo "Sim", cinza
8. F → G, rótulo "Não", azul
9. G → I, azul, destino preso ao botão "Recarregar" dentro da tela I, não à tela

A tela J não tem nenhum conector.
