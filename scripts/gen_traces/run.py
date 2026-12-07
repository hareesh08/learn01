"""Generate deterministic step traces for problem approaches.

Usage:
    python scripts/gen_traces/run.py
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data"


def write_trace(path: Path, payload: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")


def gen_container_most_water(height: list[int]) -> None:
    prob = DATA / "dsa" / "patterns" / "two_pointer" / "problems" / "container_most_water" / "steps"
    n = len(height)

    # 1. Brute force
    bf_steps: list[dict[str, Any]] = [
        {"marker": "init", "state": {"l": 0, "r": n - 1, "best": 0}, "narration": "Initialize best = 0."}
    ]
    best = 0
    for l in range(n):
        for r in range(l + 1, n):
            area = min(height[l], height[r]) * (r - l)
            bf_steps.append(
                {
                    "marker": "calc_area",
                    "state": {"l": l, "r": r, "area": area, "best": best},
                    "highlight": {"bars": [l, r], "tone": "blue"},
                    "narration": f"Pair ({l}, {r}): area = min({height[l]}, {height[r]}) * {r - l} = {area}.",
                }
            )
            if area > best:
                best = area
                bf_steps.append(
                    {
                        "marker": "update_best",
                        "state": {"l": l, "r": r, "area": area, "best": best},
                        "highlight": {"bars": [l, r], "tone": "green"},
                        "narration": f"New best area = {best}.",
                    }
                )
    bf_steps.append({"marker": "done", "state": {"l": n - 1, "r": n - 1, "best": best}, "narration": f"Finished. Maximum area = {best}."})
    write_trace(prob / "brute_force.json", {"schema_version": 1, "input": {"height": height}, "steps": bf_steps})

    # 2. Optimized (skip shorter)
    optz_steps: list[dict[str, Any]] = []
    l, r, best = 0, n - 1, 0
    optz_steps.append({"marker": "init", "state": {"l": l, "r": r, "best": best}, "narration": "Start pointers at both ends."})
    while l < r:
        h = min(height[l], height[r])
        area = h * (r - l)
        optz_steps.append(
            {
                "marker": "calc_area",
                "state": {"l": l, "r": r, "area": area, "best": best},
                "highlight": {"bars": [l, r], "tone": "blue"},
                "narration": f"Area between {l} and {r} is {area} (limiting height {h}).",
            }
        )
        if area > best:
            best = area
            optz_steps.append(
                {
                    "marker": "update_best",
                    "state": {"l": l, "r": r, "area": area, "best": best},
                    "highlight": {"bars": [l, r], "tone": "green"},
                    "narration": f"New best area = {best}.",
                }
            )
        while l < r and height[l] <= h:
            l += 1
            optz_steps.append({"marker": "move_left", "state": {"l": l, "r": r, "best": best}, "narration": f"Skip left bar <= {h}; l -> {l}."})
        while l < r and height[r] <= h:
            r -= 1
            optz_steps.append({"marker": "move_right", "state": {"l": l, "r": r, "best": best}, "narration": f"Skip right bar <= {h}; r -> {r}."})
    optz_steps.append({"marker": "done", "state": {"l": l, "r": r, "best": best}, "narration": f"Done. Maximum area = {best}."})
    write_trace(prob / "optimized.json", {"schema_version": 1, "input": {"height": height}, "steps": optz_steps})

    # 3. Optimal (two pointers)
    opt_steps: list[dict[str, Any]] = []
    l, r, best = 0, n - 1, 0
    opt_steps.append({"marker": "init", "state": {"l": l, "r": r, "best": best}, "narration": "Start with L = 0 and R = n - 1."})
    while l < r:
        area = min(height[l], height[r]) * (r - l)
        opt_steps.append(
            {
                "marker": "calc_area",
                "state": {"l": l, "r": r, "area": area, "best": best},
                "highlight": {"bars": [l, r], "tone": "blue"},
                "narration": f"Compute area({l}, {r}) = min({height[l]}, {height[r]}) * {r - l} = {area}.",
            }
        )
        if area > best:
            best = area
            opt_steps.append(
                {
                    "marker": "update_best",
                    "state": {"l": l, "r": r, "area": area, "best": best},
                    "highlight": {"bars": [l, r], "tone": "green"},
                    "narration": f"Update best = {best}.",
                }
            )
        if height[l] < height[r]:
            l += 1
            opt_steps.append({"marker": "move_left", "state": {"l": l, "r": r, "best": best}, "narration": f"Left wall is shorter; advance L to {l}."})
        else:
            r -= 1
            opt_steps.append({"marker": "move_right", "state": {"l": l, "r": r, "best": best}, "narration": f"Right wall is shorter/equal; move R to {r}."})
    opt_steps.append({"marker": "done", "state": {"l": l, "r": r, "best": best}, "narration": f"Pointers met. Maximum area = {best}."})
    write_trace(prob / "optimal.json", {"schema_version": 1, "input": {"height": height}, "steps": opt_steps})


def gen_two_sum(nums: list[int], target: int) -> None:
    prob = DATA / "platform" / "leetcode" / "two_sum" / "steps"
    n = len(nums)

    # Brute force
    bf: list[dict[str, Any]] = [{"marker": "init", "state": {"l": 0, "r": 1, "target": target}, "narration": f"Search pairs summing to {target}."}]
    found = False
    for l in range(n):
        for r in range(l + 1, n):
            s = nums[l] + nums[r]
            bf.append({"marker": "check_pair", "state": {"l": l, "r": r, "sum": s, "target": target}, "narration": f"Check nums[{l}] + nums[{r}] = {s}."})
            if s == target:
                bf.append({"marker": "done", "state": {"l": l, "r": r, "sum": s, "target": target, "found": True}, "highlight": {"indices": [l, r], "tone": "green"}, "narration": f"Found [{l}, {r}]."})
                found = True
                break
        if found:
            break
    write_trace(prob / "brute_force.json", {"schema_version": 1, "input": {"nums": nums, "target": target}, "steps": bf})

    # Sorted two pointers
    pairs = sorted((v, i) for i, v in enumerate(nums))
    sorted_nums = [p[0] for p in pairs]
    l, r = 0, n - 1
    optz: list[dict[str, Any]] = [{"marker": "init", "state": {"nums": sorted_nums, "l": l, "r": r, "target": target}, "narration": "Sort pairs and place L, R at ends."}]
    while l < r:
        s = pairs[l][0] + pairs[r][0]
        optz.append({"marker": "check_pair", "state": {"nums": sorted_nums, "l": l, "r": r, "sum": s, "target": target}, "narration": f"Sum = {pairs[l][0]} + {pairs[r][0]} = {s}."})
        if s == target:
            optz.append({"marker": "done", "state": {"nums": sorted_nums, "l": l, "r": r, "sum": s, "target": target, "found": True}, "highlight": {"indices": [l, r], "tone": "green"}, "narration": f"Found original indices [{pairs[l][1]}, {pairs[r][1]}]."})
            break
        if s < target:
            l += 1
            optz.append({"marker": "move_left", "state": {"nums": sorted_nums, "l": l, "r": r, "target": target}, "narration": f"Sum < {target}; move L to {l}."})
        else:
            r -= 1
            optz.append({"marker": "move_right", "state": {"nums": sorted_nums, "l": l, "r": r, "target": target}, "narration": f"Sum > {target}; move R to {r}."})
    write_trace(prob / "optimized.json", {"schema_version": 1, "input": {"nums": nums, "target": target}, "steps": optz})

    # Optimal hash map
    seen: dict[int, int] = {}
    opt: list[dict[str, Any]] = [{"marker": "init", "state": {"l": 0, "r": 0, "target": target}, "narration": "Initialize empty hash map."}]
    for idx, val in enumerate(nums):
        comp = target - val
        opt.append({"marker": "check_pair", "state": {"l": idx, "r": idx, "sum": val, "target": target}, "narration": f"Need complement {comp} for nums[{idx}] = {val}."})
        if comp in seen:
            opt.append({"marker": "done", "state": {"l": seen[comp], "r": idx, "sum": target, "target": target, "found": True}, "highlight": {"indices": [seen[comp], idx], "tone": "green"}, "narration": f"Complement {comp} found at {seen[comp]}! Return [{seen[comp]}, {idx}]."})
            break
        seen[val] = idx
        opt.append({"marker": "store_seen", "state": {"l": idx, "r": idx, "target": target}, "narration": f"Store {val} -> {idx} in map."})
    write_trace(prob / "optimal.json", {"schema_version": 1, "input": {"nums": nums, "target": target}, "steps": opt})


if __name__ == "__main__":
    gen_container_most_water([1, 8, 6, 2, 5, 4, 8, 3, 7])
    gen_two_sum([2, 7, 11, 15], 9)
    print("Traces generated.")
