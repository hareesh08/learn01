# Container With Most Water

Given an integer array `height` of length `n`, find two vertical lines at indices `l` and `r` (`l < r`) that together with the x-axis form a container holding the maximum amount of water.

- **Area formula:** `min(height[l], height[r]) * (r - l)`
- **Example:** `height = [1, 8, 6, 2, 5, 4, 8, 3, 7]` -> **49** (between index `1` and index `8`).

## Approaches

- **Brute Force (`O(n²)`, `O(1)`):** Check every pair `(l, r)`.
- **Optimized (`O(n)`, `O(1)`):** Two pointers from ends, skipping bars strictly shorter than the current limiting height.
- **Optimal (`O(n)`, `O(1)`):** Standard converging two pointers; always advance the shorter wall.
