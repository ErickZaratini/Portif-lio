const knowledgeBase = [
  {
    id: 'identidade',
    keywords: ['quem é a zara', 'quem e a zara', 'sobre você', 'sobre voce', 'se apresente', 'nome da assistente', 'zara', 'assistente virtual', 'quem é você'],
    answer: `Eu sou a **Zara**, a assistente virtual do portfólio. 🐦‍⬛

Fui criada para apresentar o trabalho do **Erick Zaratini da Crus** de um jeito simples e direto. Pode me perguntar sobre **experiência profissional, formação, Python, IA, projetos, tecnologias ou contato**.

Minha especialidade é transformar a história profissional do Erick em respostas rápidas — com um toque de personalidade.`
  },
  {
    id: 'localizacao',
    keywords: ['onde mora', 'localização', 'localizacao', 'cidade', 'caraguatatuba', 'mora'],
    answer: `O Erick está em **Martim de Sá, Caraguatatuba / SP** — litoral norte de São Paulo. 🏖️

Aberto a oportunidades **remotas** (preferência) e presenciais na região.`
  },
  {
    id: 'experiencia',
    keywords: ['experiência', 'experiencia', 'trabalhou', 'trabalho', 'emprego', 'carreira', 'profissional'],
    answer: `A trajetória profissional do Erick tem 4 marcos: 📋

**🔧 Rao Comércio** — Ajudante Geral (3 meses)
Apoio operacional, movimentação e separação de produtos.

**🛒 Yellow Toys Magazine** — Assistente de E-commerce (2021–2023)
Operação em Mercado Livre, Americanas, Shopee e B2B; estoque, separação, embalagem e expedição; atendimento via WhatsApp/e-mail.

**🏪 Estrela do Lar** — Estoquista Líder / Operador de Loja (2023–2026)
Atendimento, caixa, reposição, organização de setores e estoque, conferência fiscal, suporte à operação e **liderança**.

**💼 Freelance** — Vendas Online / Marketing Digital
Projetos digitais, vendas online e uso de ferramentas de marketing e IA.`
  },
  {
    id: 'perfil',
    keywords: ['quem é', 'quem e', 'erick', 'erick zaratini', 'sobre o erick', 'perfil', 'apresentação', 'apresentacao'],
    answer: `O **Erick Zaratini da Crus** é um profissional em transição para Tecnologia, com uma trajetória que combina **operações, e-commerce, atendimento e organização de processos** com uma formação crescente em **Python, Inteligência Artificial, LLMs e desenvolvimento web**.

Hoje, o foco dele está em transformar estudo em prática, criando projetos próprios e buscando oportunidades de entrada em **Dados, IA Generativa, Automação, BI e Desenvolvimento**.

Neste portfólio você consegue enxergar essa evolução de forma concreta: **experiência de negócio + formação técnica + projetos + curiosidade por tecnologia**. 🚀`,
  },
  {
    id: 'formacao',
    keywords: ['formação', 'formacao', 'curso', 'estuda', 'estudou', 'certificado', 'certificação', 'fiap', 'soulcode'],
    answer: `A formação do Erick foi construída em camadas — começando por fundamentos técnicos e avançando para **Python, IA, LLMs e desenvolvimento digital**. 📚

**FIAP**
• Python Development — **80h** (2026)
• Generative AI for Design — **60h** (2026)
• Marketing em Plataformas de Social Media — **60h** (2023)

**SoulCode + Neoch**
• IA / LLM — Bootcamp — **160h** (2026)
• Tech English — **240h** (2025)
• Criação de Conteúdo Viral — 2026

**Senar Play**
• Excel Intermediário — 2025

Somando apenas as formações que possuem **carga horária explícita** nos certificados, são **600 horas de estudo documentadas**. O portfólio também permite abrir e conferir os certificados em PDF. ✅`,
  },
  {
    id: 'ia',
    keywords: ['ia', 'inteligência artificial', 'inteligencia artificial', 'llm', 'ai', 'machine learning', 'prompt', 'gpt', 'agente'],
    answer: `A trilha de **Inteligência Artificial** é uma das áreas centrais do desenvolvimento profissional do Erick. 🤖

Ele estudou:
• **IA / LLM** — Bootcamp SoulCode + Neoch (**160h**)
• **Google Cloud, Vertex AI e Agent Builder**
• **Generative AI for Design** — FIAP (**60h**)

O foco está em **LLMs, prompt engineering, agentes de IA e aplicação prática da IA em produtos e processos**. E sim: este próprio portfólio usa a Zara como exemplo de uma experiência digital construída para responder sobre a carreira dele. 🐦‍⬛`
  },
  {
    id: 'python',
    keywords: ['python', 'programação', 'programacao', 'backend', 'back-end', 'flask', 'poo'],
    answer: `**Python** é a linguagem principal dele! 🐍

Fez o **Python Development** pela FIAP (80h), cobrindo lógica, POO, estruturas de dados e desenvolvimento.

Domina também:
• **Flask** (micro-framework web)
• **APIs REST**
• **Programação Orientada a Objetos**
• **Tratamento de erros** e estrutura modular

Projetos práticos: **Calculadora Z** (POO + tratamento de erros) e **ZaratiniIA**.`
  },
  {
    id: 'ingles',
    keywords: ['inglês', 'ingles', 'english', 'idioma', 'fluente', 'tech english'],
    answer: `Estudou **Tech English** pela SoulCode — **240h** focadas em inglês técnico para tecnologia. 🇬🇧

Cobre **leitura de documentação, termos técnicos, escrita de código e comunicação profissional**. Ele lê documentações e acompanha conteúdos técnicos em inglês sem problemas.`
  },
  {
    id: 'tecnologias',
    keywords: ['tecnologia', 'tecnologias', 'stack', 'habilidade', 'skill', 'ferramenta', 'sabe', 'domina', 'conhecimento'],
    answer: `A stack do Erick combina **desenvolvimento + IA + ferramentas digitais**. 🛠️

**IA & LLM:** IA Generativa, LLMs, Prompt Engineering, agentes de IA
**Programação:** Python, Flask, POO, JavaScript
**Web & APIs:** HTML5, CSS3, APIs REST, Git, GitHub, VS Code
**Dados:** fundamentos de análise, estruturas de dados, banco de dados e Excel
**Negócios digitais:** e-commerce, marketplaces, atendimento e marketing digital

O diferencial técnico está justamente em conectar **tecnologia com problemas reais de negócio**.`
  },
  {
    id: 'frontend',
    keywords: ['front-end', 'frontend', 'html', 'css', 'javascript', 'js', 'web', 'site', 'responsivo'],
    answer: `No **front-end** ele trabalha com: 🎨

• **HTML5** semântico
• **CSS3** — Grid, Flexbox, animações, variáveis e responsividade
• **JavaScript** — ES6+, manipulação de DOM, módulos

Esse portfólio é 100% construído com essas tecnologias — do zero, sem frameworks pesados. Dá uma olhada no código no GitHub dele! 😏`
  },
  {
    id: 'projetos',
    keywords: ['projeto', 'projetos', 'portfolio', 'portfólio', 'portifolio', 'construiu', 'criou', 'fez'],
    answer: `Os principais projetos do portfólio mostram o lado prático da formação. 💻

**🌐 EZ// Portfólio Digital** *(este site!)*
Portfólio com HTML, CSS e JavaScript puro. Inclui a mim (Zara AI), certificações com visualizador de PDF, seção de trajetória e o jogo ZARA // FLIGHT.

**🤖 ZaratiniIA** — Plataforma de IA
Landing page / conceito de plataforma SaaS com foco em IA e experiência digital.

**🧮 Calculadora Z** — Python
Aplicação com POO, tratamento de erros e estrutura modular.

**🐦‍⬛ ZARA // FLIGHT**
Mini-game com temática do mascote corvo — coleta de conhecimento tech.

**📦 GitHub:** github.com/erickzaratini`
  },
  {
    id: 'objetivo',
    keywords: ['objetivo', 'busca', 'procura', 'disponível', 'disponivel', 'vaga', 'trabalhar', 'oportunidade', 'contratar'],
    answer: `O Erick está em **transição ativa para Tecnologia** e busca posição **Júnior/entrada**. 🎯

**Áreas de interesse:**
• **Dados** e Análise
• **IA Generativa** e **LLM**
• **Automação**
• **BI** (Business Intelligence)
• **Desenvolvimento** (front ou back)

**Preferência:** trabalho **remoto**.

**O que oferece:**
• Experiência real em operações, varejo e e-commerce
• Visão de negócio + tecnologia
• 600h de formações com carga horária explícita, documentadas em certificados
• Projetos práticos (Python, IA, web)`
  },
  {
    id: 'contato',
    keywords: ['contato', 'email', 'e-mail', 'telefone', 'whatsapp', 'falar', 'chamar', 'linkedin', 'github', 'instagram'],
    answer: `Fala com ele! 📬

📧 **E-mail:** zaratinidacrus@gmail.com
💬 **WhatsApp:** (11) 98887-2334
💼 **LinkedIn:** linkedin.com/in/erickzaratini
🐙 **GitHub:** github.com/erickzaratini
📷 **Instagram:** @erick.zaratini

Também tem o botão **"Ver Currículo"** no topo do site pra baixar o PDF completo!`
  },
  {
    id: 'curriculo',
    keywords: ['currículo', 'curriculo', 'cv', 'pdf', 'baixar', 'download'],
    answer: `Você pode baixar o **currículo completo em PDF** pelo botão **"Ver Currículo"** no topo da página. 📄

Lá tem tudo: perfil profissional, objetivo, experiência detalhada, formação, competências e diferenciais.`
  },
  {
    id: 'personalidade',
    keywords: ['personalidade', 'característica', 'caracteristica', 'qualidade', 'soft skill', 'perfil'],
    answer: `As principais **soft skills** dele: 💪

• **Adaptabilidade** — transitou de operações para tecnologia
• **Trabalho em equipe** — experiência em varejo, e-commerce e liderança
• **Comunicação clara** — atendimento direto ao cliente
• **Responsabilidade** — controle de estoque e caixa
• **Foco em resultados** — sempre entregando o que promete
• **Liderança** — atuou como Estoquista Líder
• **Curiosidade** — mantém uma rotina contínua de estudos e projetos

O perfil combina **adaptabilidade, curiosidade e disposição para aprender na prática**.`
  },
  {
    id: 'diferencial',
    keywords: ['diferencial', 'por que contratar', 'porque contratar', 'por que escolher', 'vantagem'],
    answer: `O perfil profissional do Erick combina alguns pontos importantes: 🎯

**1️⃣ Visão de negócio + tecnologia**
Vem de operações, varejo e e-commerce. Entende processos reais, não só código.

**2️⃣ Liderança comprovada**
Foi **Estoquista Líder** na Estrela do Lar — sabe coordenar equipe e processos.

**3️⃣ Formação técnica documentada**
600h de formações com carga horária explícita, documentadas em certificados.

**4️⃣ Autodidata de verdade**
Construiu este portfólio, o jogo e o chatbot sozinho — do zero.

**5️⃣ Aprendizado colocado em prática**
Projetos próprios com Python, Flask, APIs REST, Git/GitHub e desenvolvimento web.`,
  },
  {
    id: 'disponibilidade',
    keywords: ['disponível', 'disponivel', 'quando pode', 'quando começa', 'imediato', 'prazo'],
    answer: `O Erick está **disponível imediatamente** para começar. 🚀

**Preferência:** trabalho **remoto**
**Localização:** Caraguatatuba / SP (horário comercial SP)

Para conversar: **zaratinidacrus@gmail.com** ou **(11) 98887-2334**`
  },
  {
    id: 'freelance',
    keywords: ['freelance', 'freelancer', 'trabalho autonomo', 'autônomo', 'bico'],
    answer: `Sim! O Erick tem experiência como **Freelancer** em vendas online e marketing digital. 💼

**O que ele já fez:**
• Projetos digitais para negócios locais
• Vendas online e uso de ferramentas de marketing
• Aplicação prática de IA para produtividade

Isso mostra que ele **entende tanto o lado técnico quanto o comercial** — combinação rara em tech.`
  }
];

const aliases = {
  'xp': 'experiencia', 'exp': 'experiencia', 'job': 'experiencia',
  'tech': 'tecnologias', 'stack': 'tecnologias', 'skills': 'tecnologias',
  'ia': 'ia', 'ai': 'ia', 'ml': 'ia',
  'contato': 'contato', 'email': 'contato', 'whats': 'contato', 'zap': 'contato',
  'cv': 'curriculo', 'resume': 'curriculo',
  'formacao': 'formacao', 'estudo': 'formacao', 'curso': 'formacao',
  'project': 'projetos', 'portfolio': 'projetos', 'erick': 'perfil', 'perfil': 'perfil'
};

const fallbacks = [
  `Hmm, essa eu não peguei. 🤔 Tenta perguntar sobre **experiência**, **formação**, **tecnologias**, **projetos** ou **contato**. Ou chama o Erick direto: **zaratinidacrus@gmail.com**`,
  `Não entendi 100%. 🐦‍⬛ Reformula aí? Posso falar sobre: **carreira**, **certificados**, **skills**, **IA** ou **como entrar em contato**.`,
  `Essa pergunta fugiu do meu ninho. 😅 Tenta algo como "**quais tecnologias ele sabe?**" ou "**onde ele trabalhou?**"`
];

const greetings = ['oi', 'olá', 'ola', 'hey', 'e aí', 'eai', 'opa', 'bom dia', 'boa tarde', 'boa noite', 'fala'];
const greetingAnswers = [
  `E aí! 🐦‍⬛ Sou a **Zara**, assistente do Erick. Pode perguntar sobre **experiência**, **formação**, **tecnologias** ou **projetos**!`,
  `Opa, chegou! 😎 Sou a **Zara**. Quer saber sobre a carreira do Erick, os cursos ou as techs que ele domina? Manda a pergunta!`,
  `Salve! 🐦‍⬛ Tô aqui pra falar tudo sobre o **Erick Zaratini**. O que você quer saber? **Experiência**, **formação**, **skills**?`
];

const thanks = ['obrigado', 'obrigada', 'valeu', 'vlw', 'thanks', 'brigado'];
const thanksAnswers = [
  'Tamo junto! 🐦‍⬛ Qualquer coisa é só chamar.',
  'Por nada! Se quiser saber mais, é só perguntar. 😏',
  'Disponha! O Erick vai adorar conversar com você — dá uma olhada no LinkedIn dele também!'
];

window.ZaraKnowledge = { knowledgeBase, aliases, fallbacks, greetings, greetingAnswers, thanks, thanksAnswers };
