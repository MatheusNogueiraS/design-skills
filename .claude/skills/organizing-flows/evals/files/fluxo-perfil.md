# Fluxo: Editar perfil (descrição do designer)

Uma Section, "Editar perfil". As telas da jornada têm 360 × 800, menos "Meu perfil", que é longa (360 × 1400). Sem Figma conectado: quero o plano.

## O que tem na Section hoje

- "Meu perfil" (tela longa): dois cards, "Dados pessoais" e "Contato", cada um com um link "Editar" no rodapé, e o botão "Salvar perfil" no fim.
- "Editar nome" (tela): botão "Salvar".
- "Contato" (tela): campos de telefone e e-mail, botão "Continuar".
- "Código SMS" (tela): botão "Confirmar código".
- "Revisar perfil" (tela): botão "Confirmar alterações".
- "Perfil salvo" (tela): botão "Voltar ao início".
- Acima de "Editar nome" tem uma cópia do card "Dados pessoais" (o mesmo componente que está dentro de "Meu perfil"), e acima de "Contato" uma cópia do card "Contato".
- Um post-it amarelo ao lado de "Editar nome": "Obs.: nome social é opcional e não passa por validação."
- Uma Section pequena chamada "Telefone inválido", dentro da Section principal, com só o modal (um bottom sheet de 360 × 320, sem tela por trás). O botão do modal é "Corrigir telefone".
- Um frame "Modal confirmação" de 360 × 800: a tela "Revisar perfil" por trás, escurecida, e o sheet "Salvar alterações?" por cima, com o botão "Salvar".

## Ligações que existem

1. "Editar" do card "Dados pessoais" (dentro de "Meu perfil") → "Editar nome"
2. "Revisar perfil" "Confirmar alterações" → "Modal confirmação" (a seta chega no frame inteiro)
3. "Salvar" do sheet → "Perfil salvo"

Nada mais está ligado: "Contato", "Código SMS", "Telefone inválido" e o "Salvar perfil" de "Meu perfil" estão soltos.
