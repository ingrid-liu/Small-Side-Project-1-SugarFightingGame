from sugar_fighting.settings import DEFAULT_SETTINGS, WindowSettings


def test_window_size_matches_width_and_height() -> None:
    settings = WindowSettings(width=800, height=600)

    assert settings.size == (800, 600)


def test_default_fps_is_arcade_ready() -> None:
    assert DEFAULT_SETTINGS.window.target_fps == 60
