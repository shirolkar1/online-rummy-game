// Card and deck management
class Card {
    constructor(suit, rank) {
        this.suit = suit;
        this.rank = rank;
        this.value = this.getValue();
    }

    getValue() {
        if (this.rank === 'A') return 1;
        if (['J', 'Q', 'K'].includes(this.rank)) return 10;
        return parseInt(this.rank);
    }

    getDisplayRank() {
        return this.rank;
    }

    getSuitSymbol() {
        const symbols = {
            'hearts': '♥',
            'diamonds': '♦',
            'clubs': '♣',
            'spades': '♠'
        };
        return symbols[this.suit];
    }

    toString() {
        return `${this.rank}${this.getSuitSymbol()}`;
    }

    equals(other) {
        return this.suit === other.suit && this.rank === other.rank;
    }

    // Check if this card can be used as a joker for the given rank
    canBeJokerFor(targetRank) {
        // In some rummy variants, aces can be high or low
        if (this.rank === 'A' && (targetRank === 'K' || targetRank === '2')) {
            return true;
        }
        return false;
    }
}

class Deck {
    constructor() {
        this.cards = [];
        this.initializeDeck();
        this.shuffle();
    }

    initializeDeck() {
        const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
        const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        
        this.cards = [];
        for (const suit of suits) {
            for (const rank of ranks) {
                this.cards.push(new Card(suit, rank));
            }
        }
    }

    shuffle() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }

    deal() {
        return this.cards.pop();
    }

    isEmpty() {
        return this.cards.length === 0;
    }

    size() {
        return this.cards.length;
    }

    // Reshuffle discard pile into deck (except top card)
    reshuffleFromDiscard(discardPile) {
        if (discardPile.length <= 1) return false;
        
        const topCard = discardPile.pop(); // Keep top card
        this.cards = [...discardPile];
        this.shuffle();
        discardPile.length = 0;
        discardPile.push(topCard);
        return true;
    }
}

class Hand {
    constructor() {
        this.cards = [];
    }

    addCard(card) {
        this.cards.push(card);
    }

    removeCard(card) {
        const index = this.cards.findIndex(c => c.equals(card));
        if (index !== -1) {
            return this.cards.splice(index, 1)[0];
        }
        return null;
    }

    removeCards(cards) {
        const removed = [];
        for (const card of cards) {
            const removedCard = this.removeCard(card);
            if (removedCard) {
                removed.push(removedCard);
            }
        }
        return removed;
    }

    sort() {
        const suitOrder = { 'spades': 0, 'hearts': 1, 'diamonds': 2, 'clubs': 3 };
        const rankOrder = { 'A': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13 };
        
        this.cards.sort((a, b) => {
            if (suitOrder[a.suit] !== suitOrder[b.suit]) {
                return suitOrder[a.suit] - suitOrder[b.suit];
            }
            return rankOrder[a.rank] - rankOrder[b.rank];
        });
    }

    size() {
        return this.cards.length;
    }

    isEmpty() {
        return this.cards.length === 0;
    }

    getCards() {
        return [...this.cards];
    }

    // Calculate deadwood points (unmelded cards)
    calculateDeadwood(melds = []) {
        const meldedCards = new Set();
        melds.forEach(meld => meld.forEach(card => meldedCards.add(card.toString())));
        
        return this.cards
            .filter(card => !meldedCards.has(card.toString()))
            .reduce((total, card) => total + Math.min(card.value, 10), 0);
    }

    // Find possible melds in hand
    findPossibleMelds() {
        const melds = [];
        const usedCards = new Set();

        // Find runs (sequences)
        const runs = this.findRuns();
        runs.forEach(run => {
            melds.push(run);
            run.forEach(card => usedCards.add(card.toString()));
        });

        // Find sets (same rank)
        const sets = this.findSets(usedCards);
        sets.forEach(set => {
            melds.push(set);
            set.forEach(card => usedCards.add(card.toString()));
        });

        return melds;
    }

    findRuns() {
        const runs = [];
        const suits = ['spades', 'hearts', 'diamonds', 'clubs'];
        
        suits.forEach(suit => {
            const suitCards = this.cards
                .filter(card => card.suit === suit)
                .sort((a, b) => {
                    const rankOrder = { 'A': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13 };
                    return rankOrder[a.rank] - rankOrder[b.rank];
                });

            let currentRun = [];
            for (let i = 0; i < suitCards.length; i++) {
                if (currentRun.length === 0) {
                    currentRun.push(suitCards[i]);
                } else {
                    const lastCard = currentRun[currentRun.length - 1];
                    const rankOrder = { 'A': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13 };
                    
                    if (rankOrder[suitCards[i].rank] === rankOrder[lastCard.rank] + 1) {
                        currentRun.push(suitCards[i]);
                    } else {
                        if (currentRun.length >= 3) {
                            runs.push([...currentRun]);
                        }
                        currentRun = [suitCards[i]];
                    }
                }
            }
            
            if (currentRun.length >= 3) {
                runs.push(currentRun);
            }
        });

        return runs;
    }

    findSets(excludeCards = new Set()) {
        const sets = [];
        const rankGroups = {};

        // Group cards by rank
        this.cards.forEach(card => {
            if (!excludeCards.has(card.toString())) {
                if (!rankGroups[card.rank]) {
                    rankGroups[card.rank] = [];
                }
                rankGroups[card.rank].push(card);
            }
        });

        // Find sets of 3 or more
        Object.values(rankGroups).forEach(group => {
            if (group.length >= 3) {
                sets.push(group);
            }
        });

        return sets;
    }
}

// Meld validation utilities
class MeldValidator {
    static isValidMeld(cards) {
        if (cards.length < 3) return false;
        return this.isValidRun(cards) || this.isValidSet(cards);
    }

    static isValidRun(cards) {
        if (cards.length < 3) return false;
        
        // Check if all cards are same suit
        const suit = cards[0].suit;
        if (!cards.every(card => card.suit === suit)) return false;

        // Sort by rank and check sequence
        const rankOrder = { 'A': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13 };
        const sortedCards = [...cards].sort((a, b) => rankOrder[a.rank] - rankOrder[b.rank]);
        
        for (let i = 1; i < sortedCards.length; i++) {
            if (rankOrder[sortedCards[i].rank] !== rankOrder[sortedCards[i-1].rank] + 1) {
                return false;
            }
        }
        
        return true;
    }

    static isValidSet(cards) {
        if (cards.length < 3 || cards.length > 4) return false;
        
        // Check if all cards have same rank
        const rank = cards[0].rank;
        if (!cards.every(card => card.rank === rank)) return false;

        // Check if all cards have different suits
        const suits = new Set(cards.map(card => card.suit));
        return suits.size === cards.length;
    }

    static canLayOff(card, meld) {
        if (!meld || meld.length === 0) return false;

        // Test if adding this card makes a valid meld
        const testMeld = [...meld, card];
        return this.isValidMeld(testMeld);
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Card, Deck, Hand, MeldValidator };
}