#include <unordered_map>
#include <vector>

class Solution {
public:
    std::vector<int> twoSum(const std::vector<int>& nums, int target) {
        std::unordered_map<int, int> seen; // @step:init
        for (int idx = 0; idx < static_cast<int>(nums.size()); ++idx) {
            int comp = target - nums[idx]; // @step:check_pair
            if (seen.count(comp)) {
                return {seen[comp], idx}; // @step:done
            }
            seen[nums[idx]] = idx; // @step:store_seen
        }
        return {};
    }
};
