# Multiplayer Board Game Timer

A touch-friendly web-based timer application designed for multiplayer board games. Features individual player timers, turn management, configurable time banks, and team collaboration timers.

## 🎮 Features

- **2-12 Players**: Tiles size themselves to fill the screen, from a phone to a tablet in the middle of the table
- **Per-Turn Timers**: Optional time limits for each turn that switch to bank time when expired
- **Bank Time Management**: Individual time banks that only count down after per-turn time expires
- **Clock-First Screen**: While a game runs, the screen is just the players' clocks plus a small pause and menu bar. Setup lives behind Setup before the game and the menu during it
- **Two-Player Chess Clock**: With two players each half of the screen is one big clock, with the controls on the line between them
- **Team Bank (optional)**: Shared time for rules and table talk. Off unless you set it in Setup, and hidden when it's empty
- **21 Game Presets**: Scrabble, a plain chess clock, Brass, Ark Nova, Spirit Island, Twilight Imperium and more
- **Players and Turn Order**: Rename, recolour, add, remove and drag to reorder (works on touch screens)
- **Pick Who Goes First**: Before the game starts, tap any seat to make them the first player
- **Tap to Pass or Jump**: Tap your own clock to pass to the next seat, or tap another player's clock to hand the turn straight to them
- **Undo**: Ended a turn by mistake? Undo puts the clocks back
- **Extra Time by Table Vote**: Give any player 1, 2, 5 or 10 more minutes of bank, behind a confirm step so it can't be tapped by accident
- **Table Mode**: Flips the far side of the board so everyone round the table can read their clock
- **Sound and Vibration**: A chime when turn time runs out and a tick in the last ten seconds of a bank
- **Keeps the Screen On**: The screen stays awake while the clocks are running (where the browser supports it)
- **Statistics**: Every finished game is saved on the device, with turn-by-turn charts and filters by game and player
- **Keyboard Shortcuts**: Space ends the turn, P pauses, T toggles the team bank, U undoes

## 🎨 Design

"Night Table": deep ink-blue surfaces with a faint pip grid, a coral accent and chunky buttons that press down like game pieces. The active seat lights up in the player's own colour, like the live side of a chess clock. Type is Bricolage Grotesque, Figtree and Space Mono.

## 🚀 Live Demo

Visit the live application: [https://tdencode.github.io/multitimer](https://tdencode.github.io/multitimer)

## 📱 Usage

### Quick Start
1. Open the application in any modern web browser
2. Pick a game preset or set your own times under Settings
3. Set names, colours and seating order under Players
4. Tap the glowing tile to start the game (tap another seat first to change who starts)
5. Tap the glowing tile again to end the turn and pass to the next player

### Timer Hierarchy
- **Turn Timer**: Counts down first (if enabled)
- **Bank Timer**: Starts counting when turn timer expires
- **No Auto-Advance**: Players control when to end their turn, even after turn timer expires

### Settings Options
- **Player Count**: 2-12 players
- **Bank Time**: 1-180 minutes per player
- **Per-Turn Time**: 10-600 seconds (optional)
- **Team Bank**: 0-60 minutes of shared time
- **Turn Time Toggle**: Enable/disable per-turn time limits

### Player Management
- **Add/Remove Players**: Adjust player count during setup
- **Custom Colors**: Choose from 12 classic game-piece colours
- **Name Editing**: Customize player names
- **Turn Order**: Drag and drop to reorder players
- **Turn Flow**: Turns follow the order in the Players list, skipping anyone out of time

## 🛠️ Installation & Development

### Local Development
```bash
# Clone the repository
git clone https://github.com/tdencode/multitimer.git
cd multitimer

# Open in your browser
# Simply open index.html in any modern web browser
# No build process required - it's pure HTML, CSS, and JavaScript
```

### File Structure
```
multitimer/
├── index.html          # Main application page
├── styles.css          # Complete styling and responsive design
├── script.js           # Timer logic and game management
├── README.md           # This file
└── .github/
    └── workflows/
        └── deploy.yml   # GitHub Pages deployment
```

## 🌐 GitHub Pages Deployment

This repository is configured for automatic GitHub Pages deployment. Follow these steps:

### Automatic Deployment (Recommended)

1. **Fork or Clone** this repository to your GitHub account

2. **Enable GitHub Pages**:
   - Go to your repository settings
   - Scroll to "Pages" section
   - Under "Source", select "GitHub Actions"
   - The workflow deploys on every push to main/master (pull requests don't deploy)

3. **Access Your Site**:
   - Your timer will be available at: `https://tdencode.github.io/multitimer`

### Manual Deployment

If you prefer manual deployment:

1. **Enable GitHub Pages**:
   - Go to repository Settings → Pages
   - Under "Source", select "Deploy from a branch"
   - Choose "main" branch and "/ (root)" folder
   - Click "Save"

2. **Access Your Site**:
   - Visit `https://tdencode.github.io/multitimer`

## 🎯 Perfect For

- **Board Game Nights**: Keep track of player turns and thinking time
- **Chess & Strategy Games**: Manage time banks and per-move limits  
- **Tournament Play**: Professional timer management for competitive games
- **Educational Games**: Classroom activities with time management
- **Team Games**: Coordinate individual and team timing

## 🔧 Customization

The application is built with pure HTML, CSS, and JavaScript, making it easy to customize:

- **Colors**: Modify the `PLAYER_COLORS` array in `script.js`
- **Presets**: Add games to `GAME_PRESETS` in `script.js`
- **Features**: Add new functionality in `script.js`
- **Styling**: Update appearance in `styles.css`

## 📱 Browser Compatibility

- **Chrome/Edge**: Full support
- **Firefox**: Full support  
- **Safari**: Full support
- **Mobile Browsers**: Optimized for touch
- **Tablets**: Perfect for board game sessions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🎲 Enjoy Your Games!

Perfect timing makes perfect games. Happy gaming! 🎮

---

**Built with ❤️ for the board gaming community**

```

