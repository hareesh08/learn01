def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}  # @step:init
    for idx, val in enumerate(nums):
        comp = target - val  # @step:check_pair
        if comp in seen:
            return [seen[comp], idx]  # @step:done
        seen[val] = idx  # @step:store_seen
    return []
