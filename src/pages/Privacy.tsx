import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import NoiseOverlay from "@/components/NoiseOverlay";

const Privacy = () => {
  return (
    <>
      <NoiseOverlay />
      <div className="min-h-screen bg-background transition-colors duration-500">
        <Navbar />
        <main className="pt-24 pb-16">
          <div className="container mx-auto px-6 max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-8">
                Privacy Policy
              </h1>
              
              <div className="prose prose-lg dark:prose-invert max-w-none text-foreground">
                <p className="text-muted-foreground">
                  Last updated: January 2026
                </p>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  1. Information We Collect
                </h2>
                <p>
                  Codaptive ("we," "our," or "us") collects information you provide directly to us, including:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>Name and contact information (email, phone number)</li>
                  <li>Project details and requirements submitted through our contact forms</li>
                  <li>Communication history between you and our team</li>
                  <li>Any other information you choose to provide</li>
                </ul>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  2. How We Use Your Information
                </h2>
                <p>We use the information we collect to:</p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>Respond to your inquiries and provide customer support</li>
                  <li>Deliver the services you request</li>
                  <li>Send you project updates and relevant communications</li>
                  <li>Improve our website and services</li>
                  <li>Comply with legal obligations</li>
                </ul>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  3. Information Sharing
                </h2>
                <p>
                  We do not sell, trade, or rent your personal information to third parties. 
                  We may share your information only in the following circumstances:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>With your consent or at your direction</li>
                  <li>With service providers who assist in our operations</li>
                  <li>To comply with legal requirements or protect our rights</li>
                </ul>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  4. Data Security
                </h2>
                <p>
                  We implement appropriate technical and organizational measures to protect 
                  your personal information against unauthorized access, alteration, disclosure, 
                  or destruction. However, no method of transmission over the Internet is 100% secure.
                </p>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  5. Cookies and Tracking
                </h2>
                <p>
                  Our website may use cookies and similar tracking technologies to enhance 
                  your experience. You can control cookie preferences through your browser settings.
                </p>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  6. Your Rights
                </h2>
                <p>You have the right to:</p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>Access the personal information we hold about you</li>
                  <li>Request correction of inaccurate information</li>
                  <li>Request deletion of your personal information</li>
                  <li>Opt out of marketing communications</li>
                </ul>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  7. Contact Us
                </h2>
                <p>
                  If you have any questions about this Privacy Policy, please contact us at:
                </p>
                <p className="text-primary">
                  codaptive@zohomail.in
                </p>
              </div>
            </motion.div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Privacy;
