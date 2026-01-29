import { Helmet } from "react-helmet"; // Ensure you have react-helmet or react-helmet-async installed

interface SchemaJSONLDProps {
  url: string;
  title: string;
  description: string;
  image?: string;
  publishedAt?: string;
  author?: string;
  siteTitle?: string;
}

const SchemaJSONLD = ({
  url,
  title,
  description,
  image,
  publishedAt,
  author,
  siteTitle = "Codaptive Solutions", // Default site name
}: SchemaJSONLDProps) => {
  
  // Construct the structured data object
  const schemaData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": url
    },
    "headline": title,
    "description": description,
    "image": image ? [image] : [],
    "datePublished": publishedAt || new Date().toISOString(),
    "dateModified": publishedAt || new Date().toISOString(), // Update this if you have a 'updated_at' field
    "author": {
      "@type": "Person",
      "name": author || "Codaptive Team"
    },
    "publisher": {
      "@type": "Organization",
      "name": siteTitle,
      "logo": {
        "@type": "ImageObject",
        "url": "https://codaptive.online/logo.png" // REPLACE with your actual logo URL
      }
    }
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(schemaData)}
      </script>
    </Helmet>
  );
};

export default SchemaJSONLD;