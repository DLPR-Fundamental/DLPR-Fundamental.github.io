import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

const WIKI_REPO_EDIT_BASE = 'https://github.com/DLPR-Fundamental/DLPR-Wiki/edit/main';

const config: Config = {
  title: 'DLPR-Fundamental',
  tagline: 'Robotics, Autonomous Driving & Vision Research Wiki and Engineering Blog',
  favicon: 'img/favicon.svg',

  url: 'https://dlpr-fundamental.github.io',
  baseUrl: '/',
  organizationName: 'DLPR-Fundamental',
  projectName: 'DLPR-Fundamental.github.io',
  trailingSlash: false,

  onBrokenLinks: 'throw',

  markdown: {
    format: 'detect',
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },

  i18n: {
    defaultLocale: 'ko',
    locales: ['ko'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          path: 'docs',
          routeBasePath: 'wiki',
          sidebarPath: './sidebars.ts',
          editUrl: ({docPath}) => `${WIKI_REPO_EDIT_BASE}/wiki/${docPath}`,
          showLastUpdateTime: false,
          showLastUpdateAuthor: false,
          remarkPlugins: [remarkMath],
          rehypePlugins: [rehypeKatex],
        },
        blog: {
          path: 'blog',
          routeBasePath: 'blog',
          authorsMapPath: 'authors.yaml',
          showReadingTime: true,
          blogTitle: 'DLPR Engineering Blog',
          blogDescription: '논문 분석, 실험 회고, 시뮬레이션 및 로보틱스 연구 기록',
          editUrl: ({blogPath}) => `${WIKI_REPO_EDIT_BASE}/blog/${blogPath}`,
          remarkPlugins: [remarkMath],
          rehypePlugins: [rehypeKatex],
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },
          onInlineTags: 'ignore',
          onInlineAuthors: 'throw',
          onUntruncatedBlogPosts: 'throw',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themes: [
    '@docusaurus/theme-mermaid',
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      {
        hashed: true,
        docsRouteBasePath: '/wiki',
        blogRouteBasePath: '/blog',
        language: ['en', 'ko'],
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
      },
    ],
  ],

  themeConfig: {
    colorMode: {
      defaultMode: 'light',
      respectPrefersColorScheme: true,
    },
    docs: {
      sidebar: {
        hideable: true,
        autoCollapseCategories: false,
      },
    },
    navbar: {
      title: 'DLPR-Fundamental',
      logo: {
        alt: 'DLPR-Fundamental Logo',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'wikiSidebar',
          position: 'left',
          label: 'Wiki',
        },
        {
          to: '/wiki/simulators/isaac-sim',
          label: 'Isaac Sim',
          position: 'left',
        },
        {
          to: '/wiki/papers',
          label: 'Papers',
          position: 'left',
        },
        {
          to: '/wiki/experiments',
          label: 'Experiments',
          position: 'left',
        },
        {
          to: '/blog',
          label: 'Blog',
          position: 'left',
        },
        {
          href: 'https://github.com/DLPR-Fundamental/DLPR-Wiki',
          label: 'DLPR-Wiki Repo',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Knowledge Bank',
          items: [
            {label: 'Wiki 시작하기', to: '/wiki'},
            {label: 'Isaac Sim 가이드', to: '/wiki/simulators/isaac-sim'},
            {label: '논문 분석', to: '/wiki/papers'},
            {label: '실험 & Ablation', to: '/wiki/experiments'},
          ],
        },
        {
          title: 'Communication',
          items: [
            {label: 'Engineering Blog', to: '/blog'},
            {
              label: '기여하기 (DLPR-Wiki)',
              href: 'https://github.com/DLPR-Fundamental/DLPR-Wiki',
            },
          ],
        },
        {
          title: 'Organization & AI',
          items: [
            {
              label: 'DLPR-Fundamental GitHub',
              href: 'https://github.com/DLPR-Fundamental',
            },
            {
              label: 'llms.txt (AI Index)',
              href: 'https://dlpr-fundamental.github.io/llms.txt',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} DLPR-Fundamental. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'python', 'cpp', 'yaml', 'docker', 'json', 'cmake', 'diff'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
