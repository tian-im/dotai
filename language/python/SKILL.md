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
- Use `ruff` for fast linting and formatting (replaces `flake8` + `isort` + `black`).
- Use `pyright` or `mypy` for static type checking in CI.

## Project structure

- Use `src/` layout for packages: `src/my_package/` with a flat namespace.
- Use `pyproject.toml` for project metadata — not `setup.py` or `setup.cfg`.
- One class per file for large classes; group small related classes.
- Use `__init__.py` to expose the public API of a package; keep it lean.
- Use `if __name__ == "__main__":` guard for CLI entry points.

## Common patterns

- Use dataclasses for data containers (`@dataclass`).
- Use `pathlib.Path` over `os.path` for all filesystem operations.
- Use context managers (`with` statements) for resource management.
- Use `typing.Protocol` for structural subtyping (duck typing with types).
- Use `enum.Enum` or `enum.StrEnum` (Python 3.11+) for enumerated constants.
- Prefer `|` union syntax (`str | None`) over `Optional[str]` in Python 3.10+.
- Use `TypeVar` and `Generic` for type-safe generic functions and classes.
- Use `typing.assert_never()` for exhaustive `match`/`if` type narrowing.
- Use `functools.lru_cache` or `functools.cache` for memoisation of pure functions.
- Use `dataclasses.field(default_factory=...)` for mutable default values.

## Async / concurrency

- Use `asyncio` for I/O-bound concurrent work (network, files, databases).
- Prefer `anyio` for backend-agnostic async code that works with both
  `asyncio` and `trio`.
- Use `asyncio.gather()` for running independent tasks concurrently.
- Use `asyncio.timeout()` (Python 3.11+) or `asyncio.wait_for()` for
  operation deadlines.
- Use `Semaphore` to bound concurrency when many tasks would overwhelm
  a resource.
- Use `ThreadPoolExecutor` for CPU-bound work that releases the GIL
  (NumPy, image processing) or blocking I/O in synchronous libraries.
- Use `ProcessPoolExecutor` for truly CPU-bound Python work.
- Avoid `asyncio.run()` inside async functions; use `await` directly.

## Error handling

- Define custom exception classes inheriting from a project-specific base
  exception (e.g., `class AppError(Exception):`).
- Use exception chaining with `raise ... from exc` to preserve context.
- Prefer EAFP ("easier to ask forgiveness than permission") over LBYL
  ("look before you leap") — try/except instead of if/else guards.
- Catch specific exceptions, not bare `except:` or `except Exception:`.
- Use `contextlib.suppress` for intentionally ignoring expected exceptions.
- Log exceptions with `logging.exception("msg")` to capture the traceback.

## Testing (pytest)

- Use plain `assert` statements, not `self.assertEqual`.
- Use fixtures for shared test setup; scope them appropriately
  (`scope="session"`, `scope="module"`, `scope="function"`).
- Use `pytest.mark.parametrize` to test multiple inputs without duplication.
- Use `tmp_path` fixture for temporary filesystem access.
- Use `mocker` fixture (`pytest-mock`) for mocking.
- Use `pytest.mark.asyncio` and `pytest-asyncio` for testing async code.
- Use `freezegun` or `time-machine` for controlling time in tests.
- Use `syrupy` for snapshot testing (JSON, serialised output).
- Name test files with `test_` prefix, test functions with `test_` prefix.
- Run with `pytest -v --tb=short -x --strict-markers --cov=src` in CI.
- **Aim for 100% line coverage** on business logic and core domain code.
  Enforce with `--cov-fail-under=100` in CI.

## Configuration & environment

- Use `pydantic-settings` for type-safe configuration from env vars.
- Use `python-dotenv` to load `.env` files in development.
- Validate config at startup, not midway through execution.
- Use `os.environ.get("KEY", default)` as a fallback for simple cases.
- Never hardcode secrets, API keys, or connection strings.

## Logging

- Use `logging.getLogger(__name__)` at module level for loggers.
- Configure logging once at application entry point:
  `logging.basicConfig(level=..., format=...)`.
- Use structured logging with `python-json-logger` or `structlog` for
  production.
- Log at appropriate levels: DEBUG (details), INFO (state changes),
  WARNING (unexpected but handled), ERROR (failures), CRITICAL (shutdown).

## Dependencies

- Use `pip` with `requirements.txt` and `requirements-dev.txt`, or use
  `uv` for faster dependency management.
- Use `rye` or `poetry` for projects needing reproducible lockfiles and
  dependency resolution.
- Pin direct dependencies with minimum versions; review indirect ones.
- Use `pip-audit` or `safety` to scan for known vulnerabilities in CI.
- Run `pip list --outdated` or `uv pip list --outdated` regularly.

## Performance

- Profile before optimising: use `cProfile` or `py-spy`.
- Use `timeit` for micro-benchmarks of code snippets.
- Prefer local variable bindings for frequently accessed globals
  (`local_func = math.sqrt` inside a hot loop).
- Use `__slots__` for classes with many instances to reduce memory overhead.
- Use `array.array` or `numpy` for numeric data over native lists.
- Use `sys.setrecursionlimit` judiciously; prefer iterative over deep
  recursive patterns.
- Be aware of the GIL — use multiple processes for CPU-bound parallelism
  or offload to C extensions (NumPy, Cython) to release it.
