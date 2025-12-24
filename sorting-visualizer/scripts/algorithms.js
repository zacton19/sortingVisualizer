// Helper to create a delay driven by the caller-provided function
function createStep(delayMs, onStep) {
  return async function step(meta) {
    if (onStep) onStep(meta);
    if (delayMs) await new Promise(r => setTimeout(r, delayMs()));
  };
}

// Sorting algorithms are async and accept hooks for visualization
// Hooks: onCompare(i,j), onSwap(i,j), onOverwrite(i,val), onPivot(i), onDone(sortedIndices)

async function bubbleSort(arr, hooks, delayMs) {
  const step = createStep(delayMs, hooks.onStep);
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      hooks.onCompare && hooks.onCompare(j, j + 1);
      await step({ type: 'compare', a: j, b: j + 1 });
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        hooks.onSwap && hooks.onSwap(j, j + 1, arr);
        await step({ type: 'swap', a: j, b: j + 1 });
        swapped = true;
      }
    }
    hooks.onMarkSorted && hooks.onMarkSorted(n - i - 1);
  }
  hooks.onMarkSorted && hooks.onMarkSorted(0);
  hooks.onDone && hooks.onDone([...Array(n).keys()]);
}

async function insertionSort(arr, hooks, delayMs) {
  const step = createStep(delayMs, hooks.onStep);
  for (let i = 1; i < arr.length; i++) {
    let key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      hooks.onCompare && hooks.onCompare(j, i);
      await step({ type: 'compare', a: j, b: i });
      arr[j + 1] = arr[j];
      hooks.onOverwrite && hooks.onOverwrite(j + 1, arr[j]);
      await step({ type: 'overwrite', i: j + 1, v: arr[j] });
      j--;
    }
    arr[j + 1] = key;
    hooks.onOverwrite && hooks.onOverwrite(j + 1, key);
    await step({ type: 'overwrite', i: j + 1, v: key });
  }
  hooks.onDone && hooks.onDone([...Array(arr.length).keys()]);
}

async function selectionSort(arr, hooks, delayMs) {
  const step = createStep(delayMs, hooks.onStep);
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      hooks.onCompare && hooks.onCompare(minIdx, j);
      await step({ type: 'compare', a: minIdx, b: j });
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      hooks.onSwap && hooks.onSwap(i, minIdx, arr);
      await step({ type: 'swap', a: i, b: minIdx });
    }
    hooks.onMarkSorted && hooks.onMarkSorted(i);
  }
  hooks.onMarkSorted && hooks.onMarkSorted(n - 1);
  hooks.onDone && hooks.onDone([...Array(n).keys()]);
}

async function mergeSort(arr, hooks, delayMs) {
  const step = createStep(delayMs, hooks.onStep);

  async function merge(l, m, r) {
    const left = arr.slice(l, m + 1);
    const right = arr.slice(m + 1, r + 1);
    let i = 0, j = 0, k = l;
    while (i < left.length && j < right.length) {
      hooks.onCompare && hooks.onCompare(l + i, m + 1 + j);
      await step({ type: 'compare', a: l + i, b: m + 1 + j });
      if (left[i] <= right[j]) {
        arr[k] = left[i];
        hooks.onOverwrite && hooks.onOverwrite(k, left[i]);
        await step({ type: 'overwrite', i: k, v: left[i] });
        i++;
      } else {
        arr[k] = right[j];
        hooks.onOverwrite && hooks.onOverwrite(k, right[j]);
        await step({ type: 'overwrite', i: k, v: right[j] });
        j++;
      }
      k++;
    }
    while (i < left.length) {
      arr[k] = left[i];
      hooks.onOverwrite && hooks.onOverwrite(k, left[i]);
      await step({ type: 'overwrite', i: k, v: left[i] });
      i++; k++;
    }
    while (j < right.length) {
      arr[k] = right[j];
      hooks.onOverwrite && hooks.onOverwrite(k, right[j]);
      await step({ type: 'overwrite', i: k, v: right[j] });
      j++; k++;
    }
  }

  async function sort(l, r) {
    if (l >= r) return;
    const m = Math.floor((l + r) / 2);
    await sort(l, m);
    await sort(m + 1, r);
    await merge(l, m, r);
  }

  await sort(0, arr.length - 1);
  hooks.onDone && hooks.onDone([...Array(arr.length).keys()]);
}

async function quickSort(arr, hooks, delayMs) {
  const step = createStep(delayMs, hooks.onStep);

  async function partition(low, high) {
    const pivot = arr[high];
    hooks.onPivot && hooks.onPivot(high);
    await step({ type: 'pivot', i: high });
    let i = low - 1;
    for (let j = low; j < high; j++) {
      hooks.onCompare && hooks.onCompare(j, high);
      await step({ type: 'compare', a: j, b: high });
      if (arr[j] <= pivot) {
        i++;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        hooks.onSwap && hooks.onSwap(i, j, arr);
        await step({ type: 'swap', a: i, b: j });
      }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    hooks.onSwap && hooks.onSwap(i + 1, high, arr);
    await step({ type: 'swap', a: i + 1, b: high });
    return i + 1;
  }

  async function sort(low, high) {
    if (low < high) {
      const pi = await partition(low, high);
      await sort(low, pi - 1);
      await sort(pi + 1, high);
    }
  }

  await sort(0, arr.length - 1);
  hooks.onDone && hooks.onDone([...Array(arr.length).keys()]);
}

// Explanations for algorithms
const ALGO_INFO = {
  bubble: {
    name: 'Bubble Sort',
    best: 'O(n)',
    avg: 'O(n^2)',
    worst: 'O(n^2)',
    space: 'O(1)',
    stable: 'Yes',
    usage: 'Teaching and tiny inputs. Easy to implement and visualize; inefficient for large arrays.',
    how: 'Repeatedly step through the list, compare adjacent elements and swap them if they are in the wrong order. Each pass “bubbles” the largest remaining element to the end.',
    examples: [
      'Intro lessons where clarity matters more than speed',
      'Very small arrays (≤10 elements)',
      'Detecting nearly-sorted arrays with early-exit optimization'
    ]
  },
  insertion: {
    name: 'Insertion Sort',
    best: 'O(n)',
    avg: 'O(n^2)',
    worst: 'O(n^2)',
    space: 'O(1)',
    stable: 'Yes',
    usage: 'Great for small arrays or nearly sorted data; used as base case inside faster sorts.',
    how: 'Builds the sorted array one item at a time by inserting each new element into its correct position among the already-sorted elements to its left.',
    examples: [
      'Small arrays as a base case in quick/merge sorts',
      'Nearly sorted data (few inversions)',
      'Real-time insertion where stability is required'
    ]
  },
  selection: {
    name: 'Selection Sort',
    best: 'O(n^2)',
    avg: 'O(n^2)',
    worst: 'O(n^2)',
    space: 'O(1)',
    stable: 'No',
    usage: 'Few writes; useful when writing is expensive (e.g., EEPROM/flash) but comparisons are cheap.',
    how: 'Repeatedly find the minimum element from the unsorted portion and place it at the beginning, growing a sorted prefix.',
    examples: [
      'When write operations are expensive (e.g., limited-write memory)',
      'Very small datasets where simplicity is enough'
    ]
  },
  merge: {
    name: 'Merge Sort',
    best: 'O(n log n)',
    avg: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    stable: 'Yes',
    usage: 'Large data, stable sorting, and external sorting; predictable performance.',
    how: 'Divide the array into halves, sort each half recursively, then merge the two sorted halves into a single sorted array.',
    examples: [
      'Stable sorting when equal keys must keep order',
      'Large datasets needing predictable O(n log n) time',
      'External sorting on disks/streams'
    ]
  },
  quick: {
    name: 'Quick Sort',
    best: 'O(n log n)',
    avg: 'O(n log n)',
    worst: 'O(n^2)',
    space: 'O(log n) avg',
    stable: 'No',
    usage: 'General-purpose in-memory sort; very fast on average with good pivot selection.',
    how: 'Pick a pivot, partition the array so smaller elements go left and larger go right, then recursively sort the partitions.',
    examples: [
      'In-memory sorts needing top speed on average',
      'Randomized or median-of-three pivot to avoid worst cases',
      'Large arrays where cache locality matters'
    ]
  }
};

// Export to global
window.SortingAlgorithms = { bubbleSort, insertionSort, selectionSort, mergeSort, quickSort };
window.AlgorithmInfo = ALGO_INFO;


