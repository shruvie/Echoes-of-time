# Echoes of Time

**Explore. Discover. Uncover.**

A peaceful 2D top-down historical exploration and puzzle adventure built with **Phaser 3**, **JavaScript (ES Modules)**, **Vite**, and **HTML/CSS**.

## First Expedition: Suryagarh Sandstone Sanctuary

Step into an ancient Indian-inspired sandstone ruin featuring a Central Mandapa, Surya Kund Stepwell, Sacred Banyan Grove, Ashokan-inspired Edict Pillar, and a Sealed Western Sanctum hiding a forgotten chamber.

The game distinguishes real-world South Asian archaeological inspiration (Indus Valley steatite seals, Red Polished Ware ceramics, Mauryan Yaksha sculptures, Brahmi pillar edicts, stepped Kunds, Yantraraja astrolabes, and Tamrapatra copper plates) from fictional expedition lore.

## Running Locally

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

## Controls

- **Desktop:** `W A S D` or `Arrow Keys` to move, `E` to inspect/interact, `I` for Inventory, `J` for Discovery Journal, `Escape` to pause or close panels.
- **Mobile / Touch:** Virtual movement joystick + `INSPECT` button (auto-detected on touch screens, or toggleable under **Settings -> Touch Controls**).

## Project Structure

- `src/main.js` — Application entry point and Phaser initialization
- `src/game/config.js` — Phaser 3 configuration and responsive resize setup
- `src/game/scenes/` — `BootScene`, `PreloadScene`, `MenuScene`, `ExplorationScene`
- `src/game/world/SuryagarhMap.js` — Tile layout, architecture, nature, water, and hidden chamber
- `src/game/entities/` — `Player` movement/animations and reusable `Interactable` objects
- `src/game/systems/` — `SaveSystem`, `ProgressionSystem`, `InventorySystem`, `JournalSystem`, `QuestSystem`, `AudioSystem`
- `src/game/data/` — Data-driven `artifacts.js`, `quests.js`, `locations.js`, and `puzzle.js`
- `src/game/ui/` — `UIManager`, `GameHUD`, `InventoryPanel`, `JournalPanel`, `PuzzlePanel`, and `icons.js`
- `src/game/assets/TextureGenerator.js` — Procedural pixel-art sprites and tiles
