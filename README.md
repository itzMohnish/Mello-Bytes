# Mello Bytes

A small Windows desktop assistant with reminders, tasks, notes, and AI chat.

## Install Bytes

1. Download [Mello-Bytes-Setup.exe](https://github.com/itzMohnish/Mello-Bytes/releases/download/v1.0.0/Mello-Bytes-Setup.exe) from the latest release.
2. Run the setup file. It installs Bytes for your Windows account and creates Start menu and desktop shortcuts.
3. Open **Bytes** from the shortcut.

The installer does not need administrator access. Windows may show a publisher warning because this early release is not code-signed.

A portable ZIP is also available on the [release page](https://github.com/itzMohnish/Mello-Bytes/releases/tag/v1.0.0).

## AI and privacy

Bytes uses a hosted AI service. Users do not need to create an API key. Chat messages, and task or note details included to answer a request, are sent through Cloudflare to Groq. The service currently has a shared limit of 100 AI requests per day across all users.

Bytes stores local tasks and notes in the user's Windows LocalAppData folder.
