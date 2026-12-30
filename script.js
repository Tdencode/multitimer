'use strict';

/* ─────────────────────────────────────────────────────────────────────────
   Board Game Timer
   One clock per seat, an optional per-turn allowance that is spent before
   the bank, and a shared team bank for rules lookups and table talk.
   No build step: plain HTML, CSS and JavaScript, served by GitHub Pages.
   ───────────────────────────────────────────────────────────────────────── */

const STORAGE_KEYS = {
    history: 'boardgame-timer-history', // unchanged from v1 so saved games carry over
    setup: 'boardgame-timer-setup'
};

const MAX_PLAYERS = 12;
const MIN_PLAYERS = 2;

// Classic game-piece colours. Hex values are unchanged from v1, so
// colours in saved games still match.
const PLAYER_COLORS = [
    { name: 'Red', hex: '#DC2626', class: 'red' },
    { name: 'Blue', hex: '#2563EB', class: 'blue' },
    { name: 'Green', hex: '#16A34A', class: 'green' },
    { name: 'Yellow', hex: '#EAB308', class: 'yellow' },
    { name: 'Purple', hex: '#9333EA', class: 'purple' },
    { name: 'Orange', hex: '#EA580C', class: 'orange' },
    { name: 'Pink', hex: '#EC4899', class: 'pink' },
    { name: 'Teal', hex: '#0D9488', class: 'teal' },
    { name: 'Brown', hex: '#A16207', class: 'brown' },
    { name: 'White', hex: '#F8FAFC', class: 'white' },
    { name: 'Black', hex: '#1F2937', class: 'black' },
    { name: 'Gray', hex: '#6B7280', class: 'gray' }
];

// Presets based on the BGG top games, with roughly 30% of play time as bank.
// None of them turn on the team bank: it's opt-in from Setup.
const GAME_PRESETS = {
    'custom': { name: 'Custom', description: 'Your own settings' },
    'scrabble': { name: 'Scrabble', playerCount: 2, bankTimeMinutes: 25, turnTimeSeconds: 60, teamBankMinutes: 0, enableTurnTime: false, description: '50min • 2-4 players • Word game, tournament clock' },
    'chess-clock': { name: 'Chess clock', playerCount: 2, bankTimeMinutes: 10, turnTimeSeconds: 60, teamBankMinutes: 0, enableTurnTime: false, description: '2 players • Ten minutes each, no turn limit' },
    'brass-birmingham': { name: 'Brass: Birmingham', playerCount: 4, bankTimeMinutes: 7, turnTimeSeconds: 30, teamBankMinutes: 0, enableTurnTime: true, description: '90min • 2-4 players • Heavy strategy' },
    'pandemic-legacy': { name: 'Pandemic Legacy: Season 1', playerCount: 4, bankTimeMinutes: 5, turnTimeSeconds: 20, teamBankMinutes: 0, enableTurnTime: true, description: '60min • 2-4 players • Cooperative legacy' },
    'ark-nova': { name: 'Ark Nova', playerCount: 3, bankTimeMinutes: 12, turnTimeSeconds: 45, teamBankMinutes: 0, enableTurnTime: true, description: '120min • 1-4 players • Zoo building' },
    'gloomhaven': { name: 'Gloomhaven', playerCount: 4, bankTimeMinutes: 9, turnTimeSeconds: 60, teamBankMinutes: 0, enableTurnTime: true, description: '120min • 1-4 players • Tactical RPG' },
    'dune-imperium': { name: 'Dune: Imperium', playerCount: 4, bankTimeMinutes: 7, turnTimeSeconds: 30, teamBankMinutes: 0, enableTurnTime: true, description: '90min • 1-4 players • Worker placement' },
    'twilight-imperium': { name: 'Twilight Imperium 4E', playerCount: 6, bankTimeMinutes: 24, turnTimeSeconds: 480, teamBankMinutes: 0, enableTurnTime: true, description: '8hrs • 3-6 players • Epic space opera' },
    'terraforming-mars': { name: 'Terraforming Mars', playerCount: 4, bankTimeMinutes: 7, turnTimeSeconds: 30, teamBankMinutes: 0, enableTurnTime: true, description: '90min • 1-5 players • Engine building' },
    'war-of-the-ring': { name: 'War of the Ring 2E', playerCount: 2, bankTimeMinutes: 14, turnTimeSeconds: 90, teamBankMinutes: 0, enableTurnTime: true, description: '3hrs • 2 players • Epic LOTR warfare' },
    'star-wars-rebellion': { name: 'Star Wars: Rebellion', playerCount: 2, bankTimeMinutes: 14, turnTimeSeconds: 90, teamBankMinutes: 0, enableTurnTime: true, description: '3hrs • 2-4 players • Asymmetric strategy' },
    'through-the-ages': { name: 'Through the Ages', playerCount: 3, bankTimeMinutes: 12, turnTimeSeconds: 45, teamBankMinutes: 0, enableTurnTime: true, description: '2hrs • 2-4 players • Civilization' },
    'spirit-island': { name: 'Spirit Island', playerCount: 3, bankTimeMinutes: 9, turnTimeSeconds: 60, teamBankMinutes: 0, enableTurnTime: true, description: '90min • 1-4 players • Cooperative defense' },
    'great-western-trail': { name: 'Great Western Trail', playerCount: 3, bankTimeMinutes: 8, turnTimeSeconds: 25, teamBankMinutes: 0, enableTurnTime: true, description: '75min • 2-4 players • Deck building' },
    'wingspan': { name: 'Wingspan', playerCount: 3, bankTimeMinutes: 7, turnTimeSeconds: 30, teamBankMinutes: 0, enableTurnTime: true, description: '70min • 1-5 players • Engine building' },
    'gaia-project': { name: 'Gaia Project', playerCount: 3, bankTimeMinutes: 10, turnTimeSeconds: 50, teamBankMinutes: 0, enableTurnTime: true, description: '100min • 1-4 players • Terra Mystica successor' },
    'azul': { name: 'Azul', playerCount: 3, bankTimeMinutes: 3, turnTimeSeconds: 12, teamBankMinutes: 0, enableTurnTime: true, description: '30min • 2-4 players • Tile placement' },
    '7-wonders-duel': { name: '7 Wonders Duel', playerCount: 2, bankTimeMinutes: 5, turnTimeSeconds: 20, teamBankMinutes: 0, enableTurnTime: true, description: '30min • 2 players • Card drafting' },
    'the-crew': { name: 'The Crew: Mission Deep Sea', playerCount: 4, bankTimeMinutes: 2, turnTimeSeconds: 10, teamBankMinutes: 0, enableTurnTime: true, description: '20min • 2-5 players • Cooperative tricks' },
    'ra': { name: 'Ra', playerCount: 4, bankTimeMinutes: 5, turnTimeSeconds: 20, teamBankMinutes: 0, enableTurnTime: true, description: '60min • 3-5 players • Auction' },
    'crokinole': { name: 'Crokinole', playerCount: 4, bankTimeMinutes: 2, turnTimeSeconds: 15, teamBankMinutes: 0, enableTurnTime: true, description: '30min • 2-4 players • Dexterity' }
};

const LIMITS = {
    bankTimeMinutes: [1, 180],
    turnTimeSeconds: [10, 600],
    teamBankMinutes: [0, 60]
};

/* ─── Small helpers ─────────────────────────────────────────────────────── */

const $ = (id) => document.getElementById(id);

const storage = {
    get(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (error) {
            return fallback;
        }
    },
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            /* storage full or blocked: the app still works for this session */
        }
    }
};

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function formatClock(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = String(s % 60).padStart(2, '0');
    return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${String(m).padStart(2, '0')}:${sec}`;
}

function formatShort(totalSeconds) {
    const s = Math.max(0, Math.round(totalSeconds));
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ${String(s % 60).padStart(2, '0')}s`;
    return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
}

function readableOn(hex) {
    const n = parseInt(String(hex).replace('#', ''), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    return lum > 0.6 ? '#11152b' : '#ffffff';
}

const colorByHex = (hex) => PLAYER_COLORS.find((c) => c.hex.toLowerCase() === String(hex).toLowerCase());

/* ─── Sound, vibration and screen wake ──────────────────────────────────── */

class Feedback {
    constructor() {
        this.enabled = true;
        this.ctx = null;
        this.wakeLock = null;
    }

    unlock() {
        if (this.ctx || !this.enabled) return;
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        try { this.ctx = new Ctx(); } catch (error) { this.ctx = null; }
    }

    tone(freq, start, duration, gain = 0.12, type = 'sine') {
        if (!this.ctx) return;
        const t = this.ctx.currentTime + start;
        const osc = this.ctx.createOscillator();
        const vol = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        vol.gain.setValueAtTime(0.0001, t);
        vol.gain.exponentialRampToValueAtTime(gain, t + 0.02);
        vol.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        osc.connect(vol).connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + duration + 0.05);
    }

    chime() {
        if (!this.enabled) return;
        this.tone(659, 0, 0.5);
        this.tone(988, 0.14, 0.7);
        if (navigator.vibrate) navigator.vibrate([90, 60, 90]);
    }

    tick() {
        if (!this.enabled) return;
        this.tone(1320, 0, 0.08, 0.06, 'triangle');
    }

    knell() {
        if (!this.enabled) return;
        this.tone(330, 0, 0.9, 0.14, 'triangle');
        this.tone(247, 0.25, 1.1, 0.12, 'triangle');
        if (navigator.vibrate) navigator.vibrate([200, 80, 200]);
    }

    async keepAwake(on) {
        try {
            if (on && 'wakeLock' in navigator && !this.wakeLock && document.visibilityState === 'visible') {
                this.wakeLock = await navigator.wakeLock.request('screen');
                this.wakeLock.addEventListener('release', () => { this.wakeLock = null; });
            } else if (!on && this.wakeLock) {
                await this.wakeLock.release();
                this.wakeLock = null;
            }
        } catch (error) {
            this.wakeLock = null;
        }
    }
}

/* ─── The timer ─────────────────────────────────────────────────────────── */

class BoardGameTimer {
    constructor() {
        this.feedback = new Feedback();
        this.gamePresets = GAME_PRESETS;
        this.boardgameColors = PLAYER_COLORS;

        const saved = storage.get(STORAGE_KEYS.setup, null);
        this.settings = {
            playerCount: 4,
            bankTimeMinutes: 30,
            turnTimeSeconds: 60,
            teamBankMinutes: 0,
            enableTurnTime: true,
            ...(saved?.settings || {})
        };
        // Version 2 made the team bank opt-in, so older saved setups start
        // without one.
        if (saved && saved.v !== 2) this.settings.teamBankMinutes = 0;
        this.prefs = { tableMode: false, sound: true, ...(saved?.prefs || {}) };
        this.feedback.enabled = this.prefs.sound;
        this.title = saved?.title || 'Board Game Timer';
        this.preset = saved?.preset && GAME_PRESETS[saved.preset] ? saved.preset : 'custom';
        this.savedRoster = Array.isArray(saved?.players) ? saved.players : null;

        this.gameHistory = this.loadGameHistory();
        this.timer = null;
        this.carry = 0;
        this.toastTimer = null;
        this.tiles = [];
        this.selectedGame = null;

        this.bindUi();
        this.newGame();
        this.applyTitle();
        this.observeLayout();
    }

    /* ── Setup ──────────────────────────────────────────────────────────── */

    makePlayer(id, name, hex) {
        const color = colorByHex(hex) || PLAYER_COLORS[id % PLAYER_COLORS.length];
        return {
            id,
            name: name || color.name,
            color: color.class,
            customColor: color.hex,
            bankTime: this.settings.bankTimeMinutes * 60,
            turnTime: this.settings.enableTurnTime ? this.settings.turnTimeSeconds : null,
            isActive: false,
            isEliminated: false
        };
    }

    // Build a fresh game. Names, colours and seat order carry over from the
    // previous game (or from the last visit).
    newGame() {
        this.stopClock();
        const roster = this.players?.length
            ? this.players.map((p) => ({ name: p.name, customColor: p.customColor }))
            : (this.savedRoster || []);

        const count = clamp(this.settings.playerCount, MIN_PLAYERS, MAX_PLAYERS);
        this.settings.playerCount = count;
        this.players = [];
        for (let i = 0; i < count; i++) {
            const kept = roster[i];
            const hex = kept?.customColor || this.firstFreeColor(this.players.map((p) => p.customColor));
            this.players.push(this.makePlayer(i, kept?.name, hex));
        }

        this.currentPlayerIndex = 0;
        this.players[0].isActive = true;
        this.teamBankTime = this.settings.teamBankMinutes * 60;
        this.isRunning = false;
        this.isPaused = false;
        this.isUsingTeamBank = false;
        this.isFinished = false;
        this.turnElapsed = 0;
        this.gameElapsed = 0;
        this.carry = 0;
        this.undoSnapshot = null;
        this.currentGame = this.blankGame();

        this.renderPlayers();
        this.updateDisplay();
        this.persistSetup();
    }

    blankGame() {
        return {
            title: this.title,
            preset: this.preset,
            startTime: null,
            endTime: null,
            players: [],
            turns: [],
            statistics: { totalTurns: 0, averageTurnTime: 0, longestTurn: 0, shortestTurn: Number.MAX_SAFE_INTEGER }
        };
    }

    firstFreeColor(taken) {
        const free = PLAYER_COLORS.find((c) => !taken.includes(c.hex));
        return (free || PLAYER_COLORS[taken.length % PLAYER_COLORS.length]).hex;
    }

    persistSetup() {
        storage.set(STORAGE_KEYS.setup, {
            v: 2,
            settings: this.settings,
            prefs: this.prefs,
            title: this.title,
            preset: this.preset,
            players: this.players.map((p) => ({ name: p.name, customColor: p.customColor }))
        });
    }

    /* ── Event wiring ───────────────────────────────────────────────────── */

    bindUi() {
        $('pauseBtn').addEventListener('click', () => this.primaryAction());
        $('newGameBtn').addEventListener('click', () => this.primaryAction());
        $('menuBtn').addEventListener('click', () => this.openMenu());
        $('undoBtn').addEventListener('click', () => this.fromMenu(() => this.undoTurn()));
        $('finishBtn').addEventListener('click', () => this.fromMenu(() => this.finishGameManually()));
        $('resetBtn').addEventListener('click', () => this.fromMenu(() => this.resetTimer()));
        $('extraTimeBtn').addEventListener('click', () => this.fromMenu(() => this.openExtraTime()));
        $('extraTimePlayers').addEventListener('click', (e) => {
            const btn = e.target.closest('.pick');
            if (btn) { this.extraTime.playerId = Number(btn.dataset.id); this.renderExtraTime(); }
        });
        $('extraTimeAmounts').addEventListener('click', (e) => {
            const btn = e.target.closest('.pick');
            if (btn) { this.extraTime.seconds = Number(btn.dataset.seconds); this.renderExtraTime(); }
        });

        $('teamBankBtn').addEventListener('click', () => this.toggleTeamBank());
        $('teamBankPlusBtn').addEventListener('click', () => this.adjustTeamBank(60));
        $('teamBankMinusBtn').addEventListener('click', () => this.adjustTeamBank(-60));

        // Setup, Players and Statistics appear in more than one place.
        const actions = {
            settings: () => this.openSettings(),
            players: () => this.openTurnOrderModal(),
            stats: () => this.showStatisticsPage()
        };
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn || !actions[btn.dataset.action]) return;
            if (btn.closest('#menuModal')) this.fromMenu(actions[btn.dataset.action]);
            else actions[btn.dataset.action]();
        });
        $('backToGameBtn').addEventListener('click', () => this.hideStatisticsPage());
        $('clearHistoryBtn').addEventListener('click', () => this.clearHistory());
        $('gameFilter').addEventListener('change', () => this.loadStatisticsData());
        $('playerFilter').addEventListener('change', () => this.loadStatisticsData());

        const title = $('gameTitle');
        title.addEventListener('keydown', (e) => { if (e.key === 'Enter') title.blur(); });
        title.addEventListener('change', () => this.updateGameTitle());
        title.addEventListener('blur', () => this.updateGameTitle());

        this.bindSettings();
        this.bindRoster();

        // Tap on the board: one listener for every tile.
        $('playersContainer').addEventListener('click', (e) => {
            const tile = e.target.closest('.player');
            if (tile) this.onTileTap(Number(tile.dataset.index));
        });

        document.addEventListener('keydown', (e) => this.onKey(e));
        document.addEventListener('pointerdown', () => this.feedback.unlock(), { once: true });

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                if (this.timer) {
                    this.tick();
                    this.feedback.keepAwake(true);
                }
                this.updateDisplay();
            }
        });

        window.addEventListener('beforeunload', (e) => {
            if (this.isRunning && !this.isPaused && !this.isFinished) {
                e.preventDefault();
                e.returnValue = '';
            }
        });
    }

    onKey(e) {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
        if (document.querySelector('dialog[open]') || !$('statsPage').hidden) return;
        if (e.target.closest('input, select, textarea, button, [contenteditable="true"]')) return;
        const key = e.key.toLowerCase();
        if (key === ' ' || key === 'enter') {
            e.preventDefault();
            this.onTileTap(this.currentPlayerIndex);
        } else if (key === 'p') {
            this.primaryAction();
        } else if (key === 't') {
            this.toggleTeamBank();
        } else if (key === 'u') {
            this.undoTurn();
        }
    }

    /* ── Clock engine ───────────────────────────────────────────────────── */
    // Time is measured from timestamps, not by counting interval callbacks,
    // so clocks stay right when a phone throttles a background tab.

    get isTicking() {
        return this.isRunning && !this.isPaused && !this.isFinished;
    }

    startClock() {
        if (this.timer) return;
        this.last = performance.now();
        this.timer = setInterval(() => this.tick(), 200);
        this.feedback.keepAwake(true);
    }

    stopClock() {
        if (this.timer) {
            this.tick();
            clearInterval(this.timer);
            this.timer = null;
        }
        this.feedback.keepAwake(false);
    }

    tick() {
        const now = performance.now();
        this.carry += now - this.last;
        this.last = now;
        let changed = false;
        while (this.carry >= 1000 && this.isTicking) {
            this.carry -= 1000;
            this.stepSecond();
            changed = true;
        }
        if (changed) this.updateDisplay();
    }

    stepSecond() {
        this.gameElapsed++;

        if (this.isUsingTeamBank) {
            this.teamBankTime = Math.max(0, this.teamBankTime - 1);
            if (this.teamBankTime === 0) {
                this.stopTeamBank();
                this.feedback.chime();
                this.toast('The team bank is empty. Back to the player clocks.');
            }
            return;
        }

        const player = this.players[this.currentPlayerIndex];
        if (!player || player.isEliminated) return;
        this.turnElapsed++;

        if (player.turnTime !== null && player.turnTime > 0) {
            player.turnTime--;
            if (player.turnTime === 0) {
                this.feedback.chime();
                this.toast(`${player.name}'s turn time is up. Their bank is running now.`);
            }
            return;
        }

        if (player.bankTime > 0) {
            player.bankTime--;
            if (player.bankTime > 0 && player.bankTime <= 10) this.feedback.tick();
            if (player.bankTime === 0) this.eliminatePlayer(this.currentPlayerIndex);
        }
    }

    /* ── Turn flow ──────────────────────────────────────────────────────── */

    primaryAction() {
        if (this.isFinished) {
            this.newGame();
            this.toast('New game ready. Tap the glowing tile to begin.');
            return;
        }
        this.togglePause();
    }

    onTileTap(index) {
        const player = this.players[index];
        if (!player || this.isFinished) return;
        this.feedback.unlock();

        // Before the first turn, tapping another seat makes them go first.
        if (!this.isRunning && !player.isActive && !player.isEliminated) {
            this.setActive(index);
            this.renderPlayers();
            this.updateDisplay();
            return;
        }
        // During the game, tapping someone else's clock hands the turn
        // straight to them, for when the order changes or a tap was missed.
        if (!player.isActive) {
            if (!this.isRunning || player.isEliminated) return;
            if (this.isUsingTeamBank) { this.toast('The team bank is running. Stop it to carry on.'); return; }
            if (this.isPaused) this.resume();
            this.endTurn(index);
            return;
        }

        if (!this.isRunning) this.startTimer();
        else if (this.isPaused) this.resume();
        else if (this.isUsingTeamBank) this.toast('The team bank is running. Stop it to carry on.');
        else this.endTurn();
    }

    setActive(index) {
        this.currentPlayerIndex = index;
        this.players.forEach((p, i) => { p.isActive = i === index && !p.isEliminated; });
    }

    startTimer() {
        if (this.isFinished) return;
        if (!this.currentGame.startTime) this.startGameTracking();
        this.isRunning = true;
        this.isPaused = false;
        this.startClock();
        this.updateDisplay();
    }

    resume() {
        this.isPaused = false;
        this.startClock();
        this.updateDisplay();
    }

    pauseTimer() {
        this.stopClock();
        this.isPaused = true;
        this.updateDisplay();
    }

    togglePause() {
        if (!this.isRunning) this.startTimer();
        else if (this.isPaused) this.resume();
        else this.pauseTimer();
    }

    // Ends the current turn. With a seat index, that player goes next
    // instead of the next seat in order.
    endTurn(toIndex) {
        if (!this.isTicking || this.isUsingTeamBank) return;
        // Bank any part-second so the turn's time is exact.
        this.tick();

        this.undoSnapshot = JSON.stringify({
            players: this.players,
            currentPlayerIndex: this.currentPlayerIndex,
            turnElapsed: this.turnElapsed,
            currentGame: this.currentGame
        });

        this.recordTurn(this.players[this.currentPlayerIndex].id, this.turnElapsed);

        const player = this.players[this.currentPlayerIndex];
        if (this.settings.enableTurnTime) player.turnTime = this.settings.turnTimeSeconds;

        const target = this.players[toIndex];
        if (target && !target.isEliminated && toIndex !== this.currentPlayerIndex) this.setActive(toIndex);
        else this.nextPlayer();
        this.turnElapsed = 0;
        this.carry = 0;
        this.updateDisplay();
    }

    undoTurn() {
        if (!this.undoSnapshot || this.isFinished || this.isUsingTeamBank) return;
        const snap = JSON.parse(this.undoSnapshot);
        this.players = snap.players;
        this.currentPlayerIndex = snap.currentPlayerIndex;
        this.turnElapsed = snap.turnElapsed;
        this.currentGame = snap.currentGame;
        this.undoSnapshot = null;
        this.carry = 0;
        this.renderPlayers();
        this.updateDisplay();
        this.toast(`Back to ${this.players[this.currentPlayerIndex].name}'s turn.`);
    }

    getNextPlayerIndex() {
        const n = this.players.length;
        for (let step = 1; step <= n; step++) {
            const i = (this.currentPlayerIndex + step) % n;
            if (!this.players[i].isEliminated) return i;
        }
        return this.currentPlayerIndex;
    }

    nextPlayer() {
        this.setActive(this.getNextPlayerIndex());
        if (this.players.filter((p) => !p.isEliminated).length <= 1) this.endGame();
    }

    eliminatePlayer(index) {
        const player = this.players[index];
        player.isEliminated = true;
        player.isActive = false;
        this.feedback.knell();
        this.toast(`${player.name} is out of time.`);
        if (this.turnElapsed > 0) this.recordTurn(player.id, this.turnElapsed);
        this.turnElapsed = 0;
        this.undoSnapshot = null;
        if (index === this.currentPlayerIndex) this.nextPlayer();
        this.renderPlayers();
    }

    endGame() {
        if (this.isFinished) return;
        this.stopClock();
        this.isPaused = true;
        this.isFinished = true;
        this.isUsingTeamBank = false;
        this.finishGame();
        const winner = this.players.find((p) => !p.isEliminated);
        this.showSummary(winner ? `${winner.name} wins` : 'No one left standing', winner ? 'Last one with time on the clock' : 'Game over', winner);
        this.updateDisplay();
    }

    /* ── Team bank ──────────────────────────────────────────────────────── */

    toggleTeamBank() {
        if (this.isFinished || !this.hasTeamBank) return;
        if (this.isUsingTeamBank) this.stopTeamBank();
        else this.startTeamBank();
    }

    startTeamBank() {
        if (this.teamBankTime <= 0) {
            this.toast('The team bank is empty. Add time from the menu.');
            return;
        }
        this.tick();
        this.isUsingTeamBank = true;
        if (!this.isRunning) this.startTimer();
        else if (this.isPaused) this.resume();
        this.updateDisplay();
    }

    stopTeamBank() {
        this.isUsingTeamBank = false;
        this.updateDisplay();
    }

    adjustTeamBank(seconds) {
        this.teamBankTime = Math.max(0, this.teamBankTime + seconds);
        this.updateDisplay();
    }

    adjustPlayerBank(playerId, seconds) {
        const player = this.players.find((p) => p.id === playerId);
        if (player) {
            player.bankTime = Math.max(0, player.bankTime + seconds);
            this.updateDisplay();
        }
    }

    /* ── Game menu ──────────────────────────────────────────────────────── */

    openMenu() {
        this.updateDisplay();
        $('menuModal').showModal();
    }

    // Close the menu first, so the next dialog opens on its own.
    fromMenu(action) {
        const menu = $('menuModal');
        if (menu.open) menu.close();
        action();
    }

    get hasTeamBank() {
        return this.settings.teamBankMinutes > 0;
    }

    /* ── Extra time by table vote ───────────────────────────────────────── */

    openExtraTime() {
        if (this.isFinished) return;
        const inPlay = this.players.filter((p) => !p.isEliminated);
        if (!inPlay.length) return;
        const current = this.players[this.currentPlayerIndex];
        const wasTicking = this.isTicking;
        if (wasTicking) this.pauseTimer();
        this.extraTime = {
            playerId: current && !current.isEliminated ? current.id : inPlay[0].id,
            seconds: this.extraTime?.seconds || 60
        };
        this.renderExtraTime();
        const dialog = $('extraTimeModal');
        dialog.returnValue = '';
        dialog.addEventListener('close', () => {
            if (dialog.returnValue === 'ok') this.giveExtraTime(this.extraTime.playerId, this.extraTime.seconds);
            if (wasTicking && !this.isFinished && this.isPaused) this.resume();
        }, { once: true });
        dialog.showModal();
    }

    renderExtraTime() {
        const { playerId, seconds } = this.extraTime;
        $('extraTimePlayers').innerHTML = this.players
            .filter((p) => !p.isEliminated)
            .map((p) => `<button type="button" class="pick pick-player" data-id="${p.id}" aria-pressed="${p.id === playerId}" style="--pc:${escapeHtml(p.customColor)};--on-pc:${readableOn(p.customColor)}"><span class="pick-dot" aria-hidden="true"></span>${escapeHtml(p.name)}</button>`)
            .join('');
        $('extraTimeAmounts').querySelectorAll('.pick').forEach((btn) => {
            btn.setAttribute('aria-pressed', String(Number(btn.dataset.seconds) === seconds));
        });
        const player = this.players.find((p) => p.id === playerId);
        $('extraTimeOk').textContent = player
            ? `Everyone agrees: +${seconds / 60} min for ${player.name}`
            : 'Everyone agrees';
    }

    giveExtraTime(playerId, seconds) {
        const player = this.players.find((p) => p.id === playerId);
        if (!player || player.isEliminated || !(seconds > 0)) return;
        player.bankTime += seconds;

        // Count it as starting time so the stats don't show it as time saved.
        const gp = this.currentGame.players.find((g) => g.id === playerId);
        if (gp) gp.initialBankTime += seconds;

        // Keep the extra time if the last turn is undone.
        if (this.undoSnapshot) {
            try {
                const snap = JSON.parse(this.undoSnapshot);
                const sp = snap.players.find((p) => p.id === playerId);
                if (sp) sp.bankTime += seconds;
                const sg = snap.currentGame?.players?.find((g) => g.id === playerId);
                if (sg) sg.initialBankTime += seconds;
                this.undoSnapshot = JSON.stringify(snap);
            } catch { /* keep the old snapshot */ }
        }

        this.toast(`${player.name} gets ${seconds / 60} more ${seconds === 60 ? 'minute' : 'minutes'}.`);
        this.updateDisplay();
    }

    /* ── Reset and finish ───────────────────────────────────────────────── */

    async resetTimer() {
        const inProgress = this.isRunning && !this.isFinished;
        if (inProgress) {
            const ok = await this.confirm('Reset the clocks?', 'Every clock goes back to the start. This game will not be saved.', 'Reset');
            if (!ok) return;
        }
        this.newGame();
        this.toast('Clocks reset.');
    }

    async finishGameManually() {
        if (this.isFinished) return;
        if (!this.currentGame.startTime) {
            this.toast('Start the game first. Tap the glowing tile.');
            return;
        }
        const ok = await this.confirm('Finish this game?', 'The clocks stop and the game is saved to your statistics.', 'Finish and save');
        if (!ok) return;
        this.stopClock();
        if (this.turnElapsed > 0 && !this.isUsingTeamBank) {
            this.recordTurn(this.players[this.currentPlayerIndex].id, this.turnElapsed);
            this.turnElapsed = 0;
        }
        this.isPaused = true;
        this.isFinished = true;
        this.isUsingTeamBank = false;
        this.finishGame();
        this.showSummary('Game saved', 'Final clocks');
        this.updateDisplay();
    }

    finishGame() {
        this.currentGame.endTime = new Date();
        this.currentGame.statistics.totalGameTime = this.gameElapsed;
        // Bring every player's totals up to date, including anyone who
        // never finished a turn.
        this.currentGame.players.forEach((gp) => {
            const live = this.players.find((p) => p.id === gp.id);
            if (!live) return;
            gp.name = live.name;
            gp.color = live.customColor;
            gp.currentBankTime = live.bankTime;
            gp.totalTimeUsed = Math.max(0, gp.initialBankTime - live.bankTime);
            if (gp.shortestTurn === Number.MAX_SAFE_INTEGER) gp.shortestTurn = 0;
        });
        if (this.currentGame.statistics.shortestTurn === Number.MAX_SAFE_INTEGER) {
            this.currentGame.statistics.shortestTurn = 0;
        }
        this.saveGameToHistory();
        this.selectedGame = this.gameHistory.length - 1;
    }

    showSummary(title, kicker, winner) {
        const game = this.currentGame;
        $('gameOverKicker').textContent = kicker;
        $('gameOverTitle').textContent = title;
        $('gameOverText').textContent = `${game.title} · ${formatShort(this.gameElapsed)} · ${game.statistics.totalTurns} turns · saved to your statistics`;
        const maxUsed = Math.max(1, ...game.players.map((p) => p.totalTimeUsed || 0));
        $('gameOverBars').innerHTML = game.players.map((p) => this.barRow(
            `${winner && winner.id === p.id ? '♛ ' : ''}${p.name}`,
            `${formatShort(p.totalTimeUsed || 0)} of bank`,
            (p.totalTimeUsed || 0) / maxUsed,
            p.color
        )).join('');

        const dialog = $('gameOverModal');
        dialog.returnValue = '';
        dialog.showModal();
        dialog.addEventListener('close', () => {
            if (dialog.returnValue === 'new') {
                this.newGame();
            } else if (dialog.returnValue === 'stats') {
                this.newGame();
                this.showStatisticsPage(this.gameHistory.length - 1);
            }
        }, { once: true });
    }

    /* ── Title and presets ──────────────────────────────────────────────── */

    applyTitle() {
        $('gameTitle').value = this.title;
        $('hudTitle').textContent = this.title;
        $('menuTitle').textContent = this.title;
        document.title = this.title === 'Board Game Timer' ? 'Board Game Timer' : `${this.title} · Board Game Timer`;
    }

    updateGameTitle() {
        const input = $('gameTitle');
        const value = input.value.trim() || 'Board Game Timer';
        input.value = value;
        if (value === this.title) return;
        this.title = value;
        this.currentGame.title = value;
        this.applyTitle();
        this.persistSetup();
    }

    /* ── Settings dialog ────────────────────────────────────────────────── */

    bindSettings() {
        const dialog = $('settingsModal');
        const form = $('settingsForm');

        $('gamePreset').innerHTML = Object.entries(GAME_PRESETS).map(([key, p]) =>
            `<option value="${escapeHtml(key)}">${escapeHtml(key === 'custom' ? 'Custom settings' : p.name)}</option>`
        ).join('');
        $('gamePreset').addEventListener('change', () => this.applyGamePreset());

        dialog.querySelectorAll('.stepper').forEach((stepper) => {
            const input = stepper.querySelector('input');
            const step = Number(stepper.dataset.step) || 1;
            stepper.querySelectorAll('button[data-dir]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const min = Number(input.min), max = Number(input.max);
                    const current = Number(input.value) || 0;
                    const next = Number(btn.dataset.dir) > 0
                        ? Math.floor(current / step) * step + step
                        : Math.ceil(current / step) * step - step;
                    input.value = clamp(next, min, max);
                    this.markCustomIfEdited();
                });
            });
            input.addEventListener('input', () => this.markCustomIfEdited());
        });

        $('enableTurnTime').addEventListener('change', () => {
            this.syncTurnStepper();
            this.markCustomIfEdited();
        });

        // Table preferences apply straight away; they never touch the clocks.
        $('tableMode').addEventListener('change', (e) => {
            this.prefs.tableMode = e.target.checked;
            this.persistSetup();
            this.layoutPlayers();
        });
        $('soundOn').addEventListener('change', (e) => {
            this.prefs.sound = e.target.checked;
            this.feedback.enabled = e.target.checked;
            this.feedback.unlock();
            if (e.target.checked) this.feedback.chime();
            this.persistSetup();
        });

        form.addEventListener('submit', async (e) => {
            if (e.submitter?.value !== 'apply') return;
            e.preventDefault();
            if (await this.applySettings()) dialog.close('apply');
        });
    }

    openSettings() {
        const s = this.settings;
        this.pendingPreset = this.preset;
        this.pendingPlayerCount = s.playerCount;
        $('gamePreset').value = this.preset;
        $('bankTimeMinutes').value = s.bankTimeMinutes;
        $('turnTimeSeconds').value = s.turnTimeSeconds;
        $('teamBankMinutes').value = s.teamBankMinutes;
        $('enableTurnTime').checked = s.enableTurnTime;
        $('tableMode').checked = this.prefs.tableMode;
        $('soundOn').checked = this.prefs.sound;
        $('settingsError').textContent = '';
        this.syncTurnStepper();
        this.updatePresetDescription();
        $('settingsModal').showModal();
    }

    syncTurnStepper() {
        $('turnTimeStepper').classList.toggle('is-disabled', !$('enableTurnTime').checked);
    }

    applyGamePreset() {
        const key = $('gamePreset').value;
        const preset = GAME_PRESETS[key];
        this.pendingPreset = key;
        if (preset && key !== 'custom') {
            $('bankTimeMinutes').value = preset.bankTimeMinutes;
            $('turnTimeSeconds').value = preset.turnTimeSeconds;
            $('teamBankMinutes').value = preset.teamBankMinutes;
            $('enableTurnTime').checked = preset.enableTurnTime;
            this.pendingPlayerCount = preset.playerCount;
            this.syncTurnStepper();
        } else {
            this.pendingPlayerCount = this.settings.playerCount;
        }
        this.updatePresetDescription();
    }

    // Editing a value by hand after picking a preset keeps the preset's name
    // but marks the description so it's clear the numbers changed.
    markCustomIfEdited() {
        const preset = GAME_PRESETS[this.pendingPreset];
        if (!preset || this.pendingPreset === 'custom') return;
        const same = Number($('bankTimeMinutes').value) === preset.bankTimeMinutes
            && Number($('turnTimeSeconds').value) === preset.turnTimeSeconds
            && Number($('teamBankMinutes').value) === preset.teamBankMinutes
            && $('enableTurnTime').checked === preset.enableTurnTime;
        $('presetDescription').textContent = same
            ? this.presetText(preset)
            : `${this.presetText(preset)} · adjusted`;
    }

    presetText(preset) {
        return `${preset.description} · sets ${preset.playerCount} players`;
    }

    updatePresetDescription() {
        const key = this.pendingPreset ?? $('gamePreset').value;
        const preset = GAME_PRESETS[key];
        $('presetDescription').textContent = key !== 'custom' && preset
            ? this.presetText(preset)
            : 'Your own settings. Player count is set under Players.';
    }

    async applySettings() {
        const read = (id) => parseInt($(id).value, 10);
        const next = {
            playerCount: clamp(this.pendingPlayerCount ?? this.settings.playerCount, MIN_PLAYERS, MAX_PLAYERS),
            bankTimeMinutes: read('bankTimeMinutes'),
            turnTimeSeconds: read('turnTimeSeconds'),
            teamBankMinutes: read('teamBankMinutes'),
            enableTurnTime: $('enableTurnTime').checked
        };

        const problems = [];
        const check = (key, label, unit) => {
            const [min, max] = LIMITS[key];
            if (!Number.isFinite(next[key]) || next[key] < min || next[key] > max) {
                problems.push(`${label} must be between ${min} and ${max} ${unit}.`);
            }
        };
        check('bankTimeMinutes', 'Bank time', 'minutes');
        if (next.enableTurnTime) check('turnTimeSeconds', 'Turn time', 'seconds');
        else if (!Number.isFinite(next.turnTimeSeconds)) next.turnTimeSeconds = this.settings.turnTimeSeconds;
        check('teamBankMinutes', 'Team bank', 'minutes');
        $('settingsError').textContent = problems.join(' ');
        if (problems.length) return false;

        if (this.isRunning && !this.isFinished) {
            const ok = await this.confirm('Restart the clocks?', 'New settings start a fresh game. The current one will not be saved.', 'Apply and restart');
            if (!ok) return false;
        }

        this.settings = next;
        this.preset = this.pendingPreset || 'custom';
        const preset = GAME_PRESETS[this.preset];
        if (this.preset !== 'custom' && preset) this.title = preset.name;
        this.applyTitle();
        this.newGame();
        this.toast('Settings applied.');
        return true;
    }

    /* ── Players and turn order ─────────────────────────────────────────── */

    bindRoster() {
        const list = $('turnOrderList');
        const dialog = $('turnOrderModal');

        $('addPlayer').addEventListener('click', () => this.addPlayer());

        list.addEventListener('input', (e) => {
            if (!e.target.matches('.name-input')) return;
            const p = this.draft[Number(e.target.closest('.roster-item').dataset.index)];
            p.name = e.target.value;
        });

        list.addEventListener('click', (e) => {
            const item = e.target.closest('.roster-item');
            if (!item) return;
            const index = Number(item.dataset.index);
            const p = this.draft[index];
            const btn = e.target.closest('button');
            if (!btn) return;

            if (btn.matches('.swatch-btn')) {
                const palette = item.querySelector('.palette');
                const opening = palette.hidden;
                list.querySelectorAll('.palette').forEach((el) => { el.hidden = true; });
                palette.hidden = !opening;
                btn.setAttribute('aria-expanded', String(opening));
            } else if (btn.dataset.color) {
                p.customColor = btn.dataset.color;
                p.color = colorByHex(btn.dataset.color)?.class || p.color;
                this.renderTurnOrderList();
            } else if (btn.dataset.bank) {
                p.bankTime = Math.max(0, p.bankTime + Number(btn.dataset.bank));
                item.querySelector('output').textContent = formatClock(p.bankTime);
            } else if (btn.matches('.roster-remove')) {
                this.removePlayer(index);
            }
        });

        // Pointer-based reordering works with touch, pen and mouse alike.
        list.addEventListener('pointerdown', (e) => {
            const grip = e.target.closest('.grip');
            if (!grip) return;
            e.preventDefault();
            const item = grip.closest('.roster-item');
            const grab = e.clientY - item.getBoundingClientRect().top;
            item.classList.add('is-dragging');
            grip.setPointerCapture(e.pointerId);

            const move = (ev) => {
                item.style.transform = '';
                const items = [...list.children];
                const from = items.indexOf(item);
                const prev = items[from - 1];
                const next = items[from + 1];
                const top = ev.clientY - grab;
                const mid = top + item.offsetHeight / 2;
                if (prev) {
                    const r = prev.getBoundingClientRect();
                    if (mid < r.top + r.height / 2) list.insertBefore(item, prev);
                }
                if (next) {
                    const r = next.getBoundingClientRect();
                    if (mid > r.top + r.height / 2) list.insertBefore(next, item);
                }
                const natural = item.getBoundingClientRect().top;
                item.style.transform = `translateY(${top - natural}px) scale(1.02)`;
            };
            const up = () => {
                grip.removeEventListener('pointermove', move);
                grip.removeEventListener('pointerup', up);
                grip.removeEventListener('pointercancel', up);
                item.classList.remove('is-dragging');
                item.style.transform = '';
                const order = [...list.children].map((el) => Number(el.dataset.index));
                this.draft = order.map((i) => this.draft[i]);
                this.renderTurnOrderList();
            };
            grip.addEventListener('pointermove', move);
            grip.addEventListener('pointerup', up);
            grip.addEventListener('pointercancel', up);
        });

        // Keyboard reordering on the grip.
        list.addEventListener('keydown', (e) => {
            const grip = e.target.closest('.grip');
            if (!grip || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
            e.preventDefault();
            const index = Number(grip.closest('.roster-item').dataset.index);
            const to = index + (e.key === 'ArrowUp' ? -1 : 1);
            if (to < 0 || to >= this.draft.length) return;
            [this.draft[index], this.draft[to]] = [this.draft[to], this.draft[index]];
            this.renderTurnOrderList();
            list.children[to]?.querySelector('.grip')?.focus();
        });

        dialog.querySelector('form').addEventListener('submit', (e) => {
            if (e.submitter?.value === 'apply') this.applyTurnOrder();
        });
    }

    openTurnOrderModal() {
        this.draft = this.players.map((p) => ({ ...p }));
        this.renderTurnOrderList();
        $('turnOrderModal').showModal();
    }

    renderTurnOrderList() {
        const list = $('turnOrderList');
        const activeIndex = this.draft.findIndex((p) => p.isActive);
        const taken = this.draft.map((p) => p.customColor);
        const canRemove = this.draft.length > MIN_PLAYERS;

        list.innerHTML = this.draft.map((p, i) => {
            let pos = `${i + 1}${this.getOrdinalSuffix(i + 1)}`;
            if (p.isEliminated) pos = 'Out of time';
            else if (i === activeIndex) pos = this.isRunning ? 'Playing now' : 'Goes first';
            const color = escapeHtml(p.customColor);
            return `
                <li class="roster-item ${i === activeIndex ? 'is-current' : ''}" data-index="${i}" style="--pc:${color}">
                    <button type="button" class="grip" aria-label="Move ${escapeHtml(p.name)}. Use the arrow keys or drag."><svg aria-hidden="true"><use href="#i-grip"/></svg></button>
                    <button type="button" class="swatch-btn" aria-label="Colour for ${escapeHtml(p.name)}" aria-expanded="false"></button>
                    <div class="roster-main">
                        <input class="input name-input" type="text" value="${escapeHtml(p.name)}" maxlength="12" aria-label="Name for seat ${i + 1}" autocomplete="off">
                        <div class="roster-sub"><span class="pos">${escapeHtml(pos)}</span></div>
                    </div>
                    <div class="roster-bank" aria-label="Bank time">
                        <button type="button" class="btn-round" data-bank="-60" aria-label="One minute less for ${escapeHtml(p.name)}"><svg aria-hidden="true"><use href="#i-minus"/></svg></button>
                        <output>${formatClock(p.bankTime)}</output>
                        <button type="button" class="btn-round" data-bank="60" aria-label="One minute more for ${escapeHtml(p.name)}"><svg aria-hidden="true"><use href="#i-plus"/></svg></button>
                    </div>
                    <button type="button" class="btn-round roster-remove" ${canRemove ? '' : 'disabled'} aria-label="Remove ${escapeHtml(p.name)}"><svg aria-hidden="true"><use href="#i-close"/></svg></button>
                    <div class="palette" hidden>
                        ${PLAYER_COLORS.map((c) => `<button type="button" data-color="${c.hex}" style="--c:${c.hex}" aria-label="${c.name}" title="${c.name}" aria-pressed="${c.hex === p.customColor}" class="${c.hex !== p.customColor && taken.includes(c.hex) ? 'is-taken' : ''}"></button>`).join('')}
                    </div>
                </li>`;
        }).join('');

        $('currentPlayerCount').textContent = this.draft.length;
        $('addPlayer').disabled = this.draft.length >= MAX_PLAYERS;
    }

    getOrdinalSuffix(num) {
        const suffixes = ['th', 'st', 'nd', 'rd'];
        const v = num % 100;
        return suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0];
    }

    addPlayer() {
        if (this.draft.length >= MAX_PLAYERS) return;
        const id = Math.max(-1, ...this.draft.map((p) => p.id), ...this.players.map((p) => p.id)) + 1;
        const hex = this.firstFreeColor(this.draft.map((p) => p.customColor));
        this.draft.push(this.makePlayer(id, null, hex));
        this.renderTurnOrderList();
        const inputs = $('turnOrderList').querySelectorAll('.name-input');
        inputs[inputs.length - 1]?.focus();
        inputs[inputs.length - 1]?.select();
    }

    removePlayer(index) {
        if (this.draft.length <= MIN_PLAYERS) return;
        const [removed] = this.draft.splice(index, 1);
        if (removed?.isActive) {
            const next = this.draft.findIndex((p, i) => i >= index && !p.isEliminated);
            const pick = next !== -1 ? next : this.draft.findIndex((p) => !p.isEliminated);
            if (pick !== -1) this.draft[pick].isActive = true;
        }
        this.renderTurnOrderList();
    }

    applyTurnOrder() {
        const list = $('turnOrderList');
        list.querySelectorAll('.name-input').forEach((input, i) => {
            this.draft[i].name = input.value.trim().slice(0, 12) || colorByHex(this.draft[i].customColor)?.name || `Player ${i + 1}`;
        });

        // Ids stay stable so a game in progress keeps its statistics.
        const wasActiveId = this.players[this.currentPlayerIndex]?.id;
        this.players = this.draft.map((p) => ({ ...p }));
        if (!this.players.some((p) => p.isActive && !p.isEliminated)) {
            const first = this.players.findIndex((p) => !p.isEliminated);
            if (first !== -1) this.players[first].isActive = true;
        }
        this.currentPlayerIndex = Math.max(0, this.players.findIndex((p) => p.isActive));
        if (this.players[this.currentPlayerIndex].id !== wasActiveId) this.turnElapsed = 0;
        this.settings.playerCount = this.players.length;
        this.undoSnapshot = null;

        if (this.currentGame.startTime) {
            this.players.forEach((p) => {
                const gp = this.currentGame.players.find((g) => g.id === p.id);
                if (gp) {
                    gp.name = p.name;
                    gp.color = p.customColor;
                } else {
                    this.currentGame.players.push(this.gamePlayerFor(p));
                }
            });
        }

        if (this.players.filter((p) => !p.isEliminated).length <= 1 && this.isRunning) this.endGame();

        this.renderPlayers();
        this.updateDisplay();
        this.persistSetup();
    }

    /* ── Board rendering ────────────────────────────────────────────────── */

    renderPlayers() {
        const container = $('playersContainer');
        container.innerHTML = this.players.map((p, i) => `
            <div class="player" data-index="${i}" style="--pc:${escapeHtml(p.customColor)};--on-pc:${readableOn(p.customColor)};--i:${i}">
                <div class="player-inner">
                    <div class="player-head">
                        <span class="seat" aria-hidden="true">${i + 1}</span>
                        <span class="player-name">${escapeHtml(p.name)}</span>
                        <span class="chip"></span>
                    </div>
                    <div>
                        <span class="clock-label">Bank</span>
                        <div class="player-clock">00:00</div>
                    </div>
                    <div class="turn-meter">
                        <div class="turn-track"><div class="turn-fill"></div></div>
                        <span class="turn-text"></span>
                    </div>
                    <div class="player-hint"></div>
                </div>
            </div>`).join('');

        this.tiles = [...container.children].map((el) => ({
            el,
            chip: el.querySelector('.chip'),
            label: el.querySelector('.clock-label'),
            clock: el.querySelector('.player-clock'),
            fill: el.querySelector('.turn-fill'),
            turnText: el.querySelector('.turn-text'),
            hint: el.querySelector('.player-hint')
        }));
        this.layoutPlayers();
        this.updatePlayers();
    }

    observeLayout() {
        const container = $('playersContainer');
        if ('ResizeObserver' in window) {
            this.layoutObserver = new ResizeObserver(() => this.layoutPlayers());
            this.layoutObserver.observe(container);
        } else {
            window.addEventListener('resize', () => this.layoutPlayers());
        }
    }

    // Pick the column count that gives the most comfortable tiles for the
    // space available, so 2 to 12 players all fit without scrolling where
    // the screen allows it.
    layoutPlayers() {
        const container = $('playersContainer');
        const n = this.players.length;
        // Measure the space inside the container's padding, so the rows fill
        // it exactly and no scroll bar appears.
        const style = getComputedStyle(container);
        const padX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
        const padY = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0);
        const W = (container.clientWidth || window.innerWidth) - padX;
        const H = (container.clientHeight || window.innerHeight * 0.8) - padY;
        const baseGap = window.innerWidth <= 640 ? 8 : 12;
        const table = this.prefs.tableMode;

        let best = { cols: 1, score: Infinity };
        for (let cols = 1; cols <= Math.min(n, 6); cols++) {
            const rows = Math.ceil(n / cols);
            // Two players stacked leave a wider gap for the controls.
            const gap = n === 2 && cols === 1 ? 72 : baseGap;
            const tileW = (W - gap * (cols - 1)) / cols;
            const tileH = (H - gap * (rows - 1)) / rows;
            let score = Math.abs(Math.log((tileW / Math.max(tileH, 1)) / 1.6));
            score += (cols * rows - n) * 0.25;
            if (tileH < 120) score += (120 - tileH) / 30;
            if (tileW < 170) score += (170 - tileW) / 30;
            if (table && rows < 2) score += 3;
            if (table && rows === 2) score -= 0.4;
            if (score < best.score) best = { cols, rows, tileW, tileH, gap, score };
        }

        const { cols, rows } = best;
        const tileH = Math.max(120, best.tileH);
        const tileW = best.tileW;
        const duel = n === 2;
        container.style.setProperty('--cols', cols);
        container.style.setProperty('--gap', `${best.gap}px`);
        // Round down so sub-pixel sizes can't push the last row out of view.
        container.style.setProperty('--row-min', `${Math.floor(Math.max(120, Math.min(tileH, 1000))) - 1}px`);
        // As big as the tile allows: fit the widest clock text across the
        // tile, and leave room for the name and the line underneath.
        const chars = this.settings.bankTimeMinutes >= 60 ? 7 : 5;
        const fitWidth = (tileW - 40) / (chars * 0.62);
        const clock = clamp(Math.min(fitWidth, tileH * (duel ? 0.42 : 0.34)), 30, duel ? 220 : 128);
        container.style.setProperty('--clock-size', `${Math.round(clock)}px`);
        container.classList.toggle('is-compact', tileH < 175 || tileW < 230);
        container.classList.toggle('is-duel', duel);
        document.body.classList.toggle('duel-stack', duel && cols === 1);

        // Table mode: the far half of the board faces the other side of the
        // table. With two rows, seats run left to right along the near row and
        // then back right to left along the far row, so turns go around the
        // table the way people are sitting.
        const flipRows = table ? Math.floor(rows / 2) : 0;
        this.tiles.forEach((tile, i) => {
            let row = Math.floor(i / cols);
            let col = i % cols;
            if (table && rows === 2) {
                const near = Math.ceil(n / 2);
                if (i < near) { row = 1; col = i; }
                else { row = 0; col = cols - 1 - (i - near); }
                tile.el.style.gridRow = String(row + 1);
                tile.el.style.gridColumn = String(col + 1);
            } else {
                tile.el.style.gridRow = '';
                tile.el.style.gridColumn = '';
            }
            tile.el.classList.toggle('is-flipped', row < flipRows);
        });
    }

    updateDisplay() {
        const s = this.settings;
        const started = this.isRunning || this.isFinished;
        document.body.classList.toggle('is-playing', this.isRunning && !this.isFinished);

        // Controls: setup before the first turn, a small bar while playing.
        $('hudSetup').hidden = started;
        $('hudPlay').hidden = !this.isRunning || this.isFinished;
        $('hudDone').hidden = !this.isFinished;
        $('hudMeta').textContent = [
            `${this.players.length} players`,
            `${s.bankTimeMinutes} min each`,
            s.enableTurnTime ? `${s.turnTimeSeconds % 60 === 0 ? `${s.turnTimeSeconds / 60} min` : `${s.turnTimeSeconds}s`} a turn` : 'no turn limit',
            this.hasTeamBank ? `${s.teamBankMinutes} min team bank` : null
        ].filter(Boolean).join(' · ');

        const pause = $('pauseBtn');
        const paused = this.isRunning && this.isPaused;
        pause.innerHTML = `<svg aria-hidden="true"><use href="#${paused ? 'i-play' : 'i-pause'}"/></svg>`;
        pause.setAttribute('aria-label', paused ? 'Resume' : 'Pause');
        pause.title = paused ? 'Resume (P)' : 'Pause (P)';
        pause.classList.toggle('is-paused', paused);

        // Team bank: only there when the game has one, and only while it
        // has time left or is running.
        const team = $('teamBankBtn');
        team.hidden = !this.hasTeamBank || (this.teamBankTime <= 0 && !this.isUsingTeamBank);
        $('teamBankTime').textContent = formatClock(this.teamBankTime);
        team.classList.toggle('is-live', this.isUsingTeamBank);
        team.setAttribute('aria-label', this.isUsingTeamBank
            ? `Stop team bank, ${formatClock(this.teamBankTime)} left`
            : `Use team bank, ${formatClock(this.teamBankTime)} left`);

        // Menu
        $('gameClock').textContent = formatClock(this.gameElapsed).replace(/^0(\d:)/, '$1');
        $('turnCounter').textContent = this.currentGame.statistics.totalTurns + (this.isFinished ? 0 : 1);
        $('menuTeam').hidden = !this.hasTeamBank;
        $('menuTeamTime').textContent = formatClock(this.teamBankTime);
        $('undoBtn').disabled = !this.undoSnapshot || this.isFinished || this.isUsingTeamBank;
        $('finishBtn').disabled = this.isFinished || !this.currentGame.startTime;
        $('extraTimeBtn').disabled = this.isFinished;

        this.updatePlayers();
    }

    updatePlayers() {
        if (this.tiles.length !== this.players.length) return;
        const container = $('playersContainer');
        container.classList.toggle('is-paused', this.isRunning && this.isPaused);
        container.classList.toggle('is-team', this.isUsingTeamBank);

        const nextIndex = this.getNextPlayerIndex();
        const turnLimit = this.settings.turnTimeSeconds;
        const fullBank = this.settings.bankTimeMinutes * 60;

        this.players.forEach((p, i) => {
            const tile = this.tiles[i];
            if (!tile) return;
            const active = p.isActive && !p.isEliminated;
            const isNext = !active && !p.isEliminated && i === nextIndex && !this.isFinished;
            const overtime = active && p.turnTime === 0;
            const canPick = !this.isRunning && !active && !p.isEliminated;

            const cls = tile.el.classList;
            cls.toggle('is-active', active);
            cls.toggle('is-running', active && this.isTicking && !this.isUsingTeamBank);
            cls.toggle('is-next', isNext);
            cls.toggle('is-out', p.isEliminated);
            cls.toggle('is-overtime', overtime);
            cls.toggle('is-low', !p.isEliminated && p.bankTime <= 60);
            cls.toggle('is-critical', !p.isEliminated && p.bankTime <= 15);
            cls.toggle('can-pick', canPick);

            // With a per-turn limit, the turn clock is the big number and the
            // bank sits underneath. Once turn time runs out the bank is what's
            // draining, so it takes the big number back.
            const turnMode = this.settings.enableTurnTime && p.turnTime !== null && !p.isEliminated;
            const turnFirst = turnMode && !overtime;
            cls.toggle('is-turn-first', turnFirst);
            cls.toggle('is-turn-low', turnFirst && active && this.isRunning && p.turnTime > 0 && p.turnTime <= 5);

            let label, big, fill, text;
            if (turnFirst) {
                label = 'Turn';
                big = formatClock(p.turnTime);
                fill = p.turnTime / turnLimit;
                text = `Bank ${formatClock(p.bankTime)}`;
            } else if (turnMode) {
                label = 'Bank';
                big = formatClock(p.bankTime);
                fill = 0;
                text = `Over +${formatClock(Math.max(0, this.turnElapsed - turnLimit))}`;
            } else {
                // No turn limit, like a chess clock: just the bank, plus how
                // long the current turn has taken.
                label = 'Bank';
                big = formatClock(p.bankTime);
                fill = 0;
                text = active && this.isRunning && !this.isFinished ? `This turn ${formatClock(this.turnElapsed)}` : '';
            }
            cls.toggle('no-limit', !turnMode);
            if (tile.label.textContent !== label) tile.label.textContent = label;
            tile.clock.textContent = big;
            tile.fill.style.transform = `scaleX(${clamp(fill, 0, 1)})`;
            tile.turnText.textContent = text;

            // Keep words on the tiles to a minimum. The lit tile already says
            // whose turn it is, and the tap hint goes once everyone has had a turn.
            const firstRound = this.currentGame.statistics.totalTurns < this.players.length;
            let chip = '', hint = '';
            if (p.isEliminated) {
                chip = 'Out of time';
            } else if (active) {
                if (this.isFinished) { chip = 'Last turn'; }
                else if (!this.isRunning) { chip = 'Goes first'; hint = 'Tap to start'; }
                else if (this.isUsingTeamBank) { chip = 'On hold'; hint = 'Team bank running'; }
                else if (this.isPaused) { chip = 'Paused'; hint = 'Tap to resume'; }
                else if (firstRound) { hint = 'Tap when your turn is done'; }
            } else if (canPick) {
                hint = 'Tap to go first';
            } else if (isNext && this.players.length > 2) {
                chip = 'Next';
            }
            if (tile.chip.textContent !== chip) tile.chip.textContent = chip;
            if (tile.hint.textContent !== hint) tile.hint.textContent = hint;

            const canJump = this.isRunning && !this.isFinished && !active && !p.isEliminated;
            cls.toggle('can-jump', canJump);
            tile.el.setAttribute('role', active || canPick || canJump ? 'button' : 'group');
            tile.el.tabIndex = active || canPick ? 0 : -1;
            tile.el.setAttribute('aria-label', `${p.name}, ${turnFirst ? `${formatClock(p.turnTime)} of turn time, ` : ''}${formatClock(p.bankTime)} in the bank${chip ? `, ${chip}` : ''}${hint ? `. ${hint}` : ''}`);
        });
    }

    /* ── Game tracking ──────────────────────────────────────────────────── */

    gamePlayerFor(player) {
        return {
            id: player.id,
            name: player.name,
            color: player.customColor,
            initialBankTime: player.bankTime,
            currentBankTime: player.bankTime,
            turnsPlayed: 0,
            totalTurnTime: 0,
            averageTurnTime: 0,
            longestTurn: 0,
            shortestTurn: Number.MAX_SAFE_INTEGER,
            totalTimeUsed: 0
        };
    }

    startGameTracking() {
        this.currentGame = this.blankGame();
        this.currentGame.startTime = new Date();
        this.currentGame.players = this.players.map((p) => this.gamePlayerFor(p));
    }

    recordTurn(playerId, turnDuration) {
        const player = this.players.find((p) => p.id === playerId);
        const gamePlayer = this.currentGame.players.find((p) => p.id === playerId);
        const stats = this.currentGame.statistics;

        this.currentGame.turns.push({
            playerId,
            playerName: player?.name || `Player ${playerId + 1}`,
            duration: turnDuration,
            timestamp: new Date(),
            bankTimeRemaining: player?.bankTime || 0,
            bankTimeUsed: (gamePlayer?.initialBankTime || 0) - (player?.bankTime || 0),
            turnNumber: stats.totalTurns + 1
        });

        if (gamePlayer) {
            gamePlayer.turnsPlayed++;
            gamePlayer.totalTurnTime += turnDuration;
            gamePlayer.averageTurnTime = gamePlayer.totalTurnTime / gamePlayer.turnsPlayed;
            gamePlayer.longestTurn = Math.max(gamePlayer.longestTurn, turnDuration);
            gamePlayer.shortestTurn = Math.min(gamePlayer.shortestTurn, turnDuration);
            gamePlayer.currentBankTime = player?.bankTime || 0;
            gamePlayer.totalTimeUsed = Math.max(0, gamePlayer.initialBankTime - gamePlayer.currentBankTime);
            const turns = this.currentGame.turns.filter((t) => t.playerId === playerId);
            const mean = gamePlayer.averageTurnTime;
            gamePlayer.turnConsistency = Math.sqrt(turns.reduce((sum, t) => sum + (t.duration - mean) ** 2, 0) / turns.length);
        }

        stats.totalTurns++;
        stats.longestTurn = Math.max(stats.longestTurn, turnDuration);
        stats.shortestTurn = Math.min(stats.shortestTurn, turnDuration);
        stats.averageTurnTime = this.currentGame.turns.reduce((sum, t) => sum + t.duration, 0) / stats.totalTurns;
        stats.totalGameTime = this.gameElapsed;
    }

    saveGameToHistory() {
        this.gameHistory.push(JSON.parse(JSON.stringify(this.currentGame)));
        this.saveGameHistory();
    }

    loadGameHistory() {
        const saved = storage.get(STORAGE_KEYS.history, []);
        return Array.isArray(saved) ? saved : [];
    }

    saveGameHistory() {
        storage.set(STORAGE_KEYS.history, this.gameHistory);
    }

    async clearHistory() {
        if (!this.gameHistory.length) {
            this.toast('There are no saved games yet.');
            return;
        }
        const ok = await this.confirm('Clear all statistics?', `This deletes ${this.gameHistory.length} saved ${this.gameHistory.length === 1 ? 'game' : 'games'} from this device. It can't be undone.`, 'Clear history');
        if (!ok) return;
        this.gameHistory = [];
        this.saveGameHistory();
        this.selectedGame = null;
        this.loadStatisticsData();
        this.toast('Statistics cleared.');
    }

    /* ── Statistics view ────────────────────────────────────────────────── */

    showStatisticsPage(selectIndex) {
        if (typeof selectIndex === 'number') this.selectedGame = selectIndex;
        $('statsPage').hidden = false;
        document.body.style.overflow = 'hidden';
        this.updateFilters();
        this.loadStatisticsData();
        $('backToGameBtn').focus();
    }

    hideStatisticsPage() {
        $('statsPage').hidden = true;
        document.body.style.overflow = '';
    }

    gameDuration(game) {
        if (game.statistics?.totalGameTime && game.endTime) return game.statistics.totalGameTime;
        if (game.startTime && game.endTime) return (new Date(game.endTime) - new Date(game.startTime)) / 1000;
        if (game === this.currentGame) return this.gameElapsed;
        return 0;
    }

    updateFilters() {
        const gameFilter = $('gameFilter');
        const playerFilter = $('playerFilter');
        const gameValue = gameFilter.value;
        const playerValue = playerFilter.value;
        const titles = [...new Set(this.gameHistory.map((g) => g.title).filter(Boolean))].sort();
        const names = [...new Set(this.gameHistory.flatMap((g) => (g.players || []).map((p) => p.name)).filter(Boolean))].sort();
        gameFilter.innerHTML = '<option value="all">All games</option>' + titles.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
        playerFilter.innerHTML = '<option value="all">All players</option>' + names.map((n) => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('');
        gameFilter.value = titles.includes(gameValue) ? gameValue : 'all';
        playerFilter.value = names.includes(playerValue) ? playerValue : 'all';
    }

    filteredGames() {
        const title = $('gameFilter').value;
        const player = $('playerFilter').value;
        return this.gameHistory
            .map((game, index) => ({ game, index }))
            .filter(({ game }) => (title === 'all' || game.title === title)
                && (player === 'all' || (game.players || []).some((p) => p.name === player)));
    }

    loadStatisticsData() {
        const player = $('playerFilter').value;
        const games = this.filteredGames();

        // Overview
        let playTime = 0, turns = 0, turnTime = 0, longest = 0;
        games.forEach(({ game }) => {
            playTime += this.gameDuration(game);
            const list = (game.turns || []).filter((t) => player === 'all' || t.playerName === player);
            if (list.length) {
                turns += list.length;
                turnTime += list.reduce((s, t) => s + (t.duration || 0), 0);
                longest = Math.max(longest, ...list.map((t) => t.duration || 0));
            } else if (player === 'all') {
                turns += game.statistics?.totalTurns || 0;
                turnTime += (game.statistics?.totalTurns || 0) * (game.statistics?.averageTurnTime || 0);
                longest = Math.max(longest, game.statistics?.longestTurn || 0);
            }
        });
        $('totalGames').textContent = games.length;
        $('totalPlayTime').textContent = playTime >= 3600 ? `${(playTime / 3600).toFixed(1)}h` : `${Math.round(playTime / 60)}m`;
        $('avgTurnTime').textContent = formatShort(turns ? turnTime / turns : 0);
        $('longestTurn').textContent = formatShort(longest);

        // Game list, newest first, with the live game on top when it has turns.
        const live = this.currentGame.turns.length && !this.isFinished;
        const entries = games.slice().reverse();
        if (this.selectedGame === null || !entries.some((e) => e.index === this.selectedGame)) {
            this.selectedGame = live ? 'live' : (entries[0]?.index ?? null);
        }

        const item = (game, key, label) => {
            const minutes = Math.round(this.gameDuration(game) / 60);
            const date = game.startTime ? new Date(game.startTime).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
            const dots = (game.players || []).map((p) => `<i style="background:${escapeHtml(p.color || '#888')}"></i>`).join('');
            return `<button type="button" class="history-item ${this.selectedGame === key ? 'is-selected' : ''}" data-key="${key}">
                <div class="h-name">${escapeHtml(game.title || 'Untitled game')}</div>
                <div class="h-meta">${escapeHtml(label || date)} · ${minutes} min · ${(game.players || []).length} players</div>
                <div class="h-dots">${dots}</div>
            </button>`;
        };

        const listEl = $('gameHistoryList');
        listEl.innerHTML = (live ? item(this.currentGame, 'live', 'In progress') : '')
            + entries.map(({ game, index }) => item(game, index)).join('')
            || '<div class="empty">No games yet. Finish a game and it shows up here.</div>';
        listEl.querySelectorAll('.history-item').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.selectedGame = btn.dataset.key === 'live' ? 'live' : Number(btn.dataset.key);
                this.loadStatisticsData();
            });
        });

        const game = this.selectedGame === 'live' ? this.currentGame : this.gameHistory[this.selectedGame];
        this.renderGameDetail(game, player);
    }

    renderGameDetail(game, playerFilter) {
        const chart = $('turnDurationChart');
        if (!game) {
            $('detailTitle').textContent = 'Turn by turn';
            $('detailMeta').textContent = '';
            chart.innerHTML = '<div class="empty" style="width:100%">Nothing to show yet.</div>';
            $('turnLegend').innerHTML = '';
            $('playerTimeData').innerHTML = '';
            $('avgTurnData').innerHTML = '';
            return;
        }

        const players = game.players || [];
        const colorOf = (id, name) => (players.find((p) => p.id === id) || players.find((p) => p.name === name))?.color || '#888';
        const minutes = Math.round(this.gameDuration(game) / 60);
        const date = game.startTime ? new Date(game.startTime).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';
        $('detailTitle').textContent = game.title || 'Untitled game';
        $('detailMeta').textContent = `${date} · ${minutes} min · ${game.statistics?.totalTurns || 0} turns · ${formatShort(game.statistics?.averageTurnTime || 0)} average`;

        // Turn-by-turn bars, coloured by player.
        const turns = game.turns || [];
        if (!turns.length) {
            chart.innerHTML = '<div class="empty" style="width:100%">No turns recorded in this game.</div>';
        } else {
            const max = Math.max(...turns.map((t) => t.duration || 0), 1);
            const axis = [1, 0.5].map((f) => `<div class="axis" style="bottom:${f * 100}%"><span>${formatShort(max * f)}</span></div>`).join('');
            chart.innerHTML = axis + turns.map((t, i) => {
                const dim = playerFilter !== 'all' && t.playerName !== playerFilter;
                return `<div class="bar" style="height:${Math.max(2, (t.duration / max) * 100)}%;--c:${escapeHtml(colorOf(t.playerId, t.playerName))};animation-delay:${Math.min(i * 8, 600)}ms;${dim ? 'opacity:.18' : ''}" title="Turn ${i + 1}: ${escapeHtml(t.playerName)}, ${formatShort(t.duration)}"></div>`;
            }).join('');
        }
        $('turnLegend').innerHTML = players.map((p) => `<span><i style="background:${escapeHtml(p.color || '#888')}"></i>${escapeHtml(p.name)}</span>`).join('');

        const used = players.map((p) => p.totalTimeUsed || 0);
        const maxUsed = Math.max(1, ...used);
        $('playerTimeData').innerHTML = players.map((p) => this.barRow(p.name, formatShort(p.totalTimeUsed || 0), (p.totalTimeUsed || 0) / maxUsed, p.color, playerFilter)).join('')
            || '<div class="empty">No player data.</div>';

        const maxAvg = Math.max(1, ...players.map((p) => p.averageTurnTime || 0));
        $('avgTurnData').innerHTML = players.map((p) => this.barRow(p.name, `${formatShort(p.averageTurnTime || 0)} · ${p.turnsPlayed || 0} turns`, (p.averageTurnTime || 0) / maxAvg, p.color, playerFilter)).join('')
            || '<div class="empty">No player data.</div>';
    }

    barRow(name, value, fraction, color, filter = 'all') {
        const dim = filter !== 'all' && name !== filter;
        return `<div style="${dim ? 'opacity:.4' : ''}">
            <div class="bar-row-label"><span>${escapeHtml(name)}</span><b>${escapeHtml(value)}</b></div>
            <div class="bar-track"><div class="bar-fill" style="width:${clamp(fraction, 0, 1) * 100}%;--c:${escapeHtml(color || '#ff6b4a')}"></div></div>
        </div>`;
    }

    /* ── Dialog and toast helpers ───────────────────────────────────────── */

    confirm(title, text, okLabel = 'Confirm') {
        const dialog = $('confirmModal');
        $('confirmTitle').textContent = title;
        $('confirmText').textContent = text;
        $('confirmOk').textContent = okLabel;
        dialog.returnValue = '';
        dialog.showModal();
        return new Promise((resolve) => {
            dialog.addEventListener('close', () => resolve(dialog.returnValue === 'ok'), { once: true });
        });
    }

    toast(message) {
        const el = $('toast');
        el.textContent = message;
        el.classList.add('is-visible');
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2800);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.gameTimer = new BoardGameTimer();
});
