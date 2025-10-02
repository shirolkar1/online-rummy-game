# GitHub Pages Deployment Guide

This guide will help you deploy your Rummy game on GitHub Pages so you can play online with friends.

## Quick Setup

### Step 1: Create GitHub Repository
1. Go to [GitHub](https://github.com) and sign in
2. Click "New repository"
3. Name it `rummy-game` (or any name you prefer)
4. Make it **Public** (required for free GitHub Pages)
5. Click "Create repository"

### Step 2: Upload Game Files
1. Click "uploading an existing file"
2. Drag and drop all files from your rummy folder:
   - `index.html`
   - `styles.css`
   - `README.md`
   - `js/` folder with all JavaScript files
3. Add commit message: "Initial rummy game upload"
4. Click "Commit changes"

### Step 3: Enable GitHub Pages
1. Go to your repository Settings tab
2. Scroll down to "Pages" section
3. Under "Source", select "Deploy from a branch"
4. Choose "main" branch and "/ (root)" folder
5. Click "Save"

### Step 4: Access Your Game
- Your game will be available at: `https://yourusername.github.io/rummy-game`
- It may take a few minutes to deploy
- Share this URL with friends to play together!

## Alternative: One-Click Deploy

If you have this as a Git repository, you can also:

1. Fork the repository on GitHub
2. Enable Pages in the forked repository settings
3. Game will be available at `https://yourusername.github.io/repository-name`

## Playing Online

### For the Host:
1. Open your GitHub Pages URL
2. Enter your name
3. Click "Create Game"
4. Share the room code with your friend

### For the Guest:
1. Open the same GitHub Pages URL
2. Enter your name and the room code
3. Click "Join Game"
4. Start playing!

## Troubleshooting

### Game not loading:
- Check that all files are uploaded correctly
- Ensure repository is public
- Wait 5-10 minutes for GitHub Pages to deploy

### Connection issues:
- Both players need modern browsers
- Check internet connection
- Try refreshing the page

### Mobile issues:
- Works best in landscape mode
- Tap instead of clicking
- Zoom out if cards are too large

## Customization

You can customize the game by editing the files:

- `styles.css` - Change colors, sizes, layouts
- `js/game-logic.js` - Modify game rules
- `index.html` - Change text and structure

After making changes, commit and push to GitHub. The changes will automatically deploy to GitHub Pages.

---

Enjoy your online Rummy game! 🎮