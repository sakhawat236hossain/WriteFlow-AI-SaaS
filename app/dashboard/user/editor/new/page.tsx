"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function NewEditorRedirectPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get("templateId");

  React.useEffect(() => {
    const createDocAndRedirect = async () => {
      try {
        // Trigger a request to the backend document creation endpoint
        const res = await fetch("/api/documents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: "Untitled AI Draft",
            category: "Blog",
            templateId: templateId || undefined,
          }),
        });

        const data = await res.json();
        
        if (data.success && data.data) {
          // Redirect straight to the editor page
          router.push(`/dashboard/user/editor/${data.data._id}`);
        } else {
          router.push("/dashboard/user/documents");
        }
      } catch (err) {
        console.error("Failed to initialize document:", err);
        router.push("/dashboard/user/documents");
      }
    };

    createDocAndRedirect();
  }, [templateId, router]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
        <p className="text-sm font-semibold text-muted-foreground">Initializing new document outline...</p>
      </div>
    </div>
  );
}
