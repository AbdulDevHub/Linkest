# 🔗 Linkest: One-Click Link and Note Saving for Chrome

<img src=".github/readme-header.webp" alt="Linkest Chrome extension popup with a list of saved links and notes" width="100%">

[<picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/download-extension.svg?variant=secondary&amp;split=true&amp;mode=dark&amp;logo=googlechrome"><img src="https://shieldcn.dev/badge/download-extension.svg?variant=secondary&amp;split=true&amp;mode=light&amp;logo=googlechrome" alt="Download"></picture>](https://github.com/AbdulDevHub/Linkest/releases/latest)
[<picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/github/AbdulDevHub/Linkest/release.svg?variant=secondary&amp;split=true&amp;mode=dark&amp;logo=ri:LuTag"><img src="https://shieldcn.dev/github/AbdulDevHub/Linkest/release.svg?variant=secondary&amp;split=true&amp;mode=light&amp;logo=ri:LuTag" alt="Latest Release"></picture>](https://github.com/AbdulDevHub/Linkest/releases)
[<picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/license-MIT.svg?variant=secondary&amp;split=true&amp;mode=dark&amp;logo=ri:LuScale"><img src="https://shieldcn.dev/badge/license-MIT.svg?variant=secondary&amp;split=true&amp;mode=light&amp;logo=ri:LuScale" alt="License: MIT"></picture>](LICENSE)

---

## 🧭 Project Overview

Linkest is a Chrome extension for managing links and notes directly in your browser. Save URLs, organize text snippets, and get back to everything from one popup with advanced selection controls and one-click actions.

**Contents** | <a href="#-features"><kbd>✨ Features</kbd></a> <a href="#-installation"><kbd>📦 Install</kbd></a> <a href="#️-keyboard-shortcuts"><kbd>⌨️ Shortcuts</kbd></a> <a href="#-roadmap"><kbd>🔮 Roadmap</kbd></a> <a href="#-development"><kbd>🚀 Development</kbd></a> <a href="#-project-structure"><kbd>📁 Structure</kbd></a>

---

## ✨ Features

### Saving

- **Quick Save Input**: Save any text or URL instantly with the input field
- **One-Click Tab Saving**: Capture your current tab's URL with a single click
- **Smart URL Detection**: Tells URLs and plain text apart and handles each appropriately
- **Google Search Integration**: Non-URL text opens as a Google search
- **Persistent Storage**: All saved items stay in your browser

### Selecting and Managing

- **Multi-Select**: Click index numbers to select individual items
- **Range Selection**: Hold Shift and click to select multiple items at once
- **Drag to Reorder**: Drag an item's index number to move it; selected items move together, and Esc cancels
- **Quick Copy**: Click any item to copy it to clipboard, or use the copy button for multiple selections
- **Smart Delete**: Delete selected items or the top item if none selected
- **Position Insertion**: Insert items at specific positions using "N. text" format

### Opening

- **Batch Link Opening**: Open selected links (or the first item) in new tabs
- **Local File Browser**: Open local files directly in your browser via the 📁 button

### Interface

- **Dark Theme**: A modern dark color scheme that is easy on the eyes
- **Visual Selection Feedback**: Selected items are highlighted with teal accents
- **Accessibility**: ARIA labels and keyboard navigation support

---

## 📦 Installation

1. Download `linkest-extension.zip` from the [latest release](https://github.com/AbdulDevHub/Linkest/releases/latest) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode** (top-right corner).
3. Click **Load unpacked** and pick the unzipped folder.
4. Click the Linkest icon in your toolbar and start saving.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Enter` | Save the input |
| `Delete` | Remove items (when the input is empty) |
| `Ctrl/Cmd + A` | Select or deselect all items |
| `Ctrl/Cmd + Click` | Open a link in a new tab |
| `Shift + Click` | Select a range of items |
| `Esc` | Cancel a drag |

---

## 🔮 Roadmap

- [x] Drag-and-drop reordering
- [ ] Cloud sync across devices
- [ ] Tag/category system for organization
- [ ] Export/import functionality
- [ ] Custom keyboard shortcuts
- [ ] Search/filter saved items

---

## 🚀 Development

There is no build step. Clone the repository, then load the folder as an unpacked extension (steps 2 and 3 of [Installation](#-installation)):

```bash
git clone https://github.com/AbdulDevHub/Linkest.git
```

### Tech Stack

- **Extension**: Chrome Manifest V3
- **Code**: Vanilla JavaScript (ES6+), HTML and CSS, with CSS variables for theming
- **Storage**: The browser's `localStorage`
- **AI Tooling**: Claude Code

---

## 📁 Project Structure

```text
Linkest/
├── index.html          # Main extension popup
├── manifest.json       # Extension configuration
├── styles/
│   ├── index.css       # Main styles with CSS variables
│   └── effects.css     # Wave animation effects
└── scripts/
    ├── index.js        # Core functionality
    └── materialize.js  # UI effects library
```

---

## 🤝 Contributing

This is a personal project, but suggestions and improvements are welcome!

- **Found a bug?** [Open an issue](https://github.com/AbdulDevHub/Linkest/issues) with details
- **Have an idea?** Share it in the issues section
- **Want to contribute?** Fork the repo and submit a pull request

---

## 📄 License

Linkest is released under the [MIT License](LICENSE).
