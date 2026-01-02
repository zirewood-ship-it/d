import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import NoiseOverlay from "@/components/NoiseOverlay";

const Terms = () => {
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
                Terms of Service
              </h1>
              
              <div className="prose prose-lg dark:prose-invert max-w-none text-foreground">
                <p className="text-muted-foreground">
                  Last updated: January 2026
                </p>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  1. Acceptance of Terms
                </h2>
                <p>
                  By accessing and using the services provided by Codaptive ("Company," "we," "our"), 
                  you agree to be bound by these Terms of Service. If you do not agree to these terms, 
                  please do not use our services.
                </p>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  2. Services
                </h2>
                <p>
                  Codaptive provides digital development services including but not limited to:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>Web development and engineering</li>
                  <li>Mobile application development</li>
                  <li>UI/UX design and branding</li>
                  <li>Digital marketing and SEO</li>
                  <li>Automation and AI integration</li>
                </ul>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  3. Project Engagement
                </h2>
                <p>
                  All project engagements are subject to a separate written agreement or proposal 
                  that outlines scope, timeline, deliverables, and payment terms. These Terms of 
                  Service supplement any such agreements.
                </p>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  4. Intellectual Property
                </h2>
                <p>
                  Upon full payment, clients receive ownership rights to the final deliverables 
                  as specified in the project agreement. We retain the right to showcase completed 
                  work in our portfolio unless otherwise agreed in writing.
                </p>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  5. Payment Terms
                </h2>
                <p>
                  Payment terms are specified in individual project proposals. Late payments may 
                  result in project delays or suspension of services. We reserve the right to 
                  charge interest on overdue amounts.
                </p>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  6. Client Responsibilities
                </h2>
                <p>Clients agree to:</p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>Provide accurate and complete project requirements</li>
                  <li>Respond to communications in a timely manner</li>
                  <li>Provide necessary assets and content as required</li>
                  <li>Complete review and approval processes within agreed timelines</li>
                </ul>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  7. Limitation of Liability
                </h2>
                <p>
                  To the maximum extent permitted by law, Codaptive shall not be liable for any 
                  indirect, incidental, special, consequential, or punitive damages arising from 
                  or related to your use of our services.
                </p>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  8. Confidentiality
                </h2>
                <p>
                  Both parties agree to maintain the confidentiality of proprietary information 
                  shared during the course of the engagement. This obligation survives termination 
                  of the business relationship.
                </p>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  9. Termination
                </h2>
                <p>
                  Either party may terminate a project engagement with written notice as specified 
                  in the project agreement. Upon termination, client shall pay for all work 
                  completed up to the termination date.
                </p>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  10. Governing Law
                </h2>
                <p>
                  These Terms of Service shall be governed by and construed in accordance with 
                  the laws of India. Any disputes shall be resolved in the courts of competent 
                  jurisdiction.
                </p>

                <h2 className="font-heading text-2xl font-semibold mt-8 mb-4">
                  11. Contact
                </h2>
                <p>
                  For questions regarding these Terms of Service, please contact us at:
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

export default Terms;
