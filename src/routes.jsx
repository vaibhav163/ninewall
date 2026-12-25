import React from "react";
import { Routes, Route } from "react-router-dom";
import { PROJECTS } from "./data/projects.js";
import { CITIES } from "./data/catalog.js";
import { CONTENT } from "./lib/site-content.js";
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
import { LANDING_PAGES, landingByPath, landingMatches, landingFaqs } from "./data/landing.js";
import LandingPage from "./pages/LandingPage.jsx";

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
        title: CONTENT.meta.home.title,
        desc: CONTENT.meta.home.description,
        path: "/",
        lds: [orgLd, faqLd(CONTENT.faqs)].filter(Boolean),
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
        title: CONTENT.meta.projects.title,
        desc: CONTENT.meta.projects.description,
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
    const autoDesc = `${p.name} by ${p.builder} at ${p.location}. ${p.type} project, status: ${p.status}. Price: ${p.price}. ${
      p.rera ? `RERA: ${p.rera}.` : "RERA: verify on UP RERA portal."
    } Enquire with Ninewall Realty on +91 8799756026.`;
    // Per-project SEO overrides from the admin panel (optional): a non-empty
    // seoTitle / seoDescription on the project record wins; otherwise the
    // automatic title/description above is used, exactly as before.
    const desc = String(p.seoDescription || "").trim() || autoDesc;
    const title =
      String(p.seoTitle || "").trim() || `${p.name}, ${p.location} | ${p.price} — Ninewall Realty`;
    return {
      path,
      file: `projects/${p.slug}/index.html`,
      head: {
        title,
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
    const areaMeta = CONTENT.metaAreas[c.slug];
    return {
      path,
      file: `areas/${c.slug}/index.html`,
      head: {
        title: areaMeta.title,
        desc: areaMeta.description,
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
  if (landingByPath[path]) {
    const page = landingByPath[path];
    const list = landingMatches(page);
    return {
      path,
      file: `${page.slug}/index.html`,
      head: {
        title: page.title,
        desc: page.desc,
        path,
        lds: [
          breadcrumbLd([
            ["Home", "/"],
            ["Projects", "/projects"],
            [page.label, path],
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: page.h1,
            numberOfItems: list.length,
            itemListElement: list.map((proj, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: proj.name,
              url: `${DOMAIN}/projects/${proj.slug}`,
            })),
          },
          faqLd(landingFaqs(page, list.length)),
        ].filter(Boolean),
      },
      element: (
        <Layout popupProjects={list}>
          <LandingPage page={page} />
        </Layout>
      ),
    };
  }
  const simple = {
    "/builders": {
      file: "builders/index.html",
      title: CONTENT.meta.builders.title,
      desc: CONTENT.meta.builders.description,
      el: <BuildersPage />,
      crumb: "Builders We Work With",
    },
    "/news": {
      file: "news/index.html",
      title: CONTENT.meta.news.title,
      desc: CONTENT.meta.news.description,
      el: <NewsPage />,
      crumb: "News",
    },
    "/blogs": {
      file: "blogs/index.html",
      title: CONTENT.meta.blogs.title,
      desc: CONTENT.meta.blogs.description,
      el: <BlogsPage />,
      crumb: "Blogs",
    },
    "/events": {
      file: "events/index.html",
      title: CONTENT.meta.events.title,
      desc: CONTENT.meta.events.description,
      el: <EventsPage />,
      crumb: "Upcoming Events",
    },
    "/about": {
      file: "about/index.html",
      title: CONTENT.meta.about.title,
      desc: CONTENT.meta.about.description,
      el: <AboutPage />,
      crumb: "About Us",
    },
    "/contact": {
      file: "contact/index.html",
      title: CONTENT.meta.contact.title,
      desc: CONTENT.meta.contact.description,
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
    ...LANDING_PAGES.map((l) => l.path),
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
      {LANDING_PAGES.map((l) => (
        <Route
          key={l.slug}
          path={l.path}
          element={
            <Layout popupProjects={landingMatches(l)}>
              <LandingPage page={l} />
            </Layout>
          }
        />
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
