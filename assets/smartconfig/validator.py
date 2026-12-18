"""Schema validator with type coercion and nested structure support."""

from typing import Any

from smartconfig.exceptions import ValidationError

_BOOL_TRUE_STRINGS = {"true", "1", "yes", "on", "t"}
_BOOL_FALSE_STRINGS = {"false", "0", "no", "off", "f"}


class Validator:
    """Validates configuration dictionaries against type schemas."""

    def _cast_primitive(self, value: Any, target_type: type, key_path: str) -> Any:
        """Cast and validate a primitive value to the target type.

        Args:
            value: The raw value to convert and validate.
            target_type: Expected Python type (str, int, float, bool, list, dict).
            key_path: Dotted key path for informative error messages.

        Returns:
            The validated and potentially type-coerced value.

        Raises:
            ValidationError: If value cannot be cast or validated.
        """
        # Boolean handling (must check before int because bool is a subclass of int)
        if target_type is bool:
            if isinstance(value, bool):
                return value
            if isinstance(value, str):
                lower_val = value.strip().lower()
                if lower_val in _BOOL_TRUE_STRINGS:
                    return True
                if lower_val in _BOOL_FALSE_STRINGS:
                    return False
            if isinstance(value, int):
                if value == 1:
                    return True
                if value == 0:
                    return False
            raise ValidationError(
                f"Key '{key_path}' expected bool, got {type(value).__name__} (value: {value!r})",
                key=key_path,
                expected_type=bool,
                actual_value=value,
            )

        # Integer handling
        if target_type is int:
            if isinstance(value, bool):
                raise ValidationError(
                    f"Key '{key_path}' expected int, got bool (value: {value!r})",
                    key=key_path,
                    expected_type=int,
                    actual_value=value,
                )
            if isinstance(value, int):
                return value
            if isinstance(value, str):
                try:
                    return int(value.strip())
                except ValueError as err:
                    raise ValidationError(
                        f"Key '{key_path}' expected int, got str (value: {value!r})",
                        key=key_path,
                        expected_type=int,
                        actual_value=value,
                    ) from err
            if isinstance(value, float) and value.is_integer():
                return int(value)
            raise ValidationError(
                f"Key '{key_path}' expected int, got {type(value).__name__} (value: {value!r})",
                key=key_path,
                expected_type=int,
                actual_value=value,
            )

        # Float handling
        if target_type is float:
            if isinstance(value, bool):
                raise ValidationError(
                    f"Key '{key_path}' expected float, got bool (value: {value!r})",
                    key=key_path,
                    expected_type=float,
                    actual_value=value,
                )
            if isinstance(value, (int, float)):
                return float(value)
            if isinstance(value, str):
                try:
                    return float(value.strip())
                except ValueError as err:
                    raise ValidationError(
                        f"Key '{key_path}' expected float, got str (value: {value!r})",
                        key=key_path,
                        expected_type=float,
                        actual_value=value,
                    ) from err
            raise ValidationError(
                f"Key '{key_path}' expected float, got {type(value).__name__} (value: {value!r})",
                key=key_path,
                expected_type=float,
                actual_value=value,
            )

        # String handling
        if target_type is str:
            if isinstance(value, str):
                return value
            if isinstance(value, (int, float, bool)):
                return str(value)
            raise ValidationError(
                f"Key '{key_path}' expected str, got {type(value).__name__} (value: {value!r})",
                key=key_path,
                expected_type=str,
                actual_value=value,
            )

        # List handling
        if target_type is list:
            if isinstance(value, list):
                return list(value)
            if isinstance(value, tuple):
                return list(value)
            raise ValidationError(
                f"Key '{key_path}' expected list, got {type(value).__name__} (value: {value!r})",
                key=key_path,
                expected_type=list,
                actual_value=value,
            )

        # Generic Dict handling
        if target_type is dict:
            if isinstance(value, dict):
                return dict(value)
            raise ValidationError(
                f"Key '{key_path}' expected dict, got {type(value).__name__} (value: {value!r})",
                key=key_path,
                expected_type=dict,
                actual_value=value,
            )

        # Arbitrary type fallback check
        if isinstance(value, target_type):
            return value

        raise ValidationError(
            f"Key '{key_path}' expected {getattr(target_type, '__name__', str(target_type))}, "
            f"got {type(value).__name__} (value: {value!r})",
            key=key_path,
            expected_type=target_type,
            actual_value=value,
        )

    def _validate_internal(
        self,
        config: dict[str, Any],
        schema: dict[str, Any],
        parent_path: str = "",
    ) -> dict[str, Any]:
        """Recursive internal validator.

        Args:
            config: Configuration dictionary to validate.
            schema: Schema definition dictionary.
            parent_path: Dotted key prefix for nested diagnostics.

        Returns:
            Validated configuration dictionary with coerced types.

        Raises:
            ValidationError: If schema rules are violated.
        """
        if not isinstance(config, dict):
            prefix = f"Key '{parent_path}'" if parent_path else "Root configuration"
            raise ValidationError(
                f"{prefix} expected dict, got {type(config).__name__}",
                key=parent_path or None,
                expected_type=dict,
                actual_value=config,
            )

        result: dict[str, Any] = dict(config)

        for key, spec in schema.items():
            current_path = f"{parent_path}.{key}" if parent_path else key

            # Determine expected type and required flag
            if isinstance(spec, tuple):
                expected_type, is_required = spec[0], bool(spec[1])
            else:
                expected_type, is_required = spec, True

            # Key presence check
            if key not in config or config[key] is None:
                if is_required:
                    raise ValidationError(
                        f"Missing required key: '{current_path}'",
                        key=current_path,
                        expected_type=expected_type,
                    )
                continue

            raw_value = config[key]

            # Nested schema dictionary
            if isinstance(expected_type, dict):
                if not isinstance(raw_value, dict):
                    raise ValidationError(
                        f"Key '{current_path}' expected dict, got {type(raw_value).__name__}",
                        key=current_path,
                        expected_type=dict,
                        actual_value=raw_value,
                    )
                result[key] = self._validate_internal(raw_value, expected_type, current_path)
            else:
                result[key] = self._cast_primitive(raw_value, expected_type, current_path)

        return result

    def validate(self, config: dict[str, Any], schema: dict[str, Any]) -> dict[str, Any]:
        """Validate a configuration dictionary against a schema.

        Args:
            config: The dictionary to validate.
            schema: The schema dict defining keys and types/tuples.

        Returns:
            The validated dictionary with values coerced to their schema types.

        Raises:
            ValidationError: If any required key is missing or cannot be cast.
        """
        return self._validate_internal(config, schema, "")
