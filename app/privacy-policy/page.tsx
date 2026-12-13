import { LegalPage } from "@/components/legal-page";
const sections=[
  {title:"Introduction",body:["SiteForensic is committed to protecting your privacy. This page describes the information associated with use of its website analysis and technical insights services.","Review this policy when using the service so you understand how submitted data and account information are handled."]},
  {title:"Information We Collect",body:["Information may be collected when you create an account, contact the team, or submit a website for analysis."],items:["Personal information, such as your name and email address.","Usage data about features and websites analyzed.","Technical data, including IP address, browser and device information.","Website URLs, configurations, and analysis results.","Cookies and similar technologies."]},
  {title:"How We Use Your Information",body:["Information supports the service, account management, customer support, product improvements, security, and compliance with legal obligations."],items:["Provide and improve services.","Process transactions and manage accounts.","Send notices, updates, and security alerts.","Respond to questions and requests.","Monitor trends and prevent fraud."]},
  {title:"How We Share Your Information",body:["Information may be shared with service providers, during business transfers, when required by law, or with your consent. SiteForensic does not sell personal information.","Autonomous API payments use x402 v2 USDC settlement on Base Mainnet. SaaS access is currently provisioned through Early Access inquiries."]},
  {title:"Data Security",body:["Technical and organizational measures are used to safeguard information. No internet transmission or storage method can guarantee absolute security."]},
  {title:"Data Retention",body:["Information is kept for as long as needed for service purposes, legal obligations, dispute resolution, and policy enforcement."]},
  {title:"Your Rights and Choices",body:["Depending on location, you may request access, correction, deletion, restriction, portability, or withdrawal of consent for your personal information."]},
  {title:"Children's Privacy",body:["The service is not intended for children under 16 years of age and does not knowingly collect their personal information."]},
  {title:"International Data Transfers",body:["Information may be processed in India or other jurisdictions with different data protection laws."]},
  {title:"Changes to This Privacy Policy",body:["The policy may be updated. Changes are posted here with a revised update date."]},
  {title:"Contact Us",body:["For privacy questions, contact privacy@siteforensic.tech. SiteForensic is based in India."]},
];
export default function PrivacyPage(){return <LegalPage title="Privacy Policy" sections={sections}/>}
