function sectionToText({ type, content }) {
  if (type === 'list') return content.map((item) => `- ${item}`).join('\n');
  if (type === 'code') return '```\n' + content + '\n```';
  if (type === 'qa') {
    return content.map((q, i) => `${i + 1}. ${q.question}\n   ${q.answer}`).join('\n');
  }
  if (type === 'table') {
    const row = (cells) => `| ${cells.join(' | ')} |`;
    return [row(content.headers), row(content.headers.map(() => '---')), ...content.rows.map(row)].join('\n');
  }
  return content;
}

export function buildCopyText({ topic, sections }) {
  return [`# ${topic}`, ...sections.map((s) => `## ${s.title}\n${sectionToText(s)}`)].join('\n\n');
}

export function countAnswerWords(sections) {
  return sections
    .filter((s) => s.type !== 'code')
    .map(sectionToText)
    .join(' ')
    .split(/\s+/)
    .filter((w) => /[a-z0-9]/i.test(w)).length;
}
