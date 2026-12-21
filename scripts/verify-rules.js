const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
const rootFiles = ['App.tsx', 'index.js', 'jest.setup.js'];
const scanDirs = ['src', '__tests__', 'scripts'];
const exts = new Set(['.ts', '.tsx', '.js']);

function walk(dir, list) {
  if (!fs.existsSync(dir)) {
    return;
  }
  const items = fs.readdirSync(dir, { withFileTypes: true });
  for (const item of items) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) {
      walk(full, list);
    } else if (exts.has(path.extname(item.name))) {
      list.push(full);
    }
  }
}

function getLine(sf, pos) {
  return sf.getLineAndCharacterOfPosition(pos).line + 1;
}

const MAX_SCREEN_LINES = 750;

function checkFile(filePath, errs) {
  const txt = fs.readFileSync(filePath, 'utf8');
  const rel = path.relative(root, filePath).replace(/\\/g, '/');
  const sf = ts.createSourceFile(filePath, txt, ts.ScriptTarget.Latest, true);
  const seen = new Set();
  const isScreenFile = rel.startsWith('src/screens/');

  if (isScreenFile) {
    const lineCount = txt.split(/\r?\n/).length;
    if (lineCount > MAX_SCREEN_LINES) {
      errs.push(
        `${rel}: ${lineCount} dong (vuot ${MAX_SCREEN_LINES} dong, can dung @/components hoac tach sheet)`,
      );
    }
  }

  function addRanges(ranges) {
    if (!ranges) {
      return;
    }
    for (const r of ranges) {
      const key = `${r.pos}:${r.end}`;
      if (!seen.has(key)) {
        seen.add(key);
        errs.push(`${rel}:${getLine(sf, r.pos)} chua comment`);
      }
    }
  }

  function visit(node) {
    addRanges(ts.getLeadingCommentRanges(txt, node.pos));
    addRanges(ts.getTrailingCommentRanges(txt, node.end));

    if (rel.startsWith('src/')) {
      if (
        (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier &&
        ts.isStringLiteral(node.moduleSpecifier) &&
        node.moduleSpecifier.text.startsWith('../')
      ) {
        errs.push(
          `${rel}:${getLine(sf, node.moduleSpecifier.pos)} dung import ../ thay vi @/`,
        );
      }
      if (
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        node.expression.text === 'require' &&
        node.arguments.length === 1 &&
        ts.isStringLiteral(node.arguments[0]) &&
        node.arguments[0].text.startsWith('../')
      ) {
        errs.push(
          `${rel}:${getLine(sf, node.arguments[0].pos)} dung require ../ thay vi @/`,
        );
      }
      if (
        isScreenFile &&
        ts.isImportDeclaration(node) &&
        node.moduleSpecifier &&
        ts.isStringLiteral(node.moduleSpecifier) &&
        node.moduleSpecifier.text === 'react-native' &&
        node.importClause &&
        node.importClause.namedBindings &&
        ts.isNamedImports(node.importClause.namedBindings)
      ) {
        for (const el of node.importClause.namedBindings.elements) {
          if (el.name.text === 'TextInput') {
            errs.push(
              `${rel}:${getLine(sf, el.pos)} dung Input/TextArea/SearchBar tu @/components thay vi TextInput tran`,
            );
          }
        }
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sf);
  addRanges(ts.getLeadingCommentRanges(txt, sf.endOfFileToken.pos));
}

const files = [];
for (const name of rootFiles) {
  const full = path.join(root, name);
  if (fs.existsSync(full)) {
    files.push(full);
  }
}
for (const dir of scanDirs) {
  walk(path.join(root, dir), files);
}

const errs = [];
for (const filePath of files) {
  checkFile(filePath, errs);
}

if (errs.length > 0) {
  for (const msg of errs) {
    console.error(msg);
  }
  process.exit(1);
}

console.log(`verify-rules: OK (${files.length} files)`);
