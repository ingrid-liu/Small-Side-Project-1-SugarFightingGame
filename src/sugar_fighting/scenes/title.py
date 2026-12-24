"""Title scene for the new Sugar Fighting app."""

import pygame

from sugar_fighting.settings import GameSettings


class TitleScene:
    """Temporary title scene used to prove the modern app skeleton."""

    def __init__(self, settings: GameSettings) -> None:
        self.settings = settings
        self.font = pygame.font.Font(None, 72)
        self.small_font = pygame.font.Font(None, 32)

    def handle_event(self, event: pygame.event.Event) -> None:
        """Handle title scene events."""

    def update(self, dt: float) -> None:
        """Advance title scene state."""

    def draw(self, surface: pygame.Surface) -> None:
        """Draw the temporary title screen."""
        surface.fill(self.settings.background_color)

        title = self.font.render("Sugar Fighting", True, self.settings.accent_color)
        subtitle = self.small_font.render("Professional rebuild skeleton", True, (52, 58, 64))

        title_rect = title.get_rect(center=(self.settings.window.width // 2, 300))
        subtitle_rect = subtitle.get_rect(center=(self.settings.window.width // 2, 370))

        surface.blit(title, title_rect)
        surface.blit(subtitle, subtitle_rect)
