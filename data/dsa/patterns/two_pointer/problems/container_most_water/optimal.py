def max_area(height: list[int]) -> int:
    l, r, best = 0, len(height) - 1, 0  # @step:init
    while l < r:
        area = min(height[l], height[r]) * (r - l)  # @step:calc_area
        if area > best:
            best = area  # @step:update_best
        if height[l] < height[r]:
            l += 1  # @step:move_left
        else:
            r -= 1  # @step:move_right
    return best  # @step:done
