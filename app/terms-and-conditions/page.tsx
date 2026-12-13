import { LegalPage } from "@/components/legal-page";
const titles=["Agreement to Terms","Definitions","Account Registration and Security","Services Description","Subscription Plans and Payments","Credit System","Restrictions and Acceptable Use","Intellectual Property Rights","Data Collection and Privacy","Third-Party Services and Content","Disclaimer of Warranties","Limitation of Liability","Indemnification","Term and Termination","Modifications to Terms or Services","Governing Law and Dispute Resolution","General Provisions","Contact Information"];
const bodies=[
  "Use of SiteForensic services is subject to these terms and applicable law.",
  "The terms define the website, services, users, account, and submitted content.",
  "Account holders are responsible for accurate registration information and account security.",
  "SiteForensic provides technical analysis of publicly accessible websites and related reports.",
  "Available plans and payment arrangements are shown on the Pricing page. Autonomous API calls may use x402 USDC payments on Base Mainnet.",
  "Credits and usage allowances depend on the selected plan and may reset each billing period.",
  "Users must follow applicable law and avoid abusive, fraudulent, or disruptive use of the service.",
  "SiteForensic retains rights to its service, software, marks, and original materials.",
  "Collection and handling of personal data are described in the Privacy Policy.",
  "Links and integrations with third parties may be governed by their own terms.",
  "The service and its findings are provided without guarantees of completeness or suitability for a particular purpose.",
  "Liability is limited to the extent permitted by applicable law.",
  "Users may be responsible for losses resulting from misuse or breach of these terms.",
  "Accounts may be terminated under the conditions stated in the service agreement.",
  "Terms and services may be revised, with updated terms posted on this page.",
  "Disputes and governing law follow the jurisdiction set out by SiteForensic.",
  "Other provisions address notices, severability, and the overall agreement.",
  "For questions about these terms, use the Contact page.",
];
export default function TermsPage(){return <LegalPage title="Terms and Conditions" sections={titles.map((title,i)=>({title,body:[bodies[i]]}))}/>}
