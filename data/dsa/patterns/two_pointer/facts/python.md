# Python Facts for Two Pointers

- **Indexing:** `list` supports `O(1)` random access (`height[l]`, `height[r]`).
- **Tuple swap / init:** `l, r = 0, len(height) - 1` initializes both pointers cleanly.
- **Sorting:** `nums.sort()` is `O(n log n)` Timsort in-place; use `enumerate` if original indices are needed.
- **Collections:** `collections.Counter` or `dict` complements two-pointer problems when unsorted lookups are faster.
