# CS2 Armory Pass Profit Tracker

![CS2 Armory Pass](https://img.shields.io/badge/CS2-Armory_Pass-blue?style=for-the-badge) ![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB) ![Express.js](https://img.shields.io/badge/express.js-%23404d59.svg?style=for-the-badge&logo=express&logoColor=%2361DAFB) ![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white) ![SQLite](https://img.shields.io/badge/sqlite-%2307405e.svg?style=for-the-badge&logo=sqlite&logoColor=white)

A modern, responsive web application designed for Counter-Strike 2 players to track their **Armory Pass** rewards. This tool helps you manage your unboxed items, automatically fetches their current real-world value from the Steam Community Market, applies Steam's market fees, and determines your net profit against the cost of purchasing the passes.

## ✨ Features

- **Real-Time Steam Market Prices**: Automatically fetches current market prices for CS2 items directly via a robust backend proxy.
- **Advanced Rate Limiting**: Built-in request queueing system to prevent IP bans and timeouts from the Steam API. It gracefully handles 429 Too Many Requests errors with cooldowns.
- **Profitability Calculation**: Subtracts the Steam ~15% market fee and compares the total portfolio value against the fixed cost of 5 Armory Passes (€69.95).
- **Smart Caching**: Caches price data to minimize unnecessary network requests and speed up rendering.
- **Fast Search & Filtering**: Instantly search and filter through your Armory Pass items.
- **Persistent Data**: Built with an Express + SQLite backend to manage base item catalogs and securely save user inventory quantities.

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Vanilla CSS
- **Backend**: Node.js, Express, Axios, cors
- **Database**: SQLite (via `better-sqlite3`)
- **Other**: Custom React Hooks (`useMarketPrices`, `useInventory`), Batch scripts for local deployment

## 🚀 Getting Started

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Clone or download the repository.
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Install backend dependencies:
   ```bash
   cd server
   npm install
   ```

### Running the Application

**Quick Start (Windows):**
You can simply run the provided batch script which automatically sets up necessary databases and launches both the frontend and the backend simultaneously:
```bash
./indito.bat
```

**Manual Start:**
1. **Start the Backend Server**:
   ```bash
   cd server
   node index.js
   ```
   *(The API server runs on port 3001 by default)*

2. **Start the Frontend Application**:
   Open a new terminal window and run:
   ```bash
   npm run dev
   ```

## 📁 Project Structure

- `/src` - React frontend code, custom hooks, styles, and UI components.
- `/server` - Express backend proxy server and SQLite database logic (`db.js`, `index.js`).
- `indito.bat` - Launch script that boots up both servers locally on Windows.
- `package.json` - Frontend dependencies and Vite configuration.

## 🤝 Contributing

Contributions to improve the application are welcome! Have an idea for dynamic pass costs, multi-currency support, or graphical charts? Feel free to fork the repository.

## 📝 Disclaimer

This project is not affiliated with, endorsed by, or in any way associated with Valve Corporation or Counter-Strike 2. Steam Market values fluctuate; this tool is for informational and educational purposes only.
