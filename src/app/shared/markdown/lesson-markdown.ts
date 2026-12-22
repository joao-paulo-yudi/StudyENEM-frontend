/**
 * Markdown das aulas da plataforma: títulos (## e ###), parágrafos, listas (com marcador e numeradas), tabelas,
 * citações (> ...) usadas como quadros de destaque ("> **Respostas:**" vira um bloco recolhido), linha horizontal (---), negrito, itálico, `código` e links.
 *
 * O texto é escapado antes de qualquer conversão; links só são aceitos para https:// ou caminhos internos (/...).
 * Por isso o leitor de aulas liga o resultado sem o sanitizador do Angular, que removeria os ids dos títulos
 * (usados no sumário).
 */
export interface LessonHeading { id: string; text: string; }
export interface RenderedLesson { html: string; headings: LessonHeading[]; }

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function slugify(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function safeHref(url: string): string | null {
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  return /^https:\/\//.test(url) ? url : null;
}

export function renderLessonInline(text: string): string {
  const tokens: string[] = [];
  const protect = (html: string) => `\u0000${tokens.push(html) - 1}\u0000`;

  let out = escapeHtml(text)
    .replace(/`([^`]+)`/g, (_m, code: string) => protect(`<code>${code}</code>`))
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, url: string) => {
      const href = safeHref(url.replace(/&amp;/g, '&'));
      if (!href) return label;
      const external = href.startsWith('https://');
      return protect(`<a href="${escapeHtml(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>`) + label + protect('</a>');
    });

  out = out
    .replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\n]+?)\*(?![*\w])/g, '$1<em>$2</em>')
    .replace(/(^|[^\w])_([^_\n]+?)_(?!\w)/g, '$1<em>$2</em>');

  return out.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => tokens[Number(i)]);
}

const LIST_ITEM = /^\s*(?:[-*]|(\d+)[.)])\s+(.*)$/;
const TABLE_ROW = /^\s*\|.*\|\s*$/;
const TABLE_SEPARATOR = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;

function cells(row: string): string[] {
  return row.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
}

/** Item de lista com até um nível de subitens e o texto que continua depois deles. */
interface ListEntry { text: string; sub: string[]; subOrdered: boolean; tail: string; }

function indentOf(line: string): number {
  return line.length - line.trimStart().length;
}

function renderListEntry(entry: ListEntry): string {
  const subTag = entry.subOrdered ? 'ol' : 'ul';
  const sub = entry.sub.length
    ? `<${subTag}>${entry.sub.map(t => `<li>${renderLessonInline(t)}</li>`).join('')}</${subTag}>`
    : '';
  const tail = entry.tail ? `<span class="li-tail">${renderLessonInline(entry.tail)}</span>` : '';
  return `<li>${renderLessonInline(entry.text)}${sub}${tail}</li>`;
}

export function renderLesson(source: string): RenderedLesson {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const out: string[] = [];
  const headings: LessonHeading[] = [];
  const used = new Set<string>();
  let i = 0;

  const uniqueId = (text: string) => {
    let id = slugify(text) || 'secao';
    for (let n = 2; used.has(id); n++) id = `${slugify(text)}-${n}`;
    used.add(id);
    return id;
  };

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    const heading = /^(#{2,4})\s+(.*)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      if (level === 2) {
        const id = uniqueId(text);
        headings.push({ id, text: text.replace(/\*\*/g, '') });
        out.push(`<h2 id="${id}">${renderLessonInline(text)}</h2>`);
      } else {
        out.push(`<h${level}>${renderLessonInline(text)}</h${level}>`);
      }
      i++;
      continue;
    }

    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) { out.push('<hr>'); i++; continue; }

    if (line.trimStart().startsWith('>')) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].trimStart().startsWith('>')) {
        quote.push(lines[i].trimStart().replace(/^>\s?/, ''));
        i++;
      }
      // "> **Respostas:** ..." vira um bloco recolhido: o aluno tenta resolver antes de conferir.
      const answers = /^\s*\*\*Respostas:?\*\*:?\s*/i;
      if (answers.test(quote[0])) {
        quote[0] = quote[0].replace(answers, '');
        const body = renderLesson(quote.join('\n')).html;
        out.push(`<details class="answers"><summary>Ver respostas</summary><div class="answers-body">${body}</div></details>`);
        continue;
      }
      const inner = renderLesson(quote.join('\n')).html;
      const kind = /^\s*\*\*(atenção|cuidado|erro comum)/i.test(quote[0]) ? 'callout-warn'
        : /^\s*\*\*(dica|macete)/i.test(quote[0]) ? 'callout-tip' : 'callout-note';
      out.push(`<blockquote class="callout ${kind}">${inner}</blockquote>`);
      continue;
    }

    if (TABLE_ROW.test(line) && i + 1 < lines.length && TABLE_SEPARATOR.test(lines[i + 1])) {
      const header = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && TABLE_ROW.test(lines[i])) { rows.push(cells(lines[i])); i++; }
      out.push('<div class="table-wrap"><table><thead><tr>' +
        header.map(h => `<th scope="col">${renderLessonInline(h)}</th>`).join('') + '</tr></thead><tbody>' +
        rows.map(r => '<tr>' + header.map((_h, c) => `<td>${renderLessonInline(r[c] ?? '')}</td>`).join('') + '</tr>').join('') +
        '</tbody></table></div>');
      continue;
    }

    const item = LIST_ITEM.exec(line);
    if (item) {
      const ordered = item[1] !== undefined;
      const start = ordered ? Number(item[1]) : 1;
      const base = indentOf(line);
      const items: ListEntry[] = [];
      while (i < lines.length) {
        const m = LIST_ITEM.exec(lines[i]);
        const indent = indentOf(lines[i]);
        const last = items[items.length - 1];
        // Item mais recuado que o primeiro: sublista (um nível) do item anterior.
        if (m && last && indent > base) {
          if (!last.sub.length) last.subOrdered = m[1] !== undefined;
          last.sub.push(m[2]);
          i++;
          continue;
        }
        if (m && (m[1] !== undefined) === ordered) { items.push({ text: m[2], sub: [], subOrdered: false, tail: '' }); i++; continue; }
        // Linha recuada logo abaixo de um item continua o item (ou o subitem, se estiver ainda mais recuada).
        if (last && !m && /^\s{2,}\S/.test(lines[i])) {
          const text = lines[i].trim();
          if (last.sub.length && indent >= base + 4) last.sub[last.sub.length - 1] += ' ' + text;
          else if (last.sub.length) last.tail += (last.tail ? ' ' : '') + text;
          else last.text += ' ' + text;
          i++;
          continue;
        }
        break;
      }
      const tag = ordered ? 'ol' : 'ul';
      const startAttr = ordered && start !== 1 ? ` start="${start}"` : '';
      out.push(`<${tag}${startAttr}>${items.map(renderListEntry).join('')}</${tag}>`);
      continue;
    }

    const paragraph: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{2,4})\s/.test(lines[i]) && !LIST_ITEM.test(lines[i])
           && !lines[i].trimStart().startsWith('>') && !TABLE_ROW.test(lines[i]) && !/^\s*-{3,}\s*$/.test(lines[i])) {
      paragraph.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${paragraph.map(renderLessonInline).join(' ')}</p>`);
  }

  return { html: out.join('\n'), headings };
}
