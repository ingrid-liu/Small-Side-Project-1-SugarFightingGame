"""Main application loop for Sugar Fighting."""

from __future__ import annotations

import pygame

from sugar_fighting.scenes.title import TitleScene
from sugar_fighting.settings import DEFAULT_SETTINGS, GameSettings


class SugarFightingApp:
    """Owns pygame initialization, the active scene, and the main loop."""

    def __init__(self, settings: GameSettings = DEFAULT_SETTINGS) -> None:
        self.settings = settings
        self.is_running = False
        self.screen: pygame.Surface | None = None
        self.clock: pygame.time.Clock | None = None
        self.scene: TitleScene | None = None

    def run(self) -> None:
        """Start the game loop."""
        pygame.init()

        try:
            self.screen = pygame.display.set_mode(self.settings.window.size)
            pygame.display.set_caption(self.settings.window.title)
            self.clock = pygame.time.Clock()
            self.scene = TitleScene(self.settings)
            self.is_running = True

            while self.is_running:
                dt = self.clock.tick(self.settings.window.target_fps) / 1000
                self._handle_events()
                self._update(dt)
                self._draw()
        finally:
            pygame.quit()

    def _handle_events(self) -> None:
        assert self.scene is not None

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                self.is_running = False
                continue

            self.scene.handle_event(event)

    def _update(self, dt: float) -> None:
        assert self.scene is not None

        self.scene.update(dt)

    def _draw(self) -> None:
        assert self.screen is not None
        assert self.scene is not None

        self.scene.draw(self.screen)
        pygame.display.flip()


def run(settings: GameSettings = DEFAULT_SETTINGS) -> None:
    """Run Sugar Fighting with the provided settings."""
    SugarFightingApp(settings).run()
