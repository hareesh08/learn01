import java.util.HashMap;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        HashMap<Integer, Integer> seen = new HashMap<>(); // @step:init
        for (int idx = 0; idx < nums.length; idx++) {
            int comp = target - nums[idx]; // @step:check_pair
            if (seen.containsKey(comp)) {
                return new int[] {seen.get(comp), idx}; // @step:done
            }
            seen.put(nums[idx], idx); // @step:store_seen
        }
        return new int[] {};
    }
}
