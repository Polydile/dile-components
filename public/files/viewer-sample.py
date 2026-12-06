"""Small inventory script used in the dile-text-viewer demos."""
from dataclasses import dataclass


@dataclass
class Item:
    name: str
    price: float
    stock: int = 0

    def total(self) -> float:
        # Value of the units in stock
        return round(self.price * self.stock, 2)


def report(items: list[Item]) -> str:
    lines = [f"{item.name:<10} {item.total():>8.2f}" for item in items if item.stock > 0]
    return "\n".join(lines) or "Nothing in stock"


if __name__ == "__main__":
    print(report([Item("Pen", 1.5, 40), Item("Notebook", 3.25, 12), Item("Ruler", 2.0)]))
