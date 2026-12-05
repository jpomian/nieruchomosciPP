export function renderMarkdown(content: string): string {
  const escapeHtml = (value: string) =>
    value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const inline = (value: string): string => {
    let result = escapeHtml(value);
    result = result.replace(/!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g, '<img src="$2" alt="$1" />');
    result = result.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    result = result.replace(/`([^`]+)`/g, "<code>$1</code>");
    result = result.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    result = result.replace(/__([^_]+)__/g, "<strong>$1</strong>");
    result = result.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    result = result.replace(/_([^_]+)_/g, "<em>$1</em>");
    result = result.replace(/~~([^~]+)~~/g, "<del>$1</del>");
    return result;
  };

  return content
    .split("\n")
    .map((line) => {
      const heading = line.match(/^(#{1,6})\s+(.+)$/);
      if (heading) {
        const level = heading[1].length;
        return `<h${level}>${inline(heading[2])}</h${level}>`;
      }
      if (/^\s*---+\s*$/.test(line)) return "<hr />";
      const quote = line.match(/^>\s?(.*)$/);
      if (quote) return `<blockquote>${inline(quote[1])}</blockquote>`;
      const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
      if (unordered) return `<div class="post-li">• ${inline(unordered[1])}</div>`;
      const ordered = line.match(/^\s*\d+\.\s+(.+)$/);
      if (ordered) return `<div class="post-li">${line.match(/^\s*(\d+)/)?.[1]}. ${inline(ordered[1])}</div>`;
      return line.trim() ? `<p>${inline(line)}</p>` : "";
    })
    .join("");
}

export function markdownToText(markdown: string): string {
  return markdown
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/[`*_~]/g, "")
    .replace(/^\s*-{3,}\s*$/gm, "")
    .replace(/\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getExcerpt(markdown: string, sentenceCount = 2): string {
  const text = markdownToText(markdown);
  const sentences = text.match(/[^.!?]+[.!?]+/g);
  if (!sentences || sentences.length === 0) {
    return text.slice(0, 180);
  }
  return sentences.slice(0, sentenceCount).join(" ").trim();
}
