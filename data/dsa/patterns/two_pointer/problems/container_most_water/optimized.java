class Solution {
    public int maxArea(int[] height) {
        int l = 0, r = height.length - 1, best = 0; // @step:init
        while (l < r) {
            int h = Math.min(height[l], height[r]);
            int area = h * (r - l); // @step:calc_area
            if (area > best) {
                best = area; // @step:update_best
            }
            while (l < r && height[l] <= h) {
                l++; // @step:move_left
            }
            while (l < r && height[r] <= h) {
                r--; // @step:move_right
            }
        }
        return best; // @step:done
    }
}
