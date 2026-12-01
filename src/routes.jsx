import React from "react";
import { Routes, Route } from "react-router-dom";
import { PROJECTS } from "./data/projects.js";
import { CITIES, HOME_FAQS } from "./data/content.js";
import { BLOGS } from "./data/editorial.js";
import { DOMAIN, SITE } from "./config.js";
import Layout from "./components/Layout.jsx";
import HomePage from "./pages/HomePage.jsx";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import ProjectPage, { projectFaqs } from "./pages/ProjectPage.jsx";
import {
  CityPage,
  BuildersPage,
  NewsPage,
  BlogsPage,
  BlogPostPage,
  EventsPage,
  AboutPage,
  ContactPage,
  PrivacyPage,
  NotFoundPage,
} from "./pages/SimplePages.jsx";
import { breadcrumbLd, faqLd } from "./lib/head.js";

const bySlug = Object.fromEntries(PROJECTS.map((p) => [p.slug, p]));
const cityBySlug = Object.fromEntries(CITIES.map((c) => [c.slug, c]));
const blogBySlug = Object.fromEntries(BLOGS.map((b) => [b.slug, b]));

const orgLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: SITE.siteName,
  url: DOMAIN + "/",
  telephone: SITE.phoneDisplay,
  logo: DOMAIN + SITE.images.logo,
  areaServed: ["Yamuna Expressway", "Noida", "Greater Noida", "Ghaziabad", "Delhi"],
};

export function getRoute(path) {
  if (path === "/") {
    return {
      path,
      file: "index.html",
      head: {
        title: "Ninewall Realty — Projects on Yamuna Expressway, Noida, Greater Noida, Ghaziabad & Delhi",
        desc: "Ninewall Realty Private Limited: compare projects from every major builder on the Yamuna Expressway (main focus), Noida, Greater Noida, Ghaziabad and Delhi. Honest prices, RERA notes, site visits. Call +91 8799756026.",
        path: "/",
        lds: [orgLd, faqLd(HOME_FAQS)].filter(Boolean),
      },
      element: (
        <Layout>
          <HomePage />
        </Layout>
      ),
    };
  }
  if (path === "/projects") {
    return {
      path,
      file: "projects/index.html",
      head: {
        title: "All Projects — Yamuna Expressway, Noida, Greater Noida, Ghaziabad, Delhi | Ninewall Realty",
        desc: "Search and filter all covered projects by city, builder, status and type. Prices as published by developers, otherwise Price on Request.",
        path,
        lds: [breadcrumbLd([["Home", "/"], ["Projects", path]])],
      },
      element: (
        <Layout>
          <ProjectsPage />
        </Layout>
      ),
    };
  }
  const projMatch = path.match(/^\/projects\/([a-z0-9-]+)$/);
  if (projMatch && bySlug[projMatch[1]]) {
    const p = bySlug[projMatch[1]];
    const desc = `${p.name} by ${p.builder} at ${p.location}. ${p.type} project, status: ${p.status}. Price: ${p.price}. ${
      p.rera ? `RERA: ${p.rera}.` : "RERA: verify on UP RERA portal."
    } Enquire with Ninewall Realty on +91 8799756026.`;
    return {
      path,
      file: `projects/${p.slug}/index.html`,
      head: {
        title: `${p.name}, ${p.location} | ${p.price} — Ninewall Realty`,
        desc,
        path,
        ogImage: DOMAIN + p.image,
        lds: [
          breadcrumbLd([
            ["Home", "/"],
            ["Projects", "/projects"],
            [p.cityName, `/areas/${p.city}`],
            [p.name, path],
          ]),
          {
            "@context": "https://schema.org",
            "@type": "RealEstateListing",
            name: p.name,
            description: desc,
            url: DOMAIN + path,
            image: DOMAIN + p.image,
            address: { "@type": "PostalAddress", addressLocality: p.location, addressCountry: "IN" },
          },
          faqLd(projectFaqs(p)),
        ].filter(Boolean),
      },
      element: (
        <Layout popupProject={p}>
          <ProjectPage p={p} />
        </Layout>
      ),
    };
  }
  const areaMatch = path.match(/^\/areas\/([a-z0-9-]+)$/);
  if (areaMatch && cityBySlug[areaMatch[1]]) {
    const c = cityBySlug[areaMatch[1]];
    return {
      path,
      file: `areas/${c.slug}/index.html`,
      head: {
        title: `${c.h1} | Ninewall Realty`,
        desc: c.desc,
        path,
        lds: [
          breadcrumbLd([
            ["Home", "/"],
            [c.name, path],
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: c.h1,
            numberOfItems: PROJECTS.filter((p) => p.city === c.slug).length,
            itemListElement: PROJECTS.filter((p) => p.city === c.slug).map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: p.name,
              url: `${DOMAIN}/projects/${p.slug}`,
            })),
          },
        ],
      },
      element: (
        <Layout>
          <CityPage city={c} />
        </Layout>
      ),
    };
  }
  const simple = {
    "/builders": {
      file: "builders/index.html",
      title: "Builders We Work With — Ace, Eldeco, ATS, Gaurs, Godrej, Arihant | Ninewall Realty",
      desc: "Ninewall Realty works directly with Ace Group, Eldeco Group, ATS Group, Gaurs Group, Godrej Properties and Arihant Group — and lists projects from every major builder in its areas.",
      el: <BuildersPage />,
      crumb: "Builders We Work With",
    },
    "/news": {
      file: "news/index.html",
      title: "News | Ninewall Realty",
      desc: "News and announcements from Ninewall Realty Private Limited — Yamuna Expressway, Noida, Greater Noida, Ghaziabad and Delhi real estate.",
      el: <NewsPage />,
      crumb: "News",
    },
    "/blogs": {
      file: "blogs/index.html",
      title: "Blogs — Yamuna Expressway & NCR Property Guides | Ninewall Realty",
      desc: "Honest guides on buying on the Yamuna Expressway, Jewar Airport corridor and RERA checks before booking.",
      el: <BlogsPage />,
      crumb: "Blogs",
    },
    "/events": {
      file: "events/index.html",
      title: "Upcoming Events | Ninewall Realty",
      desc: "Upcoming site-visit weekends and buyer meets by Ninewall Realty. Dates to be announced — register your interest.",
      el: <EventsPage />,
      crumb: "Upcoming Events",
    },
    "/about": {
      file: "about/index.html",
      title: "About Ninewall Realty Private Limited",
      desc: "Ninewall Realty Private Limited is a real estate advisory company based on the Yamuna Expressway corridor, covering Noida, Greater Noida, Ghaziabad and Delhi.",
      el: <AboutPage />,
      crumb: "About Us",
    },
    "/contact": {
      file: "contact/index.html",
      title: "Contact Ninewall Realty — +91 8799756026",
      desc: "Call or WhatsApp Ninewall Realty on +91 8799756026 for projects on Yamuna Expressway, Noida, Greater Noida, Ghaziabad and Delhi.",
      el: <ContactPage />,
      crumb: "Contact",
    },
    "/privacy-policy": {
      file: "privacy-policy/index.html",
      title: "Privacy Policy | Ninewall Realty",
      desc: "How Ninewall Realty Private Limited collects and uses enquiry details shared through this website.",
      el: <PrivacyPage />,
      crumb: "Privacy Policy",
    },
  };
  if (simple[path]) {
    const s = simple[path];
    return {
      path,
      file: s.file,
      head: {
        title: s.title,
        desc: s.desc,
        path,
        lds: [
          breadcrumbLd([
            ["Home", "/"],
            [s.crumb, path],
          ]),
        ],
      },
      element: <Layout>{s.el}</Layout>,
    };
  }
  const blogMatch = path.match(/^\/blogs\/([a-z0-9-]+)$/);
  if (blogMatch && blogBySlug[blogMatch[1]]) {
    const b = blogBySlug[blogMatch[1]];
    return {
      path,
      file: `blogs/${b.slug}/index.html`,
      head: {
        title: `${b.title} | Ninewall Realty Blog`,
        desc: b.excerpt,
        path,
        lds: [
          breadcrumbLd([
            ["Home", "/"],
            ["Blogs", "/blogs"],
            [b.title, path],
          ]),
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: b.title,
            description: b.excerpt,
            author: { "@type": "Organization", name: SITE.siteName },
            publisher: { "@type": "Organization", name: SITE.siteName },
          },
        ],
      },
      element: (
        <Layout>
          <BlogPostPage blog={b} />
        </Layout>
      ),
    };
  }
  return {
    path: "/404",
    file: "404.html",
    head: {
      title: "Page Not Found | Ninewall Realty",
      desc: "The page you are looking for does not exist. Browse all projects on Yamuna Expressway, Noida, Greater Noida, Ghaziabad and Delhi.",
      path: "/404",
      robots: "noindex, follow",
      lds: [],
    },
    element: (
      <Layout>
        <NotFoundPage />
      </Layout>
    ),
  };
}

export function allRoutes() {
  const paths = [
    "/",
    "/projects",
    ...PROJECTS.map((p) => `/projects/${p.slug}`),
    ...CITIES.map((c) => `/areas/${c.slug}`),
    "/builders",
    "/news",
    "/blogs",
    ...BLOGS.map((b) => `/blogs/${b.slug}`),
    "/events",
    "/about",
    "/contact",
    "/privacy-policy",
    "/404",
  ];
  return paths.map((p) => getRoute(p));
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Layout><HomePage /></Layout>} />
      <Route path="/projects" element={<Layout><ProjectsPage /></Layout>} />
      {PROJECTS.map((p) => (
        <Route
          key={p.slug}
          path={`/projects/${p.slug}`}
          element={
            <Layout popupProject={p}>
              <ProjectPage p={p} />
            </Layout>
          }
        />
      ))}
      {CITIES.map((c) => (
        <Route key={c.slug} path={`/areas/${c.slug}`} element={<Layout><CityPage city={c} /></Layout>} />
      ))}
      <Route path="/builders" element={<Layout><BuildersPage /></Layout>} />
      <Route path="/news" element={<Layout><NewsPage /></Layout>} />
      <Route path="/blogs" element={<Layout><BlogsPage /></Layout>} />
      {BLOGS.map((b) => (
        <Route key={b.slug} path={`/blogs/${b.slug}`} element={<Layout><BlogPostPage blog={b} /></Layout>} />
      ))}
      <Route path="/events" element={<Layout><EventsPage /></Layout>} />
      <Route path="/about" element={<Layout><AboutPage /></Layout>} />
      <Route path="/contact" element={<Layout><ContactPage /></Layout>} />
      <Route path="/privacy-policy" element={<Layout><PrivacyPage /></Layout>} />
      <Route path="*" element={<Layout><NotFoundPage /></Layout>} />
    </Routes>
  );
}
