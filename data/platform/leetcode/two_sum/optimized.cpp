#include <algorithm>
#include <utility>
#include <vector>

class Solution {
public:
    std::vector<int> twoSum(const std::vector<int>& nums, int target) {
        std::vector<std::pair<int, int>> pairs;
        for (int i = 0; i < static_cast<int>(nums.size()); ++i) pairs.emplace_back(nums[i], i);
        std::sort(pairs.begin(), pairs.end());
        int l = 0, r = static_cast<int>(pairs.size()) - 1; // @step:init
        while (l < r) {
            int total = pairs[l].first + pairs[r].first; // @step:check_pair
            if (total == target) return {pairs[l].second, pairs[r].second}; // @step:done
            if (total < target) ++l; // @step:move_left
            else --r; // @step:move_right
        }
        return {};
    }
};
