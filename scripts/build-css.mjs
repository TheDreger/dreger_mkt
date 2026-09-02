/* ==========================================================================
   build-css.mjs — junta as folhas de estilo numa só.

   POR QUE ISTO EXISTE
   Cada <link rel="stylesheet"> bloqueia a primeira pintura: o navegador não
   desenha nada enquanto não baixou e analisou TODAS. Eram cinco, e o PageSpeed
   media 610ms parados só nisso. Juntar em uma remove quatro idas e voltas.

   O QUE ELE NÃO FAZ, DE PROPÓSITO
   Não minifica. O relatório coloca "Minify CSS" em DIAGNOSTICS, com a nota de
   que não afeta a pontuação — e a Vercel já serve com brotli, que sozinho leva
   components.css de 40,7KB para 11,1KB. Um minificador escrito à mão, por
   outro lado, erra em conteúdo de string, comentários dentro de url() e
   `content: "/*"`. Trocar risco real por ganho que não pontua é mau negócio.
   Concatenar, ao contrário, é seguro: é literalmente juntar texto na ordem.

   POR QUE ELE RODA NA VERCEL
   Um pacote gerado à mão fica velho no dia em que alguém edita uma fonte e
   esquece de rodar o script — e o sintoma aparece semanas depois, como CSS
   antigo no ar. Amarrado ao `buildCommand` do vercel.json, ele é refeito em
   TODO deploy. O arquivo gerado também vai versionado, para que abrir o
   projeto local funcione sem passo nenhum.
   ========================================================================== */

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');

/* A ordem é obrigatória e não é alfabética: tokens define as variáveis que
   base usa, base define as bases que components sobrescreve, e sections vem
   por último porque é quem tem a palavra final. Trocar a ordem quebra a
   cascata em silêncio. É a mesma sequência que estava nos <link>. */
const ORDEM = ['fonts.css', 'tokens.css', 'base.css', 'components.css', 'sections.css'];

const SAIDA = 'estilo.css';

const partes = [];
for (const nome of ORDEM) {
  const texto = await readFile(join(RAIZ, 'css', nome), 'utf8');
  partes.push(`/* ===== ${nome} ===== */\n${texto.trim()}\n`);
}

const cabecalho = `/* GERADO POR scripts/build-css.mjs — NÃO EDITE ESTE ARQUIVO.
   Edite ${ORDEM.join(', ')} e o pacote é refeito no build.
   As url() continuam relativas a /css/, então ../assets/ segue resolvendo. */\n\n`;

const pacote = cabecalho + partes.join('\n');
await writeFile(join(RAIZ, 'css', SAIDA), pacote, 'utf8');

const kb = (n) => Math.round(n / 1024) + 'KB';
console.log(`css/${SAIDA}: ${ORDEM.length} arquivos -> 1, ${kb(Buffer.byteLength(pacote))}`);
