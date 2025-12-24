(function () {
  const barsContainer = document.getElementById('bars');
  const generateBtn = document.getElementById('generate');
  const sortBtn = document.getElementById('sort');
  const stopBtn = document.getElementById('stop');
  const algoSelect = document.getElementById('algorithm');
  const sizeSlider = document.getElementById('size');
  const sizeValue = document.getElementById('sizeValue');
  const speedSlider = document.getElementById('speed');
  const speedValue = document.getElementById('speedValue');

  const algoHow = document.getElementById('algoHow');
  const algoExamples = document.getElementById('algoExamples');

  let currentArray = [];
  let isSorting = false;
  let abortController = { aborted: false };

  function updateAlgoInfo() {
    const info = window.AlgorithmInfo[algoSelect.value];
    if (!info) return;
    algoHow.textContent = info.how || info.usage || '';
    while (algoExamples.firstChild) algoExamples.removeChild(algoExamples.firstChild);
    const items = Array.isArray(info.examples) && info.examples.length ? info.examples : [info.usage || ''];
    items.forEach(function (ex) {
      if (!ex) return;
      var li = document.createElement('li');
      li.textContent = ex;
      algoExamples.appendChild(li);
    });
  }

  function randomArray(n) {
    const result = new Array(n);
    for (let i = 0; i < n; i++) {
      // Keep values between 5 and 100 for nice bar heights
      result[i] = Math.floor(Math.random() * 95) + 5;
    }
    return result;
  }

  function clearBars() {
    while (barsContainer.firstChild) barsContainer.removeChild(barsContainer.firstChild);
  }

  function renderBars(arr, highlights) {
    // highlights: { compare: Set(indices), swap: Set(indices), pivot: Set(indices), sorted: Set(indices) }
    clearBars();
    const maxVal = Math.max(...arr, 100);
    for (let i = 0; i < arr.length; i++) {
      const bar = document.createElement('div');
      bar.className = 'bar';
      const heightPercent = (arr[i] / maxVal) * 100;
      bar.style.height = heightPercent + '%';
      if (highlights) {
        if (highlights.compare && highlights.compare.has(i)) bar.classList.add('compare');
        if (highlights.swap && highlights.swap.has(i)) bar.classList.add('swap');
        if (highlights.pivot && highlights.pivot.has(i)) bar.classList.add('pivot');
        if (highlights.sorted && highlights.sorted.has(i)) bar.classList.add('sorted');
      }
      barsContainer.appendChild(bar);
    }
  }

  function disableControls(disabled) {
    algoSelect.disabled = disabled;
    generateBtn.disabled = disabled;
    sortBtn.disabled = disabled;
    sizeSlider.disabled = disabled;
    speedSlider.disabled = disabled;
    stopBtn.disabled = !disabled;
  }

  function getDelay() {
    const v = () => Math.max(1, Number(speedSlider.value)); // steps per second
    // Convert steps/s to delay ms per step; higher slider = faster
    return () => Math.floor(1000 / v());
  }

  function cloneArray(arr) { return arr.slice(); }

  function setSizeLabel() { sizeValue.textContent = sizeSlider.value; }
  function setSpeedLabel() { speedValue.textContent = speedSlider.value + ' steps/s'; }

  function makeHooks(state) {
    const highlights = { compare: new Set(), swap: new Set(), pivot: new Set(), sorted: new Set() };
    function flush() {
      if (abortController.aborted) throw new Error('aborted');
      renderBars(state.array, highlights);
      highlights.compare.clear();
      highlights.swap.clear();
      highlights.pivot.clear();
    }
    return {
      onStep: () => flush(),
      onCompare: (a, b) => { highlights.compare.add(a); highlights.compare.add(b); },
      onSwap: (a, b, arr) => { state.array = arr; highlights.swap.add(a); highlights.swap.add(b); },
      onOverwrite: (i, v) => { state.array[i] = v; },
      onPivot: (i) => { highlights.pivot.clear(); highlights.pivot.add(i); },
      onMarkSorted: (i) => { highlights.sorted.add(i); },
      onDone: (indices) => { indices.forEach(i => highlights.sorted.add(i)); flush(); }
    };
  }

  async function runSort() {
    if (isSorting) return;
    isSorting = true;
    abortController = { aborted: false };
    disableControls(true);
    const arr = cloneArray(currentArray);
    const state = { array: arr };
    const hooks = makeHooks(state);
    const delayMs = getDelay();
    const algo = algoSelect.value;
    try {
      if (algo === 'bubble') await window.SortingAlgorithms.bubbleSort(arr, hooks, delayMs);
      else if (algo === 'insertion') await window.SortingAlgorithms.insertionSort(arr, hooks, delayMs);
      else if (algo === 'selection') await window.SortingAlgorithms.selectionSort(arr, hooks, delayMs);
      else if (algo === 'merge') await window.SortingAlgorithms.mergeSort(arr, hooks, delayMs);
      else if (algo === 'quick') await window.SortingAlgorithms.quickSort(arr, hooks, delayMs);
    } catch (e) {
      // Plain English: if you pressed Stop, we abort the animation safely
      if (String(e && e.message) !== 'aborted') console.error(e);
    } finally {
      isSorting = false;
      disableControls(false);
      abortController.aborted = false;
    }
  }

  function generate() {
    currentArray = randomArray(Number(sizeSlider.value));
    renderBars(currentArray);
  }

  // Event wiring
  generateBtn.addEventListener('click', generate);
  sortBtn.addEventListener('click', runSort);
  stopBtn.addEventListener('click', function () { abortController.aborted = true; });
  sizeSlider.addEventListener('input', function () { setSizeLabel(); generate(); });
  speedSlider.addEventListener('input', setSpeedLabel);
  algoSelect.addEventListener('change', updateAlgoInfo);

  // Init
  setSizeLabel();
  setSpeedLabel();
  updateAlgoInfo();
  generate();
})();


