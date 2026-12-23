# Cozinha de currículos

Site em português para montar currículos sem encher linguiça. Você escolhe uma receita, preenche os blocos, compara com a vaga e baixa o arquivo.

**Abrir:** https://miojofrio13.github.io/cozinha-de-curriculos/

## O que faz

- **Montar:** nove receitas (estágio, primeiro emprego, júnior, gestão, mudança de área, tecnologia, atendimento, acadêmico e inglês). A prévia tem as mesmas quebras de página do PDF.
- **Vaga:** cole o anúncio e veja o que já está na folha, o que falta e o que pode ser eliminatório.
- **Prova:** avisos sobre clichês, habilidades sem exemplo, tópicos sem verbo, excesso de páginas e outros. São regras simples, não uma nota.
- **Aprender:** exercício de treze frases, o que universidades brasileiras recomendam e três currículos reais comentados, sem identificar ninguém.
- **Pesquisa:** 45 fontes, com nota de força, limite e, quando possível, um trecho para achar na página.
- **Baixar:** PDF com texto selecionável, DOCX editável ou texto puro.

## Como usar no computador

Baixe a pasta e abra `index.html` no navegador. É preciso internet para as fontes e para a biblioteca de PDF. Sem ela, o DOCX e o texto continuam funcionando.

## Seus dados

Os currículos ficam só no navegador de quem usa. Nada é enviado para servidor. Para trocar de aparelho, use **Baixar cópia de segurança** e **Restaurar cópia**. Não coloque essas cópias neste repositório: ele é público.

## Arquivos

| Arquivo | O que tem |
|---|---|
| `index.html` | Estrutura, textos e visual |
| `dados.js` | Receitas, exemplos fictícios, exercícios e fontes. É aqui que se muda o conteúdo |
| `app.js` | Editor, prévia, PDF, DOCX, comparação com a vaga e avisos |

Sem etapa de build. Única biblioteca: [jsPDF](https://github.com/parallax/jsPDF) 2.5.1 (licença MIT), carregada da cdnjs. Fontes Figtree e Young Serif, do Google Fonts.

## Limites

- Boa parte das fontes foi lida por resumo automático. Confira a original antes de citar.
- O que aparece como "critério da Cozinha" é julgamento do projeto, não regra de mercado.
- A parte de leis é informação geral, não orientação jurídica.

## Licença

Nenhuma licença definida por enquanto: o código está visível, mas os direitos continuam com o autor.
