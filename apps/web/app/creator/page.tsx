"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { TemplateCreator } from "../../components/TemplateCreator";
import { ProfessionalPhotoCreator } from "../../components/ProfessionalPhotoCreator";

function CreatorContent() {
  const searchParams = useSearchParams();
  const templateType = searchParams.get('templateType');
  const templateId = searchParams.get('templateId');

  // If it's a professional template, show the professional photo creator
  if (templateType === 'professional') {
    return <ProfessionalPhotoCreator templateId={templateId} />;
  }

  // Otherwise show the regular template creator
  return <TemplateCreator />;
}

export default function CreatorPage() {
  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<div>Loading Creator...</div>}>
        <CreatorContent />
      </Suspense>
    </div>
  );
}
