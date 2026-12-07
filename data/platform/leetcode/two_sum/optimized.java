import java.util.Arrays;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        int[][] pairs = new int[nums.length][2];
        for (int i = 0; i < nums.length; i++) pairs[i] = new int[] {nums[i], i};
        Arrays.sort(pairs, (a, b) -> Integer.compare(a[0], b[0]));
        int l = 0, r = pairs.length - 1; // @step:init
        while (l < r) {
            int total = pairs[l][0] + pairs[r][0]; // @step:check_pair
            if (total == target) return new int[] {pairs[l][1], pairs[r][1]}; // @step:done
            if (total < target) l++; // @step:move_left
            else r--; // @step:move_right
        }
        return new int[] {};
    }
}
