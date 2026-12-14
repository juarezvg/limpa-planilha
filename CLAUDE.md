# Limpa Planilha

Aplicação web para remover linhas vazias de planilhas automaticamente.

## Stack

- **Backend**: Node.js + Express 5
- **Upload**: Multer (limite 50MB)
- **Processamento**: SheetJS (xlsx)
- **Frontend**: HTML/CSS/JS vanilla (single page)

## Estrutura

```
├── server.js          # Servidor Express + lógica de processamento
├── public/
│   └── index.html     # Interface do usuário (drag & drop)
├── uploads/           # Arquivos temporários (auto-criado)
└── package.json
```

## Comandos

```bash
# Instalar dependências
npm install

# Iniciar servidor (porta 3000)
node server.js
```

## Funcionamento

1. Usuário faz upload de arquivo .xls, .xlsx ou .csv
2. Servidor lê todas as abas da planilha
3. Remove linhas onde todas as células estão vazias
4. Retorna arquivo processado com prefixo `limpo_`
5. Arquivos temporários são deletados após download

## Endpoints

- `GET /` - Interface web (servida de public/)
- `POST /upload` - Processa planilha (multipart/form-data, campo: `file`)

## Formatos Suportados

- `.xls` (Excel 97-2003)
- `.xlsx` (Excel 2007+)
- `.csv` (valores separados por vírgula)
