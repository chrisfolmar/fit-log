import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Home, ArrowLeft } from "lucide-react";
import { Helmet } from "react-helmet-async";

export default function NotFound() {
  return (
    <>
      <Helmet>
        <title>Page Not Found - FitLog</title>
      </Helmet>
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <div className="flex items-center justify-center h-14 w-14 rounded-full bg-muted mx-auto mb-4">
              <Home className="h-6 w-6 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold mb-2" data-testid="text-not-found-title">Page not found</h1>
            <p className="text-sm text-muted-foreground mb-6">
              The page you're looking for doesn't exist or may have been moved.
            </p>
            <div className="flex items-center justify-center gap-3">
              <Link href="/">
                <Button data-testid="button-go-home">
                  <ArrowLeft className="h-4 w-4 mr-1.5" />
                  Back to Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
