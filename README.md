# ⚡ Chatgpt Render Lite

A high-performance, lightweight Chrome Extension designed to optimize the ChatGPT web interface by dynamically managing DOM overhead and memory consumption during long conversations.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-4.0-violet.svg)
![Manifest](https://img.shields.io/badge/manifest-v3-green.svg)

<p align="center">
  <img src="icons/render.png" alt="Chatgpt Render Lite UI Screenshot" width="600" />
</p>

---

## 🔍 The Problem

When engaged in long, complex chats with ChatGPT, the browser page accumulates thousands of DOM nodes. This massive DOM tree size results in:
- Severe scrolling lag and UI freezing.
- Excess CPU utilization.
- Extremely high RAM consumption (sometimes leading to browser tab crashes).
- React rendering overhead during DOM updates.

Simply hiding elements using basic DOM selectors causes the underlying React application (Remix/Next.js) to crash or throw state-synchronization errors when loading older messages.

---

## 💡 The Solution

**Chatgpt Render Lite** resolves these performance bottlenecks by combining advanced **API interception** with **dynamic DOM management**:

1. **API & Data-Layer Interception**: Intercepts `window.fetch` and hijacks internal frameworks like **Remix Context** (`__remixContext`) and **Next.js data** (`__NEXT_DATA__`) at the data layer, truncating conversations safely before React renders them.
2. **Aggressive DOM Detachment**: An optional "Remove Engine" physically detaches older message blocks from the DOM, instantly freeing up CPU and RAM.
3. **Seamless Restoration**: Keeps a virtual queue of hidden message pairs that can be restored on-the-fly either in increments or all at once.

---

## 🎨 Features & UX Highlights

- **5 Performance Modes**:
  - `Focus (Alt+1)`: Renders only the 1 latest message pair for maximum performance.
  - `Coding (Alt+2)`: Renders the 4 most recent message pairs (ideal for context-heavy coding sessions).
  - `Reading (Alt+3)`: Renders the 10 most recent message pairs.
  - `Ultra (Alt+4)`: Extreme mode keeping only the single last turn visible.
  - `None (Alt+0)`: Restores all messages (turns off truncation while keeping the extension active).
- **Dual Engines**:
  - **Remove (Aggressive)**: Detaches message pairs from the DOM tree. Delivers absolute maximum memory and CPU savings.
  - **Hide (Safe)**: Hides messages visually using display CSS toggles to ensure high compatibility.
- **Premium Glassmorphism Interface**:
  - Semi-transparent, blur-saturated violet theme.
  - Custom styled dropdown menus showing icons and detailed mode descriptions.
  - Dashboard stats tracking active turns and total hidden counts in real-time.
  - Auto-Hide panel behavior on cursor leave.
  - Native integration with ChatGPT's Table of Contents (TOC).
- **Keyboard Shortcuts**: Quickly toggle between performance modes with `Alt + [0-4]` keys.

---

## 🛠️ Tech Stack

- **Core**: Vanilla JavaScript (ES6 Modules)
- **Styling**: Vanilla CSS (Custom properties, Glassmorphism, CSS Variables, smooth transitions)
- **Extension Standard**: Chrome Extension Manifest V3
- **Framework Integration**: Remix Context and Next.js state hijacking, Fetch API wrapper

---

## ⚙️ Architecture & Under the Hood

```mermaid
graph TD
    A[ChatGPT Server] -->|Fetch Response / SSR Context| B(API Interceptor)
    B -->|Truncate Message Array based on Selected Mode| C[React/Remix State Injection]
    C -->|Render Clean Light DOM| D[ChatGPT Web UI]
    D -->|User Settings Interaction| E[Chatgpt Render Lite Panel]
    E -->|Write LocalStorage Settings| B
```

- **[interceptor.js](content/interceptor.js)**: Redefines `window.fetch` and intercepts the main ChatGPT payload. It parses the API response, traces the conversation tree from the leaf up to the system prompt, and trims nodes based on the current mode before passing it back. It does the same for SSR hydration data on page loads.
- **[app-controller.js](content/services/app-controller.js)**: Coordinates observations, panel initialization, observer triggers, and cleanups.
- **[remove-engine.js](content/engines/remove-engine.js)** & **[hide-engine.js](content/engines/hide-engine.js)**: Implement the DOM-level optimizations.

---

## 🚀 How to Install (Developer Mode)

1. Clone or download this repository:
   ```bash
   git clone https://github.com/Aku-Mars/chatgpt-render-lite
   ```
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** in the top right corner.
4. Click on **Load unpacked** in the top left.
5. Select the project root folder (the folder containing `manifest.json`).
6. Open [ChatGPT](https://chatgpt.com) and start chatting!

---

## 📄 License

This project is licensed under the MIT License.
