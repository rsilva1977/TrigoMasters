import {
  PYTHAGOREAN_TRIPLES,
  SPECIAL_ANGLES,
  angularDistanceDeg,
  formatDecimal,
  formatFraction,
  pickRandom,
  shuffleArray,
} from './trig.js';

export const WORLDS = [
  {
    id: 'world-1',
    number: 1,
    title: 'O Triângulo Retângulo',
    subtitle: 'Hipotenusa, Cateto Oposto e Cateto Adjacente',
    icon: '📐',
    color: '#fbbf24',
    questionCount: 6,
    lesson: {
      title: 'Conhece os 3 Lados do Triângulo Retângulo',
      summary:
        'Antes de usar seno, cosseno ou tangente, tens de identificar cada lado em relação ao ângulo θ escolhido!',
      cards: [
        {
          tag: 'Hipotenusa (H)',
          color: 'gold',
          text: 'É sempre o lado mais comprido e fica em frente ao ângulo reto (90°).',
        },
        {
          tag: 'Cateto Oposto (O)',
          color: 'rose',
          text: 'É o lado que fica diretamente em frente ao ângulo θ que estás a observar.',
        },
        {
          tag: 'Cateto Adjacente (A)',
          color: 'cyan',
          text: 'É o cateto que toca (encosta) no ângulo θ, sem ser a hipotenusa.',
        },
      ],
      tip: 'Atenção: se o ângulo θ mudar para o outro vértice agudo, o Oposto e o Adjacente trocam de lugar!',
    },
  },
  {
    id: 'world-2',
    number: 2,
    title: 'O Poder do SOH-CAH-TOA',
    subtitle: 'Razões trigonométricas: Seno, Cosseno e Tangente',
    icon: '⚡',
    color: '#38bdf8',
    questionCount: 6,
    lesson: {
      title: 'A Fórmula Mágica: SOH · CAH · TOA',
      summary:
        'As razões trigonométricas comparam dois lados de um triângulo retângulo. Usa a mnemónica SOH-CAH-TOA:',
      cards: [
        {
          tag: 'SOH → sen(θ) = O / H',
          color: 'rose',
          text: 'Seno = Cateto Oposto a dividir pela Hipotenusa.',
        },
        {
          tag: 'CAH → cos(θ) = A / H',
          color: 'cyan',
          text: 'Cosseno = Cateto Adjacente a dividir pela Hipotenusa.',
        },
        {
          tag: 'TOA → tan(θ) = O / A',
          color: 'emerald',
          text: 'Tangente = Cateto Oposto a dividir pelo Cateto Adjacente.',
        },
      ],
      tip: 'Lembra-te: numa fração, o seno e o cosseno de um ângulo agudo são sempre menores que 1 porque a hipotenusa é o maior lado!',
    },
  },
  {
    id: 'world-3',
    number: 3,
    title: 'Ângulos Notáveis',
    subtitle: 'Domina 30°, 45° e 60° de cabeça',
    icon: '⭐',
    color: '#a78bfa',
    questionCount: 7,
    lesson: {
      title: 'Truque 1-2-3 para 30°, 45° e 60°',
      summary:
        'Estes três ângulos aparecem em todo o lado! Memoriza o padrão da tabela com raiz quadrada sobre 2:',
      cards: [
        {
          tag: 'Seno (1 - 2 - 3)',
          color: 'rose',
          text: 'sen(30°) = 1/2   ·   sen(45°) = √2/2   ·   sen(60°) = √3/2',
        },
        {
          tag: 'Cosseno (3 - 2 - 1)',
          color: 'cyan',
          text: 'cos(30°) = √3/2   ·   cos(45°) = √2/2   ·   cos(60°) = 1/2',
        },
        {
          tag: 'Tangente',
          color: 'emerald',
          text: 'tan(30°) = √3/3   ·   tan(45°) = 1   ·   tan(60°) = √3',
        },
      ],
      tip: 'Repara na simetria: sen(30°) = cos(60°) = 1/2, e em 45° o seno e o cosseno são exatamente iguais!',
    },
  },
  {
    id: 'world-4',
    number: 4,
    title: 'Missão Medidas',
    subtitle: 'Resolve problemas reais com trigonometria',
    icon: '🚀',
    color: '#34d399',
    questionCount: 6,
    lesson: {
      title: 'Medir o Inacessível Sem Fita Métrica',
      summary:
        'Com apenas um ângulo e uma distância, consegues calcular alturas de faróis, comprimentos de rampas ou inclinações!',
      cards: [
        {
          tag: 'Passo 1: Identifica',
          color: 'gold',
          text: 'Vê que lado tens e que lado queres descobrir (O, A ou H).',
        },
        {
          tag: 'Passo 2: Escolhe a Razão',
          color: 'cyan',
          text: 'Tens A e queres O? Usa tan(θ). Tens H e queres O? Usa sen(θ).',
        },
        {
          tag: 'Passo 3: Isola o x',
          color: 'emerald',
          text: 'Multiplica ou divide! Ex: se sen(30°) = x / 10, então x = 10 × 0,5 = 5.',
        },
      ],
      tip: 'Usa valores conhecidos: sen(30°) = 0,5 · cos(60°) = 0,5 · tan(45°) = 1 · √2 ≈ 1,41 · √3 ≈ 1,73.',
    },
  },
  {
    id: 'world-5',
    number: 5,
    title: 'Círculo Trigonométrico',
    subtitle: 'Raio 1, Quadrantes e Radianos',
    icon: '🧭',
    color: '#fb7185',
    questionCount: 7,
    lesson: {
      title: 'O Círculo de Raio 1 e os Radianos',
      summary:
        'No círculo unitário (centro na origem e raio = 1), qualquer ponto na circunferência tem coordenadas (cos θ, sen θ)!',
      cards: [
        {
          tag: 'Coordenada X = cos(θ)',
          color: 'cyan',
          text: 'À direita (1.º e 4.º Q) é positivo; à esquerda (2.º e 3.º Q) é negativo.',
        },
        {
          tag: 'Coordenada Y = sen(θ)',
          color: 'rose',
          text: 'Em cima (1.º e 2.º Q) é positivo; em baixo (3.º e 4.º Q) é negativo.',
        },
        {
          tag: 'Radianos (π = 180°)',
          color: 'violet',
          text: '90° = π/2 · 180° = π · 270° = 3π/2 · 360° = 2π. Meia volta vale π!',
        },
      ],
      tip: 'Neste mundo vais poder rodar o ponto diretamente no círculo unitário interativo!',
    },
  },
];

export const ARENA_META = {
  id: 'arena',
  number: 6,
  title: 'Arena Trigonométrica',
  subtitle: 'Desafio misto contra-relógio com multiplicador de combo',
  icon: '🏆',
  color: '#f59e0b',
  isArena: true,
  timeLimitSeconds: 90,
};

let uidCounter = 0;
function nextId(prefix) {
  uidCounter += 1;
  return `${prefix}-${uidCounter}-${Math.random().toString(36).slice(2, 6)}`;
}

// ---------- WORLD 1: Right Triangle Sides ----------
function generateWorld1Questions(count = 6) {
  const sideTargets = ['hyp', 'opp', 'adj', 'opp', 'adj', 'hyp', 'opp', 'adj'];
  const sideNames = {
    hyp: { na: 'na Hipotenusa', da: 'da Hipotenusa', label: 'Hipotenusa' },
    opp: { na: 'no Cateto Oposto', da: 'do Cateto Oposto', label: 'Cateto Oposto' },
    adj: { na: 'no Cateto Adjacente', da: 'do Cateto Adjacente', label: 'Cateto Adjacente' },
  };
  const sideHints = {
    hyp: 'Procura o lado mais comprido, diretamente em frente ao quadradinho do ângulo reto (90°).',
    opp: 'Olha a partir do ângulo θ destacado a dourado e atravessa o triângulo para o lado que está em frente.',
    adj: 'É o lado que forma o ângulo θ juntamente com a hipotenusa (não é o lado maior).',
  };
  const sideExplanations = {
    hyp: 'A Hipotenusa é sempre o lado oposto ao ângulo de 90° e o mais comprido do triângulo retângulo.',
    opp: 'O Cateto Oposto é o lado que não toca no ângulo θ — está exatamente em frente a ele.',
    adj: 'O Cateto Adjacente encosta diretamente no ângulo θ e forma o ângulo reto com o cateto oposto.',
  };

  const orientations = [0, 1, 2, 3];
  const questions = [];

  for (let i = 0; i < count; i++) {
    const targetSide = sideTargets[i % sideTargets.length];
    const orientation = orientations[i % orientations.length];
    const thetaAtTop = i % 2 === 1;
    const isClickMode = i < count - 2; // 4 interactive clicks on triangle + 2 angle-swap conceptual choices

    if (isClickMode) {
      const letters = shuffleArray(['a', 'b', 'c']);
      const labels = { opp: letters[0], adj: letters[1], hyp: letters[2] };
      questions.push({
        id: nextId('w1'),
        worldId: 'world-1',
        interactionType: 'triangle-click',
        badge: 'Toca no Lado',
        prompt: `Clica diretamente <strong>${sideNames[targetSide].na}</strong> relativamente ao ângulo <span class="math-accent">θ</span>.`,
        correctValue: targetSide,
        correctDisplay: `${sideNames[targetSide].label} (lado ${labels[targetSide]})`,
        hint: sideHints[targetSide],
        explanation: sideExplanations[targetSide],
        visual: {
          kind: 'triangle',
          interactiveSides: true,
          orientation,
          thetaAtTop,
          labels,
          angleLabel: 'θ',
          highlightSide: null,
        },
      });
    } else {
      const triple = pickRandom(PYTHAGOREAN_TRIPLES.slice(0, 6));
      const labels = {
        opp: `${triple.opp} cm`,
        adj: `${triple.adj} cm`,
        hyp: `${triple.hyp} cm`,
      };
      const correctLabel = labels[targetSide];
      const options = shuffleArray([
        { value: labels.opp, label: labels.opp },
        { value: labels.adj, label: labels.adj },
        { value: labels.hyp, label: labels.hyp },
      ]);

      questions.push({
        id: nextId('w1'),
        worldId: 'world-1',
        interactionType: 'choice',
        badge: 'Identifica a Medida',
        prompt: `Neste triângulo, qual é a medida <strong>${sideNames[targetSide].da}</strong> em relação ao ângulo <span class="math-accent">θ</span>?`,
        options,
        correctValue: correctLabel,
        hint: sideHints[targetSide],
        explanation: `${sideExplanations[targetSide]} Aqui corresponde ao lado de <strong>${correctLabel}</strong>.`,
        visual: {
          kind: 'triangle',
          interactiveSides: false,
          orientation,
          thetaAtTop,
          labels,
          angleLabel: 'θ',
          revealColorOnAnswer: targetSide,
        },
      });
    }
  }

  return questions;
}

// ---------- WORLD 2: SOH-CAH-TOA ----------
function generateWorld2Questions(count = 6) {
  const fns = [
    {
      key: 'sin',
      label: 'sen(θ)',
      formula: 'O / H',
      mnemonic: 'SOH',
      desc: 'Cateto Oposto / Hipotenusa',
      getPair: (t) => [t.opp, t.hyp],
      sides: ['opp', 'hyp'],
    },
    {
      key: 'cos',
      label: 'cos(θ)',
      formula: 'A / H',
      mnemonic: 'CAH',
      desc: 'Cateto Adjacente / Hipotenusa',
      getPair: (t) => [t.adj, t.hyp],
      sides: ['adj', 'hyp'],
    },
    {
      key: 'tan',
      label: 'tan(θ)',
      formula: 'O / A',
      mnemonic: 'TOA',
      desc: 'Cateto Oposto / Cateto Adjacente',
      getPair: (t) => [t.opp, t.adj],
      sides: ['opp', 'adj'],
    },
  ];

  const questions = [];
  const triples = shuffleArray(PYTHAGOREAN_TRIPLES);

  for (let i = 0; i < count; i++) {
    const fn = fns[i % fns.length];
    const triple = triples[i % triples.length];
    const orientation = i % 4;
    const thetaAtTop = i % 2 === 1;

    if (i % 3 === 2) {
      // Which trig function connects these two highlighted sides?
      const options = shuffleArray(
        fns.map((f) => ({
          value: f.key,
          label: `${f.label}`,
          sublabel: f.formula,
        }))
      );
      questions.push({
        id: nextId('w2'),
        worldId: 'world-2',
        interactionType: 'choice',
        badge: 'Escolhe a Razão',
        prompt: `Que razão trigonométrica relaciona os <strong>dois lados destacados</strong> no triângulo?`,
        options,
        correctValue: fn.key,
        correctDisplay: `${fn.label} = ${fn.formula}`,
        hint: `Identifica quais os dois lados destacados em relação a θ e recorda: SOH (O/H), CAH (A/H), TOA (O/A).`,
        explanation: `Os lados destacados são ${fn.desc.replace('/', 'e')}. Por <strong>${fn.mnemonic}</strong>, usamos <strong>${fn.label} = ${fn.formula}</strong>.`,
        visual: {
          kind: 'triangle',
          interactiveSides: false,
          orientation,
          thetaAtTop,
          labels: {
            opp: fn.sides.includes('opp') ? `${triple.opp}` : '',
            adj: fn.sides.includes('adj') ? `${triple.adj}` : '',
            hyp: fn.sides.includes('hyp') ? `${triple.hyp}` : '',
          },
          highlightSides: fn.sides,
          angleLabel: 'θ',
        },
      });
    } else {
      // Calculate exact simplified fraction for sin/cos/tan
      const [num, den] = fn.getPair(triple);
      const correctFrac = formatFraction(num, den);
      const rawCandidates = [
        formatFraction(triple.opp, triple.hyp),
        formatFraction(triple.adj, triple.hyp),
        formatFraction(triple.opp, triple.adj),
        formatFraction(triple.adj, triple.opp),
        formatFraction(triple.hyp, triple.opp),
        formatFraction(triple.hyp, triple.adj),
      ];
      const uniqueDistractors = [...new Set(rawCandidates)].filter((v) => v !== correctFrac);
      const options = shuffleArray([correctFrac, ...uniqueDistractors.slice(0, 3)]).map((val) => ({
        value: val,
        label: val,
      }));

      questions.push({
        id: nextId('w2'),
        worldId: 'world-2',
        interactionType: 'choice',
        badge: 'Calcula a Razão',
        prompt: `Observa o triângulo retângulo. Qual é o valor de <strong>${fn.label}</strong> (fração simplificada)?`,
        options,
        correctValue: correctFrac,
        hint: `Usa ${fn.mnemonic}: ${fn.label} = ${fn.desc}. Identifica primeiro qual é o lado Oposto (${triple.opp}), Adjacente (${triple.adj}) e Hipotenusa (${triple.hyp}).`,
        explanation: `Por <strong>${fn.mnemonic}</strong>: ${fn.label} = ${fn.formula} = ${num}/${den}${
          correctFrac !== `${num}/${den}` ? ` = <strong>${correctFrac}</strong>` : ''
        }.`,
        visual: {
          kind: 'triangle',
          interactiveSides: false,
          orientation,
          thetaAtTop,
          labels: {
            opp: `${triple.opp}`,
            adj: `${triple.adj}`,
            hyp: `${triple.hyp}`,
          },
          angleLabel: 'θ',
        },
      });
    }
  }

  return questions;
}

// ---------- WORLD 3: Special Angles (30°, 45°, 60°) ----------
const NOTABLE_BANK = [
  { deg: 30, fn: 'sen', ans: '1/2', hint: 'Na sequência 1-2-3 do seno, 30° é o 1.º: √1 / 2 = 1/2.', tri: { opp: '1', adj: '√3', hyp: '2' } },
  { deg: 45, fn: 'sen', ans: '√2/2', hint: 'Em 45° (triângulo isósceles), seno e cosseno são iguais: √2/2.', tri: { opp: '1', adj: '1', hyp: '√2' } },
  { deg: 60, fn: 'sen', ans: '√3/2', hint: 'Na sequência 1-2-3 do seno, 60° é o 3.º: √3 / 2.', tri: { opp: '√3', adj: '1', hyp: '2' } },
  { deg: 30, fn: 'cos', ans: '√3/2', hint: 'Na sequência 3-2-1 do cosseno, 30° é o primeiro: √3 / 2.', tri: { opp: '1', adj: '√3', hyp: '2' } },
  { deg: 45, fn: 'cos', ans: '√2/2', hint: 'Num triângulo retângulo de 45°, os catetos são iguais: cos(45°) = 1/√2 = √2/2.', tri: { opp: '1', adj: '1', hyp: '√2' } },
  { deg: 60, fn: 'cos', ans: '1/2', hint: 'cos(60°) é igual a sen(30°): exatamente 1/2.', tri: { opp: '√3', adj: '1', hyp: '2' } },
  { deg: 30, fn: 'tan', ans: '√3/3', hint: 'tan(30°) = sen(30°)/cos(30°) = 1/√3 = √3/3.', tri: { opp: '1', adj: '√3', hyp: '2' } },
  { deg: 45, fn: 'tan', ans: '1', hint: 'Em 45°, o cateto oposto e o adjacente são iguais! Logo O / A = 1.', tri: { opp: '1', adj: '1', hyp: '√2' } },
  { deg: 60, fn: 'tan', ans: '√3', hint: 'tan(60°) = O / A = √3 / 1 = √3.', tri: { opp: '√3', adj: '1', hyp: '2' } },
];

const NOTABLE_POOL = ['1/2', '√2/2', '√3/2', '1', '√3', '√3/3', '0'];

function generateWorld3Questions(count = 7) {
  const selected = shuffleArray(NOTABLE_BANK).slice(0, count);

  return selected.map((item, idx) => {
    // Mix direct value questions and reverse angle questions
    const isReverse = idx >= count - 2 && item.ans !== '√2/2';
    if (isReverse) {
      const possibleAngles = [30, 45, 60];
      const options = shuffleArray(possibleAngles).map((d) => ({
        value: `${d}°`,
        label: `${d}°`,
      }));
      return {
        id: nextId('w3'),
        worldId: 'world-3',
        interactionType: 'choice',
        badge: 'Descobre o Ângulo',
        prompt: `Qual é o ângulo agudo <span class="math-accent">θ</span> tal que <strong>${item.fn}(θ) = ${item.ans}</strong>?`,
        options,
        correctValue: `${item.deg}°`,
        hint: item.hint,
        explanation: `Como ${item.fn}(${item.deg}°) = ${item.ans}, o ângulo procurado é <strong>${item.deg}°</strong>.`,
        visual: {
          kind: 'triangle',
          interactiveSides: false,
          orientation: idx % 2,
          thetaAtTop: false,
          angleDeg: item.deg,
          labels: item.tri,
          angleLabel: 'θ = ?',
        },
      };
    }

    const distractors = shuffleArray(NOTABLE_POOL.filter((v) => v !== item.ans)).slice(0, 3);
    const options = shuffleArray([item.ans, ...distractors]).map((v) => ({
      value: v,
      label: v,
    }));

    return {
      id: nextId('w3'),
      worldId: 'world-3',
      interactionType: 'choice',
      badge: 'Ângulo Notável',
      prompt: `Qual é o valor exato de <strong>${item.fn}(${item.deg}°)</strong>?`,
      options,
      correctValue: item.ans,
      hint: item.hint,
      explanation: `Usando o triângulo notável de ${item.deg}°: <strong>${item.fn}(${item.deg}°) = ${item.ans}</strong>.`,
      visual: {
        kind: 'triangle',
        interactiveSides: false,
        orientation: 0,
        thetaAtTop: false,
        angleDeg: item.deg,
        labels: { opp: '', adj: '', hyp: '' },
        angleLabel: `${item.deg}°`,
      },
    };
  });
}

// ---------- WORLD 4: Real-World Missions ----------
const MISSION_SCENARIOS = [
  {
    scene: 'lighthouse',
    badge: 'Missão Farol',
    prompt:
      'Estás num barco a <strong>20 m</strong> da base de um farol e olhas para o topo com um ângulo de elevação de <strong>45°</strong>. Qual é a altura <strong>h</strong> do farol?',
    correct: '20 m',
    distractors: ['10 m', '28,3 m', '14,1 m'],
    hint: 'Temos o Cateto Adjacente (20 m) e queremos o Cateto Oposto (h). Usa tan(45°) = h / 20.',
    explanation: 'Como tan(45°) = 1, então h / 20 = 1 ⇒ <strong>h = 20 m</strong>!',
    visual: {
      kind: 'scene',
      scene: 'lighthouse',
      angleLabel: '45°',
      labels: { opp: 'h = ?', adj: '20 m', hyp: '' },
    },
  },
  {
    scene: 'ramp',
    badge: 'Missão Rampa de Skate',
    prompt:
      'Uma rampa tem <strong>12 m</strong> de comprimento (hipotenusa) e sobe com um ângulo de <strong>30°</strong>. Qual é a altura <strong>h</strong> no topo da rampa?',
    correct: '6 m',
    distractors: ['10,4 m', '8,5 m', '4 m'],
    hint: 'Conhecemos a Hipotenusa (12 m) e queremos o Cateto Oposto (h). Usa sen(30°) = h / 12.',
    explanation: 'Como sen(30°) = 1/2 = 0,5, temos h = 12 × 0,5 = <strong>6 m</strong>.',
    visual: {
      kind: 'scene',
      scene: 'ramp',
      angleLabel: '30°',
      labels: { opp: 'h = ?', adj: '', hyp: '12 m' },
    },
  },
  {
    scene: 'ladder',
    badge: 'Missão Escada',
    prompt:
      'Uma escada de <strong>10 m</strong> está encostada a uma parede formando um ângulo de <strong>60°</strong> com o chão. A que distância <strong>d</strong> da parede está a base da escada?',
    correct: '5 m',
    distractors: ['8,7 m', '7,1 m', '20 m'],
    hint: 'A escada é a Hipotenusa (10 m) e a distância ao muro é o Cateto Adjacente (d). Usa cos(60°) = d / 10.',
    explanation: 'Como cos(60°) = 1/2 = 0,5, então d = 10 × 0,5 = <strong>5 m</strong>.',
    visual: {
      kind: 'scene',
      scene: 'ladder',
      angleLabel: '60°',
      labels: { opp: '', adj: 'd = ?', hyp: '10 m' },
    },
  },
  {
    scene: 'kite',
    badge: 'Missão Papagaio de Papel',
    prompt:
      'Um papagaio de papel voa preso a um fio esticado de <strong>30 m</strong> que faz <strong>30°</strong> com a horizontal. A que altura <strong>h</strong> está o papagaio (acima da mão)?',
    correct: '15 m',
    distractors: ['26 m', '21,2 m', '10 m'],
    hint: 'O fio esticado é a Hipotenusa (30 m) e a altura é o Cateto Oposto (h). Usa sen(30°).',
    explanation: 'sen(30°) = h / 30 ⇒ h = 30 × 0,5 = <strong>15 m</strong>.',
    visual: {
      kind: 'scene',
      scene: 'kite',
      angleLabel: '30°',
      labels: { opp: 'h = ?', adj: '', hyp: '30 m' },
    },
  },
  {
    scene: 'tree',
    badge: 'Missão Sombra da Árvore',
    prompt:
      'Uma árvore de <strong>10 m</strong> projeta uma sombra de <strong>10 m</strong> no chão. Qual é o ângulo <strong>θ</strong> de elevação do Sol?',
    correct: '45°',
    distractors: ['30°', '60°', '90°'],
    hint: 'Conhecemos o Oposto (10 m) e o Adjacente (10 m). Calcula tan(θ) = 10 / 10.',
    explanation: 'tan(θ) = 10 / 10 = 1. O único ângulo agudo com tangente igual a 1 é <strong>45°</strong>!',
    visual: {
      kind: 'scene',
      scene: 'tree',
      angleLabel: 'θ = ?',
      labels: { opp: '10 m', adj: '10 m', hyp: '' },
    },
  },
  {
    scene: 'rocket',
    badge: 'Missão Foguetão',
    prompt:
      'Um observador a <strong>100 m</strong> da base vê um foguetão subir na vertical. Quando o ângulo de visão atinge <strong>60°</strong>, qual é a altura aproximada <strong>h</strong> do foguetão? (Usa √3 ≈ 1,73)',
    correct: '173 m',
    distractors: ['50 m', '100 m', '58 m'],
    hint: 'A distância horizontal é Adjacente (100 m) e a altura é Oposto (h). Usa tan(60°) = √3.',
    explanation: 'tan(60°) = h / 100 ⇒ h = 100 × √3 ≈ 100 × 1,73 = <strong>173 m</strong>!',
    visual: {
      kind: 'scene',
      scene: 'rocket',
      angleLabel: '60°',
      labels: { opp: 'h = ?', adj: '100 m', hyp: '' },
    },
  },
  {
    scene: 'bridge',
    badge: 'Missão Ponte Levadiça',
    prompt:
      'O tabuleiro de uma ponte levadiça mede <strong>16 m</strong> e sobe até atingir <strong>8 m</strong> de altura na ponta. Que ângulo <strong>θ</strong> abriu a ponte?',
    correct: '30°',
    distractors: ['45°', '60°', '15°'],
    hint: 'O tabuleiro é a Hipotenusa (16 m) e a altura é o Cateto Oposto (8 m). Calcula sen(θ) = 8 / 16.',
    explanation: 'sen(θ) = 8 / 16 = 1/2. O ângulo agudo cujo seno é 1/2 é <strong>30°</strong>!',
    visual: {
      kind: 'scene',
      scene: 'bridge',
      angleLabel: 'θ = ?',
      labels: { opp: '8 m', adj: '', hyp: '16 m' },
    },
  },
];

function generateWorld4Questions(count = 6) {
  return shuffleArray(MISSION_SCENARIOS)
    .slice(0, count)
    .map((m) => ({
      id: nextId('w4'),
      worldId: 'world-4',
      interactionType: 'choice',
      badge: m.badge,
      prompt: m.prompt,
      options: shuffleArray([m.correct, ...m.distractors]).map((v) => ({ value: v, label: v })),
      correctValue: m.correct,
      hint: m.hint,
      explanation: m.explanation,
      visual: m.visual,
    }));
}

// ---------- WORLD 5: Unit Circle & Radians ----------
function generateWorld5Questions(count = 7) {
  const dragTargets = shuffleArray([
    {
      deg: 90,
      prompt: 'Roda o ponto no círculo unitário até ao ângulo <strong>π/2 rad</strong> (um quarto de volta).',
      hint: 'Como π = 180°, então π/2 é metade de meia volta: 90° (topo do círculo).',
      explanation: 'π/2 radianos corresponde a <strong>90°</strong>, onde cos(90°) = 0 e sen(90°) = 1.',
    },
    {
      deg: 180,
      prompt: 'Roda o ponto no círculo unitário até ao ângulo <strong>π rad</strong> (meia volta).',
      hint: 'π radianos equivale exatamente a 180°, no lado esquerdo do eixo horizontal.',
      explanation: 'π radianos = <strong>180°</strong>, com coordenadas (-1, 0): cos(π) = -1 e sen(π) = 0.',
    },
    {
      deg: 135,
      prompt: 'Roda o ponto até <strong>135°</strong> (3π/4 rad), exatamente a meio do 2.º Quadrante.',
      hint: 'O 2.º Quadrante fica entre 90° e 180°. 135° está a 45° depois dos 90°.',
      explanation: 'Em <strong>135° (3π/4)</strong>, cos = -√2/2 (negativo) e sen = +√2/2 (positivo).',
    },
    {
      deg: 270,
      prompt: 'Roda o ponto até ao local onde <strong>sen(θ) = -1</strong> e <strong>cos(θ) = 0</strong>.',
      hint: 'sen(θ) é a altura vertical (y). Onde é que o círculo chega ao ponto mais baixo?',
      explanation: 'No ponto mais baixo (0, -1), o ângulo é <strong>270° (3π/2 rad)</strong>!',
    },
    {
      deg: 210,
      prompt: 'Roda o ponto até <strong>210°</strong> (7π/6 rad), no 3.º Quadrante.',
      hint: '210° é 30° abaixo dos 180° (lado esquerdo inferior).',
      explanation: 'Em <strong>210°</strong>, tanto o seno (-1/2) como o cosseno (-√3/2) são negativos!',
    },
    {
      deg: 300,
      prompt: 'Roda o ponto até <strong>300°</strong> (5π/3 rad), no 4.º Quadrante.',
      hint: '300° fica 60° antes de completar a volta de 360° (ou 30° depois de 270°).',
      explanation: 'Em <strong>300°</strong> (4.º Q), o cosseno é positivo (+1/2) e o seno é negativo (-√3/2).',
    },
  ]);

  const radChoices = shuffleArray([
    { deg: 30, rad: 'π/6', distractors: ['π/3', 'π/4', 'π/2'] },
    { deg: 45, rad: 'π/4', distractors: ['π/6', 'π/3', '2π/3'] },
    { deg: 60, rad: 'π/3', distractors: ['π/6', 'π/4', '3π/4'] },
    { deg: 120, rad: '2π/3', distractors: ['3π/4', '5π/6', 'π/3'] },
    { deg: 270, rad: '3π/2', distractors: ['2π/3', '3π/4', 'π'] },
  ]);

  const quadrantSigns = shuffleArray([
    {
      q: '2.º Quadrante',
      deg: 135,
      fn: 'cos(θ)',
      ans: 'Negativo (−)',
      explanation: 'No 2.º Quadrante estamos à esquerda do eixo vertical, logo a coordenada x = cos(θ) é negativa.',
    },
    {
      q: '3.º Quadrante',
      deg: 225,
      fn: 'sen(θ)',
      ans: 'Negativo (−)',
      explanation: 'No 3.º Quadrante estamos abaixo do eixo horizontal, logo y = sen(θ) é negativo.',
    },
    {
      q: '4.º Quadrante',
      deg: 315,
      fn: 'cos(θ)',
      ans: 'Positivo (+)',
      explanation: 'No 4.º Quadrante estamos à direita do eixo vertical, logo x = cos(θ) é positivo.',
    },
    {
      q: '2.º Quadrante',
      deg: 120,
      fn: 'sen(θ)',
      ans: 'Positivo (+)',
      explanation: 'No 2.º Quadrante estamos acima do eixo horizontal, logo y = sen(θ) é positivo.',
    },
  ]);

  const questions = [];

  // Interleave interactive circle drags, radian conversions, and quadrant signs
  for (let i = 0; i < count; i++) {
    if (i % 2 === 0) {
      const t = dragTargets[Math.floor(i / 2) % dragTargets.length];
      questions.push({
        id: nextId('w5-drag'),
        worldId: 'world-5',
        interactionType: 'circle-drag',
        badge: 'Roda o Círculo',
        prompt: t.prompt,
        targetDeg: t.deg,
        toleranceDeg: 9,
        correctValue: `${t.deg}°`,
        validate: (userDeg) => angularDistanceDeg(userDeg, t.deg) <= 9,
        hint: t.hint,
        explanation: t.explanation,
        visual: {
          kind: 'unit-circle',
          interactive: true,
          initialDeg: (t.deg + 135) % 360,
          showRad: false,
          showDeg: false,
          snapSpecial: true,
        },
      });
    } else if (i % 4 === 1) {
      const r = radChoices[Math.floor(i / 4) % radChoices.length];
      questions.push({
        id: nextId('w5-rad'),
        worldId: 'world-5',
        interactionType: 'choice',
        badge: 'Graus → Radianos',
        prompt: `A quantos radianos corresponde o ângulo de <strong>${r.deg}°</strong>?`,
        options: shuffleArray([r.rad, ...r.distractors]).map((v) => ({ value: v, label: v })),
        correctValue: r.rad,
        hint: `Usa a regra de três simples com 180° = π rad: multiplica ${r.deg} por π/180 e simplifica.`,
        explanation: `${r.deg}° × (π / 180°) = <strong>${r.rad} rad</strong>.`,
        visual: {
          kind: 'unit-circle',
          interactive: false,
          initialDeg: r.deg,
          showRad: false,
          showDeg: true,
        },
      });
    } else {
      const qs = quadrantSigns[Math.floor(i / 4) % quadrantSigns.length];
      questions.push({
        id: nextId('w5-quad'),
        worldId: 'world-5',
        interactionType: 'choice',
        badge: 'Sinal no Quadrante',
        prompt: `Para um ângulo no <strong>${qs.q}</strong>, qual é o sinal de <strong>${qs.fn}</strong>?`,
        options: [
          { value: 'Positivo (+)', label: 'Positivo (+)' },
          { value: 'Negativo (−)', label: 'Negativo (−)' },
          { value: 'Sempre Zero (0)', label: 'Sempre Zero (0)' },
        ],
        correctValue: qs.ans,
        hint: 'Recorda: no círculo unitário, x = cos(θ) (esquerda/direita) e y = sen(θ) (baixo/cima).',
        explanation: qs.explanation,
        visual: {
          kind: 'unit-circle',
          interactive: false,
          initialDeg: qs.deg,
          showRad: false,
          showDeg: false,
          highlightQuadrant: true,
        },
      });
    }
  }

  return questions;
}

export function generateQuestionsForWorld(worldId) {
  switch (worldId) {
    case 'world-1':
      return generateWorld1Questions(6);
    case 'world-2':
      return generateWorld2Questions(6);
    case 'world-3':
      return generateWorld3Questions(7);
    case 'world-4':
      return generateWorld4Questions(6);
    case 'world-5':
      return generateWorld5Questions(7);
    case 'arena':
      return generateArenaBatch(18);
    default:
      return generateWorld1Questions(6);
  }
}

export function generateArenaBatch(count = 18) {
  const pool = [
    ...generateWorld1Questions(4),
    ...generateWorld2Questions(4),
    ...generateWorld3Questions(5),
    ...generateWorld4Questions(3),
    ...generateWorld5Questions(4),
  ];
  return shuffleArray(pool).slice(0, count);
}

export function getWorldById(worldId) {
  if (worldId === 'arena') return ARENA_META;
  return WORLDS.find((w) => w.id === worldId) || WORLDS[0];
}

export function getSpecialAngleRows() {
  return SPECIAL_ANGLES.filter((a) => [0, 30, 45, 60, 90].includes(a.deg));
}

export function formatLiveReadout(deg) {
  const rad = (deg * Math.PI) / 180;
  return {
    sin: formatDecimal(Math.sin(rad), 2),
    cos: formatDecimal(Math.cos(rad), 2),
  };
}
