// Visualization utilities for rendering and highlighting array bars

export class Visualizer {
    constructor(container) {
        this.container = container;
        this.values = [];
        this.activeClasses = new Map();
    }

    setValues(values) {
        this.values = values;
        this.render();
    }

    render(highlights = {}) {
        const { compare = [], swap = [], pivot = [] } = highlights;
        const n = this.values.length;
        this.container.innerHTML = '';
        const maxVal = Math.max(1, ...this.values);
        for (let i = 0; i < n; i++) {
            const v = this.values[i];
            const el = document.createElement('div');
            el.className = 'bar';
            const heightPct = (v / maxVal) * 100;
            el.style.height = heightPct + '%';
            if (compare.includes(i)) el.classList.add('compare');
            if (swap.includes(i)) el.classList.add('swap');
            if (pivot.includes(i)) el.classList.add('pivot');
            this.container.appendChild(el);
        }
    }

    updateStep(step) {
        if (!step) return;
        const type = step.type;
        if (type === 'done') {
            this.render();
            return;
        }
        if (type === 'compare') {
            this.render({ compare: step.indices || [] });
            return;
        }
        if (type === 'swap') {
            this.render({ swap: step.indices || [] });
            return;
        }
        if (type === 'pivot') {
            this.render({ pivot: step.indices || [] });
            return;
        }
        if (type === 'section') {
            this.render();
            return;
        }
        this.render();
    }
}


