"""Runtime settings for Sugar Fighting."""

from dataclasses import dataclass


@dataclass(frozen=True)
class WindowSettings:
    """Display configuration for the game window."""

    width: int = 1280
    height: int = 720
    title: str = "Sugar Fighting"
    target_fps: int = 60

    @property
    def size(self) -> tuple[int, int]:
        """Return the window size tuple expected by pygame."""
        return self.width, self.height


@dataclass(frozen=True)
class GameSettings:
    """Top-level game configuration."""

    window: WindowSettings = WindowSettings()
    background_color: tuple[int, int, int] = (244, 247, 250)
    accent_color: tuple[int, int, int] = (225, 83, 122)


DEFAULT_SETTINGS = GameSettings()
