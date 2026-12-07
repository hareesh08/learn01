import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";

export function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <h1 className="text-xl font-bold text-fg">Page Not Found</h1>
      <p className="text-sm text-muted">The requested route does not exist.</p>
      <Link to="/">
        <Button>Return Home</Button>
      </Link>
    </div>
  );
}
