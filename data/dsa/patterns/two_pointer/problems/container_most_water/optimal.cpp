#include <algorithm>
#include <vector>

class Solution {
public:
    int maxArea(const std::vector<int>& height) {
        int l = 0, r = static_cast<int>(height.size()) - 1, best = 0; // @step:init
        while (l < r) {
            int area = std::min(height[l], height[r]) * (r - l); // @step:calc_area
            if (area > best) {
                best = area; // @step:update_best
            }
            if (height[l] < height[r]) {
                ++l; // @step:move_left
            } else {
                --r; // @step:move_right
            }
        }
        return best; // @step:done
    }
};
