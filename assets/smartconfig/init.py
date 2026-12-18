"""SmartConfig: Configuration loader with interpolation, validation, and dot notation."""

from smartconfig.exceptions import (
    ConfigError,
    ConfigNotFoundError,
    ConfigParseError,
    InterpolationError,
    ValidationError,
)
from smartconfig.interpolator import Interpolator
from smartconfig.loader import ConfigDict, ConfigLoader
from smartconfig.validator import Validator

__version__ = "0.1.0"

__all__ = [
    "ConfigLoader",
    "ConfigDict",
    "Interpolator",
    "Validator",
    "ConfigError",
    "ConfigNotFoundError",
    "ConfigParseError",
    "ValidationError",
    "InterpolationError",
    "__version__",
]
