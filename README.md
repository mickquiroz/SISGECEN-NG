# Sisgecen NG

Next Generation Service Explorer for NOC Operations.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the backend (API + Excel Loader):
   ```bash
   node server/index.js
   ```
3. Start the frontend:
   ```bash
   npm run dev
   ```

## Architecture
- **Frontend**: React + Vite + TailwindCSS
- **Backend**: Node.js + Express (BFF for Excel Data)
- **Data**: Reads from local Excel files.

## Features
- Global Search
- Dashboard with Charts
- Service Detail & Topology
- Playbook Runner (Simulated)
- Data Export
