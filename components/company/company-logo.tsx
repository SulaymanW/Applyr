"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Loader2 } from "lucide-react";

interface CompanyLogoProps {
  companyName: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: { container: "h-8 w-8", text: "text-xs" },
  md: { container: "h-12 w-12", text: "text-sm" },
  lg: { container: "h-16 w-16", text: "text-base" },
};

export function CompanyLogo({
  companyName,
  size = "md",
  className = "",
}: CompanyLogoProps) {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchLogo = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(
          `/api/company/logo?company=${encodeURIComponent(companyName)}`
        );

        if (!response.ok) throw new Error("Logo fetch failed");

        const data = await response.json();
        setLogoUrl(data.logo);
      } catch (error) {
        console.error("Logo fetch error:", error);
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };

    if (companyName) {
      fetchLogo();
    }
  }, [companyName]);

  const sizeConfig = sizeMap[size];
  const initials = companyName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  if (isLoading) {
    return (
      <div className={`${sizeConfig.container} rounded-lg flex items-center justify-center bg-muted ${className}`}>
        <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (logoUrl && !error) {
    return (
      <div className={`${sizeConfig.container} rounded-lg overflow-hidden bg-white ${className}`}>
        <Image
          src={logoUrl}
          alt={companyName}
          width={64}
          height={64}
          className="w-full h-full object-contain"
          onError={() => setError(true)}
        />
      </div>
    );
  }

  return (
    <Avatar className={`${sizeConfig.container} ${className}`}>
      <AvatarFallback className={`bg-gradient-to-br from-blue-500 to-purple-500 text-white font-semibold ${sizeConfig.text}`}>
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
