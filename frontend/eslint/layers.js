import path from 'node:path';

/** 위에 있는 폴더만 아래 폴더를 부를 수 있다. */
const ORDER = ['app', 'pages', 'flows', 'features', 'shared'];

function locate(file, srcDir) {
  const parts = path.relative(srcDir, file).split(path.sep);
  if (parts[0] === '..' || path.isAbsolute(parts[0])) return null;
  return { layer: parts[0], slice: parts[1], inside: parts.length > 2 };
}

export const layersRule = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      outside: 'src 바깥 파일은 가져다 쓰지 않는다.',
      direction: '{{from}}에서 {{to}}를 부를 수 없다. 방향은 app, pages, flows, features, shared 순이다.',
      sibling: '{{layer}}끼리는 서로 부르지 않는다. flows나 pages에서 조합한다.',
      internal: '다른 폴더에서는 기능의 index.ts가 내보낸 것만 쓴다.',
    },
  },
  create(context) {
    const srcDir = path.join(context.cwd, 'src');
    const from = locate(context.filename, srcDir);
    if (!from || !ORDER.includes(from.layer)) return {};

    function check(node) {
      const source = node.source?.value;
      if (typeof source !== 'string') return;
      const target = source.startsWith('@/')
        ? path.join(srcDir, source.slice(2))
        : source.startsWith('.')
          ? path.resolve(path.dirname(context.filename), source)
          : null;
      if (!target) return;

      const to = locate(target, srcDir);
      if (!to) return context.report({ node, messageId: 'outside' });

      // 테스트 도구는 테스트 파일에서만 쓴다.
      if (to.layer === 'test' && /\.test\.tsx?$/.test(context.filename)) return;

      const a = ORDER.indexOf(from.layer);
      const b = ORDER.indexOf(to.layer);
      if (b < a) {
        context.report({ node, messageId: 'direction', data: { from: from.layer, to: to.layer } });
      } else if (a === b && ['features', 'flows'].includes(from.layer) && from.slice !== to.slice) {
        context.report({ node, messageId: 'sibling', data: { layer: from.layer } });
      } else if (to.layer === 'features' && a !== b && to.inside) {
        context.report({ node, messageId: 'internal' });
      }
    }

    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check,
    };
  },
};
