"""Configuration loader supporting JSON, YAML, TOML, interpolation, and validation."""

import json
from pathlib import Path
from typing import Any, Callable

from smartconfig.exceptions import (
    ConfigError,
    ConfigNotFoundError,
    ConfigParseError,
    ValidationError,
)
from smartconfig.interpolator import Interpolator
from smartconfig.validator import Validator

# Check for YAML parser
try:
    import yaml
    _YAML_AVAILABLE = True
except ImportError:
    _YAML_AVAILABLE = False

# Check for TOML parser (Python 3.11+ tomllib, tomli, or toml)
try:
    import tomllib
    _TOML_PARSER = tomllib
except ImportError:
    try:
        import tomli as _tomli  # type: ignore[no-redef]
        _TOML_PARSER = _tomli
    except ImportError:
        try:
            import toml as _toml  # type: ignore[no-redef]
            _TOML_PARSER = _toml
        except ImportError:
            _TOML_PARSER = None


class ConfigDict(dict):
    """Dictionary subclass supporting attribute-style dot notation access."""

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        """Initialize ConfigDict and wrap nested mappings recursively."""
        super().__init__()
        initial = dict(*args, **kwargs)
        for key, value in initial.items():
            self[key] = self._wrap(value)

    @classmethod
    def _wrap(cls, value: Any) -> Any:
        """Recursively wrap nested dictionaries into ConfigDict instances."""
        if isinstance(value, dict) and not isinstance(value, cls):
            return cls(value)
        if isinstance(value, list):
            return [cls._wrap(item) for item in value]
        if isinstance(value, tuple):
            return tuple(cls._wrap(item) for item in value)
        return value

    def __getattr__(self, name: str) -> Any:
        """Access dictionary items as attributes."""
        if name.startswith("__") and name.endswith("__"):
            raise AttributeError(name)
        if name in self:
            return self[name]
        raise AttributeError(f"No configuration attribute '{name}'")

    def __setattr__(self, name: str, value: Any) -> None:
        """Set dictionary items via attribute assignment."""
        if name.startswith("_"):
            super().__setattr__(name, value)
        else:
            self[name] = self._wrap(value)

    def __delattr__(self, name: str) -> None:
        """Delete dictionary items via attribute deletion."""
        if name in self:
            del self[name]
        else:
            raise AttributeError(f"No configuration attribute '{name}'")

    def __setitem__(self, key: Any, value: Any) -> None:
        """Set dictionary item and ensure nested dictionaries are wrapped."""
        super().__setitem__(key, self._wrap(value))

    def get(self, key: Any, default: Any = None) -> Any:
        """Return value for key if key is in dict, else default."""
        if key in self:
            return self[key]
        return self._wrap(default) if isinstance(default, dict) else default

    def to_dict(self) -> dict[str, Any]:
        """Convert ConfigDict and nested instances back to standard Python dicts."""
        result: dict[str, Any] = {}
        for key, value in self.items():
            if isinstance(value, ConfigDict):
                result[key] = value.to_dict()
            elif isinstance(value, list):
                result[key] = [item.to_dict() if isinstance(item, ConfigDict) else item for item in value]
            elif isinstance(value, tuple):
                result[key] = tuple(item.to_dict() if isinstance(item, ConfigDict) else item for item in value)
            else:
                result[key] = value
        return result


class ConfigLoader:
    """Loads, interpolates, and validates configuration from files or strings."""

    _FORMAT_EXTENSIONS: dict[str, str] = {
        ".json": "json",
        ".yaml": "yaml",
        ".yml": "yaml",
        ".toml": "toml",
    }

    def __init__(
        self,
        interpolate: bool = True,
        validate: bool = False,
        schema: dict[str, Any] | None = None,
    ) -> None:
        """Initialize ConfigLoader.

        Args:
            interpolate: Whether to perform environment variable interpolation.
            validate: Whether to perform schema validation by default.
            schema: Optional default schema for validation.
        """
        self.interpolate_enabled: bool = interpolate
        self.validate_enabled: bool = validate
        self.default_schema: dict[str, Any] | None = schema
        self._interpolator: Interpolator = Interpolator()
        self._validator: Validator = Validator()
        self._last_loaded_path: Path | None = None
        self._last_schema: dict[str, Any] | None = None

    def _parse_content(self, content: str, format_name: str) -> dict[str, Any]:
        """Parse raw configuration text into a dictionary.

        Args:
            content: Raw string content.
            format_name: One of 'json', 'yaml', 'toml'.

        Returns:
            Parsed dictionary.

        Raises:
            ConfigParseError: If syntax is invalid or parser is unavailable.
        """
        normalized_format = format_name.lower()

        if normalized_format == "json":
            try:
                data = json.loads(content)
            except Exception as err:
                raise ConfigParseError(f"Failed to parse JSON content: {err}", "json") from err

        elif normalized_format in ("yaml", "yml"):
            if not _YAML_AVAILABLE:
                raise ConfigParseError("PyYAML is not installed", "yaml")
            try:
                data = yaml.safe_load(content)
                if data is None:
                    data = {}
            except Exception as err:
                raise ConfigParseError(f"Failed to parse YAML content: {err}", "yaml") from err

        elif normalized_format == "toml":
            if _TOML_PARSER is None:
                raise ConfigParseError(
                    "No TOML parser available (install tomli or use Python >= 3.11)", "toml"
                )
            try:
                data = _TOML_PARSER.loads(content)
            except Exception as err:
                raise ConfigParseError(f"Failed to parse TOML content: {err}", "toml") from err

        else:
            raise ConfigParseError(f"Unsupported configuration format: '{format_name}'")

        if not isinstance(data, dict):
            raise ConfigParseError(
                f"Configuration root must be a mapping/dictionary, got {type(data).__name__}",
                normalized_format,
            )

        return data

    def _process_data(
        self,
        raw_data: dict[str, Any],
        schema: dict[str, Any] | None = None,
    ) -> ConfigDict:
        """Process parsed data through interpolation and schema validation.

        Args:
            raw_data: The dictionary to process.
            schema: Optional schema overriding default schema.

        Returns:
            Processed ConfigDict.
        """
        data = raw_data

        # 1. Environment Variable Interpolation
        if self.interpolate_enabled:
            data = self._interpolator.interpolate(data)

        # 2. Schema Validation
        active_schema = schema if schema is not None else self.default_schema
        if active_schema is not None and (self.validate_enabled or schema is not None):
            data = self._validator.validate(data, active_schema)

        return ConfigDict(data)

    def load_from_string(
        self,
        content: str,
        format: str = "json",
        schema: dict[str, Any] | None = None,
    ) -> ConfigDict:
        """Load configuration from a string.

        Args:
            content: Raw string content of the configuration.
            format: Format name ('json', 'yaml', 'toml'). Defaults to 'json'.
            schema: Optional validation schema.

        Returns:
            ConfigDict containing the loaded configuration.

        Raises:
            ConfigParseError: If string cannot be parsed.
            ValidationError: If schema validation fails.
            InterpolationError: If environment variable interpolation fails.
        """
        parsed = self._parse_content(content, format)
        return self._process_data(parsed, schema)

    def load(
        self,
        path: str | Path,
        schema: dict[str, Any] | None = None,
    ) -> ConfigDict:
        """Load configuration from a file path.

        Args:
            path: Path to configuration file.
            schema: Optional validation schema.

        Returns:
            ConfigDict containing the loaded configuration.

        Raises:
            ConfigNotFoundError: If the file does not exist.
            ConfigParseError: If file content cannot be parsed.
            ValidationError: If schema validation fails.
            InterpolationError: If environment variable interpolation fails.
        """
        file_path = Path(path)
        if not file_path.exists() or not file_path.is_file():
            raise ConfigNotFoundError(str(path))

        ext = file_path.suffix.lower()
        if ext not in self._FORMAT_EXTENSIONS:
            raise ConfigParseError(f"Unsupported file extension: '{ext}'")

        format_name = self._FORMAT_EXTENSIONS[ext]
        try:
            content = file_path.read_text(encoding="utf-8")
        except Exception as err:
            raise ConfigParseError(f"Failed to read file '{file_path}': {err}") from err

        self._last_loaded_path = file_path
        self._last_schema = schema

        parsed = self._parse_content(content, format_name)
        return self._process_data(parsed, schema)

    def reload(self) -> ConfigDict:
        """Reload the most recently loaded configuration file.

        Returns:
            Refreshed ConfigDict.

        Raises:
            ConfigError: If no file has been loaded yet.
        """
        if self._last_loaded_path is None:
            raise ConfigError("No configuration has been loaded yet to reload")
        return self.load(self._last_loaded_path, self._last_schema)

    @staticmethod
    def merge_configs(*configs: dict[str, Any] | ConfigDict) -> ConfigDict:
        """Deep merge multiple configurations.

        Later configs override earlier ones. Nested dictionaries are merged recursively.

        Args:
            *configs: Configuration dictionaries to merge.

        Returns:
            Merged ConfigDict.
        """
        def _deep_merge(base: dict[str, Any], override: dict[str, Any]) -> dict[str, Any]:
            merged = dict(base)
            for k, v in override.items():
                if k in merged and isinstance(merged[k], dict) and isinstance(v, dict):
                    merged[k] = _deep_merge(merged[k], v)
                else:
                    merged[k] = v
            return merged

        result: dict[str, Any] = {}
        for config in configs:
            if isinstance(config, ConfigDict):
                dict_repr = config.to_dict()
            elif isinstance(config, dict):
                dict_repr = config
            else:
                continue
            result = _deep_merge(result, dict_repr)

        return ConfigDict(result)

    def load_directory(
        self,
        path: str | Path,
        pattern: str = "*",
        recursive: bool = False,
    ) -> ConfigDict:
        """Load and merge all configuration files in a directory.

        Args:
            path: Directory path.
            pattern: Glob pattern to filter files.
            recursive: Whether to search subdirectories recursively.

        Returns:
            Merged ConfigDict from all valid config files found.

        Raises:
            ConfigNotFoundError: If directory does not exist.
        """
        dir_path = Path(path)
        if not dir_path.exists() or not dir_path.is_dir():
            raise ConfigNotFoundError(str(path))

        glob_fn = dir_path.rglob if recursive else dir_path.glob
        matched_files = sorted(
            [f for f in glob_fn(pattern) if f.is_file() and f.suffix.lower() in self._FORMAT_EXTENSIONS]
        )

        loaded_configs = [self.load(f) for f in matched_files]
        return self.merge_configs(*loaded_configs)
