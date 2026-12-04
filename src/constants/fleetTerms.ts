import type {LegalContent} from "@/types/legal";

export const fleetTermsContent: LegalContent = {
  title: "Fleet Terms and Conditions",
  lastUpdated: "November 23, 2026",
  sections: [
    {
      heading: "1. Eligibility and authority",
      blocks: [
        {
          type: "p",
          text: "Apply only if you are authorized to represent the company and submit its information and documents. Your company must meet applicable business requirements and FastMet's review requirements.",
        },
      ],
    },
    {
      heading: "2. Information and documents",
      blocks: [
        {
          type: "p",
          text: "Provide accurate, complete and authentic information. Submit only documents you are authorized to share. Tell FastMet when submitted details change. False or altered documents may lead to rejection or suspension.",
        },
      ],
    },
    {
      heading: "3. Application review",
      blocks: [
        {
          type: "p",
          text: "Submitting an application does not create an account or guarantee approval. FastMet admins may request clarification, approve or reject the application. If approved, an admin creates the company account and sends login details to the company email.",
        },
      ],
    },
    {
      heading: "4. Vehicles and drivers",
      blocks: [
        {
          type: "p",
          text: "Company approval does not automatically approve vehicles or drivers. Vehicles require FastMet admin verification. Drivers register through the FastMet driver app and are processed by FastMet admins before they can participate.",
        },
      ],
    },
    {
      heading: "5. Document validity",
      blocks: [
        {
          type: "p",
          text: "Keep required documents valid and current. Provide replacements when documents expire or details change. FastMet may suspend affected access or operations while expired, invalid or unverifiable documents are unresolved.",
        },
      ],
    },
    {
      heading: "6. Account responsibility and security",
      blocks: [
        {
          type: "p",
          text: "Your company is responsible for authorized account use and keeping login details confidential. Complete required security setup, limit access to authorized people and promptly report suspected misuse to FastMet.",
        },
      ],
    },
    {
      heading: "7. Privacy and submitted documents",
      blocks: [
        {
          type: "p",
          text: "FastMet uses company and representative information to assess applications, verify eligibility and administer company access. Personal information must be handled in accordance with Republic Act No. 10173, the Philippine Data Privacy Act of 2012, including transparency, legitimate purpose and proportionality. Supporting documents are restricted to authorized reviewers and are not publicly accessible. [PLACEHOLDER: confirm the data controller and privacy contact, lawful basis for IDs, service providers, retention periods, rights request procedure and any cross-border processing before launch.]",
        },
        {
          type: "p",
          content: [
            {
              type: "link",
              text: "Read the current FastMet Privacy Policy",
              href: "/legal/privacy-policy/user",
            },
            ". ",
            {
              type: "link",
              text: "Read the Data Privacy Act",
              href: "https://privacy.gov.ph/data-privacy-act/",
              target: "_blank",
            },
            ".",
          ],
        },
      ],
    },
    {
      heading: "8. Suspension and termination",
      blocks: [
        {
          type: "p",
          text: "FastMet may suspend or terminate access for false information, invalid documents, unauthorized account use or breaches of these terms, subject to applicable law. [PLACEHOLDER: confirm notice, review and appeal procedures.]",
        },
      ],
    },
    {
      heading: "9. Changes and contact",
      blocks: [
        {
          type: "p",
          text: "FastMet may update these terms and will identify the updated date. [PLACEHOLDER: confirm how companies will be notified of material changes and when updates take effect.] [PLACEHOLDER: insert the Fleet support and legal contact.] No fees or payout terms are established by this draft.",
        },
      ],
    },
  ],
};
