import type {LegalContent} from "@/types/legal";

export const userPrivacyPolicy: LegalContent = {
  title: "FastMet User App Privacy Policy",
  lastUpdated: "December 2026",
  sections: [
    {
      heading: "1. Introduction",
      blocks: [
        {
          type: "p",
          text: 'FastMet ("FastMet," "we," "our," or "us") respects your privacy and is committed to protecting your personal information.',
        },
        {
          type: "p",
          text: "This Privacy Policy explains how FastMet collects, uses, stores, and protects your information when you access or use the FastMet User App and related services.",
        },
        {
          type: "p",
          text: "By using FastMet, you acknowledge that you have read and understood this Privacy Policy and agree to the collection and use of your information as described below.",
        },
        {
          type: "p",
          text: "FastMet operates in Bulacan, Philippines. This Privacy Policy is governed by applicable Philippine laws, including the Data Privacy Act of 2012 and related regulations.",
        },
      ],
    },
    {
      heading: "2. Information We Collect",
      blocks: [
        {
          type: "p",
          text: "To provide and improve our services, FastMet may collect the following information:",
        },
        {type: "subheading", text: "A. Personal Information"},
        {type: "p", text: "FastMet may collect:"},
        {
          type: "list",
          items: [
            "Full name",
            "Phone number",
            "Email address",
            "Profile photo",
          ],
        },
        {type: "p", text: "Why We Collect This Information:"},
        {
          type: "list",
          items: [
            "Create and manage your FastMet account",
            "Verify your identity",
            "Personalize your user experience",
            "Communicate important account and service updates",
            "Provide customer support",
          ],
        },
        {type: "subheading", text: "B. Delivery Information"},
        {type: "p", text: "FastMet may collect:"},
        {
          type: "list",
          items: [
            "Pickup and delivery addresses",
            "Delivery-related details",
            "Location information",
          ],
        },
        {type: "p", text: "Why We Collect This Information:"},
        {
          type: "list",
          items: [
            "Process and complete delivery requests",
            "Provide accurate delivery services",
            "Connect customers with delivery partners",
            "Enable location-based features",
            "Improve delivery efficiency and user experience",
          ],
        },
        {type: "subheading", text: "C. Technical Information"},
        {
          type: "p",
          text: "FastMet may collect certain technical information, including:",
        },
        {
          type: "list",
          items: ["IP address", "Device information", "App usage information"],
        },
        {type: "p", text: "Why We Collect This Information:"},
        {
          type: "list",
          items: [
            "Maintain app security",
            "Prevent fraudulent or unauthorized activity",
            "Monitor and improve app performance",
            "Improve the reliability of our services",
          ],
        },
        {type: "subheading", text: "D. Face Verification Information"},
        {
          type: "p",
          text: "Before you can book, FastMet asks you to complete a live face scan. With your consent, FastMet collects:",
        },
        {
          type: "list",
          items: [
            "A short live camera check that confirms a real person is present (the video is analyzed in real time and is not stored by FastMet)",
            "One still photo of your face taken during the check",
            "A face template: a numerical representation of your facial features that cannot be turned back into a photo",
          ],
        },
        {type: "p", text: "Why We Collect This Information:"},
        {
          type: "list",
          items: [
            "Confirm that each FastMet account belongs to a real, unique person",
            "Detect duplicate accounts, including new sign-ups by people whose accounts were banned, suspended, or deactivated",
            "Prevent fraud and protect drivers and other users",
          ],
        },
        {
          type: "p",
          text: "Your face template is compared automatically with the templates of other FastMet user accounts. If it closely matches another account, a FastMet administrator reviews both face photos before your account is approved. If the administrator confirms that both accounts belong to the same person, the accounts are linked, and a ban on one linked account applies to all of them. Face verification information is used only for account verification and fraud prevention, and never for marketing.",
        },
      ],
    },
    {
      heading: "3. How We Use Your Information",
      blocks: [
        {
          type: "p",
          text: "FastMet uses collected information for the following purposes:",
        },
        {type: "subheading", text: "Providing Our Services"},
        {
          type: "list",
          items: [
            "Creating and managing user accounts",
            "Processing delivery requests",
            "Connecting users with delivery partners",
            "Supporting delivery operations",
          ],
        },
        {type: "subheading", text: "Improving Our Platform"},
        {
          type: "list",
          items: [
            "Understanding how users interact with our app",
            "Improving features and user experience",
            "Developing better services",
          ],
        },
        {type: "subheading", text: "Communication"},
        {
          type: "list",
          items: [
            "Sending account notifications",
            "Providing service updates",
            "Responding to customer inquiries",
          ],
        },
        {type: "subheading", text: "Security and Compliance"},
        {
          type: "list",
          items: [
            "Preventing fraud, misuse, and unauthorized access",
            "Protecting users and maintaining platform safety",
            "Complying with applicable legal requirements",
          ],
        },
      ],
    },
    {
      heading: "4. Sharing of Information",
      blocks: [
        {
          type: "p",
          text: "FastMet may share necessary information with trusted third-party service providers that support our operations.",
        },
        {type: "p", text: "These may include:"},
        {type: "subheading", text: "Mapping and Location Service Providers"},
        {type: "p", text: "Used to:"},
        {
          type: "list",
          items: [
            "Provide location-based services",
            "Support navigation and delivery features",
          ],
        },
        {type: "subheading", text: "Payment Service Providers"},
        {type: "p", text: "Used to:"},
        {type: "list", items: ["Process and support payment transactions"]},
        {type: "subheading", text: "Text Message and Email Service Providers"},
        {type: "p", text: "Used to:"},
        {
          type: "list",
          items: [
            "Receive the text message you send to FastMet's number to confirm your mobile number (Telerivet). FastMet reads only the sending number and the code in that message. FastMet does not send verification codes by SMS.",
            "Send sign-in and verification codes, and important account and service notifications, by email (Resend)",
          ],
        },
        {type: "subheading", text: "Identity Verification and Storage Providers"},
        {type: "p", text: "Used to:"},
        {
          type: "list",
          items: [
            "Run the live face check and face matching (Amazon Web Services, Amazon Rekognition)",
            "Securely store your face verification photo (Cloudinary)",
          ],
        },
        {
          type: "p",
          text: "FastMet only shares information when necessary to provide, maintain, and improve our services.",
        },
        {
          type: "p",
          text: "FastMet does not sell your personal information to third parties.",
        },
      ],
    },
    {
      heading: "5. Location Information",
      blocks: [
        {
          type: "p",
          text: "FastMet may collect location information to support delivery-related features, including:",
        },
        {
          type: "list",
          items: [
            "Providing accurate delivery locations",
            "Improving delivery matching",
            "Supporting delivery tracking features",
          ],
        },
        {
          type: "p",
          text: "Depending on app settings and permissions, you may control location access through your device settings.",
        },
      ],
    },
    {
      heading: "6. Data Security",
      blocks: [
        {
          type: "p",
          text: "FastMet takes reasonable measures to protect your personal information from:",
        },
        {
          type: "list",
          items: [
            "Unauthorized access",
            "Loss",
            "Misuse",
            "Unauthorized disclosure",
          ],
        },
        {
          type: "p",
          text: "While FastMet works to maintain appropriate security measures, no digital platform can guarantee complete security.",
        },
      ],
    },
    {
      heading: "7. Data Retention",
      blocks: [
        {
          type: "p",
          text: "FastMet retains personal information only for as long as necessary to:",
        },
        {
          type: "list",
          items: [
            "Provide our services",
            "Maintain your account",
            "Improve our platform",
            "Meet legal and operational requirements",
          ],
        },
        {
          type: "p",
          text: "When information is no longer required, FastMet will take reasonable steps to securely delete or anonymize the information.",
        },
        {
          type: "p",
          text: "Your face verification photo and face template are kept while your account exists and are deleted when your account is deleted. If your account was banned for violating our Terms, FastMet keeps them for up to 3 years from the date of the ban, even after the account is deleted, to prevent the same person from signing up again. They are deleted at the end of that period, or earlier if the ban is lifted. Access to this information is limited to authorized FastMet administrators.",
        },
      ],
    },
    {
      heading: "8. Your Privacy Rights",
      blocks: [
        {
          type: "p",
          text: "Under applicable Philippine privacy laws, you may have the right to:",
        },
        {
          type: "list",
          items: [
            "Request access to your personal information",
            "Request correction of inaccurate information",
            "Request deletion of your personal information",
            "Ask questions regarding how your information is collected and used",
          ],
        },
        {
          type: "p",
          text: "To exercise your privacy rights, contact: support@fastmet.com.ph",
        },
        {
          type: "p",
          content: [
            "You may also request account deletion through the ",
            {
              type: "link",
              text: "Delete Account",
              href: "/delete-account",
            },
            " page, which explains what personal data is deleted, what records are retained for legal and accounting reasons, the 30-day cancellation period, and how to cancel a pending request.",
          ],
        },
      ],
    },
    {
      heading: "9. Updates to This Privacy Policy",
      blocks: [
        {
          type: "p",
          text: "FastMet may update this Privacy Policy from time to time to reflect changes in our services, technology, or legal requirements.",
        },
        {
          type: "p",
          text: "Any significant changes will be communicated through appropriate channels.",
        },
      ],
    },
    {
      heading: "10. Contact Us",
      blocks: [
        {
          type: "p",
          text: "If you have questions, concerns, or requests regarding this Privacy Policy, you may contact:",
        },
        {
          type: "p",
          text: "FastMet, Bulacan, Philippines — support@fastmet.com.ph",
        },
      ],
    },
  ],
};

export const userTerms: LegalContent = {
  title: "FastMet User App Terms & Conditions",
  lastUpdated: "December 2026",
  sections: [
    {
      heading: "1. Introduction",
      blocks: [
        {type: "p", text: "Welcome to FastMet."},
        {
          type: "p",
          text: 'These Terms & Conditions ("Terms") govern your access to and use of the FastMet User App and related services.',
        },
        {
          type: "p",
          text: "By accessing or using FastMet, you agree to comply with these Terms. If you do not agree with these Terms, please do not use the FastMet application.",
        },
        {
          type: "p",
          text: "FastMet operates in Bulacan, Philippines, and these Terms are governed by Philippine Law.",
        },
      ],
    },
    {
      heading: "2. About FastMet",
      blocks: [
        {
          type: "p",
          text: "FastMet is a technology platform designed to connect users who require delivery services with delivery partners through the FastMet application.",
        },
        {
          type: "p",
          text: "FastMet provides tools that allow users to request, manage, and track delivery services through the platform.",
        },
        {
          type: "p",
          text: "FastMet may update, modify, or improve its services as the platform continues to develop.",
        },
      ],
    },
    {
      heading: "3. User Account Registration",
      blocks: [
        {
          type: "p",
          text: "To use FastMet services, you may be required to create an account by providing accurate and complete information.",
        },
        {type: "p", text: "You are responsible for:"},
        {
          type: "list",
          items: [
            "Providing correct and updated account information",
            "Keeping your account information secure",
            "Maintaining the confidentiality of your login details",
            "Using your account only for lawful purposes",
          ],
        },
        {
          type: "p",
          text: "FastMet reserves the right to restrict or suspend accounts containing inaccurate information, suspicious activity, or violations of these Terms.",
        },
      ],
    },
    {
      heading: "4. User Responsibilities",
      blocks: [
        {type: "p", text: "When using FastMet, you agree to:"},
        {
          type: "list",
          items: [
            "Provide accurate delivery information",
            "Provide correct pickup and delivery locations",
            "Ensure that submitted information is complete and updated",
            "Use the platform responsibly",
            "Follow applicable laws and regulations",
          ],
        },
        {
          type: "p",
          text: "Users are responsible for ensuring that the information provided through the app is accurate to avoid delays, failed deliveries, or service issues.",
        },
      ],
    },
    {
      heading: "5. Use of FastMet Services",
      blocks: [
        {
          type: "p",
          text: "FastMet allows users to request delivery services through the application.",
        },
        {type: "p", text: "Users understand that:"},
        {
          type: "list",
          items: [
            "Delivery availability may depend on location, driver availability, and operational conditions",
            "Estimated delivery times may vary due to traffic, weather, or other circumstances outside FastMet's control",
            "FastMet may update, suspend, or modify features of the application when necessary",
          ],
        },
      ],
    },
    {
      heading: "6. Delivery Requests",
      blocks: [
        {type: "p", text: "When requesting a delivery, users agree to:"},
        {
          type: "list",
          items: [
            "Provide accurate pickup and delivery details",
            "Provide correct recipient information",
            "Ensure items are properly prepared for delivery",
            "Follow FastMet's guidelines regarding acceptable items",
          ],
        },
        {
          type: "p",
          text: "Users are responsible for ensuring that submitted delivery information is complete and accurate.",
        },
      ],
    },
    {
      heading: "7. Prohibited Activities",
      blocks: [
        {type: "p", text: "Users must not use FastMet to:"},
        {
          type: "list",
          items: [
            "Transport illegal items",
            "Submit false or misleading information",
            "Attempt unauthorized access to the platform",
            "Interfere with the operation or security of the application",
            "Use FastMet for activities that violate applicable laws",
          ],
        },
        {
          type: "p",
          text: "FastMet reserves the right to take appropriate action against accounts involved in prohibited activities.",
        },
      ],
    },
    {
      heading: "8. Payments and Fees",
      blocks: [
        {
          type: "p",
          text: "FastMet may charge fees for delivery services based on factors such as:",
        },
        {
          type: "list",
          items: [
            "Distance",
            "Weight",
            "Vehicle type",
            "Additional applicable charges",
          ],
        },
        {
          type: "p",
          text: "Available payment methods may include options provided through the FastMet platform.",
        },
        {
          type: "p",
          text: "FastMet may update pricing, fees, and payment options as services develop.",
        },
      ],
    },
    {
      heading: "9. Cancellations and Service Issues",
      blocks: [
        {
          type: "p",
          text: "Users may cancel delivery requests according to FastMet's applicable cancellation policies.",
        },
        {
          type: "p",
          text: "Additional charges or limitations may apply depending on the circumstances of the cancellation.",
        },
        {
          type: "p",
          text: "FastMet may review service-related concerns, including:",
        },
        {
          type: "list",
          items: [
            "Incorrect delivery information",
            "Failed deliveries",
            "Service disputes",
          ],
        },
      ],
    },
    {
      heading: "10. Third-Party Services",
      blocks: [
        {
          type: "p",
          text: "FastMet may use third-party services to support platform operations, including:",
        },
        {
          type: "list",
          items: [
            "Mapping and location services",
            "Payment providers",
            "Communication service providers",
          ],
        },
        {
          type: "p",
          text: "Your use of these services may also be subject to the terms and policies of those third parties.",
        },
      ],
    },
    {
      heading: "11. Intellectual Property",
      blocks: [
        {
          type: "p",
          text: "All content and materials related to FastMet, including but not limited to:",
        },
        {
          type: "list",
          items: [
            "Brand name",
            "Logo",
            "Application design",
            "Software",
            "Features",
            "Content",
          ],
        },
        {type: "p", text: "are owned by or licensed to FastMet."},
        {
          type: "p",
          text: "Users may not copy, modify, distribute, or use FastMet materials without prior permission.",
        },
      ],
    },
    {
      heading: "12. Account Suspension or Termination",
      blocks: [
        {type: "p", text: "FastMet may suspend or terminate user accounts if:"},
        {
          type: "list",
          items: [
            "Users violate these Terms",
            "Users engage in fraudulent activity",
            "Users misuse the platform",
            "Required information is found to be inaccurate",
          ],
        },
        {
          type: "p",
          text: "If FastMet confirms that two or more accounts belong to the same person, those accounts are linked. A ban on one linked account applies to all of them, and lifting the ban lifts it for all of them.",
        },
        {
          type: "p",
          text: "FastMet may take necessary actions to protect the platform, users, and delivery partners.",
        },
      ],
    },
    {
      heading: "13. Limitation of Liability",
      blocks: [
        {
          type: "p",
          text: "FastMet aims to provide reliable delivery services; however, certain circumstances may affect service availability, including:",
        },
        {
          type: "list",
          items: [
            "Traffic conditions",
            "Weather conditions",
            "Technical issues",
            "Circumstances outside FastMet's reasonable control",
          ],
        },
        {
          type: "p",
          text: "FastMet is not responsible for issues caused by inaccurate information provided by users or circumstances beyond its control.",
        },
      ],
    },
    {
      heading: "14. Changes to These Terms",
      blocks: [
        {
          type: "p",
          text: "FastMet may update these Terms from time to time to reflect changes in services, operations, or legal requirements.",
        },
        {
          type: "p",
          text: "Users are encouraged to review these Terms periodically.",
        },
      ],
    },
    {
      heading: "15. Governing Law",
      blocks: [
        {
          type: "p",
          text: "These Terms shall be governed and interpreted according to the laws of the Republic of the Philippines.",
        },
        {
          type: "p",
          text: "Any disputes related to these Terms shall be handled in accordance with applicable Philippine laws.",
        },
      ],
    },
    {
      heading: "16. Contact Us",
      blocks: [
        {
          type: "p",
          text: "For questions regarding these Terms & Conditions, you may contact:",
        },
        {
          type: "p",
          text: "FastMet, Bulacan, Philippines — support@fastmet.com.ph",
        },
      ],
    },
  ],
};

export const driverPrivacyPolicy: LegalContent = {
  title: "FastMet Driver App Privacy Policy",
  lastUpdated: "December 2026",
  sections: [
    {
      heading: "1. Introduction",
      blocks: [
        {
          type: "p",
          text: 'FastMet ("FastMet," "we," "our," or "us") respects your privacy and is committed to protecting the personal information of our delivery partners.',
        },
        {
          type: "p",
          text: "This Privacy Policy explains how FastMet collects, uses, stores, and protects information when you access or use the FastMet Driver App and related services.",
        },
        {
          type: "p",
          text: "FastMet collects certain information from delivery partners to verify eligibility, maintain platform safety, support delivery operations, and provide a reliable delivery experience for users and drivers.",
        },
        {
          type: "p",
          text: "FastMet operates in Bulacan, Philippines. This Privacy Policy is governed by applicable Philippine laws, including the Data Privacy Act of 2012 and related regulations.",
        },
      ],
    },
    {
      heading: "2. Information We Collect",
      blocks: [
        {
          type: "p",
          text: "To provide and manage FastMet delivery services, we may collect the following information:",
        },
        {type: "subheading", text: "A. Personal Information"},
        {type: "p", text: "FastMet may collect:"},
        {
          type: "list",
          items: [
            "Full name",
            "Phone number",
            "Email address",
            "Residential address",
            "Profile photo",
          ],
        },
        {type: "p", text: "Why We Collect This Information:"},
        {
          type: "list",
          items: [
            "Create and manage your driver account",
            "Verify your identity",
            "Communicate important account and service updates",
            "Provide driver support",
            "Maintain accurate driver records",
          ],
        },
        {type: "subheading", text: "B. Identity Verification Information"},
        {
          type: "p",
          text: "FastMet may collect verification documents, including:",
        },
        {type: "list", items: ["Government-issued ID", "Driver's license"]},
        {type: "p", text: "Why We Collect This Information:"},
        {
          type: "list",
          items: [
            "Confirm your identity",
            "Verify your eligibility to operate as a delivery partner",
            "Prevent fraudulent accounts",
            "Maintain a safe and trusted delivery network",
          ],
        },
        {type: "subheading", text: "C. Vehicle Information"},
        {type: "p", text: "FastMet may collect:"},
        {
          type: "list",
          items: [
            "Vehicle registration documents",
            "Vehicle details",
            "Vehicle photos",
          ],
        },
        {type: "p", text: "Examples of accepted vehicle types may include:"},
        {
          type: "list",
          items: [
            "Motorcycle",
            "Sedan",
            "Subcompact SUV",
            "SUV/Small Van",
            "Small Pickup",
            "L300/Cargo Van",
            "Closed Van",
            "Wing Van",
          ],
        },
        {type: "p", text: "Why We Collect This Information:"},
        {
          type: "list",
          items: [
            "Verify that vehicles meet FastMet requirements",
            "Confirm authorized vehicles used for deliveries",
            "Maintain safety and service standards",
            "Help users identify delivery partners and vehicles",
          ],
        },
        {type: "subheading", text: "D. Location Information"},
        {
          type: "p",
          text: "FastMet may collect location information from delivery partners.",
        },
        {type: "p", text: "Why We Collect This Information:"},
        {type: "p", text: "Location information may be used to:"},
        {
          type: "list",
          items: [
            "Support delivery operations",
            "Match delivery partners with available requests",
            "Provide accurate delivery tracking",
            "Improve delivery efficiency",
            "Support platform safety",
          ],
        },
        {
          type: "p",
          text: "Location access may depend on your device permissions and app settings.",
        },
        {type: "subheading", text: "E. Technical Information"},
        {
          type: "p",
          text: "FastMet may collect technical information, including:",
        },
        {
          type: "list",
          items: ["IP address", "Device information", "App usage information"],
        },
        {type: "p", text: "Why We Collect This Information:"},
        {
          type: "list",
          items: [
            "Maintain application security",
            "Detect unauthorized activity",
            "Prevent fraud and misuse",
            "Improve app performance and reliability",
          ],
        },
      ],
    },
    {
      heading: "3. How We Use Your Information",
      blocks: [
        {type: "p", text: "FastMet uses collected information to:"},
        {type: "subheading", text: "Manage Driver Accounts"},
        {
          type: "list",
          items: [
            "Register and maintain driver accounts",
            "Verify driver eligibility",
            "Manage driver profiles",
          ],
        },
        {type: "subheading", text: "Support Delivery Operations"},
        {
          type: "list",
          items: [
            "Connect drivers with delivery requests",
            "Enable delivery tracking",
            "Improve delivery coordination",
          ],
        },
        {type: "subheading", text: "Maintain Platform Safety"},
        {
          type: "list",
          items: [
            "Verify driver identities",
            "Prevent fraudulent activity",
            "Protect users and delivery partners",
          ],
        },
        {type: "subheading", text: "Improve FastMet Services"},
        {
          type: "list",
          items: [
            "Analyze platform performance",
            "Improve app features",
            "Develop better delivery solutions",
          ],
        },
        {type: "subheading", text: "Communication"},
        {
          type: "list",
          items: [
            "Send account notifications",
            "Provide operational updates",
            "Respond to support requests",
          ],
        },
      ],
    },
    {
      heading: "4. Sharing of Information",
      blocks: [
        {
          type: "p",
          text: "FastMet may share necessary information with trusted service providers that support our operations.",
        },
        {type: "p", text: "These may include:"},
        {type: "subheading", text: "Mapping and Location Service Providers"},
        {type: "p", text: "Used to:"},
        {
          type: "list",
          items: [
            "Provide navigation and location-based features",
            "Support delivery operations",
          ],
        },
        {type: "subheading", text: "Payment Service Providers"},
        {type: "p", text: "Used to:"},
        {
          type: "list",
          items: ["Process driver-related payments or transactions"],
        },
        {type: "subheading", text: "Text Message and Email Service Providers"},
        {type: "p", text: "Used to:"},
        {
          type: "list",
          items: [
            "Receive the text message you send to FastMet's number to confirm your mobile number (Telerivet). FastMet reads only the sending number and the code in that message. FastMet does not send verification codes by SMS.",
            "Send sign-in and verification codes, and important account notifications, by email (Resend)",
          ],
        },
        {
          type: "p",
          text: "FastMet may also share necessary driver information with users when required to complete delivery services, such as information needed to identify the assigned delivery partner.",
        },
        {
          type: "p",
          text: "FastMet does not sell driver personal information to third parties.",
        },
      ],
    },
    {
      heading: "5. Data Security",
      blocks: [
        {
          type: "p",
          text: "FastMet takes reasonable measures to protect driver information from:",
        },
        {
          type: "list",
          items: [
            "Unauthorized access",
            "Loss",
            "Misuse",
            "Unauthorized disclosure",
          ],
        },
        {
          type: "p",
          text: "FastMet applies appropriate security practices based on the nature of the information collected.",
        },
        {
          type: "p",
          text: "However, no digital system can guarantee complete security.",
        },
      ],
    },
    {
      heading: "6. Data Retention",
      blocks: [
        {
          type: "p",
          text: "FastMet retains driver information only for as long as necessary to:",
        },
        {
          type: "list",
          items: [
            "Maintain driver accounts",
            "Verify eligibility",
            "Support delivery operations",
            "Improve platform safety",
            "Comply with legal requirements",
          ],
        },
        {
          type: "p",
          text: "When information is no longer needed, FastMet will take reasonable steps to securely delete or anonymize such information.",
        },
      ],
    },
    {
      heading: "7. Your Privacy Rights",
      blocks: [
        {
          type: "p",
          text: "Under applicable Philippine privacy laws, you may request to:",
        },
        {
          type: "list",
          items: [
            "Access your personal information",
            "Request correction of inaccurate information",
            "Request deletion of your information, where applicable",
            "Ask questions regarding how your information is collected and used",
          ],
        },
        {
          type: "p",
          content: [
            "To make a privacy-related request, contact: support@fastmet.com.ph",
          ],
        },
        {
          type: "p",
          content: [
            "You may also request account deletion through the ",
            {
              type: "link",
              text: "Delete Account",
              href: "/delete-account",
            },
            " page, which explains what personal data is deleted, what records are retained for legal and accounting reasons, the 30-day cancellation period, and how to cancel a pending request.",
          ],
        },
      ],
    },
    {
      heading: "8. Updates to This Privacy Policy",
      blocks: [
        {
          type: "p",
          text: "FastMet may update this Privacy Policy as our services, technology, or legal requirements change.",
        },
        {
          type: "p",
          text: "Users will be informed of significant changes when applicable.",
        },
      ],
    },
    {
      heading: "9. Contact Us",
      blocks: [
        {
          type: "p",
          text: "For questions or concerns regarding this Privacy Policy:",
        },
        {
          type: "p",
          text: "FastMet, Bulacan, Philippines — support@fastmet.com.ph",
        },
      ],
    },
  ],
};

export const driverTerms: LegalContent = {
  title: "FastMet Driver App Terms & Conditions",
  lastUpdated: "August 2026",
  sections: [
    {
      heading: "1. Introduction",
      blocks: [
        {type: "p", text: "Welcome to FastMet."},
        {
          type: "p",
          text: 'These Driver App Terms & Conditions ("Terms") govern your access to and use of the FastMet Driver App and related services as a delivery partner.',
        },
        {
          type: "p",
          text: "By registering, accessing, or using the FastMet Driver App, you agree to comply with these Terms.",
        },
        {
          type: "p",
          text: "FastMet operates in Bulacan, Philippines, and these Terms are governed by Philippine Law.",
        },
      ],
    },
    {
      heading: "2. About FastMet",
      blocks: [
        {
          type: "p",
          text: "FastMet is a technology platform that connects customers requiring delivery services with delivery partners through the FastMet application.",
        },
        {
          type: "p",
          text: "The FastMet Driver App allows delivery partners to register, manage their driver profile, receive delivery opportunities, and support delivery operations through the platform.",
        },
        {
          type: "p",
          text: "FastMet provides the technology platform that facilitates connections between users and delivery partners. Drivers remain responsible for complying with applicable laws, safety requirements, and their responsibilities as delivery providers.",
        },
      ],
    },
    {
      heading: "3. Driver Registration and Eligibility",
      blocks: [
        {
          type: "p",
          text: "To become a FastMet delivery partner, you must provide accurate and complete information required by FastMet.",
        },
        {type: "p", text: "Driver registration may require:"},
        {
          type: "list",
          items: [
            "Personal information",
            "Contact information",
            "Government-issued identification",
            "Driver's license",
            "Vehicle registration documents",
            "Vehicle information",
            "Vehicle photos",
            "Other information required for verification",
          ],
        },
        {
          type: "p",
          text: "You are responsible for ensuring that all submitted information is:",
        },
        {
          type: "list",
          items: [
            "Accurate",
            "Complete",
            "Current",
            "Not misleading or fraudulent",
          ],
        },
        {
          type: "p",
          text: "FastMet reserves the right to review, verify, approve, reject, suspend, or restrict driver accounts based on verification requirements and platform standards.",
        },
      ],
    },
    {
      heading: "4. Driver Verification Requirements",
      blocks: [
        {
          type: "p",
          text: "To maintain a safe and reliable delivery platform, FastMet may require drivers to complete verification procedures.",
        },
        {type: "p", text: "These may include:"},
        {
          type: "list",
          items: [
            "Document verification",
            "Identity verification",
            "Vehicle inspection",
            "Driver orientation or seminar requirements",
          ],
        },
        {
          type: "p",
          text: "Drivers agree to provide valid and authentic documents required by FastMet.",
        },
        {
          type: "p",
          text: "Submitting false, altered, or misleading information may result in account suspension or termination.",
        },
      ],
    },
    {
      heading: "5. Vehicle Requirements",
      blocks: [
        {
          type: "p",
          text: "Drivers must use vehicles that meet FastMet's requirements and provide accurate vehicle information.",
        },
        {type: "p", text: "Accepted vehicle types may include:"},
        {
          type: "list",
          items: [
            "Motorcycle",
            "Sedan",
            "Subcompact SUV",
            "SUV/Small Van",
            "Small Pickup",
            "L300/Cargo Van",
            "Closed Van",
            "Wing Van",
          ],
        },
        {type: "p", text: "Drivers are responsible for ensuring that:"},
        {
          type: "list",
          items: [
            "Vehicles are properly maintained",
            "Required registrations and permits remain valid",
            "Vehicles are safe and suitable for delivery operations",
          ],
        },
      ],
    },
    {
      heading: "6. Driver Responsibilities",
      blocks: [
        {type: "p", text: "As a FastMet delivery partner, you agree to:"},
        {
          type: "list",
          items: [
            "Provide accurate information at all times",
            "Maintain valid licenses and required documents",
            "Follow applicable traffic and safety regulations",
            "Handle customer items responsibly",
            "Complete accepted deliveries professionally",
            "Maintain appropriate communication with customers",
            "Protect customer information obtained through the platform",
          ],
        },
        {
          type: "p",
          text: "Drivers are responsible for completing accepted delivery requests unless there is a valid reason that prevents completion. Repeated or unjustified cancellations may result in account penalties, including warnings or suspension.",
        },
      ],
    },
    {
      heading: "7. Use of the FastMet Platform",
      blocks: [
        {
          type: "p",
          text: "Drivers agree to use the FastMet Driver App only for legitimate delivery-related purposes.",
        },
        {type: "p", text: "Drivers must not:"},
        {
          type: "list",
          items: [
            "Share their account with another person",
            "Provide false delivery information",
            "Manipulate the platform or delivery system",
            "Use FastMet for unlawful activities",
            "Attempt unauthorized access to FastMet systems",
          ],
        },
        {
          type: "p",
          text: "FastMet may take appropriate action if misuse or suspicious activity is detected.",
        },
      ],
    },
    {
      heading: "8. Location Services",
      blocks: [
        {
          type: "p",
          text: "The FastMet Driver App may require access to location information to support delivery operations.",
        },
        {type: "p", text: "Location information may be used to:"},
        {
          type: "list",
          items: [
            "Provide delivery-related features",
            "Match drivers with delivery requests",
            "Support navigation and tracking",
            "Improve delivery coordination",
          ],
        },
        {
          type: "p",
          text: "Drivers are responsible for allowing required app permissions necessary to use FastMet services.",
        },
      ],
    },
    {
      heading: "9. Delivery Responsibilities",
      blocks: [
        {
          type: "p",
          text: "When accepting delivery requests through FastMet, drivers agree to:",
        },
        {
          type: "list",
          items: [
            "Follow delivery instructions",
            "Handle items carefully",
            "Complete deliveries according to platform guidelines",
            "Provide accurate delivery status updates",
          ],
        },
        {
          type: "p",
          text: "Drivers should notify FastMet regarding issues that may affect delivery completion.",
        },
        {
          type: "subheading",
          text: "Delivery Issues and Package Responsibility",
        },
        {type: "subheading", text: "Incorrect Customer Information"},
        {
          type: "p",
          text: "Customers are responsible for providing accurate delivery details, including pickup locations, delivery addresses, and map pin locations.",
        },
        {
          type: "p",
          text: "If incorrect information is provided, additional charges may apply, including:",
        },
        {
          type: "list",
          items: [
            "Additional distance traveled",
            "Additional delivery charges caused by incorrect location details",
          ],
        },
        {type: "subheading", text: "Customer Unavailable to Receive Delivery"},
        {
          type: "p",
          text: "Customers are responsible for ensuring that someone is available to receive the delivery at the provided location.",
        },
        {
          type: "p",
          text: "If a customer is unavailable or fails to receive the delivery without a valid reason, FastMet may take appropriate action to resolve the issue, including account review or other actions allowed under applicable laws and policies.",
        },
        {type: "subheading", text: "Damaged or Lost Packages"},
        {
          type: "p",
          text: "FastMet may provide delivery protection through applicable insurance coverage or partner arrangements.",
        },
        {type: "p", text: "In cases where an item is damaged or lost:"},
        {
          type: "list",
          items: [
            "Applicable insurance coverage may be used to cover eligible claims.",
            "If the insurance coverage amount is insufficient, the responsible party may be required to settle the remaining balance, subject to investigation and applicable policies.",
          ],
        },
      ],
    },
    {
      heading: "10. Payments and Earnings",
      blocks: [
        {
          type: "p",
          text: "Driver payments, fees, and earnings may depend on FastMet's applicable payment policies.",
        },
        {
          type: "p",
          text: "FastMet may provide payment-related information through the platform.",
        },
        {
          type: "p",
          text: "Drivers are responsible for ensuring that their payment information is accurate.",
        },
        {
          type: "p",
          text: "FastMet may update payment processes and earning structures as services develop.",
        },
      ],
    },
    {
      heading: "11. Account Suspension or Termination",
      blocks: [
        {
          type: "p",
          text: "FastMet may suspend, restrict, or terminate driver accounts if:",
        },
        {
          type: "list",
          items: [
            "Information provided is inaccurate or fraudulent",
            "Required documents are invalid or expired",
            "Drivers repeatedly cancel accepted deliveries without valid reasons",
            "Drivers violate these Terms",
            "Drivers engage in unsafe or inappropriate behavior",
            "Drivers misuse the FastMet platform",
          ],
        },
        {
          type: "p",
          text: "For delivery cancellations, FastMet may apply the following actions depending on the frequency and severity of the violation:",
        },
        {
          type: "list",
          items: [
            "Warning issued to the driver",
            "Temporary account suspension",
            "Further account restrictions or termination when necessary",
          ],
        },
        {
          type: "p",
          text: "FastMet may take these actions to protect users, drivers, and the integrity of the platform.",
        },
      ],
    },
    {
      heading: "12. Confidentiality and User Information",
      blocks: [
        {
          type: "p",
          text: "Drivers may receive access to customer information necessary to complete deliveries.",
        },
        {type: "p", text: "Drivers agree to:"},
        {
          type: "list",
          items: [
            "Use customer information only for delivery purposes",
            "Keep customer information confidential",
            "Not misuse, store, or share customer information without authorization",
          ],
        },
      ],
    },
    {
      heading: "13. Relationship Between FastMet and Drivers",
      blocks: [
        {
          type: "p",
          text: "FastMet provides a technology platform that connects users and delivery partners.",
        },
        {
          type: "p",
          text: "Drivers are responsible for their own compliance with applicable laws, safety requirements, and delivery responsibilities.",
        },
        {
          type: "p",
          text: "Nothing in these Terms creates an employment relationship, partnership, or agency relationship between FastMet and delivery partners unless otherwise required by applicable law.",
        },
      ],
    },
    {
      heading: "14. Limitation of Liability",
      blocks: [
        {
          type: "p",
          text: "FastMet works to provide a reliable platform but does not guarantee uninterrupted availability of services.",
        },
        {type: "p", text: "FastMet is not responsible for issues caused by:"},
        {
          type: "list",
          items: [
            "Traffic conditions",
            "Weather conditions",
            "Technical problems",
            "Incorrect information provided by users or drivers",
            "Events outside FastMet's reasonable control",
          ],
        },
        {
          type: "p",
          text: "Drivers remain responsible for complying with applicable laws and maintaining safe delivery practices.",
        },
      ],
    },
    {
      heading: "15. Changes to These Terms",
      blocks: [
        {
          type: "p",
          text: "FastMet may update these Terms from time to time to reflect:",
        },
        {
          type: "list",
          items: [
            "Changes in services",
            "Platform improvements",
            "Operational requirements",
            "Legal requirements",
          ],
        },
        {
          type: "p",
          text: "Drivers are encouraged to review these Terms regularly.",
        },
      ],
    },
    {
      heading: "16. Governing Law",
      blocks: [
        {
          type: "p",
          text: "These Terms shall be governed and interpreted according to the laws of the Republic of the Philippines.",
        },
        {
          type: "p",
          text: "Any disputes related to these Terms shall be handled according to applicable Philippine laws.",
        },
      ],
    },
    {
      heading: "17. Contact Us",
      blocks: [
        {type: "p", text: "For questions regarding these Terms & Conditions:"},
        {
          type: "p",
          text: "FastMet, Bulacan, Philippines — support@fastmet.com.ph",
        },
      ],
    },
  ],
};
