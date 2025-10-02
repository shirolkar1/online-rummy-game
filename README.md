# Online Rummy Game

A multiplayer online rummy card game that you can play with friends on different devices. Built with vanilla JavaScript and deployable on GitHub Pages.

## Features

- **Real-time Multiplayer**: Play with friends using WebRTC peer-to-peer connections
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Complete Rummy Rules**: Sets, runs, melding, laying off, and knocking
- **Local Play**: Play against AI when offline or for practice
- **No Server Required**: Fully client-side, perfect for GitHub Pages

## How to Play

### Basic Rules
- Each player starts with 10 cards
- Form **sets** (3-4 cards of same rank) or **runs** (3+ consecutive cards of same suit)
- Each turn: draw a card, optionally meld/lay off cards, then discard
- **Knock** when your unmelded cards (deadwood) total 10 points or less
- Aces = 1 point, Face cards = 10 points, Numbers = face value

### Game Controls
- **Click cards** to select them
- **Sort Hand** - Organize your cards by suit and rank
- **Meld** - Create sets or runs with selected cards
- **Lay Off** - Add cards to existing melds
- **Discard** - End your turn by discarding one card
- **Knock** - End the round early when deadwood ≤ 10

### Keyboard Shortcuts
- `S` - Sort hand
- `Escape` - Clear selection or close overlays
- `Enter` - Confirm meld

## Getting Started

### Playing Online
1. One player clicks "Create Game" and shares the room code
2. Other player enters the room code and clicks "Join Game"
3. Game starts automatically when both players are connected

### Local Play
1. Enter your name and click "Create Game"
2. Game starts with an AI opponent for practice

## Deployment on GitHub Pages

### Option 1: Fork this Repository
1. Fork this repository to your GitHub account
2. Go to repository Settings → Pages
3. Select "Deploy from a branch" → "main" → "/ (root)"
4. Your game will be available at `https://yourusername.github.io/rummy`

### Option 2: Upload to Your Repository
1. Create a new repository on GitHub
2. Upload all files from this project to the repository
3. Enable GitHub Pages in repository settings
4. Access your game at `https://yourusername.github.io/your-repo-name`

## File Structure

```
rummy/
├── index.html          # Main HTML file
├── styles.css          # All styling and responsive design
├── js/
│   ├── cards.js        # Card and deck management
│   ├── game-logic.js   # Core rummy game rules and logic
│   ├── ui.js           # User interface management
│   ├── multiplayer.js  # WebRTC multiplayer functionality
│   └── main.js         # Application initialization
└── README.md           # This file
```

## Technical Details

### Multiplayer Implementation
- Uses WebRTC for peer-to-peer connections (no server required)
- Includes fallback to local AI for single-player mode
- STUN servers for NAT traversal
- JSON message passing for game state synchronization

### Browser Compatibility
- Modern browsers with WebRTC support
- Mobile browsers (iOS Safari, Android Chrome)
- Tested on Chrome, Firefox, Safari, Edge

### Performance Features
- Efficient card rendering with CSS transforms
- Touch-optimized for mobile devices
- Responsive design for all screen sizes
- Optimized for GitHub Pages static hosting

## Development

### Running Locally
1. Clone the repository
2. Open `index.html` in a web browser
3. Or use a local server: `python -m http.server 8000`

### Debug Mode
Open browser console and type:
- `debugRummy()` - Show debug information
- `exportGameState()` - Export current game state

### Customization
- Modify `styles.css` for visual changes
- Adjust game rules in `game-logic.js`
- Change UI behavior in `ui.js`
- Add features to `multiplayer.js`

## Game Rules Reference

### Valid Melds
- **Set**: 3-4 cards of same rank (e.g., 7♠ 7♥ 7♣)
- **Run**: 3+ consecutive cards of same suit (e.g., 4♠ 5♠ 6♠ 7♠)

### Scoring
- **Going Out**: Opponent gets points equal to their deadwood
- **Knocking**: Score difference between deadwood totals
- **Undercut**: If opponent has equal/lower deadwood, they win +25 bonus

### Deadwood Values
- Ace = 1 point
- Number cards = Face value
- Jack/Queen/King = 10 points each

## Troubleshooting

### Connection Issues
- Check internet connection
- Try refreshing the page
- Ensure both players are using modern browsers
- Some corporate networks may block WebRTC

### Mobile Issues
- Use landscape mode for better experience
- Tap instead of click on mobile devices
- Ensure browser is updated

### Performance Issues
- Close other browser tabs
- Try clearing browser cache
- Restart browser if needed

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Credits

Built with vanilla JavaScript for maximum compatibility and GitHub Pages deployment.

---

**Have fun playing Rummy with your friends!** 🃏