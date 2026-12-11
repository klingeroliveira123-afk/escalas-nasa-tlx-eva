# NASA-TLX e EVA de fadiga mental

Portal estático, sem login para participantes. Publique com GitHub Pages: Settings > Pages > Deploy from a branch > main > /(root).

- `nasa-tlx.html`: seis dimensões, bruto ou ponderado, exportação CSV/JSON.
- `eva.html`: resposta individual sem senha, exportação CSV.
- `avaliador.html`: aplicação supervisionada e histórico local protegido por senha de interface; dados não criptografados.

## Dados
Não existe servidor de coleta. Participantes devem baixar e entregar seus arquivos pelo canal combinado. Não publique respostas no repositório. A EVA pública conserva a resposta apenas na memória da página. O histórico do modo avaliador fica no navegador e não migra de outros domínios.

## Validade
As interfaces não possuem estudo próprio de equivalência papel–tela. NASA-TLX: redação do PDF fornecido, tradução sem autoria identificada; não confundir com a adaptação brasileira de 2023. EVA: versão piloto, sem pontos de corte ou diagnóstico. Validar adequação ao protocolo/população e manter redação e método constantes.

## Operação
Os arquivos são estáticos e não dependem de ChatGPT, bibliotecas externas, tokens ou banco de dados. Não colocar credenciais ou dados de participantes no código. Links relativos permitem hospedagem em subdiretórios do GitHub Pages.
