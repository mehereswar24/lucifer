from pathlib import Path


def test_windows_native_install_path_docs_match_installer() -> None:
    doc = Path("website/docs/user-guide/windows-native.md").read_text()
    install = Path("scripts/install.ps1").read_text()

    assert "%LOCALAPPDATA%\\neptune\\neptune-agent\\venv\\Scripts" in doc
    assert "Get-Command neptune        # should print C:\\Users\\<you>\\AppData\\Local\\neptune\\neptune-agent\\venv\\Scripts\\neptune.exe" in doc
    assert '$neptuneBin = "$InstallDir\\venv\\Scripts"' in install
