import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Panel } from '../types';
import { useScript } from '../store/ScriptContext';
import { Trash2, GripVertical, Link } from 'lucide-react';

interface PanelItemProps {
  panel: Panel;
  pageId: string;
  index: number;
}

export const PanelItem: React.FC<PanelItemProps> = ({ panel, pageId, index }) => {
  const { updatePanel, deletePanel } = useScript();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: panel.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    position: 'relative' as const,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white border border-slate-200 rounded-lg shadow-sm mb-4 transition-shadow ${isDragging ? 'shadow-xl ring-2 ring-indigo-500 rotate-1 opacity-90' : 'hover:shadow-md'}`}
    >
      {/* Panel Header / Drag Handle */}
      <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-t-lg border-b border-slate-100">
        <div className="flex items-center gap-2 text-slate-500">
          <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing hover:text-indigo-600 p-1" title="Arrastar para mover">
            <GripVertical size={16} />
          </button>
          <span className="font-bold text-xs uppercase tracking-wide">Quadro {index + 1}</span>
        </div>
        
        <div className="flex items-center gap-1">
            <button 
                onClick={() => deletePanel(pageId, panel.id)}
                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                title="Excluir quadro"
            >
                <Trash2 size={14} />
            </button>
        </div>
      </div>

      {/* Panel Content */}
      <div className="p-4 space-y-3">
        <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Descrição Visual</label>
            <textarea
            className="w-full text-sm p-2 border border-slate-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none bg-slate-50 focus:bg-white transition-colors"
            rows={3}
            placeholder="Descreva a ação, ângulo e cenário..."
            value={panel.description}
            onChange={(e) => updatePanel(pageId, panel.id, 'description', e.target.value)}
            />
        </div>
        
        <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Diálogo</label>
            <textarea
            className="w-full text-sm p-2 border border-slate-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none bg-slate-50 focus:bg-white transition-colors font-mono text-slate-700"
            rows={2}
            placeholder="PERSONAGEM: Linha de diálogo..."
            value={panel.dialogue}
            onChange={(e) => updatePanel(pageId, panel.id, 'dialogue', e.target.value)}
            />
        </div>

        <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 mb-1">
                <Link size={12} />
                <label className="block text-xs font-medium">Referências / Links</label>
            </div>
            <textarea
            className="w-full text-xs p-2 border border-slate-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none bg-slate-50 focus:bg-white transition-colors text-slate-600"
            rows={1}
            placeholder="Cole links de referência ou notas visuais aqui..."
            value={panel.references}
            onChange={(e) => updatePanel(pageId, panel.id, 'references', e.target.value)}
            />
        </div>
      </div>
    </div>
  );
};