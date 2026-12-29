# Página da Formação Claude Pro

No ar em **https://claude.impacta.com.br/** (Coolify, nginx). O endereço não muda: é ele que tem a posição no Google.

## Como atualizar

A fonte da página fica no repositório `impacta-ofertas` (`src/pages/ofertas/formacao-claude-pro.astro` e `src/content/formacoes/claude-pro.json`). Aqui fica só o resultado pronto.

```bash
node scripts/exportar.mjs ../impacta-ofertas
```

O comando recria `site/` (o que está no ar) e `agenda/` (a página pronta para o dia em que cada turma começa). Depois, abra um PR. **Mesclar na `main` publica**, pelo `auto-deploy.yml`.

Não edite `site/` à mão: a próxima exportação apaga.

## Troca de turma

`campaign-switch.yml` roda todo dia e chama `scripts/trocar-turma.mjs`. Na data de início de uma turma, ele copia `agenda/<data>/` para `site/`, e a turma sai da página, dos dados para o Google e do `llms.txt`. Se falhar um dia, troca no dia seguinte.

Para ver o que aconteceria numa data, sem mudar nada:

```bash
node scripts/trocar-turma.mjs --teste 2027-01-11
```

Turma nova: cadastre em `claude-pro.json`, exporte e abra o PR. A rotina avisa no log quando resta menos de duas turmas.

## Lead e medição

- Formulário e clique no WhatsApp vão para `integracao-rd`, códigos `formacao-claude-pro` e `formacao-claude-pro-empresa` (fixos, não mudam por turma).
- GA4, Meta e IRIS vêm do `rastreamento.js` das páginas de oferta, já embutido no `index.html`.

## Como voltar atrás

`git revert -m 1 <commit do merge>` e push. A página anterior continua na raiz (`index.html`, `inject-*.js`, `tracking-config.json`), fora do ar. Ela mostra turmas antigas: confira as datas antes de voltar.
