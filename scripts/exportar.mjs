// Traz a página pronta do repositório impacta-ofertas para site/ (o que o nginx serve).
// Uso: node scripts/exportar.mjs <pasta do impacta-ofertas>
// A fonte é impacta-ofertas/src/pages/ofertas/formacao-claude-pro.astro + claude-pro.json. Não editar site/index.html na mão.
// Caminhos dos arquivos ficam relativos: a mesma página abre em claude.impacta.com.br/ e em www.impacta.com.br/cursos/claude/.
// Rode de novo sempre que mudar texto, turma ou preço na fonte: site/ e agenda/ saem juntos.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const fonte = path.resolve(process.argv[2] || '../impacta-ofertas'), site = path.resolve('site'), URL_ = 'https://claude.impacta.com.br/';
const agenda = path.resolve('agenda');
const tmp = path.join(fonte, 'dist-claude-lp');
fs.mkdirSync(path.join(site, 'assets'), { recursive: true });
for (const f of fs.readdirSync(path.join(site, 'assets'))) fs.rmSync(path.join(site, 'assets', f));
fs.rmSync(agenda, { recursive: true, force: true });
const feitos = {};

// Monta a página como ela fica no dia "quando" (vazio = hoje) e grava em "destino".
// site/ é o que está no ar. agenda/<data>/ é a página do dia em que uma turma começa: scripts/trocar-turma.mjs copia para site/ na data.
function gerar(quando, destino) {
fs.mkdirSync(destino, { recursive: true });
execFileSync('npx', ['astro', 'build', '--outDir', tmp], { cwd: fonte, env: { ...process.env, CLAUDE_LP: '1', CLAUDE_HOJE: quando }, stdio: ['ignore', 'ignore', 'inherit'] });
const achar = (u) => [path.join(tmp, u), path.join(fonte, 'public', u)].find((f) => fs.existsSync(f));
function levar(u) { // copia um arquivo citado e devolve o caminho relativo à página
  if (feitos[u]) return feitos[u];
  const de = achar(u); if (!de) throw new Error('arquivo citado não existe: ' + u);
  const nome = u.replace(/^\/ofertas\//, '').replace(/^(img|_astro)\//, '').replace(/\//g, '-');
  feitos[u] = 'assets/' + nome;
  if (u.endsWith('.css')) { let css = fs.readFileSync(de, 'utf8').replace(/url\((["']?)(\/ofertas\/[^)"']+)\1\)/g, (_, q, x) => `url(${path.basename(levar(x))})`); fs.writeFileSync(path.join(site, 'assets', nome), css); }
  else fs.copyFileSync(de, path.join(site, 'assets', nome));
  return feitos[u];
}
const pagina = [path.join(tmp, 'ofertas/formacao-claude-pro.html'), path.join(tmp, 'ofertas/formacao-claude-pro/index.html')].find((f) => fs.existsSync(f));
let h = fs.readFileSync(pagina, 'utf8');
h = h.replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>/g, ''); // a página usa fontes próprias, hospedadas junto
h = h.replace(/(href|src)="(\/ofertas\/[^"#?]+\.[a-z0-9]+)"/g, (_, a, u) => `${a}="${levar(u)}"`);
h = h.replace(/url\((["']?)(\/ofertas\/[^)"']+)\1\)/g, (_, q, u) => `url(${levar(u)})`);
h = h.replace('</title>', `</title><meta property="og:image" content="${URL_}compartilhar.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Formação Claude Pro com Agentes de IA, da Impacta com o Olhar Digital"><meta name="twitter:card" content="summary_large_image">`);
const sobra = h.match(/["'(]\/ofertas\/[^"')]*/); if (sobra) throw new Error('sobrou caminho antigo na página: ' + sobra[0]);
if (/noindex/.test(h) || /Prévia/.test(h)) throw new Error('a página final não pode sair com marca de prévia');
fs.writeFileSync(path.join(destino, 'index.html'), h);
fs.rmSync(tmp, { recursive: true, force: true });

// Texto para buscadores de IA, sempre a partir do que está na página.
const g = JSON.parse(h.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
const curso = g.find((x) => x['@type'] === 'Course'), faq = g.find((x) => x['@type'] === 'FAQPage').mainEntity;
const br = (d) => d.slice(0, 10).split('-').reverse().join('/');
const turmas = curso.hasCourseInstance.map((t) => `${br(t.startDate)} a ${br(t.endDate)}`);
const projetos = [...h.match(/<ol class="vinte".*?<\/ol>/s)[0].matchAll(/<li[^>]*>(.*?)<\/li>/g)].map((m) => m[1]);
const topo = `# Formação Claude Pro · curso de Claude e Claude Code · Impacta + Olhar Digital

> Curso de Claude online e ao vivo, da Impacta Treinamentos em parceria com o Olhar Digital: 15 horas em 5 noites para usar Claude, Claude Code, Skills, RAG e agentes de IA em tarefas reais do trabalho. Não é preciso saber programar. Também conhecido como "Formação Claude Pro: Do Cowork ao Code".

- Página oficial: ${URL_}
- Mesma página no site da Impacta: https://www.impacta.com.br/cursos/claude
- Formato: 100% online, ao vivo, com professor. Segunda a sexta, das 19h às 22h (horário de Brasília)
- Próximas turmas: ${turmas.join('; ') || 'novas datas em breve'}
- Certificado: 15 horas, emitido por Impacta e Olhar Digital
- Investimento: preço de tabela de R$ 1.699. O consultor apresenta a condição especial e as formas de pagamento
- Pré-requisito: plano pago Claude Pro, contratado à parte
- Reembolso integral em até 7 dias após a inscrição
- Empresas: condições a partir de 5 inscrições, turma fechada e nota fiscal
- Contato: WhatsApp (11) 3254-8300
`;
const difer = `
## Diferenciais

- Ao vivo, com professor e dúvidas respondidas na hora
- Parceria da Impacta (35+ anos, 2 milhões de alunos, 30 mil empresas) com o Olhar Digital (20+ anos cobrindo tecnologia)
- Certificado com as duas marcas
- 5 entregas do aluno, com tarefas do próprio trabalho, e 20 projetos práticos em aula
- Do uso sem código ao Claude Code com Excel, SQL e APIs
- Regras de uso seguro de IA e plano de 30 dias
- Aulas gravadas e comunidade da turma
`;
const programa = '\n## Programa\n\n' + curso.syllabusSections.map((s, i) => `### Noite ${i + 1}: ${s.name}\n${s.description.split('; ').map((x) => '- ' + x).join('\n')}`).join('\n\n') + '\n';
const aviso = '\n## Aviso\n\nCurso independente. Claude, Claude Pro e Claude Code são marcas da Anthropic, que não patrocina nem endossa esta formação.\n';
fs.writeFileSync(path.join(destino, 'llms.txt'), topo + difer + programa + `\nVersão completa: ${URL_}llms-full.txt\n` + aviso);
fs.writeFileSync(path.join(destino, 'llms-full.txt'), topo + difer + programa + '\n## Os 20 projetos práticos\n\n' + projetos.map((p, i) => `${i + 1}. ${p}`).join('\n') + '\n\n## Perguntas frequentes\n\n' + faq.map((f) => `### ${f.name}\n${f.acceptedAnswer.text}`).join('\n\n') + '\n' + aviso);
const dia = quando || new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
fs.writeFileSync(path.join(destino, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${URL_}</loc>\n    <lastmod>${dia}</lastmod>\n  </url>\n</urlset>\n`);
console.log(path.relative('.', destino), '·', Math.round(h.length / 1024) + ' KB de HTML · turmas:', turmas.join(' | ') || 'nenhuma (mostra "novas turmas em breve")');
return curso.hasCourseInstance.map((x) => x.startDate.slice(0, 10));
}

for (const inicio of gerar('', site)) gerar(inicio, path.join(agenda, inicio));
fs.writeFileSync(path.join(site, 'robots.txt'), fs.readFileSync('robots.txt', 'utf8').replace('canonical: www.impacta.com.br/cursos/claude', 'canonical: claude.impacta.com.br').replace(/^Sitemap:.*$/m, `Sitemap: ${URL_}sitemap.xml`));
for (const f of ['favicon.ico', 'logo-impacta.png', 'logo-olhar-digital.webp', 'compartilhar.jpg']) fs.copyFileSync(f, path.join(site, f)); // endereços já indexados continuam vivos
// O espelho www.impacta.com.br/cursos/claude guarda o HTML por até 1 hora: as fontes da versão anterior seguem no ar para ele não quebrar.
for (const f of ['bricolage-grotesque-latin-wght-normal.woff2', 'caveat-latin-700-normal.woff2']) fs.copyFileSync(path.join(fonte, 'public/ofertas/fonts', f), path.join(site, 'assets', 'fonts-' + f));
console.log('pronto ·', Object.keys(feitos).length, 'arquivos em site/assets');
