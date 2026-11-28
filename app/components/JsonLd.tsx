'use client';

import React, { useEffect, useState } from 'react';

export function PersonJsonLd() {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  if (!mounted) return null;
  
  const personData = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": "https://niranjanepili.in/#person",
    "name": "Niranjan Epili",
    "url": "https://niranjanepili.in",
    "image": {
      "@type": "ImageObject",
      "url": "https://niranjanepili.in/profile-image.jpg",
      "width": "512",
      "height": "512"
    },
    "jobTitle": "Founder & CEO, NexScope Studio",
    "description": "Founder & CEO of NexScope Studio and BTech CSE (AI/ML) student, building websites, AI agents & automation, and performance marketing for startups and brands",
    "email": "niranjanepili@outlook.in",
    "telephone": "+918268310971",
    "sameAs": [
      "https://www.linkedin.com/in/niranjanepili",
      "https://github.com/NiranjanEpili",
      "https://www.youtube.com/@njkevlogs",
      "https://x.com/theniranjan_e"
    ],
    "knowsAbout": [
      "Artificial Intelligence", 
      "Machine Learning", 
      "Deep Learning",
      "Cybersecurity", 
      "Ethical Hacking", 
      "Penetration Testing",
      "Network Security",
      "Web Development",
      "React",
      "Next.js",
      "Python",
      "Cloud Computing",
      "Entrepreneurship",
      "Startup Management"
    ],
    "alumniOf": [{
      "@type": "EducationalOrganization",
      "name": "Chhatrapati Shivaji Maharaj University",
      "url": "https://csmu.ac.in"
    }],
    "worksFor": [{
      "@type": "Organization",
      "name": "NexScope Studio",
      "url": "https://nexscope.in",
      "@id": "https://nexscope.in/#organization"
    }, {
      "@type": "Organization",
      "name": "NCompany",
      "description": "Parent company of NexScope Studio"
    }],
    "hasCredential": [{
      "@type": "EducationalOccupationalCredential",
      "name": "Google Cybersecurity Professional Certificate",
      "credentialCategory": "Professional Certificate",
      "recognizedBy": {
        "@type": "Organization",
        "name": "Google"
      }
    }],
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "India"
    },
    "nationality": {
      "@type": "Country",
      "name": "India"
    }
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(personData) }}
    />
  );
}

export function WebsiteJsonLd() {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  if (!mounted) return null;
  
  const websiteData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://niranjanepili.in/#website",
    "name": "Niranjan Epili Portfolio",
    "url": "https://niranjanepili.in",
    "description": "Professional portfolio of Niranjan Epili - Founder & CEO, NexScope Studio",
    "inLanguage": "en-US",
    "publisher": {
      "@type": "Person",
      "@id": "https://niranjanepili.in/#person",
      "name": "Niranjan Epili"
    },
    "author": {
      "@type": "Person",
      "@id": "https://niranjanepili.in/#person"
    },
    "copyrightHolder": {
      "@type": "Person",
      "@id": "https://niranjanepili.in/#person"
    },
    "copyrightYear": "2026",
    "datePublished": "2023-01-01T12:00:00+00:00",
    "dateModified": new Date().toISOString().split('T')[0],
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://niranjanepili.in/search?q={search_term_string}",
      "query-input": "required name=search_term_string"
    },
    "keywords": [
      "AI/ML Engineer", 
      "Cybersecurity Expert", 
      "Ethical Hacking", 
      "Portfolio", 
      "Startup Founder", "NexScope Studio", "Founder & CEO", "AI Agents", 
      "Google Cybersecurity",
      "Machine Learning",
      "Artificial Intelligence",
      "Niranjan Epili"
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteData) }}
    />
  );
}

export function ProjectsJsonLd() {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  if (!mounted) return null;
  
  const projectsData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": [
      {
        "@type": "SoftwareSourceCode",
        "position": 1,
        "name": "Diksha Collection - Jewelry Store",
        "description": "Full-stack jewelry e-commerce website with custom UI/UX design, responsive frontend, and complete backend integration. Built primarily with TypeScript.",
        "programmingLanguage": "TypeScript",
        "url": "https://dikshacollection.vercel.app/",
        "author": {
          "@type": "Person",
          "@id": "https://niranjanepili.in/#person"
        },
        "dateCreated": "2023-04-15",
        "keywords": ["e-commerce", "jewelry", "typescript", "frontend", "backend", "ui/ux"]
      },
      {
        "@type": "SoftwareSourceCode",
        "position": 2,
        "name": "NexScope Studio — Agency Website",
        "description": "The official website for NexScope Studio, my service-based startup — websites, AI agents & automation, and performance marketing.",
        "programmingLanguage": "JavaScript",
        "url": "https://nexscope.in",
        "author": {
          "@type": "Person",
          "@id": "https://niranjanepili.in/#person"
        },
        "dateCreated": "2024-08-01",
        "keywords": ["agency", "startup", "ai agents", "shopify", "performance marketing"]
      },
      {
        "@type": "SoftwareSourceCode",
        "position": 3,
        "name": "FootprintX - Reconnaissance Tool",
        "description": "Developed a Telegram bot that performs comprehensive website enumeration and information gathering, generating detailed PDF reports for cybersecurity analysis.",
        "programmingLanguage": "Python",
        "codeRepository": "https://github.com/NiranjanEpili/FootprintX",
        "url": "https://t.me/Footprintxbot",
        "author": {
          "@type": "Person",
          "@id": "https://niranjanepili.in/#person"
        },
        "dateCreated": "2023-01-20",
        "keywords": ["cybersecurity", "reconnaissance", "information gathering", "telegram bot", "python"]
      },
      {
        "@type": "SoftwareSourceCode",
        "position": 4,
        "name": "WebScan / JewliX — Jewellery Inventory ERP",
        "description": "Central inventory ERP for jewellery businesses — stock, parties, vouchers, GST reports and accounting.",
        "programmingLanguage": "TypeScript",
        "url": "https://dikshainventory.in",
        "author": {
          "@type": "Person",
          "@id": "https://niranjanepili.in/#person"
        },
        "dateCreated": "2026-10-01",
        "keywords": ["erp", "inventory", "jewellery", "nextjs", "firebase"]
      },
      {
        "@type": "SoftwareSourceCode",
        "position": 5,
        "name": "BhargavArts — Shopify Jewellery Store",
        "description": "Shopify jewellery store for client BhargavArts — temple jhumkas & traditional jewellery with COD + prepaid checkout.",
        "programmingLanguage": "Liquid",
        "url": "https://bhargavarts.com",
        "author": {
          "@type": "Person",
          "@id": "https://niranjanepili.in/#person"
        },
        "dateCreated": "2026-09-24",
        "keywords": ["shopify", "e-commerce", "jewellery", "cod"]
      }
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(projectsData) }}
    />
  );
}

export function FAQsJsonLd() {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  if (!mounted) return null;
  
  const faqData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [{
      "@type": "Question",
      "name": "What services does Niranjan Epili offer?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Niranjan offers websites and Shopify stores, AI agents & automation, performance marketing, UI/UX design, and cybersecurity."
      }
    }, {
      "@type": "Question",
      "name": "What are Niranjan's key skills?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Niranjan specializes in AI agents & LLMs, automation, full-stack development, Shopify, Meta & Google Ads, UI/UX design, and cybersecurity."
      }
    }, {
      "@type": "Question",
      "name": "How can I contact Niranjan Epili?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "You can contact Niranjan through email at niranjanepili@outlook.in, by phone at +918268310971, or through the contact form on his website."
      }
    }, {
      "@type": "Question",
      "name": "What projects has Niranjan worked on?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Niranjan has worked on various projects including WebScan (a jewellery inventory ERP), Diksha Collection (an e-commerce platform), BhargavArts (a Shopify jewellery store), and NexScope Studio's website. His portfolio showcases his expertise in both technical development and design."
      }
    }, {
      "@type": "Question",
      "name": "Does Niranjan offer remote work services?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, Niranjan offers remote services in web development, AI automation, and performance marketing. He works with clients globally, providing professional solutions regardless of geographical location."
      }
    }]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
    />
  );
}

export function BreadcrumbJsonLd({ items }) {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  if (!mounted) return null;
  
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": `https://niranjanepili.in${item.path}`
    }))
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
    />
  );
}

export function WebPageJsonLd({ type = "WebPage", name, description }) {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  if (!mounted) return null;
  
  const webpageData = {
    "@context": "https://schema.org",
    "@type": type,
    "name": name,
    "description": description,
    "url": "https://niranjanepili.in",
    "author": {
      "@type": "Person",
      "@id": "https://niranjanepili.in/#person"
    },
    "publisher": {
      "@type": "Person",
      "@id": "https://niranjanepili.in/#person"
    },
    "inLanguage": "en-US",
    "isPartOf": {
      "@type": "WebSite",
      "@id": "https://niranjanepili.in/#website"
    },
    "datePublished": "2023-01-01T12:00:00+00:00",
    "dateModified": new Date().toISOString().split('T')[0]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(webpageData) }}
    />
  );
}
