import { html, css, LitElement } from "lit";
import "../../button/button.js";
import { dileText } from '../../../lib/language/texts.js';

/**
 * Countdown timer with an optional set of Start / Pause / Reset buttons. It emits an event on
 * every tick and another one when the countdown reaches zero.
 *
 * @fires dile-timer-tick - On every tick while running and right after `start()`, `pause()` or `reset()`. `detail`: `{ remaining, duration, running }`: remaining time in ms, total duration in ms and whether the timer is running. Bubbles and is composed.
 * @fires dile-timer-finished - When the countdown reaches `0`. `detail`: `{ duration }`: the total duration in ms. Bubbles and is composed.
 * @cssprop [--dile-timer-font-family=inherit] - Font family.
 * @cssprop [--dile-timer-color=inherit] - Text color.
 * @cssprop [--dile-timer-running-color=inherit] - Text color while the timer is running.
 * @cssprop [--dile-timer-finished-color=#5ba75d] - Text color when `remaining` is `0`.
 * @cssprop [--dile-timer-background=transparent] - Background of the component.
 * @cssprop [--dile-timer-border-radius=10px] - Border radius of the component.
 * @cssprop --dile-timer-border - Border of the component. Defaults to `1px solid` with an 8% tint of `--dile-on-background-color` (`#000`).
 * @cssprop [--dile-timer-width=auto] - Width of the component.
 * @cssprop [--dile-timer-min-width=220px] - Minimum width.
 * @cssprop [--dile-timer-max-width=100%] - Maximum width.
 * @cssprop [--dile-timer-padding=12px] - Padding of the component.
 * @cssprop [--dile-timer-letter-spacing=0.02em] - Letter spacing.
 * @cssprop [--dile-timer-title-font-size=1rem] - Title font size.
 * @cssprop [--dile-timer-title-font-weight=700] - Title font weight.
 * @cssprop [--dile-timer-title-color=inherit] - Title color.
 * @cssprop [--dile-timer-subtitle-font-size=0.9rem] - Subtitle font size.
 * @cssprop [--dile-timer-subtitle-font-weight=400] - Subtitle font weight.
 * @cssprop --dile-timer-subtitle-color - Subtitle color. Defaults to a 65% tint of `--dile-on-background-color` (`#000`).
 * @cssprop [--dile-timer-height=72px] - Height of the time display.
 * @cssprop [--dile-timer-font-size=2rem] - Font size of the time display.
 * @cssprop [--dile-timer-font-weight=700] - Font weight of the time display.
 * @cssprop [--dile-timer-display-border-radius=10px] - Border radius of the time display.
 * @cssprop --dile-timer-display-background - Background of the time display. Defaults to a 4% tint of `--dile-on-background-color` (`#000`).
 * @cssprop [--dile-timer-display-color=inherit] - Text color of the time display.
 * @cssprop [--dile-timer-finished-display-background=rgba(211, 47, 47, 0.1)] - Background of the time display when `remaining` is `0`.
 * @cssprop [--dile-timer-button-padding-y=0.55rem] - Vertical padding of the control buttons.
 * @cssprop [--dile-timer-button-padding-x=0.75rem] - Horizontal padding of the control buttons.
 * @cssprop [--dile-timer-button-border-radius=10px] - Border radius of the control buttons.
 * @cssprop --dile-timer-button-background - Background of the control buttons. Defaults to `--dile-background-color`, then `#ffffff`.
 * @cssprop --dile-timer-button-border-color - Border color of the control buttons. Defaults to a 12% tint of `--dile-on-background-color` (`#000`).
 * @cssprop --dile-timer-button-color - Text color of the control buttons. Defaults to a 82% tint of `--dile-on-background-color` (`#000`).
 * @cssprop --dile-timer-button-hover-background - Background of the control buttons on hover. Defaults to a 4% tint of `--dile-on-background-color` (`#000`).
 * @cssprop --dile-timer-button-hover-border - Border color of the control buttons on hover. Defaults to a 18% tint of `--dile-on-background-color` (`#000`).
 * @cssprop --dile-timer-button-hover-color - Text color of the control buttons on hover. Defaults to a 82% tint of `--dile-on-background-color` (`#000`).
 * @cssprop [--dile-timer-button-focus-ring=rgba(18, 201, 233, 0.35)] - Focus ring color of the control buttons.
 * @cssprop [--dile-timer-button-font-size=0.95rem] - Font size of the control buttons.
 * @cssprop [--dile-timer-button-font-weight=600] - Font weight of the control buttons.
 */
export class DileTimer extends LitElement {
    static properties = {
        /** Total duration of the countdown, in milliseconds. Negative or invalid values become `0`. */
        duration: { type: Number },
        /** Remaining time, in milliseconds. Reflected to the attribute. Starts with the value of `duration`. */
        remaining: { type: Number, reflect: true },
        /** Whether the timer is running. Reflected to the attribute. */
        running: { type: Boolean, reflect: true },
        /** Interval, in milliseconds, between updates (and `dile-timer-tick` events) while running. */
        tick: { type: Number },
        /** When `true`, the timer starts automatically the first time `duration` is set. */
        autoStart: { type: Boolean },
        /** Time format: `"mm:ss"` or `"hh:mm:ss"`. Hours are always shown when the remaining time is one hour or more. */
        format: { type: String },
        /** Title shown above the time display (it was `title` up to version 3). */
        heading: { type: String },
        /** Subtitle shown below the title. */
        subtitle: { type: String },
        /** Shows the Start / Pause / Reset buttons. */
        controls: { type: Boolean, reflect: true },
        /** Text of the start button. Default: "Start", translated to the language of the element (see `DILE_TEXTS`). */
        startText: { type: String, attribute: "start-text" },
        /** Text of the pause button. Default: "Pause", translated to the language of the element (see `DILE_TEXTS`). */
        pauseText: { type: String, attribute: "pause-text" },
        /** Text of the reset button. Default: "Reset", translated to the language of the element (see `DILE_TEXTS`). */
        resetText: { type: String, attribute: "reset-text" },
        /** Disables the control buttons and user interaction. */
        disabled: { type: Boolean, reflect: true },
    };

    constructor() {
        super();
        this.duration = 60_000;
        this.remaining = this.duration;
        this.running = false;
        this.tick = 250;
        this.autoStart = false;
        this.format = "mm:ss";
        this.heading = "";
        this.subtitle = "";
        this.controls = false;
        this.disabled = false;
        this._intervalId = null;
        this._targetEndTs = null;
        this._hasAutoStarted = false;
    }

    static get styles() {
        return css`
        :host {
            display: inline-flex;
            flex-direction: column;
            align-items: stretch;
            justify-content: center;
            font-family: var(--dile-timer-font-family, inherit);
            color: var(--dile-timer-color, inherit);
            background: var(--dile-timer-background, transparent);
            border-radius: var(--dile-timer-border-radius, 10px);
            border: var(--dile-timer-border, 1px solid color-mix(in srgb, var(--dile-on-background-color, #000) 8%, transparent));
            width: var(--dile-timer-width, auto);
            min-width: var(--dile-timer-min-width, 220px);
            max-width: var(--dile-timer-max-width, 100%);
            box-sizing: border-box;
            padding: var(--dile-timer-padding, 12px);
            letter-spacing: var(--dile-timer-letter-spacing, 0.02em);
            font-variant-numeric: tabular-nums;
        }

        :host([running]) {
            color: var(--dile-timer-running-color, inherit);
        }

        :host([remaining="0"]) {
            color: var(--dile-timer-finished-color, #5ba75d);
        }

        header {
            display: flex;
            flex-direction: column;
            gap: 4px;
            margin-bottom: 10px;
        }

        .title {
            font-size: var(--dile-timer-title-font-size, 1rem);
            font-weight: var(--dile-timer-title-font-weight, 700);
            color: var(--dile-timer-title-color, inherit);
            margin: 0;
        }

        .subtitle {
            font-size: var(--dile-timer-subtitle-font-size, 0.9rem);
            font-weight: var(--dile-timer-subtitle-font-weight, 400);
            color: var(--dile-timer-subtitle-color, color-mix(in srgb, var(--dile-on-background-color, #000) 65%, transparent));
            margin: 0;
        }

        .display {
            display: flex;
            align-items: center;
            justify-content: center;
            height: var(--dile-timer-height, 72px);
            font-size: var(--dile-timer-font-size, 2rem);
            font-weight: var(--dile-timer-font-weight, 700);
            border-radius: var(--dile-timer-display-border-radius, 10px);
            background: var(--dile-timer-display-background, color-mix(in srgb, var(--dile-on-background-color, #000) 4%, transparent));
            color: var(--dile-timer-display-color, inherit);
        }

        :host([remaining="0"]) .display {
            background: var(--dile-timer-finished-display-background, rgba(211, 47, 47, 0.1));
        }

        .controls {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 10px;
            margin-top: 12px;
        }

        .controls dile-button {
            --dile-button-padding-y: var(--dile-timer-button-padding-y, 0.55rem);
            --dile-button-padding-x: var(--dile-timer-button-padding-x, 0.75rem);
            --dile-button-border-radius: var(--dile-timer-button-border-radius, 10px);
            --dile-primary-color: var(--dile-timer-button-background, var(--dile-background-color, #ffffff));
            --dile-primary-dark-color: var(--dile-timer-button-border-color, color-mix(in srgb, var(--dile-on-background-color, #000) 12%, transparent));
            --dile-on-primary-color: var(--dile-timer-button-color, color-mix(in srgb, var(--dile-on-background-color, #000) 82%, transparent));
            --dile-button-hover-background-color: var(--dile-timer-button-hover-background, color-mix(in srgb, var(--dile-on-background-color, #000) 4%, transparent));
            --dile-button-hover-border-color: var(--dile-timer-button-hover-border, color-mix(in srgb, var(--dile-on-background-color, #000) 18%, transparent));
            --dile-button-hover-text-color: var(--dile-timer-button-hover-color, color-mix(in srgb, var(--dile-on-background-color, #000) 82%, transparent));
            --dile-button-ring-color: var(--dile-timer-button-focus-ring, rgba(18, 201, 233, 0.35));
            --dile-button-font-size: var(--dile-timer-button-font-size, 0.95rem);
            --dile-button-font-weight: var(--dile-timer-button-font-weight, 600);
            width: 100%;
            display: block;
            text-align: center;
        }

        :host([disabled]) {
            opacity: 0.7;
            pointer-events: none;
        }`;
    }

    render() {
        return html`
            ${this._headerTemplate}
            <div class="display">
                ${this._formatMs(this.remaining)}
            </div>
            ${this.controls ? this._controlsTemplate : ""}
        `;
    }

    get _headerTemplate() {
        if (!this.heading && !this.subtitle) return "";
        return html`
        <header>
            ${this.heading ? html`<p class="title">${this.heading}</p>` : ""}
            ${this.subtitle ? html`<p class="subtitle">${this.subtitle}</p>` : ""}
        </header>`;
    }

    get _controlsTemplate() {
        return html`
        <div class="controls">
            <dile-button @click=${this._onStartClick} ?disabled=${this.disabled || this.running}>
                ${(this.startText ?? dileText(this, 'timer.start'))}
            </dile-button>
            <dile-button @click=${this._onPauseClick} ?disabled=${this.disabled || !this.running}>
                ${(this.pauseText ?? dileText(this, 'timer.pause'))}
            </dile-button>
            <dile-button @click=${this._onResetClick} ?disabled=${this.disabled}>
                ${(this.resetText ?? dileText(this, 'timer.reset'))}
            </dile-button>
        </div>`;
    }

    _onStartClick() {
        if (this.disabled) return;
        this.start();
    }

    _onPauseClick() {
        if (this.disabled) return;
        this.pause();
    }

    _onResetClick() {
        if (this.disabled) return;
        this.reset();
    }

    willUpdate(changed) {
        if (changed.has("duration")) {
            const d = Number(this.duration);
            this.duration = Number.isFinite(d) && d >= 0 ? d : 0;
            if (!this.running) {
                this.remaining = this.duration;
                this._targetEndTs = null;
            }
            if (this.autoStart && !this._hasAutoStarted) {
                this._hasAutoStarted = true;
                this.start();
            }
        }
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._stopInterval();
    }

    /** Starts (or resumes) the countdown. If it had finished, it restarts from `duration`. */
    start() {
        if (this.running) return;
        if (this.remaining <= 0) {
            this.remaining = this.duration;
        }
        this.running = true;
        const now = Date.now();
        this._targetEndTs = now + this.remaining;
        this._startInterval();
        this._dispatchTick();
    }

    /** Pauses the countdown, keeping the remaining time. */
    pause() {
        if (!this.running) return;
        this._syncRemaining();
        this.running = false;
        this._stopInterval();
        this._dispatchTick();
    }

    /** Stops the timer and sets `remaining` back to `duration`. */
    reset() {
        this.running = false;
        this._stopInterval();
        this.remaining = this.duration;
        this._targetEndTs = null;
        this._dispatchTick();
    }

    _startInterval() {
        this._stopInterval();
        this._intervalId = window.setInterval(() => this._onInterval(), this.tick);
    }

    _stopInterval() {
        if (this._intervalId != null) {
            clearInterval(this._intervalId);
            this._intervalId = null;
        }
    }

    _onInterval() {
        if (!this.running) return;
        this._syncRemaining();
        this._dispatchTick();
        if (this.remaining <= 0) {
            this.remaining = 0;
            this.running = false;
            this._stopInterval();
            this._eventDispatcher("dile-timer-finished", { duration: this.duration });
        }
    }

    _syncRemaining() {
        if (this._targetEndTs == null) return;
        this.remaining = Math.max(0, this._targetEndTs - Date.now());
    }

    _dispatchTick() {
        this._eventDispatcher("dile-timer-tick", {
            remaining: this.remaining,
            duration: this.duration,
            running: this.running,
        });
    }

    _eventDispatcher(name, detail) {
        this.dispatchEvent(
            new CustomEvent(name, {
                detail,
                bubbles: true,
                composed: true,
            })
        );
    }

    _formatMs(ms) {
        const safe = Math.max(0, Number(ms) || 0);
        const totalSeconds = Math.floor(safe / 1000);
        const seconds = totalSeconds % 60;
        const totalMinutes = Math.floor(totalSeconds / 60);
        const minutes = totalMinutes % 60;
        const hours = Math.floor(totalMinutes / 60);
        const pad2 = (n) => String(n).padStart(2, "0");
        return (this.format === "hh:mm:ss" || hours > 0) 
            ? `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}` 
            : `${pad2(minutes)}:${pad2(seconds)}`;
    }  
}
