import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Home } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"; // Importing from your uploaded file

interface SeoBreadcrumbsProps {
  items: { label: string; path?: string }[];
}

const SeoBreadcrumbs = ({ items }: SeoBreadcrumbsProps) => {
  // 1. Generate Google SEO Schema (JSON-LD)
  const schemaData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://codaptive.online"
      },
      ...items.map((item, index) => ({
        "@type": "ListItem",
        "position": index + 2,
        "name": item.label,
        "item": item.path ? `https://codaptive.online${item.path}` : undefined
      }))
    ]
  };

  return (
    <>
      {/* Invisible SEO Data */}
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(schemaData)}</script>
      </Helmet>

      {/* Visual Breadcrumb (Using your UI component) */}
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          
          {/* Home Link */}
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/" className="flex items-center gap-1">
                <Home className="w-3.5 h-3.5" />
                Home
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />

          {/* Dynamic Links */}
          {items.map((item, index) => {
            const isLast = index === items.length - 1;

            return (
              <div key={item.label} className="flex items-center gap-1.5 sm:gap-2.5">
                <BreadcrumbItem>
                  {isLast || !item.path ? (
                    <BreadcrumbPage>{item.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link to={item.path}>{item.label}</Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {!isLast && <BreadcrumbSeparator />}
              </div>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
    </>
  );
};

export default SeoBreadcrumbs;