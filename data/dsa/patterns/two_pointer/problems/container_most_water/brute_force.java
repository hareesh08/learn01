class Solution {
    public int maxArea(int[] height) {
        int n = height.length;
        int best = 0; // @step:init
        for (int l = 0; l < n; l++) {
            for (int r = l + 1; r < n; r++) {
                int area = Math.min(height[l], height[r]) * (r - l); // @step:calc_area
                if (area > best) {
                    best = area; // @step:update_best
                }
            }
        }
        return best; // @step:done
    }
}
