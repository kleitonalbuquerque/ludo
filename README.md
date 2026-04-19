# Ludo Multiplay

Um jogo de Ludo desenvolvido com React, Vite e TypeScript.

## 🚀 Como rodar o jogo

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   O jogo estará disponível em `http://localhost:3000`.

3. **Construa para produção:**
   ```bash
   npm run build
   ```

## 🧪 Testes e Cobertura

Para rodar os testes unitários e verificar a cobertura:

```bash
npm run coverage
```

### Resultado da Cobertura

| Métrica | Percentual |
|---------|------------|
| Statements | 94.16% |
| Branches | 91.66% |
| Functions | 100% |
| Lines | 97.93% |

## 📜 Regras do Jogo

- **Objetivo:** Ser o primeiro a levar seus 4 peões até o centro do tabuleiro.
- **Saindo da Base:** Você precisa tirar um 6 no dado para colocar um peão no jogo. Tirar 6 também te dá uma jogada extra!
- **Movendo:** Role o dado e avance seu peão o número exato de casas.
- **Capturando:** Se o seu peão parar exatamente na casa onde está o peão de um adversário, o adversário volta para a base e você ganha uma jogada extra!
- **Reta Final:** Para entrar no centro e pontuar, o número do dado deve ser exatamente o necessário para chegar lá.
