import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Page } from '../components/chrome';
import { ArticleBlocks } from '../components/ArticleBlocks';
import { articles, directions, Direction, getArticle } from '../data/theory';

const dirOrder: Direction[] = ['backend', 'appsec', 'blue', 'red', 'osint', 'go'];

function List() {
  return (
    <Page>
      <div className="row between mb">
        <div>
          <div className="kicker mono" style={{ color: 'var(--accent)', fontSize: 12.5 }}>ТЕОРИЯ</div>
          <h1>Материалы по направлениям подготовки</h1>
          <p className="muted" style={{ maxWidth: 760 }}>
            Теоретическая база для всех треков: защита, атака, разведка, безопасная разработка и трек B
            «Go + DevSecOps». Каждый материал заканчивается мини-тестом — так же, как уроки платформы.
          </p>
        </div>
        <Link to="/curriculum" className="btn">Программа целиком</Link>
      </div>

      {dirOrder.map(dir => {
        const meta = directions[dir];
        const list = articles.filter(a => a.dir === dir);
        if (!list.length) return null;
        return (
          <section className="mb" key={dir}>
            <div className="row" style={{ gap: 10, marginBottom: 12 }}>
              <span style={{ fontSize: 22 }}>{meta.ic}</span>
              <h2 style={{ margin: 0, fontSize: 22 }}>{meta.label}</h2>
              <span className="faint">{meta.desc}</span>
            </div>
            <div className="grid g3">
              {list.map(a => (
                <Link to={`/theory/${a.slug}`} key={a.slug} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div className="card hover" style={{ height: '100%' }}>
                    <div className="row between">
                      <span className={`badge ${meta.color}`}>{a.level}</span>
                      <span className="faint mono">{a.minutes} мин</span>
                    </div>
                    <h3 style={{ fontSize: 16.5, margin: '12px 0 6px' }}>{a.title}</h3>
                    <p className="sub" style={{ marginBottom: 0 }}>{a.lead}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}

      <div className="banner mt">
        <b>Трек B «Go + DevSecOps»:</b> теория выше — фундамент, а сам трек с модулями, пайплайном,
        проектами P1–P5 и критериями приёмки — на отдельной странице.{' '}
        <Link to="/track-b">Открыть трек B →</Link>
      </div>
    </Page>
  );
}

function ArticleView({ slug }: { slug: string }) {
  const a = getArticle(slug);
  if (!a) {
    return (
      <Page>
        <div className="empty">
          <div className="ic">📖</div>
          <h3>Материал не найден</h3>
          <Link className="btn primary" to="/theory">Ко всем материалам</Link>
        </div>
      </Page>
    );
  }
  const meta = directions[a.dir];
  const others = articles.filter(x => x.dir === a.dir && x.slug !== a.slug);

  return (
    <Page>
      <div className="faint mb"><Link to="/theory">Теория</Link> / {meta.label} / {a.title}</div>
      <div className="lesson-layout">
        <aside className="side">
          <div className="card" style={{ padding: 14 }}>
            <div className="row" style={{ gap: 8, marginBottom: 8 }}>
              <span>{meta.ic}</span>
              <span className={`badge ${meta.color}`}>{a.level}</span>
              <span className="faint mono">{a.minutes} мин</span>
            </div>
            <nav className="toc">
              {a.sections.map((s, i) => (
                <a key={i} href={`#s${i}`} onClick={e => { e.preventDefault(); document.getElementById(`s${i}`)?.scrollIntoView({ behavior: 'smooth' }); }}>
                  {s.h}
                </a>
              ))}
            </nav>
          </div>
          {others.length > 0 && (
            <div className="card mt" style={{ padding: 14 }}>
              <div className="panel-title">Ещё по направлению</div>
              {others.map(o => (
                <Link key={o.slug} to={`/theory/${o.slug}`} className="small" style={{ display: 'block', padding: '5px 0' }}>
                  {o.title}
                </Link>
              ))}
            </div>
          )}
          {a.dir === 'go' && (
            <div className="card mt" style={{ padding: 14 }}>
              <div className="panel-title">Трек B</div>
              <Link className="btn sm primary mt" to="/track-b">Страница трека →</Link>
            </div>
          )}
        </aside>

        <article className="prose card">
          <div className={`badge ${meta.color} mb`} style={{ display: 'inline-flex' }}>{meta.ic} {meta.label}</div>
          <h1 style={{ marginTop: 8 }}>{a.title}</h1>
          <p className="muted" style={{ fontSize: 16 }}>{a.lead}</p>
          <div className="divider" />
          {a.sections.map((s, i) => (
            <section key={i}>
              <h2 id={`s${i}`}>{s.h}</h2>
              <ArticleBlocks blocks={s.blocks} />
            </section>
          ))}
          <div className="divider" />
          <div className="row between">
            <Link to="/theory" className="btn ghost">← Все материалы</Link>
            {a.dir === 'go'
              ? <Link to="/track-b" className="btn primary">Перейти к треку B →</Link>
              : <Link to="/app" className="btn primary">В кабинет →</Link>}
          </div>
        </article>
      </div>
    </Page>
  );
}

export default function Theory() {
  const { slug } = useParams();
  return slug ? <ArticleView slug={slug} /> : <List />;
}
