# Como gerar o Executável do Editor Inko

Siga estes passos exatos para criar o arquivo instalável (.exe para Windows, .dmg para Mac, etc).

## 1. Preparação

1.  Instale o **Node.js** (versão LTS): https://nodejs.org/
2.  Crie uma pasta nova no seu computador (ex: `inko-editor`).
3.  Baixe **TODOS** os arquivos deste projeto (incluindo `package.json`, `vite.config.ts`, `index.html`, pasta `src`, etc) e coloque dentro dessa pasta.

## 2. Instalação das Dependências

Abra o terminal (Prompt de Comando ou PowerShell) dentro da pasta do projeto e execute:

```bash
npm install
```

*Isso vai baixar o React, Vite, Electron e todas as ferramentas necessárias listadas no package.json.*

## 3. Configuração da API Key (Importante)

Para a IA funcionar no executável, você precisa definir a chave da API antes de construir.

**Opção rápida (Windows PowerShell):**
```powershell
$env:API_KEY="sua-chave-aqui"; npm run dist
```

**Opção rápida (Mac/Linux):**
```bash
API_KEY=sua-chave-aqui npm run dist
```

## 4. Gerar o Executável

Para criar o aplicativo final, execute:

```bash
npm run dist
```

O processo vai:
1.  Compilar o código React (Vite).
2.  Empacotar tudo dentro do Electron.
3.  Gerar o instalador.

Quando terminar, procure uma pasta chamada **`dist-electron`**. O arquivo instalável estará lá!

---

### Notas
- **Internet:** O aplicativo ainda requer internet para carregar os estilos (Tailwind) e usar a IA do Google Gemini.
- **Desenvolvimento:** Se quiser apenas testar no computador sem gerar o executável, use `npm run dev` para abrir no navegador ou `npm run build` seguido de `npm start` (se configurar o start para electron).