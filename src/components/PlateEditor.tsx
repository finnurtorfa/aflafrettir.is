import React, { useEffect, useRef } from 'react';
import { useEditor, EditorContent, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Image } from '@tiptap/extension-image';
import { Table, TableRow, TableCell, TableHeader } from '@tiptap/extension-table';
import { Link } from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import { Color } from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import Placeholder from '@tiptap/extension-placeholder';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined';
import FormatStrikethroughIcon from '@mui/icons-material/FormatStrikethrough';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft';
import FormatAlignCenterIcon from '@mui/icons-material/FormatAlignCenter';
import FormatAlignRightIcon from '@mui/icons-material/FormatAlignRight';
import LinkIcon from '@mui/icons-material/Link';
import ImageIcon from '@mui/icons-material/Image';
import TableChartIcon from '@mui/icons-material/TableChart';
import UndoIcon from '@mui/icons-material/Undo';
import RedoIcon from '@mui/icons-material/Redo';
import CodeIcon from '@mui/icons-material/Code';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';
import TableRowsIcon from '@mui/icons-material/TableRows';
import DeleteIcon from '@mui/icons-material/Delete';
import CallMergeIcon from '@mui/icons-material/CallMerge';
import CallSplitIcon from '@mui/icons-material/CallSplit';
import './PlateEditor.css';

interface EnhancedEditorProps {
  content: string;
  onChange: (html: string) => void;
  /** If provided, images are uploaded via this function instead of base64-encoded. */
  uploadImage?: (file: File) => Promise<string>;
}

const ToolbarButton: React.FC<{
  title: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ title, active, disabled, onClick, children }) => (
  <Tooltip title={title} arrow>
    <span>
      <IconButton
        size="small"
        onClick={onClick}
        disabled={disabled}
        sx={{
          borderRadius: 1,
          color: active ? 'primary.main' : 'text.secondary',
          bgcolor: active ? 'primary.50' : 'transparent',
          '&:hover': { bgcolor: active ? 'primary.100' : 'action.hover' },
        }}
      >
        {children}
      </IconButton>
    </span>
  </Tooltip>
);

// Contextual toolbar shown when cursor is inside a table
const TableToolbar: React.FC<{ editor: ReturnType<typeof useEditor> }> = ({ editor }) => {
  const inTable = useEditorState({
    editor,
    selector: (ctx) => ctx.editor.isActive('table'),
  });

  if (!editor || !inTable) return null;

  const btn = (title: string, icon: React.ReactNode, action: () => void, disabled = false) => (
    <ToolbarButton key={title} title={title} onClick={action} disabled={disabled}>
      {icon}
    </ToolbarButton>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 0.25,
        px: 0.75,
        py: 0.5,
        borderBottom: 1,
        borderColor: 'primary.200',
        bgcolor: 'primary.50',
      }}
    >
      <Typography variant="caption" sx={{ color: 'primary.700', fontWeight: 600, mr: 0.5 }}>
        Tafla:
      </Typography>

      {/* Column controls */}
      {btn('Bæta við dálk til vinstri', <><ViewColumnIcon fontSize="small" /><Typography variant="caption" sx={{ ml: 0.25 }}>←</Typography></>, () => editor.chain().focus().addColumnBefore().run())}
      {btn('Bæta við dálk til hægri', <><ViewColumnIcon fontSize="small" /><Typography variant="caption" sx={{ ml: 0.25 }}>→</Typography></>, () => editor.chain().focus().addColumnAfter().run())}
      {btn('Eyða dálki', <><DeleteIcon fontSize="small" /><Typography variant="caption" sx={{ ml: 0.25 }}>dálkur</Typography></>, () => editor.chain().focus().deleteColumn().run())}

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      {/* Row controls */}
      {btn('Bæta við röð fyrir ofan', <><TableRowsIcon fontSize="small" /><Typography variant="caption" sx={{ ml: 0.25 }}>↑</Typography></>, () => editor.chain().focus().addRowBefore().run())}
      {btn('Bæta við röð fyrir neðan', <><TableRowsIcon fontSize="small" /><Typography variant="caption" sx={{ ml: 0.25 }}>↓</Typography></>, () => editor.chain().focus().addRowAfter().run())}
      {btn('Eyða röð', <><DeleteIcon fontSize="small" /><Typography variant="caption" sx={{ ml: 0.25 }}>röð</Typography></>, () => editor.chain().focus().deleteRow().run())}

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      {/* Cell controls */}
      {btn('Sameina reiti (veldu marga)', <CallMergeIcon fontSize="small" />, () => editor.chain().focus().mergeCells().run(), !editor.can().mergeCells())}
      {btn('Skipta reiti', <CallSplitIcon fontSize="small" />, () => editor.chain().focus().splitCell().run(), !editor.can().splitCell())}

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      {/* Header toggle */}
      {btn('Skipta haus-röð', <><TableChartIcon fontSize="small" /><Typography variant="caption" sx={{ ml: 0.25 }}>H</Typography></>, () => editor.chain().focus().toggleHeaderRow().run())}
      {btn('Skipta haus-dálk', <><TableChartIcon fontSize="small" /><Typography variant="caption" sx={{ ml: 0.25 }}>H|</Typography></>, () => editor.chain().focus().toggleHeaderColumn().run())}

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      {btn('Eyða töflu', <DeleteIcon fontSize="small" color="error" />, () => editor.chain().focus().deleteTable().run())}
    </Box>
  );
};

export const EnhancedEditor: React.FC<EnhancedEditorProps> = ({ content, onChange, uploadImage }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  /** Resolves a File to a src string — uploads to S3 if uploadImage is provided, otherwise base64. */
  const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // Builds an HTML <table> from tab-separated plain text, the format
  // spreadsheet apps (LibreOffice Calc, Excel, Google Sheets) put on the
  // clipboard as text/plain when text/html isn't available (common on
  // Linux/X11, e.g. LibreOffice Calc).
  const tsvToTableHtml = (text: string): string | null => {
    const rows = text.replace(/\r\n?/g, '\n').split('\n').filter((r) => r.length > 0);
    if (rows.length === 0 || !rows.some((r) => r.includes('\t'))) return null;

    const cells = rows.map((r) => r.split('\t'));
    const body = cells
      .map(
        (row, i) =>
          `<tr>${row
            .map((c) => `<${i === 0 ? 'th' : 'td'}>${escapeHtml(c)}</${i === 0 ? 'th' : 'td'}>`)
            .join('')}</tr>`
      )
      .join('');
    return `<table><tbody>${body}</tbody></table>`;
  };

  const resolveImageSrc = async (file: File): Promise<string> => {
    if (uploadImage) return uploadImage(file);
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.readAsDataURL(file);
    });
  };

  // Converts legacy <font color/face/size> presentation tags into inline
  // styles/spans. Browsers don't reflect <font color="..."> through the
  // element's `style` property, so ProseMirror's style-based Color/TextStyle
  // parse rules never see it and the color/font is silently dropped —
  // exactly the difference between the legacy site (which renders the raw
  // pasted HTML as-is) and this editor otherwise.
  const normalizeLegacyHtml = (html: string): string => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('font').forEach((el) => {
      const styles: string[] = [];
      const color = el.getAttribute('color');
      const face = el.getAttribute('face');
      if (color) styles.push(`color: ${color}`);
      if (face) styles.push(`font-family: ${face}`);
      const span = doc.createElement('span');
      if (styles.length) span.setAttribute('style', styles.join('; '));
      while (el.firstChild) span.appendChild(el.firstChild);
      el.replaceWith(span);
    });
    // Legacy spreadsheet exports set column widths via <colgroup><col width>
    // rather than the `colwidth` cell attribute TipTap's Table extension
    // reads on paste, so those widths get silently discarded and every
    // column ends up the same generic size. Copy them onto each cell.
    doc.querySelectorAll('table').forEach((table) => {
      // Two column-width formats seen in the wild: a single <colgroup> with
      // one <col width> per column (legacy site export), or one <colgroup
      // width="N"> per column with no <col> children at all (real
      // LibreOffice Calc clipboard export).
      const colEls = Array.from(table.querySelectorAll(':scope > colgroup > col'));
      const colgroupEls = Array.from(table.querySelectorAll(':scope > colgroup'));
      const widthSource = colEls.length ? colEls : colgroupEls;
      if (!widthSource.length) return;
      const widths = widthSource.map((el) => parseInt(el.getAttribute('width') || '', 10));
      if (widths.every((w) => !w)) return;
      table.querySelectorAll(':scope > tbody > tr, :scope > tr').forEach((row) => {
        let colIndex = 0;
        Array.from(row.children).forEach((cell) => {
          const span = parseInt(cell.getAttribute('colspan') || '1', 10) || 1;
          const cellWidths = widths.slice(colIndex, colIndex + span).map((w) => w || 100);
          if (cellWidths.length) cell.setAttribute('colwidth', cellWidths.join(','));
          colIndex += span;
        });
      });
    });
    // Table structural elements can't legally contain text; the
    // insertContent() path (unlike TipTap's native paste handler) doesn't
    // discard the whitespace-only text nodes between tags, which otherwise
    // get turned into phantom empty rows/columns.
    doc.querySelectorAll('table, thead, tbody, tfoot, tr, colgroup').forEach((el) => {
      Array.from(el.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE && !child.textContent?.trim()) {
          child.remove();
        }
      });
    });
    return doc.body.innerHTML;
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Underline,
      TextStyle,
      Color,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Link.configure({ openOnClick: false, HTMLAttributes: { rel: 'noopener noreferrer' } }),
      Image.configure({ inline: false }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({ placeholder: 'Skrifaðu efni fréttarinnar hér...' }),
    ],
    content,
    onUpdate: ({ editor: e }) => onChange(e.getHTML()),
    editorProps: {
      handlePaste(_view, event) {
        const clipboardData = event.clipboardData;
        if (!clipboardData) return false;

        // Rich sources (e.g. Excel/Google Sheets table selections) put both an
        // image/* preview AND text/html markup on the clipboard. Prefer the
        // HTML (so tables paste as real tables) and only fall back to
        // inserting a bare image when no HTML is present (e.g. copying an
        // image from a file manager or another app).
        const html = clipboardData.getData('text/html');
        if (html && html.trim()) {
          if (html.includes('<font') || html.includes('<colgroup') || /\bcol\b[^>]*\bwidth=/.test(html)) {
            editor?.chain().focus().insertContent(normalizeLegacyHtml(html)).run();
            return true;
          }
          return false;
        }

        // No HTML on the clipboard — check for tab-separated plain text
        // (spreadsheet cell selections) and convert it into a real table
        // instead of falling through to the image below.
        const text = clipboardData.getData('text/plain');
        const tableHtml = text ? tsvToTableHtml(text) : null;
        if (tableHtml) {
          editor?.chain().focus().insertContent(tableHtml).run();
          return true;
        }

        const items = clipboardData.items;
        if (!items) return false;
        for (const item of items) {
          if (item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (file) {
              resolveImageSrc(file).then((src) => {
                editor?.chain().focus().setImage({ src }).run();
              });
              return true;
            }
          }
        }
        return false;
      },
      handleDrop(_view, event) {
        const files = event.dataTransfer?.files;
        if (!files?.length) return false;
        for (const file of Array.from(files)) {
          if (file.type.startsWith('image/')) {
            resolveImageSrc(file).then((src) => {
              editor?.chain().focus().setImage({ src }).run();
            });
            return true;
          }
        }
        return false;
      },
    },
  });

  // Sync external content changes (e.g. loading an article)
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content || '');
    }
  }, [content]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) resolveImageSrc(file).then((src) => editor?.chain().focus().setImage({ src }).run());
    e.target.value = '';
  };

  const insertLink = () => {
    const url = window.prompt('Sláðu inn vefslóð:');
    if (url) editor?.chain().focus().setLink({ href: url }).run();
  };

  const insertTable = () => {
    editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  };

  if (!editor) return null;

  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      {/* Main toolbar */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 0.25,
          p: 0.75,
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: 'grey.50',
        }}
      >
        <ToolbarButton title="Afturkalla (Ctrl+Z)" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>
          <UndoIcon fontSize="small" />
        </ToolbarButton>
        <ToolbarButton title="Endurtaka (Ctrl+Y)" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>
          <RedoIcon fontSize="small" />
        </ToolbarButton>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        {/* Headings */}
        {([1, 2, 3] as const).map((level) => (
          <ToolbarButton
            key={level}
            title={`Fyrirsögn ${level}`}
            active={editor.isActive('heading', { level })}
            onClick={() => editor.chain().focus().toggleHeading({ level }).run()}
          >
            <Box component="span" sx={{ fontWeight: 'bold', fontSize: '0.75rem', lineHeight: 1 }}>
              H{level}
            </Box>
          </ToolbarButton>
        ))}

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <ToolbarButton title="Feitletrað (Ctrl+B)" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
          <FormatBoldIcon fontSize="small" />
        </ToolbarButton>
        <ToolbarButton title="Skáletrað (Ctrl+I)" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <FormatItalicIcon fontSize="small" />
        </ToolbarButton>
        <ToolbarButton title="Undirstrikað (Ctrl+U)" active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()}>
          <FormatUnderlinedIcon fontSize="small" />
        </ToolbarButton>
        <ToolbarButton title="Yfirstrikað" active={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()}>
          <FormatStrikethroughIcon fontSize="small" />
        </ToolbarButton>
        <ToolbarButton title="Kóði" active={editor.isActive('code')} onClick={() => editor.chain().focus().toggleCode().run()}>
          <CodeIcon fontSize="small" />
        </ToolbarButton>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <ToolbarButton title="Punktalisti" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <FormatListBulletedIcon fontSize="small" />
        </ToolbarButton>
        <ToolbarButton title="Númeraður listi" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          <FormatListNumberedIcon fontSize="small" />
        </ToolbarButton>
        <ToolbarButton title="Tilvitnun" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          <FormatQuoteIcon fontSize="small" />
        </ToolbarButton>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <ToolbarButton title="Vinstri jöfnun" active={editor.isActive({ textAlign: 'left' })} onClick={() => editor.chain().focus().setTextAlign('left').run()}>
          <FormatAlignLeftIcon fontSize="small" />
        </ToolbarButton>
        <ToolbarButton title="Miðjujöfnun" active={editor.isActive({ textAlign: 'center' })} onClick={() => editor.chain().focus().setTextAlign('center').run()}>
          <FormatAlignCenterIcon fontSize="small" />
        </ToolbarButton>
        <ToolbarButton title="Hægri jöfnun" active={editor.isActive({ textAlign: 'right' })} onClick={() => editor.chain().focus().setTextAlign('right').run()}>
          <FormatAlignRightIcon fontSize="small" />
        </ToolbarButton>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <ToolbarButton title="Tengill" active={editor.isActive('link')} onClick={insertLink}>
          <LinkIcon fontSize="small" />
        </ToolbarButton>
        <ToolbarButton title="Hlaða upp mynd / líma mynd" onClick={() => fileInputRef.current?.click()}>
          <ImageIcon fontSize="small" />
        </ToolbarButton>
        <ToolbarButton title="Setja inn töflu (líma úr Excel)" onClick={insertTable}>
          <TableChartIcon fontSize="small" />
        </ToolbarButton>
      </Box>

      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageFile} style={{ display: 'none' }} />

      <TableToolbar editor={editor} />

      <EditorContent editor={editor} className="tiptap-editor-content" />
    </Paper>
  );
};
