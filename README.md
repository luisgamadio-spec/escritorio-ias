# Escritório das IAs

Escritório corporativo em 3D com Three.js r160 local, para acompanhar a equipe de IAs do Portal F&I: Grok Bot (CEO), Claude Code, Grok Build, Codex e Kimi K3.

**App:** https://luisgamadio-spec.github.io/escritorio-ias/

Aplicativo instalável (PWA), feito com HTML, CSS e JavaScript puros. Consulta `status.json` a cada 30 segundos e atualiza a tela sem recarregar. Quando está sem internet, abre a última situação salva.

> **Repositório público.** Publique somente tarefas e status. Não inclua valores financeiros, nomes de clientes, dados pessoais ou dados do negócio.

## Instalar

- **PC com Windows:** abra o app no Chrome e clique no ícone **Instalar**, à direita da barra de endereço. Depois clique em **Instalar**.
- **Android:** abra o app no Chrome, toque no menu de três pontos e em **Adicionar à tela inicial** ou **Instalar app**. Confirme em **Instalar**.

O app também mostra um botão **Instalar** quando o navegador permite a instalação.

## Atualizar os dados

O script fica no ambiente de desenvolvimento, em `/workspace/portal-fi/escritorio/atualizar.sh` (junto com `atualizar.cjs`), e usa a cópia local em `/workspace/portal-fi/escritorio/repo`. Ele valida o JSON, faz o commit e envia somente `status.json` para a branch `main`.

Exemplo de atualização parcial, que preserva os demais campos:

```bash
/workspace/portal-fi/escritorio/atualizar.sh '{"agentes":[{"id":"codex","status":"revisando","tarefa":"Revisando o PR #11.","balao":"Revisando o PR #11","revisando_de":"claude"}]}'
```

Adicionar uma entrega no topo da lista:

```bash
/workspace/portal-fi/escritorio/atualizar.sh '{"agentes":[{"id":"claude","status":"livre"}],"nova_entrega":{"quando":"31/12, 19:30","texto":"Ajuste das variações publicado."}}'
```

O script aceita:
- JSON como argumento;
- o caminho de um arquivo JSON: `atualizar.sh /caminho/status.json`;
- JSON pela entrada padrão: `atualizar.sh < /caminho/status.json`;
- `--dry-run` antes do JSON, para validar e mostrar o resultado sem publicar.

A tela consulta os dados a cada 30 segundos depois que a nova versão chega ao GitHub Pages. A publicação no GitHub Pages pode levar um ou dois minutos.

## Formato de `status.json`

```json
{
  "atualizado_em": "2026-12-31T19:05:00-03:00",
  "agentes": [
    {
      "id": "codex",
      "nome": "Codex",
      "papel": "Qualidade, revisão e testes",
      "status": "aguardando",
      "tarefa": "Aguardando para revisar o PR #11.",
      "balao": "Aguardando o PR #11",
      "desde": "31/12, 19:05",
      "entregas": [],
      "revisando_de": ""
    }
  ],
  "agora": [
    { "quem": "codex", "texto": "Aguardando para revisar o PR #11." }
  ],
  "entregas": [
    { "quando": "31/12, 16:19", "texto": "Rodada 5 com aceite real." }
  ]
}
```

| Campo | Significado |
| --- | --- |
| `atualizado_em` | Data e hora ISO 8601 com fuso horário. Se omitido, o script usa o horário atual de Brasília. Também aceita o formato anterior `31/12/2026, 19h05`. |
| `agentes` | Lista com um ou mais personagens. Os que não forem enviados permanecem como estão. |
| `agentes[].id` | Obrigatório: `ceo`, `claude`, `grok`, `codex` ou `kimi`. |
| `agentes[].nome`, `papel` | Nome e função exibidos na ficha da IA. |
| `agentes[].status` | `coordenando`, `trabalhando`, `aguardando`, `revisando` ou `livre`. Quem está livre fica parado. |
| `agentes[].tarefa` | Descrição da tarefa, exibida no painel. |
| `agentes[].balao` | Texto curto acima do personagem (até 120 caracteres). Se a tarefa ou o status mudar e este campo não for enviado, o script gera um resumo. |
| `agentes[].desde` | Texto indicando desde quando o personagem está nessa situação. Pode ficar vazio. |
| `agentes[].entregas` | Lista de textos com entregas daquele personagem. Pode ser `[]`. |
| `agentes[].revisando_de` | Com status `revisando`, indica o `id` de quem está sendo revisado; o revisor caminha até a mesa dessa pessoa. Use `""` nos demais casos. |
| `agora` | Lista opcional usada no painel lateral. O script a sincroniza com as tarefas dos agentes alterados; normalmente pode ser omitida. |
| `entregas` | Lista completa de entregas da equipe, da mais recente para a mais antiga. Enviar esta lista substitui a anterior. |
| `nova_entrega` | Somente no script: um objeto `{ "quando": "...", "texto": "..." }` inserido no início de `entregas`. |

O script recusa campos desconhecidos, status inválidos e textos que contenham valores financeiros, documentos, e-mails ou credenciais. Essa verificação é automática e não substitui a revisão: nunca escreva nomes de clientes nem dados do negócio.

## Atualizações do aplicativo

Na pasta de desenvolvimento, execute `node build.cjs` para gerar `repo/app.js` com `cena2d.js`, `cena.js` e `controller.js`. A interface usa a fonte local IBM Plex Sans (licença em `fonts/OFL.txt`). A vista 2D estática pode ser selecionada no cabeçalho e é ativada automaticamente com movimento reduzido ou falha do WebGL.

Os arquivos do aplicativo são buscados primeiro na rede; o cache do service worker é usado quando não há conexão. Ao alterar o conjunto de arquivos do aplicativo, atualize a lista `SHELL` e o nome `VERSION` em `sw.js`.

Para executar localmente, sirva esta pasta por HTTP (por exemplo, `python3 -m http.server 8000`) e abra `http://localhost:8000/`.

## Uso das IAs

O quadro **Uso das IAs** consulta a cada 30 segundos, somente para leitura, os mesmos dados públicos do aplicativo [Uso das IAs](https://luisgamadio-spec.github.io/uso-ias/), com a mesma chave pública do frontend desse aplicativo. Se a consulta falhar, o quadro mostra **sem leitura** e o escritório continua funcionando. O horário exibido é o de Brasília.
