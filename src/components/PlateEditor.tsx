import React, { useEffect, useRef } from 'react';
import { useEditor, EditorContent, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Image } from '@tiptap/extension-image';
import { Table, TableRow, TableCell, TableHeader } from '@tiptap/extension-table';
import { Link } from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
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
  const resolveImageSrc = async (file: File): Promise<string> => {
    if (uploadImage) return uploadImage(file);
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.readAsDataURL(file);
    });
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Underline,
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
        const items = event.clipboardData?.items;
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
