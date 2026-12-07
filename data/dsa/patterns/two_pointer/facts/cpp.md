# C++ Facts for Two Pointers

- **Containers:** `const std::vector<int>& height` passes by const reference with `O(1)` `operator[]` access.
- **Algorithms:** `std::min`, `std::max`, and `std::sort(v.begin(), v.end())` live in `<algorithm>`.
- **Hash lookups:** `std::unordered_map<int, int>` provides `O(1)` average lookup when index preservation is required.
- **Size types:** Cast `static_cast<int>(height.size()) - 1` before subtracting `1` to avoid `size_t` underflow on empty inputs.
