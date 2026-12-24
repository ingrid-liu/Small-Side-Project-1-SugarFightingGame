"""Base scene protocol."""

from typing import Protocol

import pygame


class Scene(Protocol):
    """A screen or mode in the game."""

    def handle_event(self, event: pygame.event.Event) -> None:
        """Handle a pygame event."""

    def update(self, dt: float) -> None:
        """Advance scene state by the elapsed seconds."""

    def draw(self, surface: pygame.Surface) -> None:
        """Draw the scene to the provided surface."""
