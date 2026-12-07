#include <algorithm>
#include <vector>

class Solution {
public:
    int maxArea(const std::vector<int>& height) {
        int n = static_cast<int>(height.size());
        int best = 0; // @step:init
        for (int l = 0; l < n; ++l) {
            for (int r = l + 1; r < n; ++r) {
                int area = std::min(height[l], height[r]) * (r - l); // @step:calc_area
                if (area > best) {
                    best = area; // @step:update_best
                }
            }
        }
        return best; // @step:done
    }
};
