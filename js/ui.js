// User Interface management
class GameUI {
    constructor() {
        this.selectedCards = [];
        this.game = null;
        this.playerId = null;
        this.playerName = null;
        this.isMyTurn = false;
        
        this.initializeElements();
        this.attachEventListeners();
    }

    initializeElements() {
        // Screen elements
        this.lobbyScreen = document.getElementById('lobby');
        this.gameScreen = document.getElementById('game-screen');
        
        // Lobby elements
        this.playerNameInput = document.getElementById('player-name-input');
        this.roomCodeInput = document.getElementById('room-code-input');
        this.createGameBtn = document.getElementById('create-game-btn');
        this.joinGameBtn = document.getElementById('join-game-btn');
        this.connectionStatus = document.getElementById('connection-status');
        
        // Game elements
        this.handCards = document.getElementById('hand-cards');
        this.stockPile = document.getElementById('stock-pile');
        this.discardPile = document.getElementById('discard-pile');
        this.playerMeldArea = document.getElementById('player-meld-area');
        this.tableMelds = document.getElementById('table-melds');
        this.opponentsArea = document.getElementById('opponents-area');
        
        // Controls
        this.sortHandBtn = document.getElementById('sort-hand-btn');
        this.meldBtn = document.getElementById('meld-btn');
        this.layoffBtn = document.getElementById('layoff-btn');
        this.discardBtn = document.getElementById('discard-btn');
        this.knockBtn = document.getElementById('knock-btn');
        
        // Overlays
        this.meldOverlay = document.getElementById('meld-overlay');
        this.resultOverlay = document.getElementById('result-overlay');
        this.selectedCardsPreview = document.getElementById('selected-cards-preview');
        this.confirmMeldBtn = document.getElementById('confirm-meld-btn');
        this.cancelMeldBtn = document.getElementById('cancel-meld-btn');
        
        // Info elements
        this.playerNameDisplay = document.getElementById('player-name');
        this.gameStatus = document.getElementById('game-status');
    }

    attachEventListeners() {
        // Lobby events
        this.createGameBtn.addEventListener('click', () => this.createGame());
        this.joinGameBtn.addEventListener('click', () => this.joinGame());
        
        // Game controls
        this.sortHandBtn.addEventListener('click', () => this.sortHand());
        this.meldBtn.addEventListener('click', () => this.showMeldOverlay());
        this.discardBtn.addEventListener('click', () => this.discardSelected());
        this.knockBtn.addEventListener('click', () => this.knock());
        
        // Stock and discard pile
        this.stockPile.addEventListener('click', () => this.drawFromStock());
        this.discardPile.addEventListener('click', () => this.drawFromDiscard());
        
        // Meld overlay
        this.confirmMeldBtn.addEventListener('click', () => this.confirmMeld());
        this.cancelMeldBtn.addEventListener('click', () => this.hideMeldOverlay());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    createGame() {
        const playerName = this.playerNameInput.value.trim();
        if (!playerName) {
            alert('Please enter your name');
            return;
        }

        this.playerName = playerName;
        this.connectionStatus.textContent = 'Creating game...';
        
        // Initialize local game for testing or create multiplayer game
        if (window.multiplayerManager) {
            window.multiplayerManager.createGame(playerName);
        } else {
            // Fallback to local game
            this.startLocalGame(playerName);
        }
    }

    joinGame() {
        const playerName = this.playerNameInput.value.trim();
        const roomCode = this.roomCodeInput.value.trim();
        
        if (!playerName) {
            alert('Please enter your name');
            return;
        }

        this.playerName = playerName;
        this.connectionStatus.textContent = 'Joining game...';
        
        if (window.multiplayerManager && roomCode) {
            window.multiplayerManager.joinGame(roomCode, playerName);
        } else {
            alert('Please enter a room code or create a new game');
        }
    }

    startLocalGame(playerName) {
        // Create local game for testing
        this.game = new RummyGame();
        const result = this.game.addPlayer(playerName);
        this.playerId = result.player.id;
        
        // Add AI player for testing
        this.game.addPlayer('AI Player');
        
        this.showGameScreen();
        this.updateGameDisplay();
    }

    showLobby() {
        this.lobbyScreen.classList.add('active');
        this.gameScreen.classList.remove('active');
    }

    showGameScreen() {
        this.lobbyScreen.classList.remove('active');
        this.gameScreen.classList.add('active');
        this.playerNameDisplay.textContent = this.playerName;
    }

    updateGameDisplay() {
        if (!this.game || !this.playerId) return;
        
        const gameState = this.game.getGameState(this.playerId);
        if (!gameState) return;

        this.isMyTurn = gameState.currentPlayer === this.playerId;
        
        // Update game status
        this.updateGameStatus(gameState);
        
        // Update hand
        this.updateHand(gameState.player.hand);
        
        // Update controls
        this.updateControls(gameState);
        
        // Update piles
        this.updatePiles(gameState);
        
        // Update melds
        this.updateMelds(gameState);
        
        // Update opponents
        this.updateOpponents(gameState.otherPlayers);
    }

    updateGameStatus(gameState) {
        let status = '';
        
        if (gameState.gamePhase === 'waiting') {
            status = 'Waiting for players...';
        } else if (gameState.gamePhase === 'playing') {
            if (this.isMyTurn) {
                status = gameState.turnPhase === 'draw' ? 'Your turn - Draw a card' : 'Your turn - Discard a card';
            } else {
                const currentPlayerName = gameState.otherPlayers.find(p => p.id === gameState.currentPlayer)?.name || 'Opponent';
                status = `${currentPlayerName}'s turn`;
            }
        } else if (gameState.gamePhase === 'finished') {
            status = 'Round finished';
        }
        
        this.gameStatus.textContent = status;
    }

    updateHand(hand) {
        this.handCards.innerHTML = '';
        
        hand.forEach((card, index) => {
            const cardElement = this.createCardElement(card, index);
            cardElement.addEventListener('click', () => this.selectCard(card, cardElement));
            this.handCards.appendChild(cardElement);
        });
    }

    createCardElement(card, index = 0) {
        const cardElement = document.createElement('div');
        cardElement.className = `card ${card.suit}`;
        cardElement.dataset.cardId = `${card.suit}-${card.rank}`;
        
        // Card top
        const cardTop = document.createElement('div');
        cardTop.className = 'card-top';
        cardTop.innerHTML = `<span>${card.getDisplayRank()}</span><span>${card.getSuitSymbol()}</span>`;
        
        // Card center
        const cardCenter = document.createElement('div');
        cardCenter.className = 'card-center';
        cardCenter.textContent = card.getSuitSymbol();
        
        // Card bottom
        const cardBottom = document.createElement('div');
        cardBottom.className = 'card-bottom';
        cardBottom.innerHTML = `<span>${card.getDisplayRank()}</span><span>${card.getSuitSymbol()}</span>`;
        
        cardElement.appendChild(cardTop);
        cardElement.appendChild(cardCenter);
        cardElement.appendChild(cardBottom);
        
        return cardElement;
    }

    selectCard(card, cardElement) {
        if (!this.isMyTurn) return;
        
        const cardId = `${card.suit}-${card.rank}`;
        const isSelected = this.selectedCards.some(c => `${c.suit}-${c.rank}` === cardId);
        
        if (isSelected) {
            // Deselect
            this.selectedCards = this.selectedCards.filter(c => `${c.suit}-${c.rank}` !== cardId);
            cardElement.classList.remove('selected');
        } else {
            // Select
            this.selectedCards.push(card);
            cardElement.classList.add('selected');
        }
        
        this.updateControlsBasedOnSelection();
    }

    updateControlsBasedOnSelection() {
        const numSelected = this.selectedCards.length;
        
        // Enable/disable meld button
        this.meldBtn.disabled = numSelected < 3 || !MeldValidator.isValidMeld(this.selectedCards);
        
        // Enable/disable discard button
        this.discardBtn.disabled = numSelected !== 1 || !this.game.getGameState(this.playerId).canDiscard;
    }

    updateControls(gameState) {
        this.sortHandBtn.disabled = false;
        this.meldBtn.disabled = !gameState.canMeld || this.selectedCards.length < 3;
        this.layoffBtn.disabled = !gameState.canMeld; // Simplified for now
        this.discardBtn.disabled = !gameState.canDiscard || this.selectedCards.length !== 1;
        this.knockBtn.disabled = !gameState.canKnock;
    }

    updatePiles(gameState) {
        // Update discard pile
        this.discardPile.innerHTML = '';
        if (gameState.discardPile.length > 0) {
            const topCard = gameState.discardPile[gameState.discardPile.length - 1];
            const cardElement = this.createCardElement(topCard);
            this.discardPile.appendChild(cardElement);
        }
        
        // Update stock pile (always shows back of card)
        this.stockPile.innerHTML = '';
        if (gameState.stockSize > 0) {
            const backCard = document.createElement('div');
            backCard.className = 'card back';
            this.stockPile.appendChild(backCard);
        }
    }

    updateMelds(gameState) {
        // Update player melds
        this.playerMeldArea.innerHTML = '';
        gameState.player.melds.forEach((meld, index) => {
            const meldElement = this.createMeldElement(meld, index);
            this.playerMeldArea.appendChild(meldElement);
        });
        
        // Update table melds
        this.tableMelds.innerHTML = '';
        gameState.tableMelds.forEach((meld, index) => {
            const meldElement = this.createMeldElement(meld, index, true);
            this.tableMelds.appendChild(meldElement);
        });
    }

    createMeldElement(meld, index, isTableMeld = false) {
        const meldElement = document.createElement('div');
        meldElement.className = 'meld';
        meldElement.dataset.meldIndex = index;
        
        meld.forEach(card => {
            const cardElement = this.createCardElement(card);
            cardElement.classList.add('meld-card');
            meldElement.appendChild(cardElement);
        });
        
        return meldElement;
    }

    updateOpponents(opponents) {
        this.opponentsArea.innerHTML = '';
        
        opponents.forEach(opponent => {
            const opponentElement = document.createElement('div');
            opponentElement.className = 'opponent-hand';
            
            const playerInfo = document.createElement('div');
            playerInfo.className = 'player-info';
            playerInfo.innerHTML = `
                <span class="player-name">${opponent.name}</span>
                <span class="card-count">${opponent.handSize} cards</span>
            `;
            
            const hiddenCards = document.createElement('div');
            hiddenCards.className = 'hidden-cards';
            
            // Show card backs for opponent's hand
            for (let i = 0; i < Math.min(opponent.handSize, 10); i++) {
                const cardBack = document.createElement('div');
                cardBack.className = 'card back';
                hiddenCards.appendChild(cardBack);
            }
            
            opponentElement.appendChild(playerInfo);
            opponentElement.appendChild(hiddenCards);
            this.opponentsArea.appendChild(opponentElement);
        });
    }

    // Game actions
    sortHand() {
        if (!this.game || !this.playerId) return;
        
        const gameState = this.game.getGameState(this.playerId);
        if (gameState && gameState.player.hand) {
            // Create hand object and sort
            const hand = new Hand();
            gameState.player.hand.forEach(card => hand.addCard(card));
            hand.sort();
            
            // Update the game state
            const player = this.game.getPlayerById(this.playerId);
            if (player) {
                player.hand = hand;
                this.updateGameDisplay();
            }
        }
    }

    drawFromStock() {
        if (!this.game || !this.playerId || !this.isMyTurn) return;
        
        const result = this.game.drawFromStock(this.playerId);
        if (result.success) {
            this.updateGameDisplay();
            this.clearSelection();
        } else {
            alert(result.message);
        }
    }

    drawFromDiscard() {
        if (!this.game || !this.playerId || !this.isMyTurn) return;
        
        const result = this.game.drawFromDiscard(this.playerId);
        if (result.success) {
            this.updateGameDisplay();
            this.clearSelection();
        } else {
            alert(result.message);
        }
    }

    discardSelected() {
        if (!this.game || !this.playerId || this.selectedCards.length !== 1) return;
        
        const card = this.selectedCards[0];
        const result = this.game.discardCard(this.playerId, card);
        
        if (result.success) {
            this.clearSelection();
            this.updateGameDisplay();
            
            if (result.gameEnded) {
                this.showGameResult(result);
            }
        } else {
            alert(result.message);
        }
    }

    showMeldOverlay() {
        if (this.selectedCards.length < 3) return;
        
        this.selectedCardsPreview.innerHTML = '';
        this.selectedCards.forEach(card => {
            const cardElement = this.createCardElement(card);
            this.selectedCardsPreview.appendChild(cardElement);
        });
        
        this.meldOverlay.classList.remove('hidden');
    }

    hideMeldOverlay() {
        this.meldOverlay.classList.add('hidden');
    }

    confirmMeld() {
        if (!this.game || !this.playerId || this.selectedCards.length < 3) return;
        
        const result = this.game.createMeld(this.playerId, this.selectedCards);
        
        if (result.success) {
            this.clearSelection();
            this.hideMeldOverlay();
            this.updateGameDisplay();
        } else {
            alert(result.message);
        }
    }

    knock() {
        if (!this.game || !this.playerId || !this.isMyTurn) return;
        
        const result = this.game.knock(this.playerId);
        
        if (result.success) {
            this.updateGameDisplay();
            this.showGameResult(result);
        } else {
            alert(result.message);
        }
    }

    clearSelection() {
        this.selectedCards = [];
        this.handCards.querySelectorAll('.card.selected').forEach(card => {
            card.classList.remove('selected');
        });
        this.updateControlsBasedOnSelection();
    }

    showGameResult(result) {
        const resultTitle = document.getElementById('result-title');
        const scoreSummary = document.getElementById('score-summary');
        
        resultTitle.textContent = result.gameEnded ? 'Game Over!' : 'Round Complete!';
        
        // Show scores
        let scoreText = 'Scores:\n';
        this.game.players.forEach(player => {
            scoreText += `${player.name}: ${player.score} points\n`;
        });
        
        scoreSummary.textContent = scoreText;
        
        this.resultOverlay.classList.remove('hidden');
        
        // Add event listeners for result overlay buttons
        document.getElementById('new-game-btn').onclick = () => {
            this.game.newRound();
            this.resultOverlay.classList.add('hidden');
            this.updateGameDisplay();
        };
        
        document.getElementById('leave-game-btn').onclick = () => {
            this.resultOverlay.classList.add('hidden');
            this.showLobby();
        };
    }

    handleKeyboard(e) {
        if (e.target.tagName === 'INPUT') return;
        
        switch (e.key) {
            case 's':
            case 'S':
                this.sortHand();
                break;
            case 'Escape':
                if (!this.meldOverlay.classList.contains('hidden')) {
                    this.hideMeldOverlay();
                } else {
                    this.clearSelection();
                }
                break;
            case 'Enter':
                if (!this.meldOverlay.classList.contains('hidden')) {
                    this.confirmMeld();
                }
                break;
        }
    }

    // Called by multiplayer manager
    onGameJoined(gameState) {
        this.playerId = gameState.playerId;
        this.showGameScreen();
        this.updateGameFromState(gameState);
    }

    onGameUpdated(gameState) {
        this.updateGameFromState(gameState);
    }

    updateGameFromState(gameState) {
        // This would be called when receiving updates from multiplayer
        // For now, just update the display
        this.updateGameDisplay();
    }
}

// Initialize UI when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.gameUI = new GameUI();
});