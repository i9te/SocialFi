import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import Link from "next/link"; // Recommended import
import { Button } from "@/components/ui/button"; // Recommended import

export default function Custom404() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-muted">
      <Card className="w-full max-w-md mx-4 text-center">
        <CardContent className="pt-8">
          <div className="flex justify-center mb-4">
            <AlertCircle className="h-12 w-12 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">404 - Page Not Found</h1>
          <p className="mt-4 text-sm text-muted-foreground">
            Sorry, the page you are looking for does not exist or has been moved.
          </p>
          <div className="mt-6">
            <Link href="/" passHref>
              <Button>Go Back Home</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
