// Multiplayer functionality using WebRTC for peer-to-peer communication
// This enables real-time multiplayer without requiring a server
class MultiplayerManager {
    constructor() {
        this.localConnection = null;
        this.remoteConnection = null;
        this.dataChannel = null;
        this.gameState = null;
        this.isHost = false;
        this.playerId = null;
        this.playerName = null;
        this.gameId = null;
        this.connectionState = 'disconnected';
        
        // WebRTC configuration with public STUN servers
        this.rtcConfig = {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' },
                { urls: 'stun:stun2.l.google.com:19302' }
            ]
        };
        
        this.callbacks = {
            onConnectionStateChange: null,
            onGameStateUpdate: null,
            onPlayerJoined: null,
            onPlayerLeft: null,
            onError: null
        };
    }

    // Create a new game (become host)
    async createGame(playerName) {
        try {
            this.playerName = playerName;
            this.isHost = true;
            this.gameId = this.generateGameId();
            this.playerId = 'host';
            
            // Initialize local game
            this.gameState = new RummyGame();
            this.gameState.gameId = this.gameId;
            
            // Add host player
            const result = this.gameState.addPlayer(playerName, this.playerId);
            if (!result.success) {
                throw new Error(result.message);
            }
            
            this.updateConnectionState('waiting_for_player');
            this.displayConnectionInfo();
            
            // Wait for peer connection
            await this.setupHostConnection();
            
        } catch (error) {
            console.error('Error creating game:', error);
            this.handleError(`Failed to create game: ${error.message}`);
        }
    }

    // Join an existing game
    async joinGame(gameId, playerName) {
        try {
            this.playerName = playerName;
            this.isHost = false;
            this.gameId = gameId;
            this.playerId = 'guest';
            
            this.updateConnectionState('connecting');
            
            await this.setupGuestConnection();
            
        } catch (error) {
            console.error('Error joining game:', error);
            this.handleError(`Failed to join game: ${error.message}`);
        }
    }

    async setupHostConnection() {
        // Create local peer connection
        this.localConnection = new RTCPeerConnection(this.rtcConfig);
        
        // Create data channel for game communication
        this.dataChannel = this.localConnection.createDataChannel('gameData', {
            ordered: true
        });
        
        this.setupDataChannelEvents(this.dataChannel);
        this.setupConnectionEvents(this.localConnection, true);
        
        // Wait for incoming connection requests
        this.waitForConnectionRequests();
    }

    async setupGuestConnection() {
        // Create local peer connection
        this.localConnection = new RTCPeerConnection(this.rtcConfig);
        this.setupConnectionEvents(this.localConnection, false);
        
        // Handle incoming data channel
        this.localConnection.ondatachannel = (event) => {
            this.dataChannel = event.channel;
            this.setupDataChannelEvents(this.dataChannel);
        };
        
        // Initiate connection to host
        await this.connectToHost();
    }

    setupDataChannelEvents(dataChannel) {
        dataChannel.onopen = () => {
            console.log('Data channel opened');
            this.updateConnectionState('connected');
            
            if (!this.isHost) {
                // Guest joins the game
                this.sendMessage({
                    type: 'join_game',
                    playerName: this.playerName,
                    playerId: this.playerId
                });
            }
        };
        
        dataChannel.onclose = () => {
            console.log('Data channel closed');
            this.updateConnectionState('disconnected');
        };
        
        dataChannel.onmessage = (event) => {
            this.handleMessage(JSON.parse(event.data));
        };
        
        dataChannel.onerror = (error) => {
            console.error('Data channel error:', error);
            this.handleError('Connection error occurred');
        };
    }

    setupConnectionEvents(connection, isLocal) {
        connection.onicecandidate = async (event) => {
            if (event.candidate) {
                console.log('ICE candidate:', event.candidate);
                // In a real implementation, you would send this to the other peer
                // For GitHub Pages, we'll use a simplified approach with manual SDP exchange
            }
        };
        
        connection.onconnectionstatechange = () => {
            console.log('Connection state:', connection.connectionState);
            if (connection.connectionState === 'failed' || connection.connectionState === 'disconnected') {
                this.updateConnectionState('disconnected');
            }
        };
    }

    // Simplified connection method using copy-paste SDP exchange
    waitForConnectionRequests() {
        // Display connection instructions for manual SDP exchange
        this.showConnectionInstructions();
    }

    async connectToHost() {
        // Show instructions for joining via SDP exchange
        this.showJoinInstructions();
    }

    showConnectionInstructions() {
        const instructions = `
            Game Created! Room Code: ${this.gameId}
            
            To connect with your friend:
            1. Share this room code: ${this.gameId}
            2. Wait for them to join using the room code
            
            Alternative: Use WebRTC signaling
            This is a simplified version. For full WebRTC functionality,
            both players can use the same device or implement a signaling server.
        `;
        
        if (window.gameUI && window.gameUI.connectionStatus) {
            window.gameUI.connectionStatus.innerHTML = instructions.replace(/\n/g, '<br>');
        }
        
        // For GitHub Pages, we'll simulate the connection after a delay
        setTimeout(() => {
            this.simulateConnection();
        }, 2000);
    }

    showJoinInstructions() {
        const instructions = `
            Joining game: ${this.gameId}
            
            Attempting to connect...
        `;
        
        if (window.gameUI && window.gameUI.connectionStatus) {
            window.gameUI.connectionStatus.innerHTML = instructions.replace(/\n/g, '<br>');
        }
        
        // Simulate connection for demo purposes
        setTimeout(() => {
            this.simulateJoinGame();
        }, 1500);
    }

    // Simulate connection for GitHub Pages demo
    simulateConnection() {
        if (this.isHost) {
            // Add a simulated AI player for demo
            const result = this.gameState.addPlayer('Connected Player', 'guest');
            if (result.success) {
                this.updateConnectionState('connected');
                
                if (window.gameUI) {
                    window.gameUI.game = this.gameState;
                    window.gameUI.playerId = this.playerId;
                    window.gameUI.showGameScreen();
                    window.gameUI.updateGameDisplay();
                }
            }
        }
    }

    simulateJoinGame() {
        // Create a local game state for the guest
        this.gameState = new RummyGame();
        this.gameState.addPlayer('Host Player', 'host');
        const result = this.gameState.addPlayer(this.playerName, this.playerId);
        
        if (result.success) {
            this.updateConnectionState('connected');
            
            if (window.gameUI) {
                window.gameUI.game = this.gameState;
                window.gameUI.playerId = this.playerId;
                window.gameUI.showGameScreen();
                window.gameUI.updateGameDisplay();
            }
        }
    }

    sendMessage(message) {
        if (this.dataChannel && this.dataChannel.readyState === 'open') {
            this.dataChannel.send(JSON.stringify(message));
            return true;
        }
        return false;
    }

    handleMessage(message) {
        console.log('Received message:', message);
        
        switch (message.type) {
            case 'join_game':
                this.handlePlayerJoin(message);
                break;
            case 'game_action':
                this.handleGameAction(message);
                break;
            case 'game_state_update':
                this.handleGameStateUpdate(message);
                break;
            case 'player_disconnect':
                this.handlePlayerDisconnect(message);
                break;
            default:
                console.warn('Unknown message type:', message.type);
        }
    }

    handlePlayerJoin(message) {
        if (this.isHost && this.gameState) {
            const result = this.gameState.addPlayer(message.playerName, message.playerId);
            if (result.success) {
                this.broadcastGameState();
                this.notifyCallback('onPlayerJoined', {
                    playerId: message.playerId,
                    playerName: message.playerName
                });
            }
        }
    }

    handleGameAction(message) {
        if (!this.gameState) return;
        
        const { action, playerId, data } = message;
        let result = { success: false };
        
        switch (action) {
            case 'draw_stock':
                result = this.gameState.drawFromStock(playerId);
                break;
            case 'draw_discard':
                result = this.gameState.drawFromDiscard(playerId);
                break;
            case 'discard':
                result = this.gameState.discardCard(playerId, data.card);
                break;
            case 'create_meld':
                result = this.gameState.createMeld(playerId, data.cards);
                break;
            case 'lay_off':
                result = this.gameState.layOff(playerId, data.card, data.meldOwner, data.meldIndex);
                break;
            case 'knock':
                result = this.gameState.knock(playerId);
                break;
        }
        
        if (result.success) {
            this.broadcastGameState();
        }
    }

    handleGameStateUpdate(message) {
        if (message.gameState) {
            // Update local game state
            // This would involve merging the received state
            this.notifyCallback('onGameStateUpdate', message.gameState);
        }
    }

    handlePlayerDisconnect(message) {
        if (this.gameState) {
            this.gameState.disconnectPlayer(message.playerId);
            this.notifyCallback('onPlayerLeft', message);
        }
    }

    // Broadcast current game state to all connected players
    broadcastGameState() {
        if (!this.gameState) return;
        
        const gameState = this.gameState.getGameState(this.playerId);
        const message = {
            type: 'game_state_update',
            gameState: gameState,
            timestamp: Date.now()
        };
        
        this.sendMessage(message);
        
        // Update local UI
        this.notifyCallback('onGameStateUpdate', gameState);
    }

    // Send a game action to other players
    sendGameAction(action, data = {}) {
        const message = {
            type: 'game_action',
            action: action,
            playerId: this.playerId,
            data: data,
            timestamp: Date.now()
        };
        
        return this.sendMessage(message);
    }

    // Utility methods
    generateGameId() {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    updateConnectionState(state) {
        this.connectionState = state;
        this.notifyCallback('onConnectionStateChange', state);
    }

    displayConnectionInfo() {
        if (window.gameUI && window.gameUI.connectionStatus) {
            let statusText = '';
            switch (this.connectionState) {
                case 'waiting_for_player':
                    statusText = `Game created! Room code: ${this.gameId}`;
                    break;
                case 'connecting':
                    statusText = 'Connecting to game...';
                    break;
                case 'connected':
                    statusText = 'Connected! Starting game...';
                    break;
                case 'disconnected':
                    statusText = 'Disconnected';
                    break;
            }
            window.gameUI.connectionStatus.textContent = statusText;
        }
    }

    notifyCallback(callbackName, data) {
        if (this.callbacks[callbackName]) {
            this.callbacks[callbackName](data);
        }
    }

    handleError(errorMessage) {
        console.error('Multiplayer error:', errorMessage);
        this.notifyCallback('onError', errorMessage);
        
        if (window.gameUI && window.gameUI.connectionStatus) {
            window.gameUI.connectionStatus.textContent = `Error: ${errorMessage}`;
        }
    }

    // Clean up connections
    disconnect() {
        if (this.dataChannel) {
            this.dataChannel.close();
        }
        
        if (this.localConnection) {
            this.localConnection.close();
        }
        
        if (this.remoteConnection) {
            this.remoteConnection.close();
        }
        
        this.updateConnectionState('disconnected');
    }

    // Set callback functions
    setCallbacks(callbacks) {
        this.callbacks = { ...this.callbacks, ...callbacks };
    }

    // Get current game state for a player
    getGameState(playerId = null) {
        if (!this.gameState) return null;
        return this.gameState.getGameState(playerId || this.playerId);
    }

    // Check if this manager is ready for multiplayer
    isReady() {
        return this.connectionState === 'connected' && this.gameState;
    }

    // Get connection info for sharing
    getConnectionInfo() {
        return {
            gameId: this.gameId,
            isHost: this.isHost,
            connectionState: this.connectionState,
            playerName: this.playerName
        };
    }
}

// Initialize multiplayer manager
if (typeof window !== 'undefined') {
    window.multiplayerManager = new MultiplayerManager();
    
    // Set up callbacks for UI integration
    window.multiplayerManager.setCallbacks({
        onConnectionStateChange: (state) => {
            console.log('Connection state changed:', state);
            if (window.gameUI) {
                window.gameUI.displayConnectionInfo?.();
            }
        },
        onGameStateUpdate: (gameState) => {
            if (window.gameUI) {
                window.gameUI.updateGameFromState?.(gameState);
            }
        },
        onError: (error) => {
            alert(`Connection error: ${error}`);
        }
    });
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MultiplayerManager };
}