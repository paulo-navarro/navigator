"""Pequeno exemplo para conferir o syntax highlight do navigator."""

from dataclasses import dataclass


@dataclass
class Livro:
    titulo: str
    autor: str
    ano: int = 2026

    def citacao(self) -> str:
        return f"{self.titulo} ({self.autor}, {self.ano})"


def listar(livros: list[Livro]) -> None:
    for i, livro in enumerate(livros, start=1):
        print(f"{i:>3}. {livro.citacao()}")


if __name__ == "__main__":
    listar([
        Livro("Grande Sertão: Veredas", "Guimarães Rosa", 1956),
        Livro("Memórias Póstumas", "Machado de Assis", 1881),
    ])
