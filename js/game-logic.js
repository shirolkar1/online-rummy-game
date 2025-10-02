// Main game logic and state management
class RummyGame {
    constructor() {
        this.players = [];
        this.currentPlayerIndex = 0;
        this.deck = new Deck();
        this.discardPile = [];
        this.tableMelds = [];
        this.gamePhase = 'waiting'; // waiting, playing, finished
        this.turnPhase = 'draw'; // draw, discard
        this.hasDrawnCard = false;
        this.selectedCards = [];
        this.gameId = this.generateGameId();
        this.maxPlayers = 2; // Can be extended to 4
        this.targetScore = 100;
        this.roundNumber = 1;
        
        this.initializeGame();
    }

    generateGameId() {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    initializeGame() {
        // Start with discard pile
        if (!this.deck.isEmpty()) {
            this.discardPile.push(this.deck.deal());
        }
    }

    addPlayer(playerName, playerId = null) {
        if (this.players.length >= this.maxPlayers) {
            return { success: false, message: 'Game is full' };
        }

        const player = {
            id: playerId || this.generatePlayerId(),
            name: playerName,
            hand: new Hand(),
            melds: [],
            score: 0,
            isConnected: true,
            hasKnocked: false
        };

        this.players.push(player);

        // Start game when we have enough players
        if (this.players.length === this.maxPlayers) {
            this.startRound();
        }

        return { success: true, player, gameId: this.gameId };
    }

    generatePlayerId() {
        return 'player_' + Math.random().toString(36).substring(2, 9);
    }

    startRound() {
        // Shuffle deck and deal cards
        this.deck = new Deck();
        this.discardPile = [];
        this.tableMelds = [];
        
        // Deal 10 cards to each player
        this.players.forEach(player => {
            player.hand = new Hand();
            player.melds = [];
            player.hasKnocked = false;
            
            for (let i = 0; i < 10; i++) {
                if (!this.deck.isEmpty()) {
                    player.hand.addCard(this.deck.deal());
                }
            }
        });

        // Start discard pile
        if (!this.deck.isEmpty()) {
            this.discardPile.push(this.deck.deal());
        }

        this.currentPlayerIndex = 0;
        this.gamePhase = 'playing';
        this.turnPhase = 'draw';
        this.hasDrawnCard = false;
        this.selectedCards = [];
    }

    getCurrentPlayer() {
        return this.players[this.currentPlayerIndex];
    }

    getPlayerById(playerId) {
        return this.players.find(p => p.id === playerId);
    }

    canPlayerAct(playerId) {
        const player = this.getPlayerById(playerId);
        return player && this.getCurrentPlayer().id === playerId && this.gamePhase === 'playing';
    }

    // Draw card from stock pile
    drawFromStock(playerId) {
        if (!this.canPlayerAct(playerId) || this.turnPhase !== 'draw' || this.hasDrawnCard) {
            return { success: false, message: 'Cannot draw from stock now' };
        }

        if (this.deck.isEmpty()) {
            // Try to reshuffle discard pile
            if (!this.deck.reshuffleFromDiscard(this.discardPile)) {
                return { success: false, message: 'No cards left to draw' };
            }
        }

        const card = this.deck.deal();
        const player = this.getCurrentPlayer();
        player.hand.addCard(card);
        
        this.hasDrawnCard = true;
        this.turnPhase = 'discard';

        return { success: true, card, message: 'Drew card from stock' };
    }

    // Draw card from discard pile
    drawFromDiscard(playerId) {
        if (!this.canPlayerAct(playerId) || this.turnPhase !== 'draw' || this.hasDrawnCard) {
            return { success: false, message: 'Cannot draw from discard now' };
        }

        if (this.discardPile.length === 0) {
            return { success: false, message: 'Discard pile is empty' };
        }

        const card = this.discardPile.pop();
        const player = this.getCurrentPlayer();
        player.hand.addCard(card);
        
        this.hasDrawnCard = true;
        this.turnPhase = 'discard';

        return { success: true, card, message: 'Drew card from discard pile' };
    }

    // Discard a card
    discardCard(playerId, card) {
        if (!this.canPlayerAct(playerId) || this.turnPhase !== 'discard') {
            return { success: false, message: 'Cannot discard now' };
        }

        const player = this.getCurrentPlayer();
        const removedCard = player.hand.removeCard(card);
        
        if (!removedCard) {
            return { success: false, message: 'Card not found in hand' };
        }

        this.discardPile.push(removedCard);
        
        // Check for win condition
        if (player.hand.isEmpty()) {
            this.endRound('empty_hand', player);
            return { success: true, message: 'Player went out!', gameEnded: true };
        }

        this.endTurn();
        return { success: true, message: 'Card discarded' };
    }

    // Create a meld
    createMeld(playerId, cards) {
        if (!this.canPlayerAct(playerId)) {
            return { success: false, message: 'Not your turn' };
        }

        if (!MeldValidator.isValidMeld(cards)) {
            return { success: false, message: 'Invalid meld' };
        }

        const player = this.getCurrentPlayer();
        const removedCards = player.hand.removeCards(cards);
        
        if (removedCards.length !== cards.length) {
            // Restore cards if removal failed
            removedCards.forEach(card => player.hand.addCard(card));
            return { success: false, message: 'Some cards not found in hand' };
        }

        player.melds.push(removedCards);
        return { success: true, message: 'Meld created' };
    }

    // Lay off cards to existing melds
    layOff(playerId, card, meldOwner, meldIndex) {
        if (!this.canPlayerAct(playerId)) {
            return { success: false, message: 'Not your turn' };
        }

        const player = this.getCurrentPlayer();
        const owner = this.getPlayerById(meldOwner) || this.getTableMeldOwner(meldIndex);
        
        if (!owner) {
            return { success: false, message: 'Meld not found' };
        }

        const meld = meldOwner ? owner.melds[meldIndex] : this.tableMelds[meldIndex];
        
        if (!meld || !MeldValidator.canLayOff(card, meld)) {
            return { success: false, message: 'Cannot lay off this card' };
        }

        const removedCard = player.hand.removeCard(card);
        if (!removedCard) {
            return { success: false, message: 'Card not found in hand' };
        }

        meld.push(removedCard);
        return { success: true, message: 'Card laid off' };
    }

    // Knock (end round early)
    knock(playerId) {
        if (!this.canPlayerAct(playerId) || this.turnPhase !== 'discard') {
            return { success: false, message: 'Cannot knock now' };
        }

        const player = this.getCurrentPlayer();
        const deadwood = player.hand.calculateDeadwood(player.melds);
        
        if (deadwood > 10) {
            return { success: false, message: 'Deadwood must be 10 or less to knock' };
        }

        player.hasKnocked = true;
        this.endRound('knock', player);
        return { success: true, message: 'Player knocked!' };
    }

    endTurn() {
        this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
        this.turnPhase = 'draw';
        this.hasDrawnCard = false;
        this.selectedCards = [];
    }

    endRound(reason, winner = null) {
        this.gamePhase = 'finished';
        const scores = this.calculateRoundScores(reason, winner);
        
        // Update player scores
        this.players.forEach((player, index) => {
            player.score += scores[index];
        });

        this.roundNumber++;

        // Check for game winner
        const gameWinner = this.players.find(player => player.score >= this.targetScore);
        
        return {
            reason,
            winner,
            scores,
            gameWinner,
            isGameOver: !!gameWinner
        };
    }

    calculateRoundScores(reason, winner) {
        const scores = this.players.map(() => 0);
        
        if (reason === 'empty_hand') {
            // Winner gets 0, others get their deadwood
            this.players.forEach((player, index) => {
                if (player.id !== winner.id) {
                    scores[index] = player.hand.calculateDeadwood(player.melds);
                }
            });
        } else if (reason === 'knock') {
            // Gin Rummy scoring for knocking
            const winnerIndex = this.players.findIndex(p => p.id === winner.id);
            const winnerDeadwood = winner.hand.calculateDeadwood(winner.melds);
            
            this.players.forEach((player, index) => {
                if (index !== winnerIndex) {
                    const playerDeadwood = player.hand.calculateDeadwood(player.melds);
                    if (playerDeadwood <= winnerDeadwood) {
                        // Undercut - other player wins
                        scores[index] = 0;
                        scores[winnerIndex] = winnerDeadwood + 25;
                    } else {
                        scores[index] = playerDeadwood - winnerDeadwood;
                    }
                }
            });
        }

        return scores;
    }

    // Get game state for a specific player
    getGameState(playerId) {
        const player = this.getPlayerById(playerId);
        if (!player) return null;

        const otherPlayers = this.players
            .filter(p => p.id !== playerId)
            .map(p => ({
                id: p.id,
                name: p.name,
                handSize: p.hand.size(),
                melds: p.melds,
                score: p.score,
                isConnected: p.isConnected,
                hasKnocked: p.hasKnocked
            }));

        return {
            gameId: this.gameId,
            gamePhase: this.gamePhase,
            currentPlayer: this.getCurrentPlayer().id,
            turnPhase: this.turnPhase,
            hasDrawnCard: this.hasDrawnCard,
            roundNumber: this.roundNumber,
            player: {
                id: player.id,
                name: player.name,
                hand: player.hand.getCards(),
                melds: player.melds,
                score: player.score,
                hasKnocked: player.hasKnocked
            },
            otherPlayers,
            discardPile: this.discardPile,
            stockSize: this.deck.size(),
            tableMelds: this.tableMelds,
            canDraw: this.canPlayerAct(playerId) && this.turnPhase === 'draw' && !this.hasDrawnCard,
            canDiscard: this.canPlayerAct(playerId) && this.turnPhase === 'discard',
            canMeld: this.canPlayerAct(playerId),
            canKnock: this.canPlayerAct(playerId) && this.turnPhase === 'discard' && player.hand.calculateDeadwood(player.melds) <= 10
        };
    }

    getTableMeldOwner(meldIndex) {
        // For table melds, return a placeholder owner
        return { melds: this.tableMelds };
    }

    // Handle player disconnection
    disconnectPlayer(playerId) {
        const player = this.getPlayerById(playerId);
        if (player) {
            player.isConnected = false;
        }
    }

    // Handle player reconnection
    reconnectPlayer(playerId) {
        const player = this.getPlayerById(playerId);
        if (player) {
            player.isConnected = true;
            return this.getGameState(playerId);
        }
        return null;
    }

    // Start a new round
    newRound() {
        if (this.gamePhase === 'finished') {
            this.startRound();
            return true;
        }
        return false;
    }

    // Reset the entire game
    resetGame() {
        this.players.forEach(player => {
            player.score = 0;
            player.hasKnocked = false;
        });
        this.roundNumber = 1;
        this.startRound();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RummyGame };
}