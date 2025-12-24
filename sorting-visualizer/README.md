## Purpose

This project was built to help solidify my understanding of sorting algorithms by visualizing and explaining them, while also providing hands-on experience with JavaScript, algorithm implementation, DOM manipulation, and UI design.

# Sorting Algorithms Visualizer

A lightweight, static web app to visualize and compare classic sorting algorithms. It shows step-by-step behavior, counts comparisons and swaps/moves, and measures runtime. Includes Bubble, Insertion, Selection, Merge, Quick, and Heap sort.


```

## Features

- Algorithm selection: Bubble, Insertion, Selection, Merge, Quick, Heap
- Configurable array size and animation speed (ms delay per step)
- Live stats: comparisons, swaps/moves, runtime (ms)
- Visual highlights for comparisons, swaps, and pivots
- Time/space complexities and brief explanations

## Structure

- `index.html` – layout, controls, panels, and script includes
- `styles.css` – responsive UI and bar visualization styling
- `js/algorithms.js` – algorithms with instrumentation and async delays
- `js/visualizer.js` – bar renderer and highlight updates
- `js/app.js` – UI wiring, state management, and stats updates

## Notes

- Runtimes depend on your chosen delay; set speed to 0 ms for fastest execution while still rendering key steps.
- Counts are illustrative: some algorithms count data moves rather than strict swaps (e.g., Merge inserts/moves into the main array).


