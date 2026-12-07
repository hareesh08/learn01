def two_sum(nums: list[int], target: int) -> list[int]:
    pairs = sorted((val, idx) for idx, val in enumerate(nums))
    l, r = 0, len(pairs) - 1  # @step:init
    while l < r:
        total = pairs[l][0] + pairs[r][0]  # @step:check_pair
        if total == target:
            return [pairs[l][1], pairs[r][1]]  # @step:done
        if total < target:
            l += 1  # @step:move_left
        else:
            r -= 1  # @step:move_right
    return []
