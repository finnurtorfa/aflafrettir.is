import React, { useEffect, useRef } from 'react';
import { useEditor, EditorContent, BubbleMenu } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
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
import './PlateEditor.css';

interface EnhancedEditorProps {
  content: string;
  onChange: (html: string) => void;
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

export const EnhancedEditor: React.FC<EnhancedEditorProps> = ({ content, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Link.configure({ openOnClick: false, HTMLAttributes: { rel: 'noopener noreferrer' } }),
      Image.configure({ allowBase64: true, inline: false }),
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
        // Paste image from clipboard (e.g. screenshot)
        const items = event.clipboardData?.items;
        if (!items) return false;
        for (const item of items) {
          if (item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (file) {
              readFileAsBase64(file, (src) => {
                editor?.chain().focus().setImage({ src }).run();
              });
              return true;
            }
          }
        }
        return false; // let TipTap handle HTML (Excel tables, etc.)
      },
      handleDrop(_view, event) {
        const files = event.dataTransfer?.files;
        if (!files?.length) return false;
        for (const file of Array.from(files)) {
          if (file.type.startsWith('image/')) {
            readFileAsBase64(file, (src) => {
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

  const readFileAsBase64 = (file: File, cb: (src: string) => void) => {
    const reader = new FileReader();
    reader.onload = (e) => cb(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) readFileAsBase64(file, (src) => editor?.chain().focus().setImage({ src }).run());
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
      {/* Floating format menu on text selection */}
      <BubbleMenu editor={editor} tippyOptions={{ duration: 100 }}>
        <Paper elevation={3} sx={{ display: 'flex', p: 0.5, gap: 0.5 }}>
          <ToolbarButton title="Feitletrað" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
            <FormatBoldIcon fontSize="small" />
          </ToolbarButton>
          <ToolbarButton title="Skáletrað" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
            <FormatItalicIcon fontSize="small" />
          </ToolbarButton>
          <ToolbarButton title="Undirstrikað" active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()}>
            <FormatUnderlinedIcon fontSize="small" />
          </ToolbarButton>
          <ToolbarButton title="Tengill" active={editor.isActive('link')} onClick={insertLink}>
            <LinkIcon fontSize="small" />
          </ToolbarButton>
        </Paper>
      </BubbleMenu>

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

      <EditorContent editor={editor} className="tiptap-editor-content" />
    </Paper>
  );
};

const TEXT_ALIGN_TYPES = ['left', 'center', 'right', 'justify'];

const Element = ({ attributes, children, element }: RenderElementProps) => {
  const style: React.CSSProperties = { textAlign: (element as any).align };

  switch ((element as any).type) {
    case 'block-quote':
      return (
        <blockquote style={style} {...attributes}>
          {children}
        </blockquote>
      );
    case 'bulleted-list':
      return (
        <ul style={style} {...attributes}>
          {children}
        </ul>
      );
    case 'heading-one':
      return (
        <h1 style={style} {...attributes}>
          {children}
        </h1>
      );
    case 'heading-two':
      return (
        <h2 style={style} {...attributes}>
          {children}
        </h2>
      );
    case 'heading-three':
      return (
        <h3 style={style} {...attributes}>
          {children}
        </h3>
      );
    case 'list-item':
      return (
        <li style={style} {...attributes}>
          {children}
        </li>
      );
    case 'numbered-list':
      return (
        <ol style={style} {...attributes}>
          {children}
        </ol>
      );
    case 'link':
      return (
        <a
          {...attributes}
          href={(element as any).url}
          style={{ color: '#77ccdd', textDecoration: 'underline' }}
        >
          {children}
        </a>
      );
    case 'image':
      return (
        <div {...attributes}>
          <div contentEditable={false}>
            <img
              src={(element as any).url}
              alt={(element as any).alt || ''}
              style={{ maxWidth: '100%', height: 'auto', borderRadius: '4px' }}
            />
          </div>
          {children}
        </div>
      );
    case 'table':
      return (
        <table {...attributes} style={style}>
          <tbody>{children}</tbody>
        </table>
      );
    case 'table-row':
      return (
        <tr {...attributes} style={style}>
          {children}
        </tr>
      );
    case 'table-cell':
      return (
        <td {...attributes} style={style}>
          {children}
        </td>
      );
    default:
      return (
        <p style={style} {...attributes}>
          {children}
        </p>
      );
  }
};

const Leaf = ({ attributes, children, leaf }: RenderLeafProps) => {
  if ((leaf as any).bold) {
    children = <strong>{children}</strong>;
  }
  if ((leaf as any).code) {
    children = <code>{children}</code>;
  }
  if ((leaf as any).italic) {
    children = <em>{children}</em>;
  }
  if ((leaf as any).underline) {
    children = <u>{children}</u>;
  }
  if ((leaf as any).strikethrough) {
    children = <s>{children}</s>;
  }

  return <span {...attributes}>{children}</span>;
};

export const EnhancedEditor: React.FC<EnhancedEditorProps> = ({ value, onChange }) => {
  const editor = useMemo(() => withHistory(withReact(createEditor())), []);

  const renderElement = useCallback((props: RenderElementProps) => <Element {...props} />, []);
  const renderLeaf = useCallback((props: RenderLeafProps) => <Leaf {...props} />, []);

  const toggleMark = (format: string) => {
    const isActive = isMarkActive(editor, format);
    if (isActive) {
      Editor.removeMark(editor, format);
    } else {
      Editor.addMark(editor, format, true);
    }
  };

  const toggleBlock = (format: string) => {
    const isActive = isBlockActive(editor, format, TEXT_ALIGN_TYPES.includes(format) ? 'align' : 'type');
    const isList = LIST_TYPES.includes(format);

    Transforms.unwrapNodes(editor, {
      match: n =>
        !Editor.isEditor(n) &&
        SlateElement.isElement(n) &&
        LIST_TYPES.includes((n as any).type) &&
        !TEXT_ALIGN_TYPES.includes(format),
      split: true,
    });

    let newProperties: Partial<SlateElement>;
    if (TEXT_ALIGN_TYPES.includes(format)) {
      newProperties = {
        align: isActive ? undefined : format,
      } as any;
    } else {
      newProperties = {
        type: isActive ? 'paragraph' : isList ? 'list-item' : format,
      } as any;
    }

    Transforms.setNodes<SlateElement>(editor, newProperties);

    if (!isActive && isList) {
      const block = { type: format, children: [] };
      Transforms.wrapNodes(editor, block as any);
    }
  };

  const isBlockActive = (editor: CustomEditor, format: string, blockType: 'type' | 'align' = 'type') => {
    const { selection } = editor;
    if (!selection) return false;

    const [match] = Array.from(
      Editor.nodes(editor, {
        at: Editor.unhangRange(editor, selection),
        match: n =>
          !Editor.isEditor(n) && SlateElement.isElement(n) && (n as any)[blockType] === format,
      })
    );

    return !!match;
  };

  const isMarkActive = (editor: CustomEditor, format: string) => {
    const marks = Editor.marks(editor) as any;
    return marks ? marks[format] === true : false;
  };

  const insertLink = () => {
    const url = window.prompt('Sláðu inn vefslóð:');
    if (url && !isLinkActive(editor)) {
      wrapLink(editor, url);
    }
  };

  const isLinkActive = (editor: CustomEditor) => {
    const [link] = Editor.nodes(editor, {
      match: n => !Editor.isEditor(n) && SlateElement.isElement(n) && (n as any).type === 'link',
    });
    return !!link;
  };

  const unwrapLink = (editor: CustomEditor) => {
    Transforms.unwrapNodes(editor, {
      match: n => !Editor.isEditor(n) && SlateElement.isElement(n) && (n as any).type === 'link',
    });
  };

  const wrapLink = (editor: CustomEditor, url: string) => {
    if (isLinkActive(editor)) {
      unwrapLink(editor);
    }

    const { selection } = editor;
    const isCollapsed = selection && Range.isCollapsed(selection);
    const link: any = {
      type: 'link',
      url,
      children: isCollapsed ? [{ text: url }] : [],
    };

    if (isCollapsed) {
      Transforms.insertNodes(editor, link);
    } else {
      Transforms.wrapNodes(editor, link, { split: true });
      Transforms.collapse(editor, { edge: 'end' });
    }
  };

  const insertImage = () => {
    const url = window.prompt('Sláðu inn vefslóð myndar:');
    if (url) {
      const image: any = { type: 'image', url, children: [{ text: '' }] };
      Transforms.insertNodes(editor, image);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const url = e.target?.result as string;
        const image: any = { type: 'image', url, children: [{ text: '' }] };
        Transforms.insertNodes(editor, image);
      };
      reader.readAsDataURL(file);
    }
    // Reset the input
    event.target.value = '';
  };

  const insertTable = () => {
    const rows = parseInt(window.prompt('Fjöldi raða:', '3') || '3');
    const cols = parseInt(window.prompt('Fjöldi dálka:', '3') || '3');
    
    if (rows > 0 && cols > 0 && rows <= 20 && cols <= 10) {
      const tableRows = Array.from({ length: rows }, () => ({
        type: 'table-row',
        children: Array.from({ length: cols }, () => ({
          type: 'table-cell',
          children: [{ text: '' }],
        })),
      }));

      const table: any = {
        type: 'table',
        children: tableRows,
      };

      Transforms.insertNodes(editor, table);
      // Insert a paragraph after the table
      Transforms.insertNodes(editor, {
        type: 'paragraph',
        children: [{ text: '' }],
      } as any);
    }
  };

  return (
    <div className="plate-editor-container">
      <Slate editor={editor} initialValue={value} onChange={onChange}>
        <div className="plate-toolbar">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              toggleMark('bold');
            }}
            className={isMarkActive(editor, 'bold') ? 'is-active' : ''}
            title="Feitletrað (Ctrl+B)"
          >
            <strong>B</strong>
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              toggleMark('italic');
            }}
            className={isMarkActive(editor, 'italic') ? 'is-active' : ''}
            title="Skáletrað (Ctrl+I)"
          >
            <em>I</em>
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              toggleMark('underline');
            }}
            className={isMarkActive(editor, 'underline') ? 'is-active' : ''}
            title="Undirstrikað (Ctrl+U)"
          >
            <u>U</u>
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              toggleMark('strikethrough');
            }}
            className={isMarkActive(editor, 'strikethrough') ? 'is-active' : ''}
            title="Yfirstrikað"
          >
            <s>S</s>
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              toggleMark('code');
            }}
            className={isMarkActive(editor, 'code') ? 'is-active' : ''}
            title="Kóði (Ctrl+`)"
          >
            {'</>'}
          </button>

          <div className="toolbar-separator" />

          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              toggleBlock('heading-one');
            }}
            className={isBlockActive(editor, 'heading-one') ? 'is-active' : ''}
            title="Fyrirsögn 1"
          >
            H1
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              toggleBlock('heading-two');
            }}
            className={isBlockActive(editor, 'heading-two') ? 'is-active' : ''}
            title="Fyrirsögn 2"
          >
            H2
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              toggleBlock('heading-three');
            }}
            className={isBlockActive(editor, 'heading-three') ? 'is-active' : ''}
            title="Fyrirsögn 3"
          >
            H3
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              toggleBlock('block-quote');
            }}
            className={isBlockActive(editor, 'block-quote') ? 'is-active' : ''}
            title="Tilvitnun"
          >
            " Tilvitnun
          </button>

          <div className="toolbar-separator" />

          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              toggleBlock('numbered-list');
            }}
            className={isBlockActive(editor, 'numbered-list') ? 'is-active' : ''}
            title="Númeraður listi"
          >
            1. Listi
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              toggleBlock('bulleted-list');
            }}
            className={isBlockActive(editor, 'bulleted-list') ? 'is-active' : ''}
            title="Punktalisti"
          >
            • Listi
          </button>

          <div className="toolbar-separator" />

          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              insertLink();
            }}
            title="Setja inn tengil"
          >
            🔗 Tengill
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              insertImage();
            }}
            title="Setja inn mynd frá vefslóð"
          >
            🖼️ Vefslóð
          </button>
          <button
            type="button"
            onClick={() => {
              document.getElementById('image-upload')?.click();
            }}
            title="Hlaða upp mynd"
          >
            📤 Hlaða upp
          </button>
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{ display: 'none' }}
          />
          
          <div className="toolbar-separator" />
          
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              insertTable();
            }}
            title="Setja inn töflu"
          >
            📊 Tafla
          </button>
        </div>
        <Editable
          className="plate-content"
          renderElement={renderElement}
          renderLeaf={renderLeaf}
          placeholder="Skrifaðu efni fréttarinnar hér..."
          spellCheck
          autoFocus
        />
      </Slate>
    </div>
  );
};
