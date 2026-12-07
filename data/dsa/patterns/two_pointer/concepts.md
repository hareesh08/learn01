# Two Pointers Pattern

Two pointers is a linear-time technique where two indices (`left` and `right`, or `slow` and `fast`) traverse a sequence in a coordinated way so each element is visited at most a constant number of times.

## Core Variants

- **Opposite-Ends (Converging):** Start `l = 0`, `r = n - 1` and move inward based on a monotonic or greedy invariant (e.g., Container With Most Water, Two Sum II).
- **Same-Direction (Fast / Slow):** Both pointers start at `0`; `fast` explores while `slow` tracks the write boundary or cycle state.
- **Sliding Window:** A special case of same-direction pointers maintaining a valid contiguous range `[l, r]`.

## Why It Works

Instead of checking all `n(n - 1) / 2` pairs, each pointer movement eliminates an entire row or column of suboptimal pairs in `O(1)` time, yielding `O(n)` total work and `O(1)` extra space.
