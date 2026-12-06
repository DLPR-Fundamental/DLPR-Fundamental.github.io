import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import styles from './index.module.css';

type FeatureItem = {
  title: string;
  description: string;
  to: string;
  cta: string;
};

const FEATURES: FeatureItem[] = [
  {
    title: 'Simulators (1차: Isaac Sim)',
    description:
      'Docker, Headless, WebRTC 스트리밍, ROS 2 브리지 및 실전 트러블슈팅까지 재현 가능한 시뮬레이션 레시피를 축적합니다.',
    to: '/wiki/simulators/isaac-sim',
    cta: 'Isaac Sim 가이드 보기 →',
  },
  {
    title: 'Papers & Experiments',
    description:
      '단순 요약을 넘어, 우리 연구 관점의 논문 해석과 RDT-1B·LeRobot·자율주행 등의 재현 로그 및 Ablation 결과를 구조화합니다.',
    to: '/wiki/papers',
    cta: '논문 아카이브 보기 →',
  },
  {
    title: 'Engineering Blog & AI-Ready',
    description:
      'DLPR-Wiki에 축적된 지식을 바탕으로 외부 소통 포스트를 발행하고, llms.txt를 통해 AI 연구 에이전트가 즉시 활용합니다.',
    to: '/blog',
    cta: '블로그 둘러보기 →',
  },
];

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className="hero__title">
          {siteConfig.title}
        </Heading>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
        <div className={styles.buttons}>
          <Link className="button button--secondary button--lg" to="/wiki">
            Wiki 탐색하기
          </Link>
          <Link className="button button--outline button--secondary button--lg" to="/blog">
            Engineering Blog
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout title={siteConfig.title} description={siteConfig.tagline}>
      <HomepageHeader />
      <main>
        <section className={styles.features}>
          <div className="container">
            <div className="row">
              {FEATURES.map((item) => (
                <div key={item.title} className="col col--4 margin-bottom--lg">
                  <div className={styles.card}>
                    <Heading as="h3">{item.title}</Heading>
                    <p>{item.description}</p>
                    <Link to={item.to} className={styles.cardLink}>
                      {item.cta}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
