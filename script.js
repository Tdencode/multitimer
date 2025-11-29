class BoardGameTimer {
    constructor() {
        this.players = [];
        this.currentPlayerIndex = 0;
        this.isRunning = false;
        this.isPaused = false;
        this.teamBankTime = 0;
        this.isUsingTeamBank = false;
        
        this.settings = {
            playerCount: 4,
            bankTimeMinutes: 30,
            turnTimeSeconds: 60,
            teamBankMinutes: 10,
            enableTurnTime: true
        };

        // Game state tracking
        this.currentGame = {
            title: 'Board Game Timer',
            preset: 'custom',
            startTime: null,
            endTime: null,
            players: [],
            turns: [],
            statistics: {
                totalTurns: 0,
                averageTurnTime: 0,
                longestTurn: 0,
                shortestTurn: Number.MAX_SAFE_INTEGER
            }
        };

        // Statistics storage
        this.gameHistory = this.loadGameHistory();

        // Add sample data for demonstration (only if no existing data)
        if (this.gameHistory.length === 0) {
            this.addSampleData();
        }

        // Game presets based on BGG Top 20 with 30% time allocation
        this.gamePresets = {
            'custom': {
                name: 'Custom',
                description: 'Your own settings'
            },
            'brass-birmingham': {
                name: 'Brass: Birmingham',
                playerCount: 4,
                bankTimeMinutes: 7,
                turnTimeSeconds: 30,
                teamBankMinutes: 5,
                enableTurnTime: true,
                description: '90min • 2-4 players • Heavy strategy'
            },
            'pandemic-legacy': {
                name: 'Pandemic Legacy: Season 1',
                playerCount: 4,
                bankTimeMinutes: 5,
                turnTimeSeconds: 20,
                teamBankMinutes: 3,
                enableTurnTime: true,
                description: '60min • 2-4 players • Cooperative legacy'
            },
            'ark-nova': {
                name: 'Ark Nova',
                playerCount: 3,
                bankTimeMinutes: 12,
                turnTimeSeconds: 45,
                teamBankMinutes: 8,
                enableTurnTime: true,
                description: '120min • 1-4 players • Zoo building'
            },
            'gloomhaven': {
                name: 'Gloomhaven',
                playerCount: 4,
                bankTimeMinutes: 9,
                turnTimeSeconds: 60,
                teamBankMinutes: 8,
                enableTurnTime: true,
                description: '120min • 1-4 players • Tactical RPG'
            },
            'dune-imperium': {
                name: 'Dune: Imperium',
                playerCount: 4,
                bankTimeMinutes: 7,
                turnTimeSeconds: 30,
                teamBankMinutes: 5,
                enableTurnTime: true,
                description: '90min • 1-4 players • Worker placement'
            },
            'twilight-imperium': {
                name: 'Twilight Imperium 4E',
                playerCount: 6,
                bankTimeMinutes: 24,
                turnTimeSeconds: 480,
                teamBankMinutes: 20,
                enableTurnTime: true,
                description: '8hrs • 3-6 players • Epic space opera'
            },
            'terraforming-mars': {
                name: 'Terraforming Mars',
                playerCount: 4,
                bankTimeMinutes: 7,
                turnTimeSeconds: 30,
                teamBankMinutes: 5,
                enableTurnTime: true,
                description: '90min • 1-5 players • Engine building'
            },
            'war-of-the-ring': {
                name: 'War of the Ring 2E',
                playerCount: 2,
                bankTimeMinutes: 14,
                turnTimeSeconds: 90,
                teamBankMinutes: 10,
                enableTurnTime: true,
                description: '3hrs • 2 players • Epic LOTR warfare'
            },
            'star-wars-rebellion': {
                name: 'Star Wars: Rebellion',
                playerCount: 2,
                bankTimeMinutes: 14,
                turnTimeSeconds: 90,
                teamBankMinutes: 10,
                enableTurnTime: true,
                description: '3hrs • 2-4 players • Asymmetric strategy'
            },
            'through-the-ages': {
                name: 'Through the Ages',
                playerCount: 3,
                bankTimeMinutes: 12,
                turnTimeSeconds: 45,
                teamBankMinutes: 8,
                enableTurnTime: true,
                description: '2hrs • 2-4 players • Civilization'
            },
            'spirit-island': {
                name: 'Spirit Island',
                playerCount: 3,
                bankTimeMinutes: 9,
                turnTimeSeconds: 60,
                teamBankMinutes: 6,
                enableTurnTime: true,
                description: '90min • 1-4 players • Cooperative defense'
            },
            'great-western-trail': {
                name: 'Great Western Trail',
                playerCount: 3,
                bankTimeMinutes: 8,
                turnTimeSeconds: 25,
                teamBankMinutes: 5,
                enableTurnTime: true,
                description: '75min • 2-4 players • Deck building'
            },
            'wingspan': {
                name: 'Wingspan',
                playerCount: 3,
                bankTimeMinutes: 7,
                turnTimeSeconds: 30,
                teamBankMinutes: 5,
                enableTurnTime: true,
                description: '70min • 1-5 players • Engine building'
            },
            'gaia-project': {
                name: 'Gaia Project',
                playerCount: 3,
                bankTimeMinutes: 10,
                turnTimeSeconds: 50,
                teamBankMinutes: 7,
                enableTurnTime: true,
                description: '100min • 1-4 players • Terra Mystica successor'
            },
            'azul': {
                name: 'Azul',
                playerCount: 3,
                bankTimeMinutes: 3,
                turnTimeSeconds: 12,
                teamBankMinutes: 2,
                enableTurnTime: true,
                description: '30min • 2-4 players • Tile placement'
            },
            '7-wonders-duel': {
                name: '7 Wonders Duel',
                playerCount: 2,
                bankTimeMinutes: 5,
                turnTimeSeconds: 20,
                teamBankMinutes: 2,
                enableTurnTime: true,
                description: '30min • 2 players • Card drafting'
            },
            'the-crew': {
                name: 'The Crew: Mission Deep Sea',
                playerCount: 4,
                bankTimeMinutes: 2,
                turnTimeSeconds: 10,
                teamBankMinutes: 1,
                enableTurnTime: true,
                description: '20min • 2-5 players • Cooperative tricks'
            },
            'ra': {
                name: 'Ra',
                playerCount: 4,
                bankTimeMinutes: 5,
                turnTimeSeconds: 20,
                teamBankMinutes: 3,
                enableTurnTime: true,
                description: '60min • 3-5 players • Auction'
            },
            'crokinole': {
                name: 'Crokinole',
                playerCount: 4,
                bankTimeMinutes: 2,
                turnTimeSeconds: 15,
                teamBankMinutes: 2,
                enableTurnTime: true,
                description: '30min • 2-4 players • Dexterity'
            }
        };
        
        // Common boardgame colors with dynamic gradients
        this.boardgameColors = [
            { name: 'Red', hex: '#DC2626', gradient: 'linear-gradient(135deg, #FF4B4B, #DC2626, #B91C1C)', class: 'red' },
            { name: 'Blue', hex: '#2563EB', gradient: 'linear-gradient(135deg, #3B82F6, #2563EB, #1D4ED8)', class: 'blue' },
            { name: 'Green', hex: '#16A34A', gradient: 'linear-gradient(135deg, #22C55E, #16A34A, #15803D)', class: 'green' },
            { name: 'Yellow', hex: '#EAB308', gradient: 'linear-gradient(135deg, #FDE047, #EAB308, #CA8A04)', class: 'yellow' },
            { name: 'Purple', hex: '#9333EA', gradient: 'linear-gradient(135deg, #A855F7, #9333EA, #7C3AED)', class: 'purple' },
            { name: 'Orange', hex: '#EA580C', gradient: 'linear-gradient(135deg, #FB923C, #EA580C, #DC2626)', class: 'orange' },
            { name: 'Pink', hex: '#EC4899', gradient: 'linear-gradient(135deg, #F472B6, #EC4899, #DB2777)', class: 'pink' },
            { name: 'Teal', hex: '#0D9488', gradient: 'linear-gradient(135deg, #14B8A6, #0D9488, #0F766E)', class: 'teal' },
            { name: 'Brown', hex: '#A16207', gradient: 'linear-gradient(135deg, #D97706, #A16207, #92400E)', class: 'brown' },
            { name: 'White', hex: '#F8FAFC', gradient: 'linear-gradient(135deg, #FFFFFF, #F8FAFC, #E2E8F0)', class: 'white' },
            { name: 'Black', hex: '#1F2937', gradient: 'linear-gradient(135deg, #374151, #1F2937, #111827)', class: 'black' },
            { name: 'Gray', hex: '#6B7280', gradient: 'linear-gradient(135deg, #9CA3AF, #6B7280, #4B5563)', class: 'gray' }
        ];
        
        this.interval = null;
        this.teamBankInterval = null;
        
        this.initializeEventListeners();
        this.initializePlayers();
        this.updateDisplay();
    }
    
    initializeEventListeners() {
        // Settings modal
        document.getElementById('settingsBtn').addEventListener('click', () => {
            this.populateGamePresets();
            document.getElementById('settingsModal').style.display = 'block';
        });
        
        document.getElementById('closeModal').addEventListener('click', () => {
            document.getElementById('settingsModal').style.display = 'none';
        });
        
        document.getElementById('applySettings').addEventListener('click', () => {
            this.applySettings();
            document.getElementById('settingsModal').style.display = 'none';
        });

        // Game preset selection
        document.getElementById('gamePreset').addEventListener('change', () => {
            this.applyGamePreset();
        });
        
        // Turn order modal
        document.getElementById('turnOrderBtn').addEventListener('click', () => {
            this.openTurnOrderModal();
        });
        
        document.getElementById('closeTurnOrderModal').addEventListener('click', () => {
            document.getElementById('turnOrderModal').style.display = 'none';
        });
        
        document.getElementById('applyTurnOrder').addEventListener('click', () => {
            this.applyTurnOrder();
            document.getElementById('turnOrderModal').style.display = 'none';
        });
        
        // Player count management
        document.getElementById('addPlayer').addEventListener('click', () => {
            this.addPlayer();
        });
        
        document.getElementById('removePlayer').addEventListener('click', () => {
            this.removePlayer();
        });
        
        // Control buttons
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.togglePause();
        });
        
        document.getElementById('finishBtn').addEventListener('click', () => {
            this.finishGameManually();
        });

        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetTimer();
        });
        
        // Team bank button
        document.getElementById('teamBankBtn').addEventListener('click', () => {
            this.toggleTeamBank();
        });

        // Team bank adjustment buttons
        document.getElementById('teamBankPlusBtn').addEventListener('click', () => {
            this.adjustTeamBank(60); // +1 minute
        });

        document.getElementById('teamBankMinusBtn').addEventListener('click', () => {
            this.adjustTeamBank(-60); // -1 minute
        });

        // Game title editing
        document.getElementById('gameTitle').addEventListener('blur', () => {
            this.updateGameTitle();
        });

        document.getElementById('gameTitle').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.target.blur();
            }
        });

        // Statistics page navigation
        document.getElementById('statsBtn').addEventListener('click', () => {
            this.showStatisticsPage();
        });

        document.getElementById('backToGameBtn').addEventListener('click', () => {
            this.hideStatisticsPage();
        });
        
        // Close modal when clicking outside
        document.getElementById('settingsModal').addEventListener('click', (e) => {
            if (e.target === document.getElementById('settingsModal')) {
                document.getElementById('settingsModal').style.display = 'none';
            }
        });
        
        document.getElementById('turnOrderModal').addEventListener('click', (e) => {
            if (e.target === document.getElementById('turnOrderModal')) {
                document.getElementById('turnOrderModal').style.display = 'none';
            }
        });
        
        // Close color palettes when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.color-selector-container')) {
                document.querySelectorAll('.color-palette').forEach(palette => {
                    palette.classList.remove('visible');
                });
            }
        });
    }
    
    initializePlayers() {
        this.players = [];
        for (let i = 0; i < this.settings.playerCount; i++) {
            const colorData = this.boardgameColors[i] || this.boardgameColors[0];
            this.players.push({
                id: i,
                name: colorData.name,
                color: colorData.class,
                customColor: colorData.hex,
                bankTime: this.settings.bankTimeMinutes * 60,
                turnTime: this.settings.enableTurnTime ? this.settings.turnTimeSeconds : null,
                isActive: i === 0,
                isEliminated: false
            });
        }
        
        this.teamBankTime = this.settings.teamBankMinutes * 60;
        this.currentPlayerIndex = 0;
        this.isRunning = false;
        this.isPaused = false;
        this.isUsingTeamBank = false;
        
        this.renderPlayers();
    }
    
    renderPlayers() {
        const container = document.getElementById('playersContainer');
        container.innerHTML = '';
        
        // Set grid class based on player count
        container.className = `players-container ${this.getGridClass()}`;
        
        this.players.forEach((player, index) => {
            const nextPlayerIndex = this.getNextPlayerIndex();
            const isNextPlayer = index === nextPlayerIndex && !player.isActive && !player.isEliminated;
            
            const playerElement = document.createElement('div');
            playerElement.className = `player ${player.isActive ? 'active' : ''} ${isNextPlayer ? 'next-player' : ''}`;

            // Use the gradient from the color data if available, otherwise create one
            const colorData = this.boardgameColors.find(c => c.hex === player.customColor);
            const background = colorData ? colorData.gradient : `linear-gradient(135deg, ${player.customColor}, ${this.darkenColor(player.customColor, 20)})`;

            playerElement.style.background = background;

            // Set dynamic border color for active player
            if (player.isActive) {
                const lighterColor = this.lightenColor(player.customColor, 40);
                const darkerColor = this.darkenColor(player.customColor, 30);
                playerElement.style.setProperty('--active-border-color', lighterColor);
                playerElement.style.setProperty('--active-shadow-color', `${this.hexToRgb(lighterColor)}, 0.8`);
                playerElement.style.setProperty('--active-shadow-color-dim', `${this.hexToRgb(lighterColor)}, 0.4`);
                playerElement.style.setProperty('--badge-color', lighterColor);
            }

            // Set dynamic arrow color for next player
            if (isNextPlayer) {
                const lighterColor = this.lightenColor(player.customColor, 30);
                playerElement.style.setProperty('--next-arrow-color', lighterColor);
            }
            // Determine status message
            let statusMessage = 'Waiting';
            if (player.isActive) {
                if (!this.isRunning || this.isPaused) {
                    statusMessage = 'Your turn - tap to start';
                } else if (player.turnTime !== null && player.turnTime === 0) {
                    statusMessage = 'Turn time expired - using bank time';
                } else {
                    statusMessage = 'Tap to end turn';
                }
            } else if (isNextPlayer) {
                statusMessage = 'Next up!';
            }
            
            playerElement.innerHTML = `
                <div class="player-name">${player.name}</div>
                <div class="timer-display">
                    <div class="bank-time">${this.formatTime(player.bankTime)}</div>
                    ${player.turnTime !== null ? `<div class="turn-time ${player.turnTime === 0 ? 'expired' : ''}">Turn: ${this.formatTime(player.turnTime)}</div>` : ''}
                    <div class="player-status">${statusMessage}</div>
                </div>
            `;
            
            // Add click event to player area to end turn
            playerElement.addEventListener('click', () => {
                if (player.isActive && !this.isPaused) {
                    if (!this.isRunning) {
                        this.startTimer();
                    } else {
                        this.endTurn();
                    }
                }
            });
            
            container.appendChild(playerElement);
        });
    }
    
    getGridClass() {
        switch (this.settings.playerCount) {
            case 2: return 'two-players';
            case 3: return 'three-players';
            case 4: return 'four-players';
            case 5: return 'five-players';
            case 6: return 'six-players';
            default: return 'four-players';
        }
    }
    
    getClockwiseOrder() {
        // Define clockwise turn order for each player count
        const clockwiseOrders = {
            2: [0, 1],
            3: [0, 1, 2],
            4: [0, 1, 2, 3],
            5: [0, 1, 2, 3, 4],
            6: [0, 1, 2, 3, 4, 5]
        };
        return clockwiseOrders[this.settings.playerCount] || [0, 1, 2, 3];
    }
    
    getNextPlayerIndex() {
        const clockwiseOrder = this.getClockwiseOrder();
        const currentOrderIndex = clockwiseOrder.indexOf(this.currentPlayerIndex);
        
        // Find next non-eliminated player in clockwise order
        let attempts = 0;
        let nextOrderIndex = currentOrderIndex;
        do {
            nextOrderIndex = (nextOrderIndex + 1) % clockwiseOrder.length;
            attempts++;
        } while (this.players[clockwiseOrder[nextOrderIndex]].isEliminated && attempts < clockwiseOrder.length);
        
        return clockwiseOrder[nextOrderIndex];
    }
    
    startTimer() {
        if (this.isRunning && !this.isPaused) return;

        // Start game tracking if this is the first time
        if (!this.currentGame.startTime) {
            this.startGameTracking();
        }

        this.isRunning = true;
        this.isPaused = false;
        this.turnStartTime = Date.now();

        this.interval = setInterval(() => {
            if (this.isUsingTeamBank) {
                this.updateTeamBank();
            } else {
                this.updateCurrentPlayer();
            }
            this.updateDisplay();
        }, 1000);

        this.updateDisplay();
    }
    
    updateCurrentPlayer() {
        const currentPlayer = this.players[this.currentPlayerIndex];
        if (currentPlayer.isEliminated) return;
        
        // If per-turn time is enabled and available, count down turn time first
        if (currentPlayer.turnTime !== null && currentPlayer.turnTime > 0) {
            currentPlayer.turnTime--;
            
            // If turn time runs out, switch to counting bank time (don't end turn automatically)
            if (currentPlayer.turnTime === 0) {
                // Turn time expired, now bank time will count down on next tick
                // Don't call endTurn() - let player continue with bank time
                return;
            }
        } else if (currentPlayer.turnTime === null || currentPlayer.turnTime === 0) {
            // Count down bank time when per-turn time is disabled or has expired
            if (currentPlayer.bankTime > 0) {
                currentPlayer.bankTime--;
                
                // If bank time runs out, eliminate player
                if (currentPlayer.bankTime === 0) {
                    this.eliminatePlayer(this.currentPlayerIndex);
                }
            }
        }
    }
    
    updateTeamBank() {
        if (this.teamBankTime > 0) {
            this.teamBankTime--;
            
            if (this.teamBankTime === 0) {
                this.stopTeamBank();
            }
        }
    }
    
    endTurn() {
        if (!this.isRunning || this.isPaused || this.isUsingTeamBank) return;

        // Record turn statistics
        if (this.turnStartTime) {
            const turnDuration = Math.round((Date.now() - this.turnStartTime) / 1000);
            this.recordTurn(this.currentPlayerIndex, turnDuration);
        }

        // Reset turn time for current player
        const currentPlayer = this.players[this.currentPlayerIndex];
        if (this.settings.enableTurnTime) {
            currentPlayer.turnTime = this.settings.turnTimeSeconds;
        }

        // Move to next active player
        this.nextPlayer();

        // Set new turn start time
        this.turnStartTime = Date.now();

        // Start the timer if it wasn't running
        if (!this.isRunning) {
            this.startTimer();
        }

        this.updateDisplay();
    }
    
    nextPlayer() {
        // Use clockwise order to determine next player
        this.currentPlayerIndex = this.getNextPlayerIndex();
        
        // Update active status
        this.players.forEach((player, index) => {
            player.isActive = index === this.currentPlayerIndex && !player.isEliminated;
        });
        
        // Check if only one player remains
        const activePlayers = this.players.filter(p => !p.isEliminated);
        if (activePlayers.length <= 1) {
            this.endGame();
        }
    }
    
    eliminatePlayer(playerIndex) {
        this.players[playerIndex].isEliminated = true;
        this.players[playerIndex].isActive = false;
        
        // If the eliminated player was active, move to next player
        if (playerIndex === this.currentPlayerIndex) {
            this.nextPlayer();
        }
        
        this.updateDisplay();
    }
    
    endGame() {
        this.pauseTimer();
        this.finishGame();

        const winner = this.players.find(p => !p.isEliminated);
        if (winner) {
            alert(`Game Over! ${winner.name} wins!`);
        } else {
            alert('Game Over! No players remaining!');
        }
    }
    
    togglePause() {
        if (!this.isRunning) {
            this.startTimer();
            document.getElementById('pauseBtn').innerHTML = '⏸️ Pause';
        } else if (this.isPaused) {
            this.isPaused = false;
            this.startTimer();
            document.getElementById('pauseBtn').innerHTML = '⏸️ Pause';
        } else {
            this.pauseTimer();
            document.getElementById('pauseBtn').innerHTML = '▶️ Resume';
        }
    }
    
    pauseTimer() {
        this.isPaused = true;
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        if (this.teamBankInterval) {
            clearInterval(this.teamBankInterval);
            this.teamBankInterval = null;
        }
        this.updateDisplay();
    }
    
    resetTimer() {
        if (confirm('Are you sure you want to reset the timer? All progress will be lost.')) {
            this.pauseTimer();
            this.isRunning = false;
            this.isPaused = false;
            this.isUsingTeamBank = false;
            this.initializePlayers();
            this.updateDisplay();
            document.getElementById('pauseBtn').innerHTML = '⏸️ Pause';
        }
    }
    
    toggleTeamBank() {
        if (this.isUsingTeamBank) {
            this.stopTeamBank();
        } else {
            this.startTeamBank();
        }
    }
    
    startTeamBank() {
        if (this.teamBankTime <= 0) {
            alert('Team bank time is empty!');
            return;
        }
        
        this.isUsingTeamBank = true;
        this.pauseTimer();
        this.startTimer();
        
        document.getElementById('teamBankBtn').textContent = 'Stop Team Bank';
        document.getElementById('teamBankBtn').style.background = '#FF3B30';
        
        this.updateDisplay();
    }
    
    stopTeamBank() {
        this.isUsingTeamBank = false;

        document.getElementById('teamBankBtn').textContent = 'Use Team Bank';
        document.getElementById('teamBankBtn').style.background = '#4CAF50';

        if (this.isRunning && !this.isPaused) {
            this.startTimer();
        }

        this.updateDisplay();
    }

    adjustTeamBank(seconds) {
        this.teamBankTime = Math.max(0, this.teamBankTime + seconds);
        this.updateDisplay();
    }

    adjustPlayerBank(playerId, seconds) {
        const player = this.players.find(p => p.id === playerId);
        if (player) {
            player.bankTime = Math.max(0, player.bankTime + seconds);
            this.updateDisplay();
        }
    }
    
    populateGamePresets() {
        const presetSelect = document.getElementById('gamePreset');
        presetSelect.innerHTML = '';

        // Add custom option first
        const customOption = document.createElement('option');
        customOption.value = 'custom';
        customOption.textContent = 'Custom Settings';
        presetSelect.appendChild(customOption);

        // Add all game presets
        Object.entries(this.gamePresets).forEach(([key, preset]) => {
            if (key !== 'custom') {
                const option = document.createElement('option');
                option.value = key;
                option.textContent = preset.name;
                presetSelect.appendChild(option);
            }
        });

        // Set current preset to custom by default
        presetSelect.value = 'custom';
        this.updatePresetDescription();
    }

    applyGamePreset() {
        const selectedPreset = document.getElementById('gamePreset').value;
        const preset = this.gamePresets[selectedPreset];

        if (preset && selectedPreset !== 'custom') {
            // Update form fields with preset values (except player count)
            document.getElementById('bankTimeMinutes').value = preset.bankTimeMinutes;
            document.getElementById('turnTimeSeconds').value = preset.turnTimeSeconds;
            document.getElementById('teamBankMinutes').value = preset.teamBankMinutes;
            document.getElementById('enableTurnTime').checked = preset.enableTurnTime;

            // Update player count in settings but don't show in UI
            this.settings.playerCount = preset.playerCount;

            // Update game title and preset info
            document.getElementById('gameTitle').textContent = preset.name;
            document.getElementById('gameSubtitle').textContent = preset.description;
            this.currentGame.title = preset.name;
            this.currentGame.preset = selectedPreset;
        } else {
            // Reset to custom
            document.getElementById('gameSubtitle').textContent = 'Custom Game';
            this.currentGame.preset = 'custom';
        }

        this.updatePresetDescription();
    }

    updatePresetDescription() {
        const selectedPreset = document.getElementById('gamePreset').value;
        const preset = this.gamePresets[selectedPreset];
        const descriptionElement = document.getElementById('presetDescription');

        if (preset) {
            descriptionElement.textContent = preset.description;
        } else {
            descriptionElement.textContent = 'Your own custom timer settings';
        }
    }

    applySettings() {
        // Get settings from form (player count managed separately through Turn Order)
        const newSettings = {
            playerCount: this.settings.playerCount, // Keep existing player count
            bankTimeMinutes: parseInt(document.getElementById('bankTimeMinutes').value),
            turnTimeSeconds: parseInt(document.getElementById('turnTimeSeconds').value),
            teamBankMinutes: parseInt(document.getElementById('teamBankMinutes').value),
            enableTurnTime: document.getElementById('enableTurnTime').checked
        };
        
        // Validate settings
        if (newSettings.bankTimeMinutes < 1 || newSettings.bankTimeMinutes > 180) {
            alert('Bank time must be between 1 and 180 minutes');
            return;
        }
        
        if (newSettings.turnTimeSeconds < 10 || newSettings.turnTimeSeconds > 600) {
            alert('Turn time must be between 10 and 600 seconds');
            return;
        }
        
        if (newSettings.teamBankMinutes < 0 || newSettings.teamBankMinutes > 60) {
            alert('Team bank time must be between 0 and 60 minutes');
            return;
        }
        
        // Apply settings and reinitialize
        this.settings = newSettings;
        this.pauseTimer();
        this.isRunning = false;
        this.isPaused = false;
        this.isUsingTeamBank = false;
        this.initializePlayers();
        this.updateDisplay();
        document.getElementById('pauseBtn').innerHTML = '⏸️ Pause';
    }
    
    updateDisplay() {
        // Update team bank display
        document.getElementById('teamBankTime').textContent = this.formatTime(this.teamBankTime);
        
        const teamBankBtn = document.getElementById('teamBankBtn');
        if (this.teamBankTime <= 0) {
            teamBankBtn.disabled = true;
            teamBankBtn.textContent = 'Team Bank Empty';
        } else {
            teamBankBtn.disabled = false;
            if (!this.isUsingTeamBank) {
                teamBankBtn.textContent = 'Use Team Bank';
            }
        }
        
        // Re-render players to update their display
        this.renderPlayers();
    }
    
    openTurnOrderModal() {
        this.updatePlayerCountDisplay();
        this.renderTurnOrderList();
        document.getElementById('turnOrderModal').style.display = 'block';
    }
    
    updatePlayerCountDisplay() {
        document.getElementById('currentPlayerCount').textContent = this.settings.playerCount;
        document.getElementById('removePlayer').disabled = this.settings.playerCount <= 2;
        document.getElementById('addPlayer').disabled = this.settings.playerCount >= 12;
    }
    
    renderTurnOrderList() {
        const container = document.getElementById('turnOrderList');
        container.innerHTML = '';
        
        // Create a copy of players array for the turn order list
        const orderedPlayers = [...this.players].filter(p => !p.isEliminated);
        
        // Sort to show current player first, then others in order
        const currentPlayerIndex = orderedPlayers.findIndex(p => p.isActive);
        if (currentPlayerIndex > 0) {
            const currentPlayer = orderedPlayers.splice(currentPlayerIndex, 1)[0];
            orderedPlayers.unshift(currentPlayer);
        }
        
        orderedPlayers.forEach((player, index) => {
            const item = document.createElement('div');
            item.className = `turn-order-item ${player.isActive ? 'current-player' : ''}`;
            item.draggable = true;
            item.dataset.playerId = player.id;
            
            const playerColorData = this.boardgameColors.find(c => c.hex === player.customColor) || this.boardgameColors[0];
            
            item.innerHTML = `
                <div class="color-selector-container">
                    <div class="selected-color" style="background: ${playerColorData.gradient}" data-player-id="${player.id}"></div>
                    <div class="color-palette" data-player-id="${player.id}">
                        ${this.boardgameColors.map(color => 
                            `<div class="color-option ${player.customColor === color.hex ? 'selected' : ''}" 
                                 style="background: ${color.gradient}" 
                                 data-color="${color.hex}" 
                                 data-gradient="${color.gradient}"
                                 data-name="${color.name}"
                                 title="${color.name}"></div>`
                        ).join('')}
                    </div>
                </div>
                <div class="turn-order-info">
                    <input type="text" class="turn-order-name-input" value="${player.name}" data-player-id="${player.id}" maxlength="12">
                    <div class="turn-order-status">${player.isActive ? 'Current Turn' : index === 0 ? 'Next Turn' : `${index + 1}${this.getOrdinalSuffix(index + 1)}`}</div>
                    <div class="turn-order-bank-time">${this.formatTime(player.bankTime)}</div>
                </div>
                <div class="turn-order-bank-controls">
                    <button class="bank-adjust-btn bank-minus" data-player-id="${player.id}">➖</button>
                    <button class="bank-adjust-btn bank-plus" data-player-id="${player.id}">➕</button>
                </div>
                <div class="turn-order-drag-handle">⋮⋮</div>
            `;
            
            // Add drag and drop event listeners
            item.addEventListener('dragstart', this.handleDragStart.bind(this));
            item.addEventListener('dragend', this.handleDragEnd.bind(this));
            item.addEventListener('dragover', this.handleDragOver.bind(this));
            item.addEventListener('drop', this.handleDrop.bind(this));
            item.addEventListener('dragenter', this.handleDragEnter.bind(this));
            item.addEventListener('dragleave', this.handleDragLeave.bind(this));
            
            // Add bank adjustment event listeners
            const bankMinusBtn = item.querySelector('.bank-minus');
            const bankPlusBtn = item.querySelector('.bank-plus');

            bankMinusBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.adjustPlayerBank(player.id, -60); // -1 minute
                this.renderTurnOrderList(); // Refresh the display
            });

            bankPlusBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.adjustPlayerBank(player.id, 60); // +1 minute
                this.renderTurnOrderList(); // Refresh the display
            });

            // Add color selection event listeners
            const selectedColor = item.querySelector('.selected-color');
            const colorPalette = item.querySelector('.color-palette');
            
            selectedColor.addEventListener('click', (e) => {
                e.stopPropagation();
                // Toggle palette visibility
                colorPalette.classList.toggle('visible');
                // Hide other palettes
                document.querySelectorAll('.color-palette').forEach(palette => {
                    if (palette !== colorPalette) {
                        palette.classList.remove('visible');
                    }
                });
            });
            
            item.querySelectorAll('.color-option').forEach(colorOption => {
                colorOption.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const color = e.target.dataset.color;
                    const gradient = e.target.dataset.gradient;
                    const name = e.target.dataset.name;
                    
                    // Update selected color display with gradient
                    selectedColor.style.background = gradient;
                    selectedColor.setAttribute('data-color', color);
                    
                    // Update selection in palette
                    item.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('selected'));
                    e.target.classList.add('selected');
                    
                    // Hide palette
                    colorPalette.classList.remove('visible');
                });
            });
            
            container.appendChild(item);
        });
    }
    
    getOrdinalSuffix(num) {
        const suffixes = ['th', 'st', 'nd', 'rd'];
        const v = num % 100;
        return suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0];
    }
    
    handleDragStart(e) {
        e.target.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', e.target.outerHTML);
        e.dataTransfer.setData('text/plain', e.target.dataset.playerId);
    }
    
    handleDragEnd(e) {
        e.target.classList.remove('dragging');
        // Clean up any drag-over classes
        document.querySelectorAll('.turn-order-item').forEach(item => {
            item.classList.remove('drag-over');
        });
    }
    
    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }
    
    handleDragEnter(e) {
        e.preventDefault();
        if (e.target.closest('.turn-order-item')) {
            e.target.closest('.turn-order-item').classList.add('drag-over');
        }
    }
    
    handleDragLeave(e) {
        if (e.target.closest('.turn-order-item')) {
            e.target.closest('.turn-order-item').classList.remove('drag-over');
        }
    }
    
    handleDrop(e) {
        e.preventDefault();
        const draggedId = e.dataTransfer.getData('text/plain');
        const dropTarget = e.target.closest('.turn-order-item');
        
        if (dropTarget && dropTarget.dataset.playerId !== draggedId) {
            const container = document.getElementById('turnOrderList');
            const draggedElement = container.querySelector(`[data-player-id="${draggedId}"]`);
            
            // Insert before the drop target
            container.insertBefore(draggedElement, dropTarget);
            
            // Update the status indicators
            this.updateTurnOrderStatus();
        }
        
        // Clean up
        document.querySelectorAll('.turn-order-item').forEach(item => {
            item.classList.remove('drag-over');
        });
    }
    
    updateTurnOrderStatus() {
        const items = document.querySelectorAll('.turn-order-item');
        items.forEach((item, index) => {
            const statusElement = item.querySelector('.turn-order-status');
            const isCurrentPlayer = item.classList.contains('current-player');
            
            if (isCurrentPlayer && index === 0) {
                statusElement.textContent = 'Current Turn';
            } else if (index === 0 && !isCurrentPlayer) {
                statusElement.textContent = 'Next Turn';
            } else if (index === 1 && isCurrentPlayer) {
                statusElement.textContent = 'Current Turn';
            } else {
                const position = isCurrentPlayer ? index + 1 : index + 1;
                statusElement.textContent = `${position}${this.getOrdinalSuffix(position)}`;
            }
        });
    }
    
    addPlayer() {
        if (this.settings.playerCount >= 12) return;
        
        this.settings.playerCount++;
        const newPlayerId = this.players.length;
        const colorData = this.boardgameColors[newPlayerId % this.boardgameColors.length];
        
        this.players.push({
            id: newPlayerId,
            name: colorData.name,
            color: colorData.class,
            customColor: colorData.hex,
            bankTime: this.settings.bankTimeMinutes * 60,
            turnTime: this.settings.enableTurnTime ? this.settings.turnTimeSeconds : null,
            isActive: false,
            isEliminated: false
        });
        
        this.updatePlayerCountDisplay();
        this.renderTurnOrderList();
    }
    
    removePlayer() {
        if (this.settings.playerCount <= 2) return;
        
        // Remove the last player
        const removedPlayer = this.players.pop();
        this.settings.playerCount--;
        
        // If the removed player was active, move to the next player
        if (removedPlayer && removedPlayer.isActive) {
            this.currentPlayerIndex = 0;
            this.players.forEach(p => p.isActive = false);
            this.players[0].isActive = true;
        }
        
        this.updatePlayerCountDisplay();
        this.renderTurnOrderList();
    }
    
    applyTurnOrder() {
        const items = document.querySelectorAll('.turn-order-item');
        const newOrder = [];
        
        // Update player names and colors from the inputs
        items.forEach(item => {
            const playerId = parseInt(item.dataset.playerId);
            const player = this.players.find(p => p.id === playerId);
            if (player) {
                const nameInput = item.querySelector('.turn-order-name-input');
                const selectedColor = item.querySelector('.selected-color');
                
                player.name = nameInput.value.trim() || player.name;
                player.customColor = selectedColor.getAttribute('data-color') || player.customColor;
                
                newOrder.push(player);
            }
        });
        
        // Add eliminated players back to the end
        const eliminatedPlayers = this.players.filter(p => p.isEliminated);
        newOrder.push(...eliminatedPlayers);
        
        // Update the players array with new order, reassigning IDs to match new positions
        this.players = newOrder.map((player, index) => ({
            ...player,
            id: index
        }));
        
        // Find the current active player's new index
        const activePlayerIndex = this.players.findIndex(p => p.isActive);
        if (activePlayerIndex !== -1) {
            this.currentPlayerIndex = activePlayerIndex;
        }
        
        // Re-render the game board
        this.renderPlayers();
        this.updateDisplay();
    }
    
    darkenColor(hex, percent) {
        // Convert hex to RGB
        const num = parseInt(hex.replace("#", ""), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.max((num >> 16) - amt, 0);
        const G = Math.max((num >> 8 & 0x00FF) - amt, 0);
        const B = Math.max((num & 0x0000FF) - amt, 0);
        return `#${((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1)}`;
    }

    lightenColor(hex, percent) {
        // Convert hex to RGB
        const num = parseInt(hex.replace("#", ""), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min((num >> 16) + amt, 255);
        const G = Math.min((num >> 8 & 0x00FF) + amt, 255);
        const B = Math.min((num & 0x0000FF) + amt, 255);
        return `#${((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1)}`;
    }

    hexToRgb(hex) {
        const num = parseInt(hex.replace("#", ""), 16);
        const R = (num >> 16);
        const G = (num >> 8 & 0x00FF);
        const B = (num & 0x0000FF);
        return `${R}, ${G}, ${B}`;
    }

    // Game title management
    updateGameTitle() {
        const titleElement = document.getElementById('gameTitle');
        const newTitle = titleElement.textContent.trim() || 'Board Game Timer';
        titleElement.textContent = newTitle;
        this.currentGame.title = newTitle;

        if (this.currentGame.preset === 'custom') {
            document.getElementById('gameSubtitle').textContent = 'Custom Game';
        }
    }

    // Statistics page navigation
    showStatisticsPage() {
        document.getElementById('statsPage').classList.remove('hidden');
        this.loadStatisticsData();
    }

    hideStatisticsPage() {
        document.getElementById('statsPage').classList.add('hidden');
    }

    // Game tracking methods
    startGameTracking() {
        this.currentGame.startTime = new Date();
        this.currentGame.players = this.players.map(player => ({
            id: player.id,
            name: player.name,
            color: player.customColor,
            initialBankTime: player.bankTime,
            currentBankTime: player.bankTime,
            turnsPlayed: 0,
            totalTurnTime: 0,
            averageTurnTime: 0,
            longestTurn: 0,
            shortestTurn: Number.MAX_SAFE_INTEGER
        }));
        this.currentGame.turns = [];
        this.currentGame.statistics = {
            totalTurns: 0,
            averageTurnTime: 0,
            longestTurn: 0,
            shortestTurn: Number.MAX_SAFE_INTEGER
        };
    }

    recordTurn(playerId, turnDuration) {
        const player = this.players.find(p => p.id === playerId);
        const turn = {
            playerId: playerId,
            playerName: player?.name || `Player ${playerId + 1}`,
            duration: turnDuration,
            timestamp: new Date(),
            bankTimeRemaining: player?.bankTime || 0,
            bankTimeUsed: (this.currentGame.players.find(p => p.id === playerId)?.initialBankTime || 0) - (player?.bankTime || 0),
            turnNumber: this.currentGame.statistics.totalTurns + 1
        };

        this.currentGame.turns.push(turn);

        // Update player statistics
        const gamePlayer = this.currentGame.players.find(p => p.id === playerId);
        if (gamePlayer) {
            gamePlayer.turnsPlayed++;
            gamePlayer.totalTurnTime += turnDuration;
            gamePlayer.averageTurnTime = gamePlayer.totalTurnTime / gamePlayer.turnsPlayed;
            gamePlayer.longestTurn = Math.max(gamePlayer.longestTurn, turnDuration);
            gamePlayer.shortestTurn = Math.min(gamePlayer.shortestTurn, turnDuration);
            gamePlayer.currentBankTime = player?.bankTime || 0;

            // Calculate total time used (initial bank - current bank)
            gamePlayer.totalTimeUsed = gamePlayer.initialBankTime - gamePlayer.currentBankTime;

            // Track turn consistency (standard deviation of turn times)
            const turns = this.currentGame.turns.filter(t => t.playerId === playerId);
            const mean = gamePlayer.averageTurnTime;
            const variance = turns.reduce((sum, t) => sum + Math.pow(t.duration - mean, 2), 0) / turns.length;
            gamePlayer.turnConsistency = Math.sqrt(variance);
        }

        // Update game statistics
        this.currentGame.statistics.totalTurns++;
        this.currentGame.statistics.longestTurn = Math.max(this.currentGame.statistics.longestTurn, turnDuration);
        this.currentGame.statistics.shortestTurn = Math.min(this.currentGame.statistics.shortestTurn, turnDuration);

        const totalTime = this.currentGame.turns.reduce((sum, turn) => sum + turn.duration, 0);
        this.currentGame.statistics.averageTurnTime = totalTime / this.currentGame.statistics.totalTurns;

        // Additional game statistics
        this.currentGame.statistics.totalGameTime = this.currentGame.startTime ?
            (Date.now() - new Date(this.currentGame.startTime).getTime()) / 1000 : 0;
    }

    finishGame() {
        this.currentGame.endTime = new Date();
        this.saveGameToHistory();
    }

    finishGameManually() {
        if (confirm('Are you sure you want to finish the current game? This will save the statistics and start a new game.')) {
            this.pauseTimer();
            this.finishGame();

            // Show confirmation
            alert(`Game "${this.currentGame.title}" has been saved to your statistics!`);

            // Reset for new game
            this.resetTimer();
        }
    }

    // Cookie-based storage
    saveGameToHistory() {
        this.gameHistory.push({...this.currentGame});
        this.saveGameHistory();
    }

    loadGameHistory() {
        try {
            const saved = localStorage.getItem('boardgame-timer-history');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Failed to load game history:', error);
            return [];
        }
    }

    saveGameHistory() {
        try {
            localStorage.setItem('boardgame-timer-history', JSON.stringify(this.gameHistory));
        } catch (error) {
            console.error('Failed to save game history:', error);
        }
    }

    // Statistics page data loading
    loadStatisticsData() {
        this.updateStatsOverview();
        this.updateGameHistoryList();
        this.updateFilters();
        this.updateDetailedHistory();
        this.generateTurnDurationChart();
        this.generatePlayerTimeCharts();
    }

    updateStatsOverview() {
        const totalGames = this.gameHistory.length;
        let totalPlayTime = 0;
        let totalTurns = 0;
        let totalTurnTime = 0;

        this.gameHistory.forEach(game => {
            if (game.startTime && game.endTime) {
                totalPlayTime += new Date(game.endTime) - new Date(game.startTime);
            }
            totalTurns += game.statistics?.totalTurns || 0;
            totalTurnTime += (game.statistics?.totalTurns || 0) * (game.statistics?.averageTurnTime || 0);
        });

        document.getElementById('totalGames').textContent = totalGames;
        document.getElementById('totalPlayTime').textContent = `${Math.round(totalPlayTime / 3600000)}h`;

        const avgTurnTime = totalTurns > 0 ? Math.round(totalTurnTime / totalTurns) : 0;
        document.getElementById('avgTurnTime').textContent = `${avgTurnTime}s`;
    }

    updateGameHistoryList() {
        const listElement = document.getElementById('gameHistoryList');
        listElement.innerHTML = '';

        this.gameHistory.slice(-10).reverse().forEach((game, index) => {
            const gameItem = document.createElement('div');
            gameItem.className = 'game-history-item';

            const duration = game.startTime && game.endTime ?
                Math.round((new Date(game.endTime) - new Date(game.startTime)) / 60000) : 0;

            gameItem.innerHTML = `
                <div class="game-name">${game.title}</div>
                <div class="game-info">${duration}min • ${game.players?.length || 0} players</div>
                <div class="game-date">${new Date(game.startTime).toLocaleDateString()}</div>
            `;

            listElement.appendChild(gameItem);
        });
    }

    updateFilters() {
        const gameFilter = document.getElementById('gameFilter');
        const playerFilter = document.getElementById('playerFilter');

        // Update game filter
        const uniqueGames = [...new Set(this.gameHistory.map(game => game.title))];
        gameFilter.innerHTML = '<option value="all">All Games</option>';
        uniqueGames.forEach(gameName => {
            const option = document.createElement('option');
            option.value = gameName;
            option.textContent = gameName;
            gameFilter.appendChild(option);
        });

        // Update player filter
        const uniquePlayers = [...new Set(this.gameHistory.flatMap(game =>
            game.players?.map(player => player.name) || []
        ))];
        playerFilter.innerHTML = '<option value="all">All Players</option>';
        uniquePlayers.forEach(playerName => {
            const option = document.createElement('option');
            option.value = playerName;
            option.textContent = playerName;
            playerFilter.appendChild(option);
        });
    }

    updateDetailedHistory() {
        const detailedElement = document.getElementById('detailedHistory');
        detailedElement.innerHTML = '';

        this.gameHistory.slice(-5).reverse().forEach(game => {
            const gameDiv = document.createElement('div');
            gameDiv.className = 'detailed-game';

            const duration = game.startTime && game.endTime ?
                Math.round((new Date(game.endTime) - new Date(game.startTime)) / 60000) : 0;

            gameDiv.innerHTML = `
                <h5>${game.title}</h5>
                <p>Duration: ${duration} minutes</p>
                <p>Players: ${game.players?.map(p => p.name).join(', ') || 'Unknown'}</p>
                <p>Total Turns: ${game.statistics?.totalTurns || 0}</p>
                <p>Average Turn: ${Math.round(game.statistics?.averageTurnTime || 0)}s</p>
                <hr style="margin: 10px 0; opacity: 0.3;">
            `;

            detailedElement.appendChild(gameDiv);
        });
    }

    // Chart generation methods
    generateTurnDurationChart() {
        const svg = document.getElementById('turnDurationSvg');
        if (!svg || !this.currentGame.turns.length) {
            svg.innerHTML = '<text x="50%" y="50%" text-anchor="middle" fill="white" opacity="0.7">No turn data available</text>';
            return;
        }

        const turns = this.currentGame.turns;
        const width = 800;
        const height = 200;
        const margin = { top: 20, right: 30, bottom: 40, left: 50 };
        const chartWidth = width - margin.left - margin.right;
        const chartHeight = height - margin.top - margin.bottom;

        // Clear previous content
        svg.innerHTML = '';
        svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

        // Find data ranges
        const maxDuration = Math.max(...turns.map(t => t.duration));
        const minDuration = Math.min(...turns.map(t => t.duration));
        const maxTurn = turns.length;

        // Create scales
        const xScale = (turnIndex) => margin.left + (turnIndex * chartWidth / maxTurn);
        const yScale = (duration) => margin.top + chartHeight - ((duration - minDuration) / (maxDuration - minDuration) * chartHeight);

        // Draw axes
        const axesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');

        // Y axis
        const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        yAxis.setAttribute('x1', margin.left);
        yAxis.setAttribute('y1', margin.top);
        yAxis.setAttribute('x2', margin.left);
        yAxis.setAttribute('y2', margin.top + chartHeight);
        yAxis.setAttribute('stroke', 'rgba(255, 255, 255, 0.5)');
        axesGroup.appendChild(yAxis);

        // X axis
        const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        xAxis.setAttribute('x1', margin.left);
        xAxis.setAttribute('y1', margin.top + chartHeight);
        xAxis.setAttribute('x2', margin.left + chartWidth);
        xAxis.setAttribute('y2', margin.top + chartHeight);
        xAxis.setAttribute('stroke', 'rgba(255, 255, 255, 0.5)');
        axesGroup.appendChild(xAxis);

        svg.appendChild(axesGroup);

        // Group turns by player
        const playerColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57', '#FF9FF3'];
        const playerTurns = {};

        turns.forEach((turn, index) => {
            if (!playerTurns[turn.playerId]) {
                playerTurns[turn.playerId] = {
                    name: turn.playerName,
                    color: playerColors[turn.playerId % playerColors.length],
                    turns: []
                };
            }
            playerTurns[turn.playerId].turns.push({...turn, globalIndex: index});
        });

        // Draw lines for each player
        Object.values(playerTurns).forEach(playerData => {
            if (playerData.turns.length < 2) return;

            const pathData = playerData.turns.map((turn, index) => {
                const x = xScale(turn.globalIndex);
                const y = yScale(turn.duration);
                return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
            }).join(' ');

            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', pathData);
            path.setAttribute('stroke', playerData.color);
            path.setAttribute('stroke-width', '2');
            path.setAttribute('fill', 'none');
            path.setAttribute('opacity', '0.8');
            svg.appendChild(path);

            // Add dots for each data point
            playerData.turns.forEach(turn => {
                const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                circle.setAttribute('cx', xScale(turn.globalIndex));
                circle.setAttribute('cy', yScale(turn.duration));
                circle.setAttribute('r', '4');
                circle.setAttribute('fill', playerData.color);
                circle.setAttribute('opacity', '0.9');

                const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
                title.textContent = `${playerData.name}: ${turn.duration}s (Turn ${turn.globalIndex + 1})`;
                circle.appendChild(title);

                svg.appendChild(circle);
            });
        });

        // Add labels
        const yLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        yLabel.setAttribute('x', 15);
        yLabel.setAttribute('y', height / 2);
        yLabel.setAttribute('text-anchor', 'middle');
        yLabel.setAttribute('fill', 'rgba(255, 255, 255, 0.7)');
        yLabel.setAttribute('font-size', '12');
        yLabel.textContent = 'Turn Duration (seconds)';
        yLabel.setAttribute('transform', `rotate(-90, 15, ${height / 2})`);
        svg.appendChild(yLabel);

        const xLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        xLabel.setAttribute('x', width / 2);
        xLabel.setAttribute('y', height - 5);
        xLabel.setAttribute('text-anchor', 'middle');
        xLabel.setAttribute('fill', 'rgba(255, 255, 255, 0.7)');
        xLabel.setAttribute('font-size', '12');
        xLabel.textContent = 'Turn Number';
        svg.appendChild(xLabel);
    }

    generatePlayerTimeCharts() {
        this.generatePlayerTotalTimeChart();
        this.generatePlayerAvgTimeChart();
    }

    generatePlayerTotalTimeChart() {
        const container = document.getElementById('playerTimeData');
        if (!container) return;

        container.innerHTML = '';

        // Get data from current game or latest game
        const gameData = this.currentGame.players?.length > 0 ? this.currentGame :
                        this.gameHistory.length > 0 ? this.gameHistory[this.gameHistory.length - 1] : null;

        if (!gameData || !gameData.players) {
            container.innerHTML = '<div style="text-align: center; color: rgba(255,255,255,0.7); padding: 40px;">No player data available</div>';
            return;
        }

        const maxTime = Math.max(...gameData.players.map(p => p.totalTimeUsed || 0));

        gameData.players.forEach(player => {
            const totalTimeUsed = player.totalTimeUsed || 0;
            const percentage = maxTime > 0 ? (totalTimeUsed / maxTime) * 100 : 0;

            const playerDiv = document.createElement('div');
            playerDiv.style.marginBottom = '10px';

            const labelDiv = document.createElement('div');
            labelDiv.style.display = 'flex';
            labelDiv.style.justifyContent = 'space-between';
            labelDiv.style.marginBottom = '4px';
            labelDiv.style.fontSize = '0.9rem';
            labelDiv.style.color = 'rgba(255, 255, 255, 0.9)';
            labelDiv.innerHTML = `<span>${player.name}</span><span>${Math.floor(totalTimeUsed / 60)}:${(totalTimeUsed % 60).toString().padStart(2, '0')}</span>`;

            const barContainer = document.createElement('div');
            barContainer.style.width = '100%';
            barContainer.style.height = '24px';
            barContainer.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            barContainer.style.borderRadius = '4px';
            barContainer.style.overflow = 'hidden';

            const barFill = document.createElement('div');
            barFill.className = 'player-bar-fill';
            barFill.style.width = `${percentage}%`;
            barFill.style.background = `linear-gradient(90deg, ${player.color || '#FFD700'}, ${this.darkenColor(player.color || '#FFD700', 20)})`;

            barContainer.appendChild(barFill);
            playerDiv.appendChild(labelDiv);
            playerDiv.appendChild(barContainer);
            container.appendChild(playerDiv);
        });
    }

    generatePlayerAvgTimeChart() {
        const container = document.getElementById('avgTurnData');
        if (!container) return;

        container.innerHTML = '';

        // Get data from current game or latest game
        const gameData = this.currentGame.players?.length > 0 ? this.currentGame :
                        this.gameHistory.length > 0 ? this.gameHistory[this.gameHistory.length - 1] : null;

        if (!gameData || !gameData.players) {
            container.innerHTML = '<div style="text-align: center; color: rgba(255,255,255,0.7); padding: 40px;">No player data available</div>';
            return;
        }

        const maxAvgTime = Math.max(...gameData.players.map(p => p.averageTurnTime || 0));

        gameData.players.forEach(player => {
            const avgTime = player.averageTurnTime || 0;
            const percentage = maxAvgTime > 0 ? (avgTime / maxAvgTime) * 100 : 0;

            const playerDiv = document.createElement('div');
            playerDiv.style.marginBottom = '10px';

            const labelDiv = document.createElement('div');
            labelDiv.style.display = 'flex';
            labelDiv.style.justifyContent = 'space-between';
            labelDiv.style.marginBottom = '4px';
            labelDiv.style.fontSize = '0.9rem';
            labelDiv.style.color = 'rgba(255, 255, 255, 0.9)';
            labelDiv.innerHTML = `<span>${player.name}</span><span>${Math.round(avgTime)}s avg</span>`;

            const barContainer = document.createElement('div');
            barContainer.style.width = '100%';
            barContainer.style.height = '24px';
            barContainer.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            barContainer.style.borderRadius = '4px';
            barContainer.style.overflow = 'hidden';

            const barFill = document.createElement('div');
            barFill.className = 'player-bar-fill';
            barFill.style.width = `${percentage}%`;
            barFill.style.background = `linear-gradient(90deg, ${player.color || '#4ECDC4'}, ${this.darkenColor(player.color || '#4ECDC4', 20)})`;

            barContainer.appendChild(barFill);
            playerDiv.appendChild(labelDiv);
            playerDiv.appendChild(barContainer);
            container.appendChild(playerDiv);
        });
    }
    
    rgbToHex(rgb) {
        const result = rgb.match(/\d+/g);
        if (!result || result.length < 3) return rgb;
        const r = parseInt(result[0]);
        const g = parseInt(result[1]);
        const b = parseInt(result[2]);
        return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
    }
    
    formatTime(seconds) {
        if (seconds < 0) seconds = 0;
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    // Sample data generation for demonstration
    addSampleData() {
        const sampleGames = [
            {
                title: 'Wingspan',
                preset: 'wingspan',
                startTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
                endTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 85 * 60 * 1000), // 85 minutes later
                players: [
                    { id: 0, name: 'Alice', color: '#DC2626', initialBankTime: 420, currentBankTime: 180, turnsPlayed: 12, totalTurnTime: 240, averageTurnTime: 20, longestTurn: 45, shortestTurn: 8, totalTimeUsed: 240 },
                    { id: 1, name: 'Bob', color: '#2563EB', initialBankTime: 420, currentBankTime: 120, turnsPlayed: 12, totalTurnTime: 300, averageTurnTime: 25, longestTurn: 52, shortestTurn: 12, totalTimeUsed: 300 },
                    { id: 2, name: 'Carol', color: '#16A34A', initialBankTime: 420, currentBankTime: 200, turnsPlayed: 12, totalTurnTime: 220, averageTurnTime: 18, longestTurn: 38, shortestTurn: 5, totalTimeUsed: 220 }
                ],
                turns: this.generateSampleTurns(['Alice', 'Bob', 'Carol'], 36),
                statistics: { totalTurns: 36, averageTurnTime: 21, longestTurn: 52, shortestTurn: 5, totalGameTime: 5100 }
            },
            {
                title: 'Brass: Birmingham',
                preset: 'brass-birmingham',
                startTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
                endTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 95 * 60 * 1000), // 95 minutes later
                players: [
                    { id: 0, name: 'David', color: '#EAB308', initialBankTime: 420, currentBankTime: 80, turnsPlayed: 15, totalTurnTime: 340, averageTurnTime: 23, longestTurn: 48, shortestTurn: 10, totalTimeUsed: 340 },
                    { id: 1, name: 'Eve', color: '#9333EA', initialBankTime: 420, currentBankTime: 140, turnsPlayed: 15, totalTurnTime: 280, averageTurnTime: 19, longestTurn: 42, shortestTurn: 8, totalTimeUsed: 280 },
                    { id: 2, name: 'Frank', color: '#EA580C', initialBankTime: 420, currentBankTime: 160, turnsPlayed: 15, totalTurnTime: 260, averageTurnTime: 17, longestTurn: 35, shortestTurn: 6, totalTimeUsed: 260 },
                    { id: 3, name: 'Grace', color: '#EC4899', initialBankTime: 420, currentBankTime: 200, turnsPlayed: 15, totalTurnTime: 220, averageTurnTime: 15, longestTurn: 30, shortestTurn: 4, totalTimeUsed: 220 }
                ],
                turns: this.generateSampleTurns(['David', 'Eve', 'Frank', 'Grace'], 60),
                statistics: { totalTurns: 60, averageTurnTime: 18, longestTurn: 48, shortestTurn: 4, totalGameTime: 5700 }
            },
            {
                title: 'Azul',
                preset: 'azul',
                startTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
                endTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 32 * 60 * 1000), // 32 minutes later
                players: [
                    { id: 0, name: 'Alice', color: '#DC2626', initialBankTime: 180, currentBankTime: 120, turnsPlayed: 8, totalTurnTime: 60, averageTurnTime: 8, longestTurn: 15, shortestTurn: 3, totalTimeUsed: 60 },
                    { id: 1, name: 'Helen', color: '#0D9488', initialBankTime: 180, currentBankTime: 100, turnsPlayed: 8, totalTurnTime: 80, averageTurnTime: 10, longestTurn: 18, shortestTurn: 4, totalTimeUsed: 80 }
                ],
                turns: this.generateSampleTurns(['Alice', 'Helen'], 16),
                statistics: { totalTurns: 16, averageTurnTime: 9, longestTurn: 18, shortestTurn: 3, totalGameTime: 1920 }
            },
            {
                title: 'Terraforming Mars',
                preset: 'terraforming-mars',
                startTime: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
                endTime: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 + 110 * 60 * 1000), // 110 minutes later
                players: [
                    { id: 0, name: 'Ian', color: '#A16207', initialBankTime: 420, currentBankTime: 60, turnsPlayed: 18, totalTurnTime: 360, averageTurnTime: 20, longestTurn: 55, shortestTurn: 8, totalTimeUsed: 360 },
                    { id: 1, name: 'Jane', color: '#F8FAFC', initialBankTime: 420, currentBankTime: 100, turnsPlayed: 18, totalTurnTime: 320, averageTurnTime: 18, longestTurn: 45, shortestTurn: 6, totalTimeUsed: 320 },
                    { id: 2, name: 'Kevin', color: '#1F2937', initialBankTime: 420, currentBankTime: 80, turnsPlayed: 18, totalTurnTime: 340, averageTurnTime: 19, longestTurn: 50, shortestTurn: 7, totalTimeUsed: 340 },
                    { id: 3, name: 'Lisa', color: '#6B7280', initialBankTime: 420, currentBankTime: 120, turnsPlayed: 18, totalTurnTime: 300, averageTurnTime: 17, longestTurn: 40, shortestTurn: 5, totalTimeUsed: 300 }
                ],
                turns: this.generateSampleTurns(['Ian', 'Jane', 'Kevin', 'Lisa'], 72),
                statistics: { totalTurns: 72, averageTurnTime: 18, longestTurn: 55, shortestTurn: 5, totalGameTime: 6600 }
            },
            {
                title: 'Custom Game Session',
                preset: 'custom',
                startTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
                endTime: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
                players: [
                    { id: 0, name: 'Mike', color: '#DC2626', initialBankTime: 1800, currentBankTime: 400, turnsPlayed: 10, totalTurnTime: 1400, averageTurnTime: 140, longestTurn: 300, shortestTurn: 60, totalTimeUsed: 1400 },
                    { id: 1, name: 'Nina', color: '#2563EB', initialBankTime: 1800, currentBankTime: 600, turnsPlayed: 10, totalTurnTime: 1200, averageTurnTime: 120, longestTurn: 250, shortestTurn: 45, totalTimeUsed: 1200 }
                ],
                turns: this.generateSampleTurns(['Mike', 'Nina'], 20),
                statistics: { totalTurns: 20, averageTurnTime: 130, longestTurn: 300, shortestTurn: 45, totalGameTime: 3600 }
            }
        ];

        this.gameHistory = sampleGames;
        this.saveGameHistory();
    }

    generateSampleTurns(playerNames, totalTurns) {
        const turns = [];
        const playerCount = playerNames.length;

        for (let i = 0; i < totalTurns; i++) {
            const playerId = i % playerCount;
            const playerName = playerNames[playerId];

            // Generate realistic turn durations with some variation
            let baseDuration;
            if (totalTurns < 20) baseDuration = 120; // Long custom games
            else if (totalTurns < 30) baseDuration = 15; // Quick games like Azul
            else if (totalTurns < 50) baseDuration = 25; // Medium games
            else baseDuration = 20; // Standard games

            // Add some randomness and player-specific tendencies
            const playerMultiplier = 0.8 + (playerId * 0.15); // Different players have different speeds
            const turnVariation = 0.5 + Math.random(); // Random variation per turn
            const gameProgress = i / totalTurns; // Players often speed up or slow down over time
            const progressFactor = 0.8 + 0.4 * Math.sin(gameProgress * Math.PI); // Slight curve in pacing

            let duration = Math.round(baseDuration * playerMultiplier * turnVariation * progressFactor);

            // Ensure minimum duration
            duration = Math.max(duration, 3);

            // Occasionally add very long turns for realism
            if (Math.random() < 0.05) {
                duration *= 2.5;
            }

            turns.push({
                playerId: playerId,
                playerName: playerName,
                duration: duration,
                timestamp: new Date(Date.now() - (totalTurns - i) * 60000), // Spread over time
                bankTimeRemaining: Math.max(0, 300 - i * 5),
                bankTimeUsed: i * 5,
                turnNumber: i + 1
            });
        }

        return turns;
    }
}

// Initialize the timer when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.gameTimer = new BoardGameTimer();
});

// Prevent page refresh/close without confirmation when game is running
window.addEventListener('beforeunload', (e) => {
    if (window.gameTimer && window.gameTimer.isRunning && !window.gameTimer.isPaused) {
        e.preventDefault();
        e.returnValue = '';
    }
});

// Handle visibility change (when tab becomes hidden/visible)
document.addEventListener('visibilitychange', () => {
    if (window.gameTimer && window.gameTimer.isRunning && !document.hidden) {
        // Refresh display when tab becomes visible again
        window.gameTimer.updateDisplay();
    }
});

// Handle orientation change on mobile devices
window.addEventListener('orientationchange', () => {
    setTimeout(() => {
        if (window.gameTimer) {
            window.gameTimer.updateDisplay();
        }
    }, 100);
});