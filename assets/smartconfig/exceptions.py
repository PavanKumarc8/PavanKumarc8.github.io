"""Custom exception hierarchy for the smartconfig library."""


class ConfigError(Exception):
    """Base exception class for all smartconfig errors."""

    def __init__(self, message: str) -> None:
        """Initialize ConfigError with an explanatory error message.

        Args:
            message: Explanation of the error condition.
        """
        super().__init__(message)
        self.message: str = message


class ConfigNotFoundError(ConfigError):
    """Raised when a configuration file or path cannot be found."""

    def __init__(self, path: str) -> None:
        """Initialize ConfigNotFoundError.

        Args:
            path: The file or directory path that was not found.
        """
        super().__init__(f"Configuration file not found: '{path}'")
        self.path: str = path


class ConfigParseError(ConfigError):
    """Raised when a configuration file fails to parse or decode."""

    def __init__(self, message: str, format_name: str | None = None) -> None:
        """Initialize ConfigParseError.

        Args:
            message: Description of the parse failure.
            format_name: Name of the format being parsed (e.g. 'json', 'yaml', 'toml').
        """
        prefix = f"[{format_name.upper()}] " if format_name else ""
        super().__init__(f"{prefix}{message}")
        self.format_name: str | None = format_name


class ValidationError(ConfigError):
    """Raised when configuration values fail schema validation or type casting."""

    def __init__(
        self,
        message: str,
        key: str | None = None,
        expected_type: type | str | None = None,
        actual_value: object = None,
    ) -> None:
        """Initialize ValidationError.

        Args:
            message: Description of the validation failure.
            key: Schema key path that failed validation.
            expected_type: The expected type for the key.
            actual_value: The invalid value that was encountered.
        """
        super().__init__(message)
        self.key: str | None = key
        self.expected_type: type | str | None = expected_type
        self.actual_value: object = actual_value


class InterpolationError(ConfigError):
    """Raised when an environment variable placeholder cannot be resolved."""

    def __init__(self, var_name: str, message: str | None = None) -> None:
        """Initialize InterpolationError.

        Args:
            var_name: Name of the environment variable that failed interpolation.
            message: Optional custom error message.
        """
        err_msg = message or f"Environment variable '{var_name}' is not set and no default value was provided"
        super().__init__(err_msg)
        self.var_name: str = var_name
