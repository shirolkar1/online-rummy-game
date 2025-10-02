// Main application entry point
class RummyApp {
    constructor() {
        this.gameUI = null;
        this.multiplayerManager = null;
        this.isInitialized = false;
        
        this.init();
    }

    async init() {
        try {
            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.initializeApp());
            } else {
                this.initializeApp();
            }
        } catch (error) {
            console.error('Failed to initialize app:', error);
            this.showError('Failed to initialize game. Please refresh the page.');
        }
    }

    initializeApp() {
        console.log('Initializing Rummy Game...');
        
        // Initialize components
        this.gameUI = window.gameUI || new GameUI();
        this.multiplayerManager = window.multiplayerManager || new MultiplayerManager();
        
        // Set up integrations
        this.setupIntegrations();
        
        // Add global error handling
        this.setupErrorHandling();
        
        // Check for mobile device and add touch support
        this.setupMobileSupport();
        
        // Initialize offline/local game support
        this.setupOfflineSupport();
        
        this.isInitialized = true;
        console.log('Rummy Game initialized successfully!');
        
        // Show welcome message
        this.showWelcomeMessage();
    }

    setupIntegrations() {
        // Integrate UI with multiplayer manager
        if (this.gameUI && this.multiplayerManager) {
            // Override UI methods to use multiplayer when available
            this.gameUI.createGame = (playerName) => {
                this.multiplayerManager.createGame(playerName);
            };
            
            this.gameUI.joinGame = (roomCode, playerName) => {
                if (roomCode) {
                    this.multiplayerManager.joinGame(roomCode, playerName);
                } else {
                    this.gameUI.startLocalGame(playerName);
                }
            };
            
            // Set up game action forwarding for multiplayer
            this.setupGameActionForwarding();
        }
    }

    setupGameActionForwarding() {
        if (!this.gameUI || !this.multiplayerManager) return;
        
        // Store original methods
        const originalMethods = {
            drawFromStock: this.gameUI.drawFromStock.bind(this.gameUI),
            drawFromDiscard: this.gameUI.drawFromDiscard.bind(this.gameUI),
            discardSelected: this.gameUI.discardSelected.bind(this.gameUI),
            confirmMeld: this.gameUI.confirmMeld.bind(this.gameUI),
            knock: this.gameUI.knock.bind(this.gameUI)
        };
        
        // Override methods to support multiplayer
        this.gameUI.drawFromStock = () => {
            if (this.multiplayerManager.isReady()) {
                this.multiplayerManager.sendGameAction('draw_stock');
            }
            originalMethods.drawFromStock();
        };
        
        this.gameUI.drawFromDiscard = () => {
            if (this.multiplayerManager.isReady()) {
                this.multiplayerManager.sendGameAction('draw_discard');
            }
            originalMethods.drawFromDiscard();
        };
        
        this.gameUI.discardSelected = () => {
            if (this.multiplayerManager.isReady() && this.gameUI.selectedCards.length === 1) {
                this.multiplayerManager.sendGameAction('discard', {
                    card: this.gameUI.selectedCards[0]
                });
            }
            originalMethods.discardSelected();
        };
        
        this.gameUI.confirmMeld = () => {
            if (this.multiplayerManager.isReady() && this.gameUI.selectedCards.length >= 3) {
                this.multiplayerManager.sendGameAction('create_meld', {
                    cards: this.gameUI.selectedCards
                });
            }
            originalMethods.confirmMeld();
        };
        
        this.gameUI.knock = () => {
            if (this.multiplayerManager.isReady()) {
                this.multiplayerManager.sendGameAction('knock');
            }
            originalMethods.knock();
        };
    }

    setupErrorHandling() {
        window.addEventListener('error', (event) => {
            console.error('Global error:', event.error);
            this.showError('An unexpected error occurred. Please refresh the page.');
        });

        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            this.showError('A network error occurred. Please check your connection.');
        });
    }

    setupMobileSupport() {
        // Add viewport meta tag if not present
        if (!document.querySelector('meta[name="viewport"]')) {
            const viewport = document.createElement('meta');
            viewport.name = 'viewport';
            viewport.content = 'width=device-width, initial-scale=1.0, user-scalable=no';
            document.head.appendChild(viewport);
        }

        // Add touch event handling
        document.addEventListener('touchstart', (e) => {
            // Prevent double-tap zoom on buttons
            if (e.target.tagName === 'BUTTON') {
                e.preventDefault();
            }
        });

        // Add mobile-specific CSS class
        if (this.isMobileDevice()) {
            document.body.classList.add('mobile-device');
        }

        // Handle orientation changes
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                if (this.gameUI) {
                    this.gameUI.updateGameDisplay();
                }
            }, 500);
        });
    }

    setupOfflineSupport() {
        // Add PWA-like features
        if ('serviceWorker' in navigator) {
            // Service worker registration would go here
            // For now, just log that it's available
            console.log('Service Worker support detected');
        }

        // Handle online/offline events
        window.addEventListener('online', () => {
            this.showNotification('Connection restored!', 'success');
        });

        window.addEventListener('offline', () => {
            this.showNotification('You are offline. Local play only.', 'warning');
        });
    }

    showWelcomeMessage() {
        // Show initial instructions
        const welcomeMessage = `
            Welcome to Online Rummy!
            
            • Create a game to play with friends
            • Join a game using a room code
            • Or play locally with AI
            
            Game Rules:
            • Form sets (same rank) or runs (sequences)
            • Draw and discard cards each turn
            • Meld your cards to reduce deadwood
            • Knock when you have 10 or fewer deadwood points
        `;
        
        if (this.gameUI && this.gameUI.connectionStatus) {
            this.gameUI.connectionStatus.innerHTML = welcomeMessage.replace(/\n/g, '<br>');
        }
    }

    showError(message) {
        console.error('App error:', message);
        
        // Show error in UI
        if (this.gameUI && this.gameUI.connectionStatus) {
            this.gameUI.connectionStatus.innerHTML = `<span style="color: #ff6b6b;">${message}</span>`;
        } else {
            alert(message);
        }
    }

    showNotification(message, type = 'info') {
        console.log(`${type.toUpperCase()}: ${message}`);
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem;
            border-radius: 8px;
            color: white;
            font-weight: bold;
            z-index: 10000;
            max-width: 300px;
            animation: slideIn 0.3s ease-out;
        `;
        
        // Set background color based on type
        const colors = {
            success: '#4CAF50',
            warning: '#ff9800',
            error: '#f44336',
            info: '#2196F3'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    isMobileDevice() {
        return /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
               (window.innerWidth <= 768);
    }

    // Debug methods for development
    getDebugInfo() {
        return {
            isInitialized: this.isInitialized,
            hasGameUI: !!this.gameUI,
            hasMultiplayerManager: !!this.multiplayerManager,
            connectionState: this.multiplayerManager?.connectionState,
            gamePhase: this.gameUI?.game?.gamePhase,
            isMobile: this.isMobileDevice(),
            userAgent: navigator.userAgent
        };
    }

    // Restart the application
    restart() {
        if (this.multiplayerManager) {
            this.multiplayerManager.disconnect();
        }
        
        if (this.gameUI) {
            this.gameUI.showLobby();
            this.gameUI.clearSelection();
        }
        
        this.showNotification('Game restarted', 'info');
    }

    // Export game state for sharing/debugging
    exportGameState() {
        if (this.gameUI && this.gameUI.game) {
            const gameState = this.gameUI.game.getGameState(this.gameUI.playerId);
            const exportData = {
                timestamp: new Date().toISOString(),
                gameState: gameState,
                playerInfo: {
                    name: this.gameUI.playerName,
                    id: this.gameUI.playerId
                }
            };
            
            console.log('Exported game state:', exportData);
            return exportData;
        }
        return null;
    }
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .mobile-device .card {
        width: 45px !important;
        height: 63px !important;
        font-size: 0.5rem !important;
    }
    
    .mobile-device .card-pile {
        width: 55px !important;
        height: 77px !important;
    }
    
    @media (max-width: 480px) {
        .mobile-device #hand-cards {
            gap: 3px !important;
        }
        
        .mobile-device #game-controls button {
            padding: 0.5rem 0.8rem !important;
            font-size: 0.7rem !important;
        }
    }
`;
document.head.appendChild(style);

// Initialize the application
window.rummyApp = new RummyApp();

// Expose debug functions to global scope
window.debugRummy = () => {
    console.log('=== Rummy Game Debug Info ===');
    console.log(window.rummyApp.getDebugInfo());
    
    if (window.gameUI) {
        console.log('Game UI State:', {
            selectedCards: window.gameUI.selectedCards?.length || 0,
            isMyTurn: window.gameUI.isMyTurn,
            gamePhase: window.gameUI.game?.gamePhase
        });
    }
    
    if (window.multiplayerManager) {
        console.log('Multiplayer State:', window.multiplayerManager.getConnectionInfo());
    }
};

// Export game state function
window.exportGameState = () => {
    const state = window.rummyApp.exportGameState();
    if (state) {
        console.log('Game state exported to console');
        return JSON.stringify(state, null, 2);
    }
    return null;
};

console.log('Rummy game loaded! Type debugRummy() in console for debug info.');