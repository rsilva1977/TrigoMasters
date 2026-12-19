# 📐 TrigoMaster — Jogo Educativo de Trigonometria

**TrigoMaster** é uma aplicação web estática e interativa, pronta para publicar diretamente no **GitHub Pages**, concebida para ensinar os fundamentos da trigonometria aos alunos através de mecânicas de jogo.

## 🎯 O que os alunos aprendem

A campanha divide-se em **5 Mundos progressivos** + **Arena Contra-Relógio** + **Laboratório Interativo**:

1. **Mundo 1 — O Triângulo Retângulo**: Identificar a Hipotenusa, o Cateto Oposto e o Cateto Adjacente clicando diretamente nos lados de triângulos em várias orientações.
2. **Mundo 2 — O Poder do SOH-CAH-TOA**: Construir e simplificar frações para seno, cosseno e tangente e escolher a razão certa para cada par de lados.
3. **Mundo 3 — Ângulos Notáveis**: Memorizar e aplicar os valores exatos de $30^\circ$, $45^\circ$ e $60^\circ$ (diretos e inversos).
4. **Mundo 4 — Missão Medidas**: Resolver cenários ilustrados do mundo real (farol, rampa de skate, escada na parede, papagaio de papel, árvore, foguetão e ponte levadiça).
5. **Mundo 5 — Círculo Trigonométrico**: Arrastar o ponto diretamente no círculo unitário interativo, converter graus ↔ radianos e dominar os sinais nos 4 quadrantes.
6. **Arena Trigonométrica (Modo Arcade)**: Desafio misto de 90 segundos com 3 vidas, multiplicador de combo e recorde local.
7. **Laboratório Interativo**:
   - **Círculo Unitário & Ondas**: Arrasta o ângulo e observa em tempo real $\sin(\theta)$, $\cos(\theta)$, $\tan(\theta)$, radianos e o traçado sincronizado das ondas sinusoidal e cossenoidal.
   - **Construtor de Triângulo**: Ajusta o ângulo $\theta$ e a hipotenusa para comprovar visualmente que as razões trigonométricas dependem apenas do ângulo.

## 🎮 Funcionalidades de Jogo

- Sistema de **XP e Patentes** (*Aprendiz de Ângulos* até *Grão-Mestre Trigonométrico*)
- **1 a 3 Estrelas** por mundo, **3 Vidas**, **Combos** e efeitos de partículas
- **8 Medalhas / Conquistas** guardadas automaticamente no `localStorage`
- **Guia Rápido de Fórmulas** acessível em qualquer momento durante o jogo
- **Efeitos sonoros sintetizados** via Web Audio API (sem ficheiros externos, com botão ligar/desligar)
- **Atalhos de teclado** (`1`–`4` para escolher opções, `Enter` para confirmar/avançar)
- **Zero dependências externas** e caminhos 100% relativos

## 🚀 Como publicar no GitHub Pages

Como a aplicação é 100% estática (HTML5, CSS3 e ES Modules) e usa caminhos relativos (`./`), funciona de imediato em qualquer repositório GitHub Pages (`https://<utilizador>.github.io/<repositorio>/`):

### Opção A — Automática via GitHub Actions (já incluída)
1. Cria um repositório no GitHub e faz `git push` para a branch `main`.
2. No repositório, vai a **Settings → Pages**.
3. Em **Build and deployment → Source**, escolhe **GitHub Actions**.
4. O workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) publica automaticamente o site a cada push na `main`.

### Opção B — Publicação direta a partir da branch
1. Faz `git push` para a branch `main`.
2. Vai a **Settings → Pages**.
3. Em **Source**, escolhe **Deploy from a branch**, seleciona `main` e a pasta `/ (root)`.
4. O ficheiro `.nojekyll` já está incluído para servir os módulos JavaScript diretamente sem processamento Jekyll.

## 💻 Executar localmente e testar

Para correr localmente (necessário um servidor HTTP simples por causa dos ES Modules):

```bash
python3 -m http.server 8080
```

Depois abre `http://localhost:8080` no navegador.

Para executar os testes unitários da lógica matemática e dos geradores de perguntas (requer Node.js 18+):

```bash
node --test tests/math.test.mjs
```
