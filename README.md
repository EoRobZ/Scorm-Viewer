# EAD Player Studio — versão 1

Visualizador de pacotes ZIP publicados no Storyline ou em HTML5. A interface processa o ZIP no navegador por meio de um Service Worker e Cache Storage, sem enviar o pacote para o servidor. Não usa bibliotecas externas.

## GitHub Pages
1. Crie um repositório exclusivo para este visualizador. Não envie os ZIPs dos treinamentos para o repositório.
2. Extraia **este ZIP da ferramenta**, envie `index.html`, `style.css`, `app.js`, `sw.js` e `.nojekyll` à raiz do repositório. (O README e o servidor local são opcionais.)
3. Settings > Pages > Deploy from a branch > main > / (root) > Save.
4. Abra a URL HTTPS do Pages. Importe o ZIP do treinamento diretamente na interface.

## Modo local (Mac ou Windows)
Com Python 3 instalado, abra o terminal na pasta extraída da ferramenta e execute:

    python3 -m http.server 8765 --bind 127.0.0.1

No Windows, se necessário, use `py -m http.server 8765 --bind 127.0.0.1`.
Abra http://localhost:8765 no Chrome ou Edge. Não abra o index.html com duplo clique.

## Uso
- Importe o ZIP gerado após publicar o curso para Web ou LMS. Não importe o .story.
- Visualização Web usa story.html quando presente. Simulação SCORM usa a entrada do manifesto ou index_lms.html. Selecione outro HTML se necessário.
- Troque o modo e pressione Abrir treinamento. Reiniciar limpa a sessão SCORM simulada.
- Exportar anotações ou logs gera arquivos locais. Anotações não são persistidas após recarregar a página; exporte antes de fechar.
- Remover pacote limpa o cache do pacote atual. Se fechar sem remover, arquivos podem permanecer no armazenamento local do navegador; para apagar tudo, limpe os dados do site.

## Limitações e segurança
- Protótipo, não LMS nem validador de conformidade. API SCORM permissiva e simplificada; não implementa sequenciamento, validação de modelos de dados, retomada persistente, xAPI ou cmi5.
- Use Chrome/Edge recentes, HTTPS ou localhost. Limite de 2 GB extraídos, sujeito à RAM e à quota do navegador. ZIP64, ZIP criptografado e métodos de compressão além de store/deflate não suportados. Nomes de arquivos com encodings antigos podem falhar.
- Cursos executam código no mesmo origin da ferramenta para permitir chamadas SCORM. Use somente pacotes confiáveis, de preferência em localhost para material confidencial. Recursos externos do curso podem acessar a rede. Não hospede no mesmo origin de aplicações sensíveis.
- A interface de tablet/mobile simula largura, não hardware ou navegador real. Teste também em dispositivos reais.
- O conteúdo importado não ganha URL compartilhável. Para revisão por outras pessoas, elas precisam importar o ZIP em seus próprios navegadores ou usar hospedagem autorizada / Review 360.
