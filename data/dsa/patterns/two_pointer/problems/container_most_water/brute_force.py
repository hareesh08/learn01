def max_area(height: list[int]) -> int:
    n = len(height)
    best = 0  # @step:init
    for l in range(n):
        for r in range(l + 1, n):
            area = min(height[l], height[r]) * (r - l)  # @step:calc_area
            if area > best:
                best = area  # @step:update_best
    return best  # @step:done
