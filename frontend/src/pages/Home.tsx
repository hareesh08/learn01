import { ArrowRight } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { useContentStore } from "../store/content";

export function Home() {
  const navigate = useNavigate();
  const rootNodes = useContentStore((s) => s.tree[""]);
  const loadTree = useContentStore((s) => s.loadTree);

  useEffect(() => {
    if (!rootNodes) void loadTree("");
  }, [rootNodes, loadTree]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-bold text-fg">Interactive DSA & System Design Studio</h1>
      <p className="max-w-lg text-sm text-muted">
        Select a topic from the Explorer sidebar or jump straight into the first Two Pointers
        problem with synchronized multi-language code and live SVG visualization.
      </p>
      <Button
        variant="active"
        onClick={() =>
          navigate("/learn/dsa/patterns/two_pointer/problems/container_most_water")
        }
      >
        <span>Open Container With Most Water</span>
        <ArrowRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
