/* =============================================
   CEO INBOX — CORE GAME ENGINE
   ============================================= */

const Game = (() => {
    const TOTAL_TIME = 300;
    const STARTING_STATE = { teamTrust: 70, businessHealth: 60, ceoStress: 30 };

    const ACTION_EFFECTS = {
        handle: { immediate: { ceoStress: +10, businessHealth: +5, teamTrust: +2 }, delayed: { businessHealth: +10, delay: [15, 30] } },
        delegate: { immediate: { ceoStress: -5, teamTrust: -3 }, delayed: { teamTrust: -5, delay: [20, 40] } },
        defer: { immediate: { ceoStress: -3 }, delayed: { businessHealth: -10, delay: [30, 60] } },
        ignore: { immediate: { ceoStress: -8 }, delayed: { teamTrust: -10, businessHealth: -7, delay: [15, 45] } }
    };

    const URGENCY_MULTIPLIER = { high: 1.5, medium: 1.0, low: 0.7 };

    let state, running = false, paused = false, animFrameId = null, lastTimestamp = 0;
    let messageTimerId = null;
    let incomingToastTimers = [];

    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    // ---- Init ----
    function init() {
        $('#btn-start').addEventListener('click', startGame);
        $('#btn-restart').addEventListener('click', () => showScreen('start'));
        $$('.action-btn').forEach(btn => {
            btn.addEventListener('click', () => handleAction(btn.dataset.action));
        });

        // Game controls
        $('#btn-pause').addEventListener('click', pauseGame);
        $('#btn-stop').addEventListener('click', showStopConfirm);
        $('#btn-shorten').addEventListener('click', shortenTime);

        // Pause overlay
        $('#btn-resume').addEventListener('click', resumeGame);
        $('#btn-pause-stop').addEventListener('click', () => { hideOverlay('pause'); showStopConfirm(); });

        // Stop overlay
        $('#btn-confirm-stop').addEventListener('click', confirmStop);
        $('#btn-keep-playing').addEventListener('click', () => { hideOverlay('stop'); resumeGame(); });

        document.addEventListener('keydown', (e) => {
            // Escape to pause/resume
            if (e.key === 'Escape' && running) {
                e.preventDefault();
                if (paused) resumeGame(); else pauseGame();
                return;
            }
            if (!running || paused) return;
            const keyMap = { '1': 'handle', '2': 'delegate', '3': 'defer', '4': 'ignore' };
            if (keyMap[e.key]) { e.preventDefault(); handleAction(keyMap[e.key]); }
        });
    }

    function showScreen(name) {
        $$('.screen').forEach(s => s.classList.remove('active'));
        $(`#screen-${name}`).classList.add('active');
    }

    // ---- Start ----
    function startGame() {
        state = {
            ...structuredClone(STARTING_STATE),
            timeRemaining: TOTAL_TIME,
            elapsedSeconds: 0,
            decisions: [],
            actionCounts: { handle: 0, delegate: 0, defer: 0, ignore: 0 },
            delayedEffects: [],
            totalMessages: 0,
            currentMessage: null,
            phase: 'calm',
            pendingMessages: [] // queue of unactioned messages arriving in the list
        };

        MessageEngine.reset();
        document.body.dataset.phase = 'calm';
        showScreen('game');
        updateMetersUI();
        updateTimerUI();
        $('#inbox-list').innerHTML = '';
        $('#inbox-count').textContent = '0';
        $('#detail-empty').style.display = 'flex';
        $('#detail-active').style.display = 'none';

        // Show first message immediately
        deliverNewMessage();

        // Start game loop
        running = true;
        lastTimestamp = performance.now();
        animFrameId = requestAnimationFrame(gameLoop);

        // Start message delivery timer
        scheduleNextDelivery();
    }

    // ---- Game Loop (timer + delayed effects only) ----
    function gameLoop(timestamp) {
        if (!running || paused) return;
        const dt = (timestamp - lastTimestamp) / 1000;
        lastTimestamp = timestamp;

        state.timeRemaining = Math.max(0, state.timeRemaining - dt);
        state.elapsedSeconds = TOTAL_TIME - state.timeRemaining;

        updatePhase();
        updateTimerUI();
        processDelayedEffects();

        if (state.timeRemaining <= 0) { endGame(); return; }
        animFrameId = requestAnimationFrame(gameLoop);
    }

    // ---- Pause / Resume / Stop ----
    function pauseGame() {
        if (!running || paused) return;
        paused = true;
        clearTimeout(messageTimerId);
        incomingToastTimers.forEach(t => clearTimeout(t));
        showOverlay('pause');
    }

    function resumeGame() {
        if (!running || !paused) return;
        paused = false;
        hideOverlay('pause');
        hideOverlay('stop');
        lastTimestamp = performance.now();
        animFrameId = requestAnimationFrame(gameLoop);
        scheduleNextDelivery();
    }

    function showStopConfirm() {
        if (!running) return;
        if (!paused) pauseGame();
        hideOverlay('pause');
        showOverlay('stop');
    }

    function confirmStop() {
        hideOverlay('stop');
        paused = false;
        endGame();
    }

    function showOverlay(name) {
        $(`#overlay-${name}`).style.display = 'flex';
    }

    function hideOverlay(name) {
        $(`#overlay-${name}`).style.display = 'none';
    }

    // ---- Shorten Time (skip to last 45 seconds) ----
    function shortenTime() {
        if (!running) return;
        if (state.timeRemaining <= 45) return; // already in the last 45 seconds
        state.timeRemaining = 45;
        state.elapsedSeconds = TOTAL_TIME - 45;
        updateTimerUI();
        updatePhase();
        // Hide the button since it's been used
        $('#btn-shorten').style.display = 'none';
    }

    // ---- Phase ----
    function updatePhase() {
        let p;
        if (state.elapsedSeconds < 60) p = 'calm';
        else if (state.elapsedSeconds < 180) p = 'neutral';
        else p = 'urgent';
        if (p !== state.phase) { state.phase = p; document.body.dataset.phase = p; }
    }

    // ---- Timer UI ----
    function updateTimerUI() {
        const mins = Math.floor(state.timeRemaining / 60);
        const secs = Math.floor(state.timeRemaining % 60);
        const el = $('#timer');
        el.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
        el.classList.remove('timer-warning', 'timer-critical');
        if (state.timeRemaining <= 60) el.classList.add('timer-critical');
        else if (state.timeRemaining <= 120) el.classList.add('timer-warning');
    }

    // ---- Message Delivery ----
    // Messages arrive on a timer and stack in the inbox list.
    // The FIRST unactioned message is always shown in the detail pane.
    // Player takes action → item gets tagged → next unactioned message is shown.
    // NO auto-ignore. If player doesn't act, the message stays and new ones pile up.

    function scheduleNextDelivery() {
        clearTimeout(messageTimerId);
        const progress = state.elapsedSeconds / TOTAL_TIME;
        const interval = 8000 - progress * 6500; // 8s → 1.5s
        const jitter = (Math.random() - 0.5) * 1500;
        const delay = Math.max(1500, interval + jitter);

        messageTimerId = setTimeout(() => {
            if (!running) return;
            deliverNewMessage();
            scheduleNextDelivery();
        }, delay);
    }

    function deliverNewMessage() {
        const msg = MessageEngine.generateMessage({
            actionCounts: state.actionCounts,
            elapsedSeconds: state.elapsedSeconds,
            totalMessages: state.totalMessages
        });
        state.totalMessages++;
        msg.id = state.totalMessages;
        msg.arrivedAt = state.elapsedSeconds;

        // Add to pending queue
        state.pendingMessages.push(msg);

        // Add to inbox list UI (at the top, unread)
        addInboxListItem(msg);

        // Show toast
        showToast(msg);

        // Shake on urgent
        if (state.phase === 'urgent' && msg.urgency === 'high') {
            document.body.classList.add('shake');
            setTimeout(() => document.body.classList.remove('shake'), 300);
        }

        // If nothing is currently displayed in detail, show this one
        if (!state.currentMessage) {
            showMessageInDetail(msg);
        }

        updateInboxCount();

        // Extra stress toasts in later phases
        scheduleStressToasts();
    }

    function addInboxListItem(msg) {
        const list = $('#inbox-list');
        const row = document.createElement('div');
        row.className = 'inbox-item inbox-item-unread inbox-item-new';
        row.dataset.msgId = msg.id;
        row.innerHTML = `
      <span class="inbox-item-dot dot-unread"></span>
      <div class="inbox-item-content">
        <div class="inbox-item-top">
          <span class="inbox-item-sender">${msg.senderName || msg.sender}</span>
          <span class="inbox-item-time">${formatTime(msg.arrivedAt)}</span>
        </div>
        <div class="inbox-item-preview">${msg.subject || msg.text}</div>
      </div>
    `;
        // Make inbox row clickable — user can select any pending message
        row.addEventListener('click', () => {
            if (!running) return;
            // Only allow selecting pending (unactioned) messages
            const pendingMsg = state.pendingMessages.find(m => m.id === msg.id);
            if (pendingMsg) {
                showMessageInDetail(pendingMsg);
            }
        });
        list.prepend(row);

        // Remove animation class after it plays
        setTimeout(() => row.classList.remove('inbox-item-new'), 400);
    }

    function showMessageInDetail(msg) {
        state.currentMessage = msg;

        $('#detail-empty').style.display = 'none';
        const active = $('#detail-active');
        active.style.display = 'flex';

        $('#detail-sender').textContent = msg.sender;
        $('#detail-time').textContent = formatTime(msg.arrivedAt);
        $('#detail-subject').textContent = msg.subject || getSubject(msg);
        $('#detail-body').textContent = msg.text;

        // Re-trigger animation
        const dm = active.querySelector('.detail-message');
        dm.style.animation = 'none';
        dm.offsetHeight;
        dm.style.animation = '';

        // Highlight current in list
        $$('.inbox-item').forEach(el => el.classList.remove('inbox-item-current'));
        const row = $(`.inbox-item[data-msg-id="${msg.id}"]`);
        if (row) {
            row.classList.add('inbox-item-current');
            // Remove the blue dot on read (but keep bold until actioned)
            const dot = row.querySelector('.inbox-item-dot');
            if (dot && dot.classList.contains('dot-unread')) {
                dot.classList.remove('dot-unread');
                dot.classList.add('dot-read');
            }
        }
    }

    function getSubject(msg) {
        // Use subject field if available, otherwise truncate body
        if (msg.subject) return msg.subject;
        const text = msg.text;
        if (text.length <= 40) return text;
        return text.substring(0, 40) + '…';
    }

    function formatTime(elapsed) {
        if (elapsed < 10) return 'just now';
        if (elapsed < 60) return `${Math.floor(elapsed)}s ago`;
        return `${Math.floor(elapsed / 60)}m ago`;
    }

    function updateInboxCount() {
        const unread = state.pendingMessages.length;
        $('#inbox-count').textContent = unread;
    }

    // ---- Handle Action (INSTANT — no delay) ----
    function handleAction(action) {
        if (!running || paused || !state.currentMessage) return;

        const msg = state.currentMessage;
        const effects = ACTION_EFFECTS[action];
        const urgMult = URGENCY_MULTIPLIER[msg.urgency] || 1;

        // Apply immediate effects
        if (effects.immediate) {
            for (const [key, val] of Object.entries(effects.immediate)) {
                const delta = Math.round(val * urgMult);
                state[key] = clamp(state[key] + delta, 0, 100);
                flashMeter(key, delta);
            }
        }

        // Schedule delayed effects
        if (effects.delayed) {
            const [minD, maxD] = effects.delayed.delay;
            const delaySec = minD + Math.random() * (maxD - minD);
            const triggerAt = state.elapsedSeconds + delaySec;
            const delayedCopy = { ...effects.delayed };
            delete delayedCopy.delay;
            state.delayedEffects.push({ triggerAt, effects: delayedCopy, urgMult, action, messageText: msg.text });
        }

        // Record
        state.actionCounts[action]++;
        state.decisions.push({ message: msg, action, timestamp: state.elapsedSeconds });

        // Tag the inbox list item
        tagInboxItem(msg.id, action);

        // Remove from pending
        state.pendingMessages = state.pendingMessages.filter(m => m.id !== msg.id);

        // Flash button
        const btn = $(`.action-btn[data-action="${action}"]`);
        if (btn) { btn.classList.add('clicked'); setTimeout(() => btn.classList.remove('clicked'), 250); }

        // Update meters
        updateMetersUI();

        // INSTANTLY show next pending message (no delay!)
        state.currentMessage = null;
        if (state.pendingMessages.length > 0) {
            // Show the oldest pending message
            showMessageInDetail(state.pendingMessages[0]);
        } else {
            // No pending — show empty state until next delivery
            $('#detail-empty').style.display = 'flex';
            $('#detail-active').style.display = 'none';
            $$('.inbox-item').forEach(el => el.classList.remove('inbox-item-current'));
        }

        updateInboxCount();
    }

    function tagInboxItem(msgId, action) {
        const row = $(`.inbox-item[data-msg-id="${msgId}"]`);
        if (!row) return;

        // Replace unread dot with action dot
        const dot = row.querySelector('.inbox-item-dot');
        dot.className = `inbox-item-dot dot-${action}`;

        // Remove unread style
        row.classList.remove('inbox-item-unread', 'inbox-item-current');

        // Add action tag
        const existingTag = row.querySelector('.inbox-item-tag');
        if (existingTag) existingTag.remove();
        const tag = document.createElement('span');
        tag.className = `inbox-item-tag tag-${action}`;
        tag.textContent = action;
        row.appendChild(tag);
    }

    // ---- Toast ----
    function showToast(msg) {
        const container = $('#toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${msg.urgency === 'high' ? 'toast-urgent' : msg.urgency === 'medium' ? 'toast-medium' : ''}`;
        toast.innerHTML = `<div class="toast-sender">${msg.senderName || msg.sender}</div><div class="toast-body">${msg.subject || msg.text}</div>`;
        container.prepend(toast);
        setTimeout(() => { toast.classList.add('toast-exit'); setTimeout(() => toast.remove(), 300); }, 2500);
        const toasts = container.querySelectorAll('.toast');
        if (toasts.length > 4) for (let i = 4; i < toasts.length; i++) toasts[i].remove();
    }

    function scheduleStressToasts() {
        incomingToastTimers.forEach(t => clearTimeout(t));
        incomingToastTimers = [];
        if (state.phase === 'calm') return;
        const count = state.phase === 'urgent' ? 2 : 1;
        for (let i = 0; i < count; i++) {
            const delay = 800 + Math.random() * 2500;
            incomingToastTimers.push(setTimeout(() => {
                if (!running) return;
                const extra = MessageEngine.generateMessage({ actionCounts: state.actionCounts, elapsedSeconds: state.elapsedSeconds, totalMessages: state.totalMessages });
                showToast(extra);
            }, delay));
        }
    }

    // ---- Delayed Effects ----
    function processDelayedEffects() {
        const toFire = [];
        state.delayedEffects = state.delayedEffects.filter(eff => {
            if (state.elapsedSeconds >= eff.triggerAt) { toFire.push(eff); return false; }
            return true;
        });
        for (const eff of toFire) {
            let parts = [];
            for (const [key, val] of Object.entries(eff.effects)) {
                const delta = Math.round(val * eff.urgMult);
                state[key] = clamp(state[key] + delta, 0, 100);
                flashMeter(key, delta);
                const label = key === 'teamTrust' ? 'Trust' : key === 'businessHealth' ? 'Health' : 'Stress';
                parts.push(`${label} ${delta > 0 ? '+' : ''}${delta}`);
            }
            showEffectToast(parts.join(' · '));
            updateMetersUI();
        }
    }

    function showEffectToast(text) {
        const container = $('#effect-toast-container');
        const toast = document.createElement('div');
        toast.className = `effect-toast ${text.includes('-') ? 'effect-negative' : 'effect-positive'}`;
        toast.textContent = `⏰ ${text}`;
        container.appendChild(toast);
        setTimeout(() => { toast.classList.add('effect-exit'); setTimeout(() => toast.remove(), 300); }, 3000);
    }

    // ---- Meter UI ----
    function updateMetersUI() {
        setMeter('trust', state.teamTrust);
        setMeter('health', state.businessHealth);
        setMeter('stress', state.ceoStress);
    }
    function setMeter(name, value) {
        const fill = $(`#meter-${name}-fill`);
        const num = $(`#meter-${name}-value`);
        fill.style.width = `${value}%`;
        num.textContent = value;
        fill.classList.toggle('meter-critical', value <= 15 || value >= 90);
    }
    function flashMeter(key, delta) {
        const nameMap = { teamTrust: 'trust', businessHealth: 'health', ceoStress: 'stress' };
        const num = $(`#meter-${nameMap[key]}-value`);
        if (!num) return;
        num.classList.remove('flash-up', 'flash-down');
        void num.offsetHeight;
        num.classList.add(delta > 0 ? 'flash-up' : 'flash-down');
        setTimeout(() => num.classList.remove('flash-up', 'flash-down'), 400);
    }

    // ---- End Game ----
    function endGame() {
        running = false;
        cancelAnimationFrame(animFrameId);
        clearTimeout(messageTimerId);
        incomingToastTimers.forEach(t => clearTimeout(t));
        $('#toast-container').innerHTML = '';

        // Count unanswered messages as part of reflection
        const unanswered = state.pendingMessages.length;

        const profile = analyzeProfile(unanswered);
        showScreen('end');

        setTimeout(() => {
            $('#end-trust-fill').style.width = `${state.teamTrust}%`;
            $('#end-health-fill').style.width = `${state.businessHealth}%`;
            $('#end-stress-fill').style.width = `${state.ceoStress}%`;
        }, 100);

        $('#end-trust-value').textContent = state.teamTrust;
        $('#end-health-value').textContent = state.businessHealth;
        $('#end-stress-value').textContent = state.ceoStress;
        $('#end-profile-name').textContent = profile.title;
        $('#end-reflection-text').textContent = profile.reflection;
        $('#end-growth-text').textContent = profile.growth;
        $('#end-nextstep-text').textContent = profile.nextstep;

        const total = state.decisions.length;
        const allMessages = total + unanswered;
        const statsContainer = $('#end-stats-bars');
        statsContainer.innerHTML = '';
        const labels = {
            handle: '⚡ Handled', delegate: '👋 Delegated', defer: '⏳ Deferred', ignore: '🗑️ Ignored'
        };
        for (const [action, label] of Object.entries(labels)) {
            const count = state.actionCounts[action];
            const pct = allMessages > 0 ? Math.round((count / allMessages) * 100) : 0;
            const pill = document.createElement('div');
            pill.className = 'stat-pill';
            pill.innerHTML = `${label}: <span class="stat-count">${count}</span> (${pct}%)`;
            statsContainer.appendChild(pill);
        }
        // Add unread stat pill
        if (unanswered > 0) {
            const unreadPct = Math.round((unanswered / allMessages) * 100);
            const pill = document.createElement('div');
            pill.className = 'stat-pill';
            pill.innerHTML = `📬 Unread: <span class="stat-count">${unanswered}</span> (${unreadPct}%)`;
            pill.style.borderColor = '#d93025';
            pill.style.color = '#d93025';
            statsContainer.appendChild(pill);
        }

        const unansweredText = unanswered > 0 ? ` ${unanswered} messages were left unread.` : '';
        $('#end-messages-handled').textContent = `You responded to ${total} of ${allMessages} messages.${unansweredText}`;

        // Reset shorten button for next game
        $('#btn-shorten').style.display = '';
    }

    // ---- Profile Analysis ----
    function analyzeProfile(unanswered) {
        const c = state.actionCounts;
        const total = state.decisions.length || 1;
        const allMessages = total + unanswered;
        const pct = { handle: c.handle / total, delegate: c.delegate / total, defer: c.defer / total, ignore: c.ignore / total };
        const overwhelmedRatio = unanswered / allMessages;
        let t = state.teamTrust, b = state.businessHealth, s = state.ceoStress;

        // Apply overwhelmed penalty
        if (unanswered > 0) {
            const trustPenalty = Math.round(unanswered * 2);
            const healthPenalty = Math.round(unanswered * 1.5);
            t = clamp(t - trustPenalty, 0, 100);
            b = clamp(b - healthPenalty, 0, 100);
            state.teamTrust = t;
            state.businessHealth = b;
        }

        const overwhelmedNote = unanswered > 0
            ? ` ${unanswered} messages were left unread in your inbox — your team noticed.`
            : '';

        // Determine profile, reflection (honest), growth (constructive), nextstep (actionable)
        if (overwhelmedRatio > 0.4) {
            return {
                title: '"The Overwhelmed"',
                reflection: `${unanswered} of ${allMessages} messages sat unread when time ran out. You weren't making bad decisions — you weren't making enough decisions. Trust fell to ${t}, business to ${b}. The inbox won.`,
                growth: `You showed up and stayed in the chair. That takes grit. The decisions you did make weren't reckless — you just need a system to move faster. Speed is a learnable skill, not a personality trait.`,
                nextstep: `Practice the "2-second rule": for every message, give yourself 2 seconds to decide the category (Handle/Delegate/Defer/Ignore) based on gut instinct. Train your intuition by making faster, imperfect calls — perfection is the enemy of throughput.`
            };
        }
        if (pct.handle > 0.5 && s >= 80) {
            return {
                title: '"The Firefighter"',
                reflection: `You handled ${Math.round(pct.handle * 100)}% of everything yourself. Your stress hit ${s}. Burnout isn't a badge of honor — it's a warning sign.${overwhelmedNote}`,
                growth: `Your instinct to take ownership is powerful. People trust leaders who show up in crises. The challenge isn't your will — it's channeling it. You have the raw material of a great leader who just needs guardrails.`,
                nextstep: `Before handling the next crisis, ask yourself: "Am I the only person who can do this?" If the answer is no, delegate it — even if you could do it faster. Build your team's capability by giving them the fires you'd normally grab.`
            };
        }
        if (pct.handle > 0.5) {
            return {
                title: '"The Micromanager"',
                reflection: `You couldn't let go. ${Math.round(pct.handle * 100)}% of decisions went through you. The business may be fine today, but what happens when you're not in the room?${overwhelmedNote}`,
                growth: `Your attention to detail is a real asset — it means you care deeply about quality. The company was built on that care. Now the challenge is scaling it through others, not replacing it.`,
                nextstep: `Pick one decision this week that you would normally make yourself, and let someone else make it instead. Don't review it, don't check on it. Let them own it fully. Start small, build trust.`
            };
        }
        if (pct.delegate > 0.45) {
            return {
                title: '"The Delegator"',
                reflection: `You pushed ${Math.round(pct.delegate * 100)}% of decisions to others. Stress stayed at ${s}, but trust dropped to ${t}. Delegation isn't leadership if you're just offloading pressure.${overwhelmedNote}`,
                growth: `You understand that a CEO can't do everything — that's a mature insight many leaders never reach. Your ability to distribute work is a genuine strength. The next level is making delegation intentional, not reflexive.`,
                nextstep: `For each task you delegate this week, add one sentence of context: why it matters and what success looks like. The gap between "do this" and "here's why this matters" is the difference between offloading and empowering.`
            };
        }
        if (pct.defer > 0.35) {
            return {
                title: '"The Procrastinator"',
                reflection: `You deferred ${Math.round(pct.defer * 100)}% of decisions. Business health sits at ${b}. Indecision has a cost — and your company is paying it.${overwhelmedNote}`,
                growth: `You think before you act — that shows judgment. In a world of knee-jerk reactions, your instinct to pause and consider is valuable. The key is knowing when "enough information" has arrived and it's time to commit.`,
                nextstep: `Set a decision deadline for yourself: any decision that's been on your plate for more than 24 hours gets decided by end of day, even if imperfectly. A good decision now beats a perfect decision next week.`
            };
        }
        if (pct.ignore > 0.3) {
            return {
                title: '"The Ostrich"',
                reflection: `You ignored ${Math.round(pct.ignore * 100)}% of your inbox. Stress stayed low at ${s}, but trust eroded to ${t} and health fell to ${b}.${overwhelmedNote}`,
                growth: `You have a clear sense of what doesn't deserve your energy — that's actually rare. Most leaders waste time on noise. Your filter is strong; it just needs calibration so important signals don't get caught in it.`,
                nextstep: `Before ignoring a message, do a 5-second test: "If this blows up in a week, will I wish I'd responded?" If yes, at minimum delegate it. If no, ignore with confidence. Build a habit of conscious ignoring vs. avoidance.`
            };
        }
        if (overwhelmedRatio > 0.2) {
            return {
                title: '"The Bottleneck"',
                reflection: `You made reasonable decisions on what you touched, but ${unanswered} messages went unread. You became the bottleneck. Trust fell to ${t}, business to ${b}. A CEO who can't keep pace creates a slower company.`,
                growth: `Your decision quality was solid — the choices you made were thoughtful. That's the foundation. You just need to pair good judgment with better throughput, and that's a process problem, not a character flaw.`,
                nextstep: `Try batching: instead of reading each message deeply, scan all messages first, then sort by urgency. Handle the critical ones first, delegate the medium ones, and batch-process low-priority items at the end of the day.`
            };
        }
        if (t >= 65 && b >= 55 && s <= 60 && unanswered <= 2) {
            return {
                title: '"The Balanced Leader"',
                reflection: `Trust at ${t}, business at ${b}, stress at ${s}. You made trade-offs deliberately, not reactively. Few people find this balance under pressure.${overwhelmedNote}`,
                growth: `You demonstrated composure, judgment, and adaptability — the three hardest things to maintain simultaneously under pressure. This is the kind of leadership that scales.`,
                nextstep: `Your challenge is sustainability. Play again with the "Finale" button to see how you perform when the pace becomes truly relentless. Great leaders stress-test their own systems.`
            };
        }
        if (s >= 85) {
            return {
                title: '"The Martyr"',
                reflection: `Stress hit ${s}. You gave everything to the job. This pace is unsustainable.${overwhelmedNote}`,
                growth: `Your commitment is undeniable. You're willing to sacrifice for the mission — and people see that. The team respects your dedication even if they worry about you. That loyalty is earned, not given.`,
                nextstep: `Schedule one hour this week that is completely blocked — no meetings, no messages, no work. Protect it like you'd protect a meeting with your biggest investor. Rest is not weakness; it's strategy.`
            };
        }
        if (t <= 25) {
            return {
                title: '"The Lonely CEO"',
                reflection: `Trust collapsed to ${t}. Your team doesn't believe in you anymore. Leadership is a relationship, and this one is broken.${overwhelmedNote}`,
                growth: `The fact that you played this game shows self-awareness — and that's the first step to rebuilding trust. Trust is never permanently destroyed; it's rebuilt one interaction at a time.`,
                nextstep: `Have one honest conversation with someone on your team this week. Not about work — about how they're doing. Listen without solving. Trust rebuilds when people feel heard, not managed.`
            };
        }
        if (b <= 25) {
            return {
                title: '"The Dreamer"',
                reflection: `Business health dropped to ${b}. Vision without execution is a hobby.${overwhelmedNote}`,
                growth: `You clearly care about the people and the bigger picture — business metrics aren't your only lens. That empathy is increasingly rare in leadership and genuinely valuable.`,
                nextstep: `Pair every people-focused decision with a business question: "How does this help us survive and grow?" You don't have to choose between caring and performing — the best CEOs do both.`
            };
        }
        const topAction = Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
        return {
            title: '"The CEO"',
            reflection: `You leaned toward ${topAction === 'handle' ? 'handling things yourself' : topAction === 'delegate' ? 'delegation' : topAction === 'defer' ? 'deferring' : 'ignoring'}. Trust at ${t}, business at ${b}, stress at ${s}.${overwhelmedNote}`,
            growth: `You made it through the day. You didn't collapse under pressure, you didn't freeze, and you made calls — even when there were no good options. That resilience matters more than any single decision.`,
            nextstep: `Play again and try a deliberately different strategy — if you handled everything, try delegating more. If you deferred a lot, try handling immediately. See how different styles change your outcomes.`
        };
    }

    function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }
    document.addEventListener('DOMContentLoaded', init);
    return { startGame };
})();
