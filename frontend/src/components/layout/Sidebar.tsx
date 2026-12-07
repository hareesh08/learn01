import { ChevronDown, ChevronRight, FileCode2, Folder } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useContentStore } from "../../store/content";
import { useWorkspaceStore } from "../../store/workspace";
import type { TreeNode } from "../../types/content";

function TreeBranch({ node, depth }: { node: TreeNode; depth: number }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const children = useContentStore((s) => s.tree[node.path]);
  const loadTree = useContentStore((s) => s.loadTree);
  const activePath = useWorkspaceStore((s) => s.activePath);
  const navigate = useNavigate();

  useEffect(() => {
    if (expanded && node.children_count > 0 && !children) {
      void loadTree(node.path);
    }
  }, [expanded, node.path, node.children_count, children, loadTree]);

  const isSelected = activePath === node.path;
  const isContentLeaf = node.kind === "problem" || node.kind === "pattern";

  const handleClick = () => {
    if (node.children_count > 0) {
      setExpanded((v) => !v);
    }
    if (isContentLeaf) {
      navigate(`/learn/${node.path}`);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        className={`flex w-full items-center gap-1.5 rounded px-2 py-1.5 text-left text-xs transition-colors ${
          isSelected
            ? "bg-fg font-semibold text-bg"
            : "text-fg hover:bg-surface-alt"
        }`}
      >
        {node.children_count > 0 ? (
          expanded ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted" />
          )
        ) : (
          <FileCode2 className="h-3.5 w-3.5 shrink-0 text-accent-blue" />
        )}
        {node.children_count > 0 && <Folder className="h-3.5 w-3.5 shrink-0 text-muted" />}
        <span className="truncate">{node.title}</span>
      </button>

      {expanded && children && (
        <div className="mt-0.5 space-y-0.5">
          {children.map((child) => (
            <TreeBranch key={child.path} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const rootNodes = useContentStore((s) => s.tree[""]);
  const loadTree = useContentStore((s) => s.loadTree);

  useEffect(() => {
    if (!rootNodes) {
      void loadTree("");
    }
  }, [rootNodes, loadTree]);

  return (
    <aside
      aria-label="Content navigation"
      className="w-64 shrink-0 overflow-y-auto border-r border-border bg-surface p-2"
    >
      <div className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
        Explorer
      </div>
      <div className="mt-1 space-y-0.5">
        {(rootNodes ?? []).map((node) => (
          <TreeBranch key={node.path} node={node} depth={0} />
        ))}
      </div>
    </aside>
  );
}
