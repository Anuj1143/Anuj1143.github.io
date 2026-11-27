/* A tiny, dependency-free syntax highlighter for the Java / TS snippets.
   Good enough for display code; swap for Shiki if you ever need more. */
const RULES = [
  ["comment", /\/\/[^\n]*|\/\*[\s\S]*?\*\//y],
  ["string", /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/y],
  ["annotation", /@[A-Za-z]\w*/y],
  [
    "keyword",
    /\b(?:public|private|protected|class|interface|extends|implements|return|new|if|else|throw|throws|var|const|let|await|async|import|from|export|default|boolean|int|void|null|true|false|static|final|try|catch|this)\b/y,
  ],
  ["number", /\b\d+(?:\.\d+)?\b/y],
  ["type", /\b[A-Z][A-Za-z0-9_]*\b/y],
  ["fn", /\b[a-z_$][\w$]*(?=\()/y],
];

export function highlight(code) {
  const out = [];
  let i = 0;
  let plain = "";
  let key = 0;
  while (i < code.length) {
    let hit = null;
    for (const [type, re] of RULES) {
      re.lastIndex = i;
      const m = re.exec(code);
      if (m && m[0].length) {
        hit = [type, m[0]];
        break;
      }
    }
    if (hit) {
      if (plain) out.push(plain), (plain = "");
      out.push(
        <span key={key++} className={`tk-${hit[0]}`}>
          {hit[1]}
        </span>
      );
      i += hit[1].length;
    } else {
      plain += code[i++];
    }
  }
  if (plain) out.push(plain);
  return out;
}
