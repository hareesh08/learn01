class Solution {
    public int maxArea(int[] height) {
        int l = 0, r = height.length - 1, best = 0; // @step:init
        while (l < r) {
            int area = Math.min(height[l], height[r]) * (r - l); // @step:calc_area
            if (area > best) {
                best = area; // @step:update_best
            }
            if (height[l] < height[r]) {
                l++; // @step:move_left
            } else {
                r--; // @step:move_right
            }
        }
        return best; // @step:done
    }
}
