from pathlib import Path


def test_windows_native_install_path_docs_match_installer() -> None:
    doc = Path("website/docs/user-guide/windows-native.md").read_text()
    install = Path("scripts/install.ps1").read_text()

    assert "%LOCALAPPDATA%\\lucifer\\lucifer-agent\\venv\\Scripts" in doc
    assert "Get-Command lucifer        # should print C:\\Users\\<you>\\AppData\\Local\\lucifer\\lucifer-agent\\venv\\Scripts\\lucifer.exe" in doc
    assert '$luciferBin = "$InstallDir\\venv\\Scripts"' in install
