# Exemplo de Markdown

Este arquivo existe para testar o visualizador de texto do **navigator**.
Use o ícone de olho na barra de ferramentas para alternar entre o fonte
destacado e o markdown renderizado.

## Lista

- Números de linha na coluna da esquerda
- Botão de copiar o conteúdo inteiro
- Quebra de linha alternável (tecla `w`)

## Código

```php
$navigator = new Navigator(Config::roots());
$file = $navigator->resolve($_GET['d'] ?? '');
```

## Tabela

| Tipo  | Preview          |
| ----- | ---------------- |
| image | zoom e pan       |
| pdf   | iframe           |
| text  | highlight.js     |

> Arquivos acima de 2 MB são exibidos truncados.
