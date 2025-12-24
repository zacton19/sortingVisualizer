import { Algorithms, AlgorithmMeta } from './algorithms.js';
import { Visualizer } from './visualizer.js';

const dom = {
    algorithmSelect: document.getElementById('algorithmSelect'),
    sizeSlider: document.getElementById('sizeSlider'),
    speedSlider: document.getElementById('speedSlider'),
    sizeValue: document.getElementById('sizeValue'),
    speedValue: document.getElementById('speedValue'),
    randomizeBtn: document.getElementById('randomizeBtn'),
    sortBtn: document.getElementById('sortBtn'),
    stopBtn: document.getElementById('stopBtn'),
    bars: document.getElementById('bars'),
    statSize: document.getElementById('statSize'),
    statComparisons: document.getElementById('statComparisons'),
    statSwaps: document.getElementById('statSwaps'),
    statTime: document.getElementById('statTime'),
    algoTitle: document.getElementById('algoTitle'),
    bestCase: document.getElementById('bestCase'),
    avgCase: document.getElementById('avgCase'),
    worstCase: document.getElementById('worstCase'),
    spaceComp: document.getElementById('spaceComp'),
    stability: document.getElementById('stability'),
    algoDescription: document.getElementById('algoDescription'),
};

function generateRandomArray(length) {
    const arr = new Array(length);
    for (let i = 0; i < length; i++) {
        arr[i] = Math.floor(Math.random() * 100) + 5; // values 5..104
    }
    return arr;
}

const state = {
    values: [],
    running: false,
    abortController: null,
};

const visualizer = new Visualizer(dom.bars);

function updateMetaUI() {
    const key = dom.algorithmSelect.value;
    const meta = AlgorithmMeta[key];
    dom.algoTitle.textContent = meta.name;
    dom.bestCase.textContent = meta.best;
    dom.avgCase.textContent = meta.average;
    dom.worstCase.textContent = meta.worst;
    dom.spaceComp.textContent = meta.space;
    dom.stability.textContent = meta.stable;
    dom.algoDescription.textContent = meta.description;
}

function updateStatsUI(stats, timeMs) {
    dom.statSize.textContent = String(state.values.length);
    dom.statComparisons.textContent = String(stats.comparisons);
    dom.statSwaps.textContent = String(stats.swaps);
    dom.statTime.textContent = `${Math.max(0, Math.round(timeMs))} ms`;
}

function setControlsDisabled(disabled) {
    dom.algorithmSelect.disabled = disabled;
    dom.sizeSlider.disabled = disabled;
    dom.speedSlider.disabled = disabled;
    dom.randomizeBtn.disabled = disabled;
    dom.sortBtn.disabled = disabled;
}

function syncSliders() {
    dom.sizeValue.textContent = dom.sizeSlider.value;
    dom.speedValue.textContent = dom.speedSlider.value;
    dom.statSize.textContent = dom.sizeSlider.value;
}

function resetArray() {
    state.values = generateRandomArray(parseInt(dom.sizeSlider.value, 10));
    visualizer.setValues(state.values);
    updateStatsUI({ comparisons: 0, swaps: 0 }, 0);
}

async function runSort() {
    if (state.running) return;
    state.running = true;
    setControlsDisabled(true);
    dom.stopBtn.disabled = false;
    const algoKey = dom.algorithmSelect.value;
    const stats = { comparisons: 0, swaps: 0 };
    const delayMs = parseInt(dom.speedSlider.value, 10);
    const sortFn = {
        bubble: Algorithms.bubbleSort,
        insertion: Algorithms.insertionSort,
        selection: Algorithms.selectionSort,
        merge: Algorithms.mergeSort,
        quick: Algorithms.quickSort,
        heap: Algorithms.heapSort,
    }[algoKey];
    const values = state.values.slice();
    const start = performance.now();
    let aborted = false;

    const abortHandler = () => { aborted = true; };
    dom.stopBtn.addEventListener('click', abortHandler, { once: true });

    const onStep = (step) => {
        if (aborted) throw new Error('aborted');
        visualizer.setValues(values);
        visualizer.updateStep(step);
    };

    try {
        await sortFn(values, onStep, delayMs, stats);
    } catch (e) {
        // aborted: simply fall through
    }
    const end = performance.now();
    state.running = false;
    setControlsDisabled(false);
    dom.stopBtn.disabled = true;
    if (!aborted) {
        state.values = values;
        visualizer.setValues(values);
    }
    updateStatsUI(stats, end - start);
}

// Event bindings
dom.sizeSlider.addEventListener('input', () => {
    syncSliders();
    resetArray();
});
dom.speedSlider.addEventListener('input', syncSliders);
dom.algorithmSelect.addEventListener('change', updateMetaUI);
dom.randomizeBtn.addEventListener('click', resetArray);
dom.sortBtn.addEventListener('click', runSort);
dom.stopBtn.addEventListener('click', () => {/* handled during sort */});

// Init
syncSliders();
updateMetaUI();
resetArray();


