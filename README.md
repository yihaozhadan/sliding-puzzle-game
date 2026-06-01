# Sliding Puzzle Game

A classic sliding puzzle game built with HTML, CSS, and vanilla JavaScript. Arrange numbers in ascending order with the empty space at the end to win!

## Features

- **Multiple Board Sizes**: Support for 3×3 through 8×8 grids
- **Custom Images**: Upload your own images to create personalized puzzles
- **Smart Solving**: A* algorithm with Manhattan distance heuristic to find optimal solutions
- **Manual Setup**: Create custom puzzle layouts with solvability validation
- **Step-by-Step Solution**: View and execute solution moves one at a time
- **Move & Time Tracking**: Monitor your progress with move counter and timer
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Smooth Animations**: Animated tile movements for better visual feedback

## How to Play

1. **Objective**: Arrange numbers from 1 to n²-1 in ascending order, with the empty space (0) at the bottom-right corner
2. **Movement**: Click any tile in the same row or column as the empty space to slide the entire segment
3. **Win Condition**: All numbers are in sequence with the empty space at the end

## Game Controls

- **Board Size**: Select grid size from 3×3 to 8×8
- **Custom Image**: Upload a JPG or PNG image (max 10MB) to create a personalized puzzle. The image will be automatically cropped to a square and divided into tiles
- **New Game**: Start a new game with current settings
- **Solve**: Use A* algorithm to find a solution
- **Next Move**: Execute the next step from the solution

**Solvability Rules**:
- Odd-sized boards (3×3, 5×5): Number of inversions must be even
- Even-sized boards (4×4, 6×6): Sum of inversions and empty space row number (from bottom) must be odd

## Smart Solving Algorithm

The game uses a weighted A* algorithm with:
- **Heuristic**: Manhattan distance from current position to goal
- **Priority Queue**: Efficient state exploration
- **Time Limits**: Prevents browser freezing on large boards
- **Weighted Search**: Higher heuristic weights for larger boards for faster results

**Note**: Finding optimal solutions is NP-hard. For 5×5 and larger boards, the solver may time out or find suboptimal solutions.

## Deployment to GitHub Pages

### Option 1: Using GitHub Web Interface

1. Create a new repository on GitHub or use an existing one
2. Upload the following files to the repository:
   - `index.html`
   - `styles.css`
   - `script.js`
   - `README.md`
3. Go to repository **Settings** → **Pages**
4. Under **Source**, select `main` branch and `/ (root)` folder
5. Click **Save**
6. Your site will be available at `https://yourusername.github.io/sliding-puzzle-game`

### Option 2: Using Git Command Line

```bash
# Initialize git repository
git init

# Add all files
git add .

# Commit changes
git commit -m "Initial commit"

# Add remote repository (replace with your repository URL)
git remote add origin https://github.com/yourusername/your-repo.git

# Push to GitHub
git branch -M main
git push -u origin main
```

Then enable GitHub Pages in repository settings as described above.

## File Structure

```
sliding-puzzle-game/
├── index.html      # Main HTML structure
├── styles.css      # Styling and responsive design
├── script.js       # Game logic and algorithms
└── README.md       # Documentation
```

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

Requires JavaScript enabled.

## Performance Notes

- Boards larger than 5×5 may experience slower solver performance
- The solver includes time limits to prevent browser freezing
- Manual setup with large boards may be challenging to solve optimally

## License

This project is open source and available for educational purposes.

