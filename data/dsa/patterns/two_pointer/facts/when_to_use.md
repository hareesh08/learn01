# When to Use Which Data Structure

- **Sorted Array / Monotonic Property -> Two Pointers (`O(1)` space):** Best when you can safely discard one end per step without missing the optimum.
- **Unsorted Array + Need Original Indices -> Hash Map (`O(n)` space):** Best for exact complement lookups (like Two Sum) where sorting would lose indices.
- **Contiguous Subarray Constraint -> Sliding Window (`O(1)`–`O(k)` space):** Best when expanding `r` and shrinking `l` maintains a window invariant.
- **Next Greater / Smaller Element -> Monotonic Stack (`O(n)` space):** Use when decisions depend on nearest taller/shorter neighbors rather than global endpoints.
