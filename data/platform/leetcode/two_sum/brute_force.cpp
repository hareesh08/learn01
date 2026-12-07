#include <vector>

class Solution {
public:
    std::vector<int> twoSum(const std::vector<int>& nums, int target) {
        int n = static_cast<int>(nums.size()); // @step:init
        for (int l = 0; l < n; ++l) {
            for (int r = l + 1; r < n; ++r) {
                if (nums[l] + nums[r] == target) { // @step:check_pair
                    return {l, r}; // @step:done
                }
            }
        }
        return {};
    }
};
