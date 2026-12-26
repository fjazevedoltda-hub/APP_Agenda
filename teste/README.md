# Testes do app do iPhone

Rode na pasta do app, antes de publicar uma versão nova:

    python3 testes/rodar.py

Precisa de Python 3 com Playwright (`pip install playwright`) e de um Chrome (variável `CHROME` com o caminho, ou o Chromium do Playwright: `playwright install chromium`).

O que é testado: os arquivos e a versão do app (se faltar um arquivo, a atualização não instala), abertura sem erros, PDF das Pendências (A4, A3, por responsável, com alterações não enviadas), nova tentativa do Compartilhar, PDF da Agenda (A3 e A4, e o aviso de alterações não enviadas), recuperação de alterações com o código anterior, aviso de falta de espaço na Agenda, diagnóstico, segurança (dados com HTML não podem virar HTML em nenhuma tela) e carga com 400 pendências.

Os dados de `amostra_*.js` são fictícios. O roteiro sai com código 0 quando tudo passa.

O gerador do PDF das Pendências (pendencias-pdf.js) e a regra das maiúsculas (maiusculas.js) são os mesmos arquivos do Painel (assets/): quando mudarem no Painel, copie para cá e rode os testes.
