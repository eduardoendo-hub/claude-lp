#!/usr/bin/env node
// Troca de turma da página do Claude. Roda todo dia pelo .github/workflows/campaign-switch.yml.
// No dia em que uma turma começa, copia agenda/<data>/ (página pronta, sem aquela turma) para site/ e publica.
// agenda/ é gerada por scripts/exportar.mjs. Se a rotina falhar um dia, a troca acontece na rodada seguinte.
// Teste: node scripts/trocar-turma.mjs --teste [AAAA-MM-DD] (mostra o que faria, sem alterar nada).
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), agenda = path.join(raiz, 'agenda'), site = path.join(raiz, 'site');
const teste = process.argv.includes('--teste'), data = process.argv.find((a) => /^\d{4}-\d{2}-\d{2}$/.test(a));
const hoje = (teste && data) || new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const datas = fs.existsSync(agenda) ? fs.readdirSync(agenda).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort() : [];
const vencidas = datas.filter((d) => d <= hoje), restantes = datas.filter((d) => d > hoje);
if (restantes.length < 2) console.log(`::warning::Página do Claude com ${restantes.length} turma(s) futura(s). Cadastre a próxima em claude-pro.json e exporte de novo.`);
if (!vencidas.length) { console.log(`Sem troca hoje (${hoje}). Próxima: ${restantes[0] || 'nenhuma'}.`); process.exit(0); }
const vale = vencidas.at(-1), pasta = path.join(agenda, vale), arquivos = fs.readdirSync(pasta);
if (!arquivos.includes('index.html')) throw new Error(`agenda/${vale} sem index.html`);
console.log(`Troca de ${vale}: ${arquivos.join(', ')}`);
if (teste) process.exit(0);
for (const f of arquivos) fs.copyFileSync(path.join(pasta, f), path.join(site, f));
for (const d of vencidas) fs.rmSync(path.join(agenda, d), { recursive: true });
const git = (...a) => execFileSync('git', a, { cwd: raiz, stdio: 'inherit' });
git('config', 'user.name', 'github-actions[bot]'); git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
git('add', '-A', 'site', 'agenda'); git('commit', '-m', `chore(lp): página sem a turma que começou em ${vale}`); git('push', 'origin', 'HEAD:main');
