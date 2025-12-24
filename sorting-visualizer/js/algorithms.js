// Sorting algorithms with instrumentation for comparisons, swaps/moves, and delay for visualization

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const Algorithms = {
    async bubbleSort(arr, onStep, delayMs, stats) {
        const a = arr;
        const n = a.length;
        let swapped = true;
        for (let i = 0; i < n - 1 && swapped; i++) {
            swapped = false;
            for (let j = 0; j < n - 1 - i; j++) {
                stats.comparisons++;
                onStep({ type: 'compare', indices: [j, j + 1] });
                if (delayMs) await sleep(delayMs);
                if (a[j] > a[j + 1]) {
                    const temp = a[j];
                    a[j] = a[j + 1];
                    a[j + 1] = temp;
                    stats.swaps++;
                    onStep({ type: 'swap', indices: [j, j + 1] });
                    swapped = true;
                    if (delayMs) await sleep(delayMs);
                }
            }
        }
        onStep({ type: 'done' });
    },

    async insertionSort(arr, onStep, delayMs, stats) {
        const a = arr;
        for (let i = 1; i < a.length; i++) {
            let key = a[i];
            let j = i - 1;
            while (j >= 0) {
                stats.comparisons++;
                onStep({ type: 'compare', indices: [j, j + 1] });
                if (delayMs) await sleep(delayMs);
                if (a[j] > key) {
                    a[j + 1] = a[j];
                    stats.swaps++;
                    onStep({ type: 'swap', indices: [j, j + 1] });
                    j--;
                    if (delayMs) await sleep(delayMs);
                } else {
                    break;
                }
            }
            a[j + 1] = key;
        }
        onStep({ type: 'done' });
    },

    async selectionSort(arr, onStep, delayMs, stats) {
        const a = arr;
        const n = a.length;
        for (let i = 0; i < n - 1; i++) {
            let minIdx = i;
            for (let j = i + 1; j < n; j++) {
                stats.comparisons++;
                onStep({ type: 'compare', indices: [minIdx, j] });
                if (delayMs) await sleep(delayMs);
                if (a[j] < a[minIdx]) {
                    minIdx = j;
                }
            }
            if (minIdx !== i) {
                const temp = a[i];
                a[i] = a[minIdx];
                a[minIdx] = temp;
                stats.swaps++;
                onStep({ type: 'swap', indices: [i, minIdx] });
                if (delayMs) await sleep(delayMs);
            }
        }
        onStep({ type: 'done' });
    },

    async mergeSort(arr, onStep, delayMs, stats) {
        const a = arr;
        async function merge(left, mid, right) {
            const n1 = mid - left + 1;
            const n2 = right - mid;
            const L = new Array(n1);
            const R = new Array(n2);
            for (let i = 0; i < n1; i++) L[i] = a[left + i];
            for (let j = 0; j < n2; j++) R[j] = a[mid + 1 + j];
            let i = 0, j = 0, k = left;
            while (i < n1 && j < n2) {
                stats.comparisons++;
                onStep({ type: 'compare', indices: [k, k] });
                if (delayMs) await sleep(delayMs);
                if (L[i] <= R[j]) {
                    a[k++] = L[i++];
                } else {
                    a[k++] = R[j++];
                }
                stats.swaps++;
            }
            while (i < n1) { a[k++] = L[i++]; stats.swaps++; }
            while (j < n2) { a[k++] = R[j++]; stats.swaps++; }
        }
        async function sort(l, r) {
            if (l >= r) return;
            const m = Math.floor((l + r) / 2);
            await sort(l, m);
            await sort(m + 1, r);
            onStep({ type: 'pivot', indices: [m] });
            if (delayMs) await sleep(delayMs);
            await merge(l, m, r);
            onStep({ type: 'section', range: [l, r] });
            if (delayMs) await sleep(delayMs);
        }
        await sort(0, a.length - 1);
        onStep({ type: 'done' });
    },

    async quickSort(arr, onStep, delayMs, stats) {
        const a = arr;
        async function partition(low, high) {
            const pivot = a[high];
            onStep({ type: 'pivot', indices: [high] });
            if (delayMs) await sleep(delayMs);
            let i = low - 1;
            for (let j = low; j < high; j++) {
                stats.comparisons++;
                onStep({ type: 'compare', indices: [j, high] });
                if (delayMs) await sleep(delayMs);
                if (a[j] <= pivot) {
                    i++;
                    [a[i], a[j]] = [a[j], a[i]];
                    stats.swaps++;
                    onStep({ type: 'swap', indices: [i, j] });
                    if (delayMs) await sleep(delayMs);
                }
            }
            [a[i + 1], a[high]] = [a[high], a[i + 1]];
            stats.swaps++;
            onStep({ type: 'swap', indices: [i + 1, high] });
            if (delayMs) await sleep(delayMs);
            return i + 1;
        }
        async function sort(l, r) {
            if (l >= r) return;
            const p = await partition(l, r);
            await sort(l, p - 1);
            await sort(p + 1, r);
        }
        await sort(0, a.length - 1);
        onStep({ type: 'done' });
    },

    async heapSort(arr, onStep, delayMs, stats) {
        const a = arr;
        const n = a.length;
        async function heapify(length, i) {
            let largest = i;
            const l = 2 * i + 1;
            const r = 2 * i + 2;
            if (l < length) { stats.comparisons++; onStep({ type: 'compare', indices: [l, largest] }); if (delayMs) await sleep(delayMs); if (a[l] > a[largest]) largest = l; }
            if (r < length) { stats.comparisons++; onStep({ type: 'compare', indices: [r, largest] }); if (delayMs) await sleep(delayMs); if (a[r] > a[largest]) largest = r; }
            if (largest !== i) {
                [a[i], a[largest]] = [a[largest], a[i]];
                stats.swaps++;
                onStep({ type: 'swap', indices: [i, largest] });
                if (delayMs) await sleep(delayMs);
                await heapify(length, largest);
            }
        }
        for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
            await heapify(n, i);
        }
        for (let i = n - 1; i > 0; i--) {
            [a[0], a[i]] = [a[i], a[0]];
            stats.swaps++;
            onStep({ type: 'swap', indices: [0, i] });
            if (delayMs) await sleep(delayMs);
            await heapify(i, 0);
        }
        onStep({ type: 'done' });
    },
};

export const AlgorithmMeta = {
    bubble: {
        name: 'Bubble Sort',
        best: 'O(n)',
        average: 'O(n²)',
        worst: 'O(n²)',
        space: 'O(1)',
        stable: 'Yes',
        description: 'Repeatedly steps through the list, compares adjacent pairs and swaps them if they are in the wrong order. Early exit when no swaps occur in a pass.'
    },
    insertion: {
        name: 'Insertion Sort',
        best: 'O(n)',
        average: 'O(n²)',
        worst: 'O(n²)',
        space: 'O(1)',
        stable: 'Yes',
        description: 'Builds the final sorted array one item at a time by shifting larger elements to the right to insert the current element.'
    },
    selection: {
        name: 'Selection Sort',
        best: 'O(n²)',
        average: 'O(n²)',
        worst: 'O(n²)',
        space: 'O(1)',
        stable: 'No',
        description: 'Repeatedly selects the minimum from the unsorted portion and swaps it with the first unsorted element.'
    },
    merge: {
        name: 'Merge Sort',
        best: 'O(n log n)',
        average: 'O(n log n)',
        worst: 'O(n log n)',
        space: 'O(n)',
        stable: 'Yes',
        description: 'Divide-and-conquer: splits the array, sorts each half, and merges them back together using an auxiliary array.'
    },
    quick: {
        name: 'Quick Sort',
        best: 'O(n log n)',
        average: 'O(n log n)',
        worst: 'O(n²)',
        space: 'O(log n)',
        stable: 'No',
        description: 'Divide-and-conquer: partitions the array around a pivot, then recursively sorts elements on each side.'
    },
    heap: {
        name: 'Heap Sort',
        best: 'O(n log n)',
        average: 'O(n log n)',
        worst: 'O(n log n)',
        space: 'O(1)',
        stable: 'No',
        description: 'Builds a max-heap and repeatedly extracts the maximum element to place it at the end of the array.'
    }
};


