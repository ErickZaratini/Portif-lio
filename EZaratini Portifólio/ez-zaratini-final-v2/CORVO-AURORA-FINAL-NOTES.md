# CORVO AURORA // FINAL GAME POLISH

Esta versão atualiza o Game Lab do portfólio com foco em game feel e desempenho:

- Canvas lógico 960x540 para renderização consistente e leve.
- Física com gravidade/impulso em pixels por segundo.
- Buffer de input curto para não perder toques rápidos.
- Velocidade inicial moderada com aceleração progressiva bem suave.
- Padrões de coleta (arco, zigue-zague, escada) para criar micro-objetivos.
- Combo x1–x5 com pontuação crescente.
- Sol, Estrela, Lua, Aurora e Eclipse raro.
- Eclipse tem burst, flash e banner especiais.
- Só tocar o chão causa Game Over.
- Topo, coqueiros, prédios, cactos e elementos do cenário são sempre atravessáveis.
- Praias, cidades e desertos neon com crossfade.
- Dia, chuva e noite com transição contínua.
- 4 camadas de sensação de profundidade/parallax.
- Penas de corvo e morcegos animados ao fundo, com baixa opacidade.
- Partículas limitadas para manter frame time previsível.
- Chuva e penas movidas no update, não durante o desenho.
- Janelas da cidade determinísticas (sem Math.random() por frame).
- WebAudio opcional, ativado somente após interação do usuário.
- Recorde em localStorage.
- `corvo-aurora-standalone.html` incluído para testar o jogo isoladamente.
