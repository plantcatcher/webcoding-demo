export function formatJSON(source: string, action: 'pretty' | 'minify' | 'validate') {
  // Only use the parser for syntax. Its return value loses duplicate keys and numeric precision.
  JSON.parse(source);
  if (action === 'validate') return source;
  const pretty = action === 'pretty';
  let depth = 0;
  let previous = '';
  let output = '';
  // After validation, each string, primitive or punctuation mark is an indivisible token.
  const tokens = /"(?:\\.|[^"\\])*"|[{}\[\],:]|[^\s"{}\[\],:]+/g;
  for (const [token] of source.matchAll(tokens)) {
    if (pretty) {
      const closing = token === '}' || token === ']';
      const opened = previous === '{' || previous === '[';
      if (closing) depth--;
      if ((opened && !closing) || (closing && !opened) || previous === ',') {
        output += '\n' + '  '.repeat(depth);
      } else if (previous === ':') output += ' ';
      if (token === '{' || token === '[') depth++;
      if (output.length + token.length > 8_000_000) throw new RangeError();
      previous = token;
    }
    output += token;
  }
  return output;
}
