import React, { useState } from 'react';
import { Block } from '../data/theory';

function Quiz({ b }: { b: Extract<Block, { t: 'quiz' }> }) {
  const [ans, setAns] = useState<number | null>(null);
  return (
    <div className="quiz">
      <div className="q">❓ {b.q}</div>
      {b.options.map((o, i) => {
        let cls = 'opt';
        if (ans !== null) {
          if (i === b.correct) cls += ' correct';
          else if (i === ans) cls += ' wrong';
        }
        return (
          <button key={i} className={cls} onClick={() => ans === null && setAns(i)}>
            {String.fromCharCode(65 + i)}. {o}
          </button>
        );
      })}
      {ans !== null && <div className="explain">{ans === b.correct ? '✅ ' : '❌ '}{b.explain}</div>}
    </div>
  );
}

function linkify(t: string) {
  return t
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
}

export function ArticleBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'p': return <p key={i} dangerouslySetInnerHTML={{ __html: linkify(b.text) }} />;
          case 'h': return <h3 key={i}>{b.text}</h3>;
          case 'code': return <pre key={i}><code>{b.code}</code></pre>;
          case 'list': return <ul key={i}>{b.items.map((x, j) => <li key={j} dangerouslySetInnerHTML={{ __html: linkify(x) }} />)}</ul>;
          case 'callout': return (
            <div key={i} className={`callout ${b.kind}`}>
              <b>{b.title}</b>{b.text}
            </div>
          );
          case 'quiz': return <Quiz key={i} b={b} />;
          default: return null;
        }
      })}
    </>
  );
}
