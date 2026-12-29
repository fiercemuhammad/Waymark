# WAYMARK

**A pathfinding visualizer built on digital notebook paper.**

I built WAYMARK to make pathfinding algorithms easier to understand without having to stare at pseudocode and imagine what's happening.

It's an interactive visualizer where you can draw walls, generate mazes, move the start and finish points, and watch four classic pathfinding algorithms work through the grid. Instead of showing only the final route, WAYMARK lets you follow the entire search process, including explored cells, frontier cells, and the path itself.

The interface takes inspiration from an actual notebook, with crayon textures, masking tape, rough paper edges, and handwritten elements. Basically, a computer science project that got a little too comfortable in someone's physics notebook.

## What I Built

### Interactive Grid

- Draw and erase walls using mouse or touch input.
- Drag the Start and Finish points anywhere on the grid.
- Switch between 17×17, 25×25, and 31×31 grid sizes.
- Toggle live `g`, `h`, and `f` score overlays.

The grid is designed for experimentation. You can change the layout, move the endpoints, and see how those changes affect the search.

### Pathfinding Visualization

- Watch algorithms explore the grid in real time.
- See frontier cells, visited cells, and the final path.
- Play, pause, resume, and replay searches.
- Step forward and backward through individual search operations.
- Adjust playback speed from `0.25x` to maximum speed.

The step controls are particularly useful when you want to understand why an algorithm chose a particular route. You can even rewind the search instead of repeatedly running it from scratch.

### Maze Generation

WAYMARK includes two maze generators:

- **Random Maze:** Creates a random wall layout and checks whether it's solvable using BFS. If the generated layout is impossible to solve, a fallback corridor is provided.
- **Recursive Backtracking:** Generates winding, connected mazes using recursive backtracking.

This saves you from manually drawing hundreds of walls just to give an algorithm something interesting to do.

### The Notebook Panel

The notebook panel has three sections:

**Explain**

Contains algorithm explanations, quick facts, a color legend, a live cell inspector, and hand-drawn SVG diagrams.

**Code**

Displays JavaScript reference implementations of the algorithms, styled to look like code written on graph paper.

**Compare**

Runs all four algorithms on the same grid and displays their results side by side.

The comparison feature makes it easier to see how different search strategies behave when the environment and endpoints stay exactly the same.

### Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Play / Pause / Resume / Replay |
| `←` | Step backward |
| `→` | Step forward |
| `R` | Clear search trail |
| `M` | Generate random maze |
| `C` | Clear all walls |

## Algorithms

WAYMARK currently implements four classic pathfinding algorithms. All of them use four-directional movement: up, right, down, and left.

| Algorithm | Data Structure | Shortest Path Guaranteed? |
|---|---|---|
| A* Search | Binary Min-Heap | Yes |
| Dijkstra's Algorithm | Binary Min-Heap | Yes |
| Breadth-First Search | FIFO Queue | Yes |
| Depth-First Search | LIFO Stack | No |

### A* Search

A* uses Manhattan distance as its heuristic to prioritize cells that appear more promising.

Each cell is evaluated using three values:

- `g`: Actual cost from the starting point.
- `h`: Estimated distance to the finish.
- `f`: Combined estimated cost (`g + h`).

I implemented a binary min-heap to efficiently retrieve the cell with the lowest estimated total cost.

A* balances the distance already travelled with an estimate of the distance remaining. It has a destination and a plan. Not a bad combination.

### Dijkstra's Algorithm

Dijkstra's Algorithm explores cells based on their accumulated distance from the starting point.

Unlike A*, it doesn't use a heuristic to estimate how close a cell is to the destination. Instead, it always prioritizes the cell with the lowest known path cost.

The implementation uses a binary min-heap.

### Breadth-First Search (BFS)

BFS explores the grid level by level using a FIFO queue.

Since every movement has an equal cost, BFS guarantees the shortest path in an unweighted grid.

It's relatively straightforward, but that's part of the point. You don't always need a complicated solution.

### Depth-First Search (DFS)

DFS explores one direction as deeply as possible before backtracking.

It uses a LIFO stack and does not guarantee the shortest path.

Think of it as exploring the first hallway you find and committing to that decision a little too confidently.

## Screenshots

Screenshots aren't included yet. I'll add them once I'm done making tiny CSS adjustments that nobody asked for.

| Desktop | Mobile |
|---|---|
|![WAYMARK Desktop Screenshot](screenshots/desktop.png)|![WAYMARK Mobile Screenshot](screenshots/mobile.png)|


## Challenges I Ran Into

Not everything went according to plan. Some problems involved algorithms; others involved browsers and CSS having their own opinions.

### 1. The Great White Legend Box Incident

I upgraded the crayon textures using layered CSS gradients, refreshed the page, and discovered that every color swatch in the legend had turned white.

The issue came down to how browsers handle comma-separated `var()` values inside background shorthands.

I fixed it by separating `background-color`, `background-image`, and `background-size` rather than combining everything into one declaration.

### 2. Browser Caching

I replaced the entire logo SVG, refreshed the application, and somehow ended up looking at the old logo again.

The fix was to inline the SVG directly into `index.html` and add version parameters to the CSS and favicon references.

Apparently, changing a file and actually seeing that change are two separate activities.

### 3. Torn Paper Edges

My first attempt at creating torn notebook edges looked less like ripped paper and more like a low-poly object from a PS1 game.

I replaced that approach with layered SVG `feTurbulence` and `feDisplacementMap` filters, which gave the edges a much more organic appearance.
Now you may be asking why did i have to go for this paper torn feel, well the project that inspired me to do this had a paper and a handmade feel as well so i went for that

### 4. Making the UI Feel Handmade

Getting the notebook aesthetic right took more work than I expected.

I experimented with paper textures, crayon outlines, masking tape, handwritten typography, and slightly imperfect layouts. The difficult part was making everything feel intentionally handmade without sacrificing usability.

There's a fairly thin line between a handmade interface and a CSS accident. I spent some time finding it.

## Tech Stack

I kept WAYMARK framework-free. The project uses native web technologies, with no frontend framework or external runtime dependencies.

| Technology | Purpose |
|---|---|
| HTML5 | Semantic structure and inline SVG |
| CSS3 | Layout, animations, textures, and visual styling |
| Vanilla JavaScript (ES6) | Application logic and algorithms |
| SVG | Illustrations, icons, and visual effects |
| WOFF2 Fonts | Locally bundled typography |

No React, no Vite, and no complicated build pipeline. Just HTML, CSS, and JavaScript.

All fonts and assets are bundled locally, so the application works offline without making external network requests.

## Getting Started

Want to try WAYMARK yourself? Follow these steps to run it locally.

### Prerequisites

- Python 3 installed on your system.
- A modern web browser (Chrome, Firefox, Edge, etc.).
- Git (optional, if you want to clone the repository).

No Node.js, npm, or additional dependencies are required.

### Installation
Waymark will *NOT* work if you just click index.html, it needs a python server
**1. Clone the repository**

```bash
git clone 
```

Replace `YOUR_REPOSITORY_URL` with your actual GitHub repository URL.

**2. Navigate to the project directory**

```bash
cd Waymark
```

**3. Start the local Python server**

```bash
python -m http.server 8000
```

If you're using Windows and the command above doesn't work, try:

```bash
py -m http.server 8000
```

**4. Open WAYMARK in your browser**

Visit:

```text
http://localhost:8000
```

That's it! WAYMARK should now be running locally.

To stop the server, press `Ctrl + C` in your terminal.

## Project Structure

```text
Waymark/
├── index.html
├── README.md
├── css/
│   ├── main.css
│   ├── layout.css
│   ├── components.css
│   ├── visualizer.css
│   ├── animations.css
│   ├── handmade.css
│   └── v6.css
├── js/
│   ├── main.js
│   ├── visualizer.js
│   ├── grid.js
│   ├── algorithms/
│   │   ├── astar.js
│   │   ├── dijkstra.js
│   │   ├── bfs.js
│   │   ├── dfs.js
│   │   └── index.js
│   ├── maze/
│   │   ├── randomMaze.js
│   │   └── recursiveBacktracking.js
│   └── utils/
│       ├── animation.js
│       ├── helpers.js
│       └── statistics.js
└── assets/
    ├── images/
    ├── icons/
    ├── illustrations/
    └── fonts/
```

## What's Next?

There are a few things I'd like to add:

- **Weighted Terrain:** Introduce different movement costs through terrain types like mud, hills, and other obstacles. This would also make it possible to explore how weighted paths affect algorithm behavior.
- **Diagonal Movement:** Allow algorithms to move diagonally instead of being restricted to four directions.
- **More Maze Generators:** Add Prim's and Kruskal's algorithms for generating mazes.
- **Quiz Mode:** Let users predict which algorithm will perform better before running a comparison. Confidence is encouraged. Accuracy is another matter.

## Final Thoughts

WAYMARK started as a way to make pathfinding algorithms easier to understand. Somewhere along the way, it also turned into an excuse to spend an unreasonable amount of time recreating the look of a notebook in CSS.

I'm happy with the result. It combines interactive algorithm visualization with a visual style that feels a little different from the usual developer dashboard.

Turns out a pathfinding visualizer doesn't have to look like a pathfinding visualizer.

If i had to build this again it would defenetly take me less time as i have learnt a lot during this:)

**Built with JavaScript, questionable amounts of CSS, and a very specific commitment to notebook aesthetics.**
