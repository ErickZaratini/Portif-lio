# EZ// ERICK ZARATINI — Portfólio Digital

Versão final estática, preparada para abrir diretamente no VS Code com Live Server.

## O que foi corrigido nesta versão

- Hero com **ERICK ZARATINI** em destaque.
- Foto de perfil preparada ao lado do nome.
- Chatbot Zara com abertura/fechamento robustos, ESC, backdrop e respostas locais.
- Game movido para **antes do Contato**.
- Game refeito como um **corvo voando e coletando bolas de luz**.
- Recorde salvo em `localStorage`.
- Certificados em modal com filtros.
- Rodapé preparado para imagem de fundo.
- Sem Node, sem build e sem dependências obrigatórias.

## Como abrir

1. Abra esta pasta no VS Code.
2. Instale a extensão **Live Server**.
3. Clique com o botão direito em `index.html`.
4. Escolha **Open with Live Server**.

## Imagens que você deve adicionar

Em `assets/` coloque:

- `erick-zaratini.webp`
- `footer-background.jpg`

Se as imagens não existirem, o layout continua funcionando com os fallbacks.

## Estrutura

```text
ez-zaratini-final-v2/
├── index.html
├── css/
├── jss/
├── assets/
│   ├── certificados/
│   ├── zara-ai.webp
│   ├── zara-hero.png
│   ├── curriculo.pdf
│   ├── erick-zaratini.webp       <- adicionar
│   └── footer-background.jpg    <- adicionar
└── README.md
```


### Atualização visual — ícones e ambiência
- Ícones sociais usando Bootstrap Icons (brand icons reais para Instagram, LinkedIn, GitHub e WhatsApp; Gmail com envelope + marca G).
- Ícones de Soft Skills e traços pessoais receberam tratamento neon/glass customizado.
- Fundo ganhou luzes ambientais animadas e discretas, respeitando `prefers-reduced-motion`.

## CORVO AURORA // NEON SKYLINE (versão final)
O Game Lab foi atualizado para um arcade neon leve e autoral:
- Corvo preto com aura verde fluorescente e partículas.
- Coleta de Sol, Estrela, Lua, Aurora e Eclipse raro.
- Sistema de combo com multiplicador progressivo.
- Praias, cidades e desertos com transições suaves.
- Clima Dia, Chuva e Noite.
- Penas de corvo e morcegos em parallax no fundo.
- Só cair no chão encerra a partida; cenário e elementos visuais não são obstáculos letais.
- Recorde em localStorage, efeitos sonoros gerados no navegador e controles por toque/espaço/seta.
- `corvo-aurora-standalone.html` também pode ser aberto sozinho no navegador.


## Otimização de desempenho — versão Aurora Smooth

- O jogo agora pausa totalmente quando sai da área visível da página.
- O loop respeita a visibilidade da aba e reduz o custo quando o jogo está parado.
- O canvas usa resolução interna adaptativa, preservando a proporção visual.
- HUD e efeitos secundários são atualizados com menor frequência para reduzir trabalho no DOM.
- Partículas, penas, morcegos, chuva e trilha do corvo têm limites adaptativos em dispositivos mais fracos.
- Imagens PNG grandes do portfólio foram convertidas para WebP e carregadas de forma assíncrona/lazy quando apropriado.
