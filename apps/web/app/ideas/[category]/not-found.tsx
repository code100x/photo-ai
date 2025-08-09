import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background pt-20 flex items-center justify-center">
      <div className="text-center max-w-md mx-auto px-4">
        <div className="mb-6">
          <h1 className="text-6xl font-bold text-muted-foreground mb-2">404</h1>
          <h2 className="text-2xl font-semibold mb-2">Category Not Found</h2>
          <p className="text-muted-foreground">
            Sorry, we couldn't find the photo category you're looking for.
          </p>
        </div>
        
        <div className="space-y-4">
          <Link
            href="/ideas"
            className="inline-flex items-center px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to All Ideas
          </Link>
          
          <div className="text-sm text-muted-foreground">
            <p>Browse our complete collection of</p>
            <p className="font-semibold text-foreground">146 photo categories</p>
          </div>
        </div>
      </div>
    </div>
  );
}
