import { html, css, LitElement } from 'lit';

/**
 * Chart inside a card, drawn with Chart.js. Chart.js is not bundled: it must be loaded as the
 * global `Chart` before the element renders. The chart is created on the first render.
 *
 * @cssprop [--dile-graph-width=100%] - Width of the card.
 * @cssprop [--dile-graph-background-color=white] - Background color of the card.
 * @cssprop [--dile-graph-border-radius=0] - Border radius of the card.
 * @cssprop [--dile-graph-shadow=0 4px 8px 0 rgba(0, 0, 0, 0.2)] - Box shadow of the card.
 * @cssprop [--dile-graph-hover-shadow=0 8px 16px 0 rgba(0, 0, 0, 0.2)] - Box shadow of the card on hover.
 * @cssprop [--dile-graph-padding=10px] - Padding of the card.
 */
export class DileGraph extends LitElement {
    static get styles() {
        return css`
            * {
                box-sizing: border-box;
            }
            :host {
                display: block;
            }
            .card {
                box-shadow: var(--dile-graph-shadow, 0 4px 8px 0 rgba(0, 0, 0, 0.2));
                padding: var(--dile-graph-padding, 10px);
                border-radius: var(--dile-graph-border-radius, 0);
                background-color: var(--dile-graph-background-color, white);
                transition: 0.3s;
                width: var(--dile-graph-width, 100%);
            }
            .card:hover {
                box-shadow: var(--dile-graph-hover-shadow, 0 8px 16px 0 rgba(0, 0, 0, 0.2));
            }
        `;
    }
    static get properties() {
        return {
            /** Chart.js chart type: `"line"`, `"bar"`, `"doughnut"`... */
            chartType: { type: String },
            /** Labels of the data points (e.g. `["Jan", "Feb", "Mar"]`). */
            labels: { type: Array },
            /** Chart.js datasets (e.g. `[{ label: "Users", data: [1, 4, 8] }]`). */
            datasets: { type: Array },
            /** Chart.js options object. */
            options: { type: Object },
        };
    }

    constructor() {
        super();
        this.chartType = 'line';
        this.options = {};
    }

    render() {
        return html`
            <div class="card">
                <canvas id="myChart"></canvas>
            </div>
        `;
    }

    /** Chart.js configuration built from `chartType`, `labels`, `datasets` and `options`. */
    get config() {
        return {
            type: this.chartType,
            data: this.data,
            options: this.options
        };
    }

    /** Chart.js data object built from `labels` and `datasets`. */
    get data() {
        return {
            labels: this.labels,
            datasets: this.datasets,
        }
    }

    firstUpdated() {
        const ctx = this.renderRoot.querySelector('#myChart').getContext('2d');
        this.myChart = new Chart(ctx, this.config);
    }
}
