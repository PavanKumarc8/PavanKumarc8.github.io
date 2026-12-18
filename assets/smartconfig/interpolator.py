"""Environment variable interpolation for configuration values."""

import os
import re
from typing import Any

from smartconfig.exceptions import InterpolationError


class Interpolator:
    """Interpolates environment variables in strings and data structures."""

    # Matches the innermost ${...} without nested ${ inside
    _INNER_PATTERN: re.Pattern = re.compile(r"\$\{([^{}]+)\}")

    def __init__(self, environ: dict[str, str] | None = None) -> None:
        """Initialize the Interpolator.

        Args:
            environ: Optional custom environment dict (defaults to os.environ).
        """
        self._environ = environ if environ is not None else os.environ

    def _resolve_variable(self, match: re.Match) -> str:
        """Resolve a single regex match into its replacement string.

        Args:
            match: The regular expression match object.

        Returns:
            The resolved environment variable or default value.

        Raises:
            InterpolationError: If variable is not found and no default exists.
        """
        expression = match.group(1)

        # 1. Exact match in environment
        if expression in self._environ:
            return self._environ[expression]

        # 2. Normalized separator check: e.g. DB:HOST -> DB_HOST
        normalized = expression.replace(":", "_")
        if normalized in self._environ:
            return self._environ[normalized]

        # 3. Check for default value syntax: ${VAR:default} or ${DB:HOST:default}
        if ":" in expression:
            parts = expression.split(":")

            # Check if any prefix candidate is in the environment
            for i in range(len(parts) - 1, 0, -1):
                candidate_var = ":".join(parts[:i])
                candidate_normalized = candidate_var.replace(":", "_")

                if candidate_var in self._environ:
                    return self._environ[candidate_var]
                if candidate_normalized in self._environ:
                    return self._environ[candidate_normalized]

            # If not in env, determine default value:
            # If compound identifier like DB:HOST:fallback.org, the default is fallback.org
            # If URL:http://localhost:8080, the default is http://localhost:8080
            if len(parts) > 2 and all(p.isupper() or p.isalnum() or "_" in p for p in parts[:-1]):
                return parts[-1]

            # Standard ${VAR:default}
            return expression.split(":", 1)[1]

        raise InterpolationError(expression)

    def interpolate_string(self, value: str, max_depth: int = 20) -> str:
        """Interpolate environment variables in a single string, supporting nested placeholders.

        Args:
            value: The string to interpolate.
            max_depth: Maximum recursive resolution passes to prevent cycles.

        Returns:
            The interpolated string.

        Raises:
            InterpolationError: If an environment variable is not found.
        """
        current = value
        depth = 0

        while "${" in current and depth < max_depth:
            next_val, count = self._INNER_PATTERN.subn(self._resolve_variable, current)
            if count == 0:
                break
            current = next_val
            depth += 1

        return current

    def interpolate(self, value: Any) -> Any:
        """Interpolate environment variables in any value or data structure.

        Non-string primitive values are returned unchanged. Nested dicts,
        lists, and tuples have their contents recursively interpolated.

        Args:
            value: String, dict, list, tuple, or primitive value to interpolate.

        Returns:
            The interpolated data structure or value.

        Raises:
            InterpolationError: If an environment variable is missing without default.
        """
        if isinstance(value, str):
            return self.interpolate_string(value)
        if isinstance(value, dict):
            return {self.interpolate(k): self.interpolate(v) for k, v in value.items()}
        if isinstance(value, list):
            return [self.interpolate(item) for item in value]
        if isinstance(value, tuple):
            return tuple(self.interpolate(item) for item in value)
        return value
