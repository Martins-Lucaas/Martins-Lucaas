// Desenha assets/hero.svg: cada pico é um dia de contribuições no GitHub, e a mão fecha conforme o ritmo.
// Uso: gh api graphql -f query='...contributionCalendar...' | node sinal.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const DIAS = 120, LARGURA = 612, BASE = 540, ALTURA = 58, CHIP = 640, VOLTA = 18, QUADROS = 60;
const PASSO = LARGURA / DIAS;

export function desenhar(base, contagens) {
  const fim = contagens.findLastIndex(c => c > 0) + 1; // termina no último dia ativo
  const dias = Array.from({ length: DIAS }, (_, i) => contagens[fim - DIAS + i] ?? 0);
  const pico = Math.max(1, ...dias);

  // O dia mais antigo fica à direita: é o primeiro a entrar no chip.
  let traco = `M0 ${BASE}`;
  for (let i = DIAS - 1; i >= 0; i--) {
    if (!dias[i]) continue;
    const x = LARGURA - (i + 1) * PASSO, a = (i % 2 ? -1 : 1) * ALTURA * dias[i] / pico;
    traco += `H${x.toFixed(1)}l${(PASSO * .3).toFixed(1)} ${(-a).toFixed(1)} ${(PASSO * .4).toFixed(1)} ${(a * 1.8).toFixed(1)} ${(PASSO * .3).toFixed(1)} ${(-a * .8).toFixed(1)}`;
  }
  traco += `H${LARGURA}`;

  // Envoltória: média dos dias vizinhos, como se faz com EMG real. Vai de 0 (mão aberta) a 1 (fechada).
  const suave = dias.map((_, i) => [-3, -2, -1, 0, 1, 2, 3].reduce((s, d) => s + dias.at((i + d) % DIAS) * Math.exp(-d * d / 4), 0));
  const teto = Math.max(1e-9, suave.toSorted((a, b) => a - b)[Math.floor(DIAS * .85)]); // os 15% mais fortes fecham tudo
  const quadros = Array.from({ length: QUADROS + 1 }, (_, q) => {
    const dia = Math.round((q / QUADROS * LARGURA - (CHIP - LARGURA)) / PASSO - .5);
    return [(100 * q / QUADROS).toFixed(1), Math.min(1, (suave.at(dia % DIAS) / teto) ** .8).toFixed(2)];
  });

  const css = `.on{animation:on ${VOLTA}s linear infinite}.j{animation:j ${VOLTA}s linear infinite -${VOLTA - .25}s}.p{animation:p ${VOLTA}s linear infinite}.fx{stroke-dasharray:.1 24;animation:fx .6s linear infinite}
@keyframes on{to{transform:translateX(${LARGURA}px)}}@keyframes fx{to{stroke-dashoffset:-24.1}}
@keyframes j{${quadros.map(([p, k]) => `${p}%{transform:rotate(calc(var(--d)*${k}))}`).join('')}}
@keyframes p{${quadros.map(([p, k]) => `${p}%{opacity:${k}}`).join('')}}`;
  return base.replace('/*QUADROS*/', css).replace('<!--TRACO-->',
    [-LARGURA, 0, LARGURA].map(x => `<path transform="translate(${x})" d="${traco}"/>`).join(''));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { weeks } = JSON.parse(readFileSync(0, 'utf8')).data.user.contributionsCollection.contributionCalendar;
  const contagens = weeks.flatMap(w => w.contributionDays.map(d => d.contributionCount));
  const arte = nome => new URL(`assets/${nome}`, import.meta.url);
  writeFileSync(arte('hero.svg'), desenhar(readFileSync(arte('hero.base.svg'), 'utf8'), contagens));
}
