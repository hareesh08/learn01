def two_sum(nums: list[int], target: int) -> list[int]:
    n = len(nums)  # @step:init
    for l in range(n):
        for r in range(l + 1, n):
            if nums[l] + nums[r] == target:  # @step:check_pair
                return [l, r]  # @step:done
    return []
