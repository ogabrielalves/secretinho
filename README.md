<div align="center">

<img src="src/assets/app-icon.svg" width="128" alt="Ícone do Secretinho">

# Secretinho

Um cofre de senhas que mora só no seu computador.

</div>

## O que é

O Secretinho é um gerenciador de senhas para uso pessoal, feito para quem quer guardar tudo localmente. Não tem conta na nuvem, não tem servidor e não tem sincronização. Suas senhas ficam em um único arquivo criptografado, na sua máquina.

Com ele você consegue:

* guardar logins, servidores e notas seguras
* separar tudo em workspaces, como "Pessoal" e "Trabalho"
* buscar, editar, apagar e marcar favoritos
* gerar senhas, nomes de usuário e frases
* ver quais senhas estão fracas, repetidas ou são muito comuns
* ligar a verificação em duas etapas com um app autenticador

Por dentro é Rust com [Tauri](https://tauri.app), e a tela é em React. Por isso o app é pequeno e abre rápido.

## 🔒 Como suas senhas são protegidas

* O cofre é criptografado com **AES-256-GCM**.
* A chave nasce da sua senha mestra usando **Argon2id**, que deixa a tentativa de adivinhação bem lenta.
* A senha mestra nunca é gravada em lugar nenhum.
* O app se bloqueia sozinho depois de 5 minutos parado.
* O que você copia sai da área de transferência depois de 30 segundos.

Vale saber antes de confiar nele:

* **Se você esquecer a senha mestra, não existe recuperação.** Ninguém consegue abrir o cofre, nem quem escreveu o app.
* A verificação em duas etapas protege a entrada pelo app, mas não deixa a criptografia mais forte. A proteção de verdade é uma senha mestra longa.
* O aviso de "comprometida" compara com uma lista curta de senhas muito usadas. Ele não consulta vazamentos reais.
* É um projeto pessoal e não passou por auditoria de segurança.

## 📦 Só quero usar

Vá até a página de [Releases](https://github.com/ogabrielalves/secretinho/releases) e baixe o arquivo do seu sistema:

| Sistema | Arquivo |
| --- | --- |
| Windows 10 ou 11 | `.exe` (instalador) |
| Ubuntu, Debian e parecidos | `.deb` |
| Outras distribuições Linux | `.AppImage` |

O instalador não é assinado, então o Windows pode mostrar um aviso do SmartScreen. No Linux, o AppImage precisa de permissão para executar:

```bash
chmod +x Secretinho_*.AppImage
./Secretinho_*.AppImage
```

## Primeiro acesso

| Campo | Valor |
| --- | --- |
| Usuário | `admin` |
| Senha mestra | `12345678` |

**Troque essa senha antes de guardar qualquer coisa importante.** Ela é pública, está escrita aqui. Vá em **Configurações** e escolha uma com pelo menos 12 caracteres.

## Requisitos para desenvolver

| Ferramenta | Versão mínima |
| --- | --- |
| [Git](https://git-scm.com) | qualquer versão recente |
| [Node.js](https://nodejs.org) | 20.19 ou 22.12 |
| [Rust](https://rustup.rs) | 1.92 |

No **Windows** você também precisa das [Build Tools do Visual Studio](https://visualstudio.microsoft.com/visual-cpp-build-tools/), marcando "Desenvolvimento para desktop com C++". O WebView2 já vem no Windows 11.

No **Linux** (exemplo com Ubuntu ou Debian):

```bash
sudo apt-get update
sudo apt-get install -y build-essential libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev libxdo-dev libssl-dev patchelf
```

Reserve alguns GB de disco, porque a pasta de compilação do Rust fica grande.

## 🚀 Clonar e rodar

```bash
git clone https://github.com/ogabrielalves/secretinho.git
cd secretinho
npm install
npm run tauri dev
```

A primeira vez demora alguns minutos, porque o Rust compila tudo. Das próximas é bem mais rápido.

## Buildar

```bash
npm run cli -- build
```

Esse comando gera o executável do sistema em que você está: no Windows sai o instalador `.exe`, no Linux saem o `.deb` e o `.AppImage`. Tudo vai parar em `src-tauri/target/release/bundle`.

Não dá para gerar o de Linux estando no Windows, nem o contrário. Quando quiser os dois de uma vez, gere uma versão.

## 🏷️ Gerar uma versão

Com tudo commitado, rode:

```bash
npm run cli -- release 0.2.0
```

A CLI faz o trabalho chato para você:

1. atualiza o número da versão em todos os arquivos
2. faz o commit
3. cria a tag `v0.2.0`
4. envia tudo para o GitHub

Quando a tag chega lá, o GitHub Actions roda os testes, compila no Windows e no Linux e publica o release com os arquivos.

Se quiser só trocar o número da versão, sem publicar nada:

```bash
npm run cli -- version 0.2.0
```

## Testes

```bash
npm run build
cargo test --manifest-path src-tauri/Cargo.toml
```

## Onde ficam os seus dados

| Sistema | Pasta |
| --- | --- |
| Windows | `%APPDATA%\com.secretinho.desktop` |
| Linux | `~/.local/share/com.secretinho.desktop` |

O arquivo principal é o `vault.json`. Para fazer backup, copie ele para um lugar seguro. O app também mantém sozinho um `vault.backup.json` com o estado anterior.

A versão de desenvolvimento e a instalada usam a mesma pasta.

## Organização do código

```
src/                  tela em React, no padrão Atomic Design
  components/         atoms, molecules, organisms, templates e pages
  api/                chamadas para o Rust
  domain/             regras puras, como o gerador de senhas
src-tauri/src/        backend em Rust
  commands/           portas de entrada da tela
  services/           regras de negócio
  models/             estruturas de dados
scripts/cli.mjs       CLI de build e versão
```

As convenções do projeto estão no [CLAUDE.md](CLAUDE.md). A principal: código em inglês, sem comentários, e textos da tela em português.
