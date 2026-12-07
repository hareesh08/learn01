def max_area(height: list[int]) -> int:
    l, r, best = 0, len(height) - 1, 0  # @step:init
    while l < r:
        h = min(height[l], height[r])
        area = h * (r - l)  # @step:calc_area
        if area > best:
            best = area  # @step:update_best
        while l < r and height[l] <= h:
            l += 1  # @step:move_left
        while l < r and height[r] <= h:
            r -= 1  # @step:move_right
    return best  # @step:done
