import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
    DndContext, 
    closestCenter, 
    KeyboardSensor, 
    PointerSensor, 
    useSensor, 
    useSensors, 
    DragEndEvent
} from '@dnd-kit/core';
import { 
    SortableContext, 
    sortableKeyboardCoordinates, 
    verticalListSortingStrategy,
    arrayMove
} from '@dnd-kit/sortable';
import { Page } from '../types';
import { PanelItem } from './PanelItem';
import { useScript } from '../store/ScriptContext';
import { Plus, GripHorizontal, Trash2 } from 'lucide-react';

interface PageItemProps {
  page: Page;
}

export const PageItem: React.FC<PageItemProps> = ({ page }) => {
  const { addPanel, reorderPanels, deletePage, updatePage } = useScript();
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: page.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 40 : 'auto',
  };

  // Sensors for Panel Dragging WITHIN Page
  const sensors = useSensors(
    useSensor(PointerSensor, {
        activationConstraint: {
            distance: 5,
        },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handlePanelDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = page.panels.findIndex((p) => p.id === active.id);
      const newIndex = page.panels.findIndex((p) => p.id === over.id);
      const newPanels = arrayMove(page.panels, oldIndex, newIndex);
      reorderPanels(page.id, newPanels);
    }
  };

  return (
    <div
      id={`page-${page.id}`}
      ref={setNodeRef}
      style={style}
      className={`bg-slate-100 rounded-xl p-4 mb-8 border border-slate-300 shadow-sm transition-all ${isDragging ? 'opacity-50 ring-4 ring-indigo-200' : ''} scroll-mt-20`}
    >
      {/* Page Header */}
      <div className="flex items-center justify-between mb-4 pl-2">
        <div className="flex items-center gap-3 w-full mr-4">
             <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 hover:bg-slate-200 rounded text-slate-500" title="Arrastar página">
                <GripHorizontal size={20} />
             </div>
             <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full">
                 <h2 className="text-lg font-bold text-slate-700 whitespace-nowrap">Página {page.pageNumber}:</h2>
                 <input 
                    type="text" 
                    placeholder="Título da Página (Opcional)"
                    value={page.title || ''}
                    onChange={(e) => updatePage(page.id, 'title', e.target.value)}
                    className="bg-transparent border-b border-dashed border-slate-400 focus:border-indigo-500 outline-none text-slate-800 w-full sm:w-auto font-medium placeholder-slate-400 focus:bg-white/50 px-1 rounded-t"
                 />
             </div>
             <span className="text-xs bg-slate-200 text-slate-600 px-2 py-1 rounded-full font-medium whitespace-nowrap">
                {page.panels.length} {page.panels.length === 1 ? 'Quadro' : 'Quadros'}
             </span>
        </div>
        <div className="flex items-center gap-2">
             <button 
                onClick={() => deletePage(page.id)}
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-100 rounded-full transition-colors"
                title="Excluir Página"
            >
                <Trash2 size={18} />
            </button>
        </div>
      </div>

      {/* Panel List (Nested DnD) */}
      <div className="space-y-2">
        <DndContext 
            sensors={sensors} 
            collisionDetection={closestCenter} 
            onDragEnd={handlePanelDragEnd}
        >
          <SortableContext items={page.panels.map(p => p.id)} strategy={verticalListSortingStrategy}>
            {page.panels.map((panel, index) => (
              <PanelItem 
                key={panel.id} 
                panel={panel} 
                pageId={page.id} 
                index={index} 
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>

      {/* Footer Actions */}
      <button
        onClick={() => addPanel(page.id)}
        className="w-full mt-4 py-3 border-2 border-dashed border-slate-300 rounded-lg text-slate-500 font-medium hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all flex items-center justify-center gap-2"
      >
        <Plus size={18} />
        Adicionar Quadro
      </button>
    </div>
  );
};