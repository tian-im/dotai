---
name: python
description: "Python development patterns, style, and conventions. Load when working with .py files."
---

# Python Principles

This skill provides Python-specific coding principles.

## Python style (PEP 8)

- Use 4 spaces per indentation level, no tabs.
- Maximum line length of 79 characters for code, 72 for docstrings.
- Use `snake_case` for functions, variables, and methods.
- Use `PascalCase` for classes.
- Use `UPPER_CASE` for constants.
- Use type hints for all public APIs (`def greet(name: str) -> str:`).
- Prefer explicit imports over wildcard (`from module import *`).

## Project structure

- One class per file for large classes; group small related classes.
- Use `__init__.py` to expose the public API of a package.
- Keep `__init__.py` lean — no implementation code.
- Use `if __name__ == "__main__":` guard for CLI entry points.

## Common patterns

- Use dataclasses for data containers (`@dataclass`).
- Use `pathlib.Path` over `os.path` for filesystem operations.
- Use context managers (`with` statements) for resource management.
- Use `typing.Protocol` for structural subtyping (duck typing with types).
- Use `enum.Enum` for enumerated constants.
- Prefer `|` union syntax (`str | None`) over `Optional[str]` in Python 3.10+.

## Testing (pytest)

- Use plain `assert` statements, not `self.assertEqual`.
- Use fixtures for shared test setup; scope them appropriately.
- Use `parametrize` to test multiple inputs without duplication.
- Use `tmp_path` fixture for temporary filesystem access.
- Use `mocker` fixture (pytest-mock) for mocking.
- Name test files with `test_` prefix and test functions with `test_` prefix.
