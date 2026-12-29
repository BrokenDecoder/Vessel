# Vessel for Windows x64

[Download the ZIP](https://github.com/BrokenDecoder/Vessel/raw/refs/heads/windows-x64/Vessel-Windows-x64.zip) · [Checksum](Vessel-Windows-x64.zip.sha256) · [Matching source](https://github.com/BrokenDecoder/Vessel/tree/8109d391f7edb86638a356ac62d7e4376ea1849d) · [Latest documentation](https://github.com/BrokenDecoder/Vessel)

This branch holds the ready-to-use Windows package. The [main branch](https://github.com/BrokenDecoder/Vessel/tree/main) contains the code, development guide and test suite.

1. Save the ZIP and compare the result of `Get-FileHash .\Vessel-Windows-x64.zip -Algorithm SHA256` with [the checksum](Vessel-Windows-x64.zip.sha256).
2. Extract the archive and open the Vessel folder. Double-click **Vessel-Connect.exe** to add Blood guidance to supported personal profiles. To inspect the proposed changes first, run `.\Vessel-Connect.exe connect --dry-run` in PowerShell.
3. Start a new session in your coding assistant. Ask it to plan a Blood port to Windows. Open **guide.html** for a project setup, an MCP configuration or individual stages.

The launcher is unsigned. It includes Node.js 26.13.0. The ZIP includes the MIT license and [third-party notices](https://github.com/BrokenDecoder/Vessel/blob/8109d391f7edb86638a356ac62d7e4376ea1849d/NOTICE.md). A matching checksum verifies the downloaded bytes. It does not authenticate the publisher.

[Setup and removal](https://github.com/BrokenDecoder/Vessel/blob/8109d391f7edb86638a356ac62d7e4376ea1849d/CONNECT.md) · [Workflow walkthrough](https://github.com/BrokenDecoder/Vessel/blob/8109d391f7edb86638a356ac62d7e4376ea1849d/PROCESS.md) · [Verification and limits](https://github.com/BrokenDecoder/Vessel/blob/8109d391f7edb86638a356ac62d7e4376ea1849d/VERIFICATION.md)
