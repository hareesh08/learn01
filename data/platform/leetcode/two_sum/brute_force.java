class Solution {
    public int[] twoSum(int[] nums, int target) {
        int n = nums.length; // @step:init
        for (int l = 0; l < n; l++) {
            for (int r = l + 1; r < n; r++) {
                if (nums[l] + nums[r] == target) { // @step:check_pair
                    return new int[] {l, r}; // @step:done
                }
            }
        }
        return new int[] {};
    }
}
