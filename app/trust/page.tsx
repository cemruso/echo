import type { Metadata } from "next";
import {
  Shield,
  Lock,
  Server,
  Database,
  Globe,
  FileCheck,
  CheckCircle,
  AlertCircle,
  Clock,
  Building2,
  Eye,
  Key,
  RefreshCw,
  Users,
  FileText,
  Scale,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Trust Center | Echo",
  description:
    "Learn about Echo's security practices, data protection measures, and compliance certifications.",
};

function Section({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("py-12 border-b border-border", className)}>
      <div className="mb-8">
        <h2 className="text-2xl font-semibold tracking-tight mb-2">{title}</h2>
        {description ? (
          <p className="text-muted-foreground max-w-2xl">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function ProviderCard({
  name,
  description,
  certifications,
  logo,
}: {
  name: string;
  description: string;
  certifications: string[];
  logo: React.ReactNode;
}) {
  return (
    <Card className="bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center size-10 rounded-md bg-secondary text-foreground">
            {logo}
          </div>
          <CardTitle className="text-lg font-medium">{name}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">{description}</p>
        <div className="flex flex-wrap gap-2">
          {certifications.map((cert) => (
            <Badge key={cert} variant="secondary" className="text-xs">
              {cert}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function PolicyItem({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-4 py-4 border-b border-border last:border-0">
      <div className="flex items-center justify-center size-10 rounded-md bg-secondary shrink-0">
        <Icon className="size-5 text-foreground" />
      </div>
      <div>
        <h3 className="font-medium mb-1">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function DataFlowDiagram() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
      <Card className="bg-secondary/50">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex items-center justify-center size-8 rounded-full bg-primary/10">
              <Users className="size-4 text-primary" />
            </div>
            <span className="font-medium">Client</span>
          </div>
          <p className="text-sm text-muted-foreground">
            All connections use TLS 1.3 encryption
          </p>
        </CardContent>
      </Card>

      <Card className="bg-secondary/50">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex items-center justify-center size-8 rounded-full bg-primary/10">
              <Shield className="size-4 text-primary" />
            </div>
            <span className="font-medium">Edge Network</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Vercel Edge with WAF, DDoS protection, and firewall rules
          </p>
        </CardContent>
      </Card>

      <Card className="bg-secondary/50">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex items-center justify-center size-8 rounded-full bg-primary/10">
              <Database className="size-4 text-primary" />
            </div>
            <span className="font-medium">Data Layer</span>
          </div>
          <p className="text-sm text-muted-foreground">
            AES-256 encryption at rest, isolated tenancy
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function TrustCenterPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-6 py-16">
        {/* Header */}
        <header className="pb-12 border-b border-border">
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-8 inline-block"
          >
            &larr; Back to Echo
          </Link>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight mb-3">
                Trust Center
              </h1>
              <p className="text-lg text-muted-foreground max-w-xl">
                Security, privacy, and compliance are foundational to how we
                build and operate Echo. This page provides transparency into our
                practices and the infrastructure that protects your data.
              </p>
            </div>

            <div className="flex flex-col gap-2 shrink-0">
              <Badge
                variant="outline"
                className="border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-400 px-3 py-1.5"
              >
                <Clock className="size-3.5 mr-1.5" />
                SOC 2 Type II In Progress
              </Badge>
              <span className="text-xs text-muted-foreground">
                Certification expected Q2 2026
              </span>
            </div>
          </div>
        </header>

        {/* Company Information */}
        <Section title="Company Information">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 mb-3">
                  <Building2 className="size-5 text-muted-foreground" />
                  <span className="font-medium">Corporate Entity</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Echo Inc. is a Delaware, USA incorporated company with a
                  subsidiary operating in Turkey for local market operations and
                  customer support.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 mb-3">
                  <Globe className="size-5 text-muted-foreground" />
                  <span className="font-medium">Infrastructure Region</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  All production infrastructure is hosted in the United States
                  (US regions) through our certified cloud providers.
                </p>
              </CardContent>
            </Card>
          </div>
        </Section>

        {/* Infrastructure Providers */}
        <Section
          title="Infrastructure Partners"
          description="We leverage industry-leading cloud providers with enterprise-grade security certifications. Our security posture is built on their foundation."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ProviderCard
              name="Vercel"
              description="Hosting, edge network, serverless functions, and web application firewall. Provides DDoS protection and TLS termination."
              certifications={[
                "SOC 2 Type II",
                "ISO 27001",
                "GDPR Compliant",
                "HIPAA Eligible",
              ]}
              logo={
                <svg
                  viewBox="0 0 16 16"
                  className="size-5"
                  fill="currentColor"
                >
                  <path d="M8 1L16 15H0L8 1Z" />
                </svg>
              }
            />

            <ProviderCard
              name="Neon"
              description="Serverless PostgreSQL database with automatic scaling, point-in-time recovery, and data isolation."
              certifications={["SOC 2 Type II", "ISO 27001", "GDPR Compliant"]}
              logo={<Database className="size-5" />}
            />

            <ProviderCard
              name="Upstash"
              description="Serverless Redis for caching, rate limiting, and session management with encryption at rest."
              certifications={["SOC 2 Type II", "GDPR Compliant"]}
              logo={<Server className="size-5" />}
            />

            <ProviderCard
              name="Inngest"
              description="Event-driven background job processing with audit logging and secure function execution."
              certifications={["SOC 2 Type II", "GDPR Compliant"]}
              logo={<RefreshCw className="size-5" />}
            />
          </div>
        </Section>

        {/* Data Protection */}
        <Section
          title="Data Protection"
          description="Your data is protected using industry-standard encryption and security measures at every stage."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-10 rounded-md bg-emerald-500/10">
                    <Lock className="size-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <CardTitle className="text-lg font-medium">
                    Data at Rest
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="size-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                    <span>
                      AES-256 encryption for all stored data in databases
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="size-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                    <span>Encrypted backups with point-in-time recovery</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="size-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                    <span>
                      Secure key management through provider infrastructure
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="size-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                    <span>
                      Logical data isolation between customers/tenants
                    </span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-10 rounded-md bg-blue-500/10">
                    <Shield className="size-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <CardTitle className="text-lg font-medium">
                    Data in Transit
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="size-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                    <span>TLS 1.3 encryption for all client connections</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="size-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                    <span>
                      HTTPS enforced across all endpoints with HSTS headers
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="size-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                    <span>
                      Encrypted internal service-to-service communication
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="size-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                    <span>
                      Certificate pinning for critical API integrations
                    </span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          <DataFlowDiagram />
        </Section>

        {/* Network Security */}
        <Section
          title="Network Security"
          description="Multiple layers of security protect our infrastructure from threats."
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="size-4 text-muted-foreground" />
                  <span className="font-medium text-sm">
                    Web Application Firewall
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Vercel WAF with custom rules to protect against OWASP Top 10
                  vulnerabilities and malicious traffic patterns.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <Globe className="size-4 text-muted-foreground" />
                  <span className="font-medium text-sm">DDoS Protection</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Automatic DDoS mitigation at the edge network level with
                  traffic analysis and filtering.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <Key className="size-4 text-muted-foreground" />
                  <span className="font-medium text-sm">Rate Limiting</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  API rate limiting and abuse prevention to ensure service
                  availability and protect against brute force attacks.
                </p>
              </CardContent>
            </Card>
          </div>
        </Section>

        {/* Internal Policies */}
        <Section
          title="Internal Security Policies"
          description="Our organizational security practices and policies."
        >
          <Card>
            <CardContent className="py-2">
              <PolicyItem
                icon={Users}
                title="Access Control"
                description="Role-based access control (RBAC) with principle of least privilege. All access to production systems requires multi-factor authentication and is logged."
              />
              <PolicyItem
                icon={Eye}
                title="Monitoring & Logging"
                description="Comprehensive logging of all system access and data operations. Real-time monitoring with automated alerting for security events."
              />
              <PolicyItem
                icon={FileCheck}
                title="Incident Response"
                description="Documented incident response procedures with defined escalation paths. Regular tabletop exercises and post-incident reviews."
              />
              <PolicyItem
                icon={RefreshCw}
                title="Business Continuity"
                description="Regular backups with tested restoration procedures. Disaster recovery plan with defined RTO and RPO objectives."
              />
              <PolicyItem
                icon={FileText}
                title="Vendor Management"
                description="Security assessment of all third-party vendors. Regular review of vendor security posture and compliance certifications."
              />
              <PolicyItem
                icon={Lock}
                title="Data Retention"
                description="Defined data retention policies based on data classification. Secure deletion procedures for data that has exceeded retention periods."
              />
            </CardContent>
          </Card>
        </Section>

        {/* KVKK Compliance */}
        <Section title="KVKK Compliance (Turkey)">
          <Card className="border-amber-500/30 bg-amber-500/5">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center size-10 rounded-md bg-amber-500/10">
                  <Scale className="size-5 text-amber-600 dark:text-amber-400" />
                </div>
                <CardTitle className="text-lg font-medium">
                  Turkish Personal Data Protection Law
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                The Personal Data Protection Law No. 6698 (KVKK) regulates the
                processing of personal data in Turkey. As a US-based company
                with a Turkish subsidiary serving Turkish customers, we are
                committed to transparency regarding data handling.
              </p>

              <div className="space-y-3">
                <h4 className="font-medium text-sm">Data We Process</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="size-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                    <span>
                      Email addresses for account authentication and marketing
                      communications (with consent)
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="size-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                    <span>
                      Usage data for service improvement and analytics
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="size-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                    <span>
                      Chat conversation data processed through AI providers
                    </span>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium text-sm">Your Rights Under KVKK</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-amber-600 dark:text-amber-400">
                      &bull;
                    </span>
                    <span>
                      Right to know whether personal data is being processed
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-amber-600 dark:text-amber-400">
                      &bull;
                    </span>
                    <span>
                      Right to request information about processing activities
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-amber-600 dark:text-amber-400">
                      &bull;
                    </span>
                    <span>
                      Right to request correction of incomplete or inaccurate
                      data
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-amber-600 dark:text-amber-400">
                      &bull;
                    </span>
                    <span>
                      Right to request deletion or destruction of personal data
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-amber-600 dark:text-amber-400">
                      &bull;
                    </span>
                    <span>Right to object to automated decision-making</span>
                  </li>
                </ul>
              </div>

              {/* KVKK Disclaimer */}
              <div className="mt-6 p-4 bg-background rounded-lg border border-amber-500/30">
                <div className="flex items-start gap-3">
                  <AlertCircle className="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Important Disclaimer</h4>
                    <p className="text-sm text-muted-foreground">
                      Echo stores and processes personal data (including email
                      addresses used for marketing automation) on infrastructure
                      located in the United States. This constitutes a
                      cross-border data transfer under KVKK Article 9. While we
                      implement appropriate security measures and rely on our
                      infrastructure providers&apos; compliance certifications, Turkish
                      data subjects should be aware that their data is processed
                      outside of Turkey.
                    </p>
                    <p className="text-sm text-muted-foreground">
                      For enterprise customers requiring data residency in
                      Turkey or the European Union, please contact our sales
                      team to discuss available options. We are actively
                      evaluating regional infrastructure options to better serve
                      our Turkish customer base.
                    </p>
                    <p className="text-sm text-muted-foreground">
                      By using Echo services, you acknowledge and consent to the
                      transfer and processing of your personal data in the
                      United States in accordance with our Privacy Policy.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </Section>

        {/* Compliance Status */}
        <Section title="Compliance & Certifications">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="border-amber-500/30">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center size-10 rounded-md bg-amber-500/10">
                      <FileCheck className="size-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                      <span className="font-medium">SOC 2 Type II</span>
                      <p className="text-xs text-muted-foreground">
                        Security, Availability, Confidentiality
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                  >
                    <Clock className="size-3 mr-1" />
                    In Progress
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  We have engaged with a certified audit partner to conduct our
                  SOC 2 Type II examination. Certification is expected in Q2
                  2026.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center size-10 rounded-md bg-emerald-500/10">
                      <Globe className="size-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <span className="font-medium">GDPR</span>
                      <p className="text-xs text-muted-foreground">
                        EU Data Protection Regulation
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  >
                    <CheckCircle className="size-3 mr-1" />
                    Compliant
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Our data processing practices are designed to comply with GDPR
                  requirements through our certified infrastructure providers.
                </p>
              </CardContent>
            </Card>
          </div>
        </Section>

        {/* Contact */}
        <section className="py-12">
          <Card className="bg-secondary/30">
            <CardContent className="pt-6">
              <h2 className="text-xl font-semibold mb-2">
                Security Questions?
              </h2>
              <p className="text-muted-foreground mb-4">
                For security-related inquiries, compliance documentation
                requests, or to report a security vulnerability, please contact
                our security team.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Security Team:</span>{" "}
                  <a
                    href="mailto:security@echo-ecommerce.com"
                    className="text-foreground hover:underline"
                  >
                    security@echo-ecommerce.com
                  </a>
                </div>
                <div>
                  <span className="text-muted-foreground">DPO Contact:</span>{" "}
                  <a
                    href="mailto:privacy@echo-ecommerce.com"
                    className="text-foreground hover:underline"
                  >
                    privacy@echo-ecommerce.com
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Footer */}
        <footer className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>
            Last updated: January 2026 | Echo Inc. &copy; 2026. All rights
            reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}
