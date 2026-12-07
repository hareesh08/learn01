# Java Facts for Two Pointers

- **Arrays vs Lists:** `int[] height` gives zero-boxing `O(1)` access (`height.length`, `height[l]`).
- **Sorting:** `Arrays.sort(nums)` uses Dual-Pivot Quicksort for primitives (`O(n log n)`).
- **Maps for unsorted pairs:** `HashMap<Integer, Integer>` gives `O(1)` amortized lookup when sorting would destroy original indices.
- **Overflow guard:** Use `long` if products of heights or sums can exceed `Integer.MAX_VALUE`.
