import React from 'react';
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
import { useScript } from '../store/ScriptContext';
import { PageItem } from './PageItem';
import { Plus, LayoutTemplate, User } from 'lucide-react';

export const ScriptEditor: React.FC = () => {
  const { script, reorderPages, addPage, updateScriptTitle, updateScriptAuthor } = useScript();

  const sensors = useSensors(
    useSensor(PointerSensor, {
        activationConstraint: {
            distance: 5,
        }
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handlePageDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = script.pages.findIndex((p) => p.id === active.id);
      const newIndex = script.pages.findIndex((p) => p.id === over.id);
      const newPages = arrayMove(script.pages, oldIndex, newIndex);
      reorderPages(newPages);
    }
  };

  // Statistics
  const totalPanels = script.pages.reduce((acc, p) => acc + p.panels.length, 0);
  const avgPanels = script.pages.length > 0 
    ? (totalPanels / script.pages.length).toFixed(1) 
    : "0.0";

  // Logo URL
  const logoUrl = "https://drive.google.com/thumbnail?id=17UT6pSFOlLEDoKStW_Y7ur4VnDzJ0epq&sz=w200";

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-32">
        {/* Script Metadata */}
        <div className="mb-8 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-start justify-between mb-6 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-4">
                    <img 
                        src={logoUrl} 
                        alt="Inko Logo" 
                        className="h-14 w-auto opacity-90"
                    />
                    <div>
                        <h1 className="text-xs font-bold uppercase tracking-widest text-indigo-600">Editor de Roteiros da Inko</h1>
                        <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-400 mt-1">
                            <span>inkocriativo.com</span>
                            <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                            <span>@inkocriativo</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <input 
                    type="text" 
                    value={script.title}
                    onChange={(e) => updateScriptTitle(e.target.value)}
                    className="text-4xl font-black text-slate-800 w-full border-none focus:ring-0 p-0 placeholder-slate-300 bg-transparent"
                    placeholder="Título da HQ"
                />
                
                <div className="flex items-center gap-2 text-slate-500">
                    <User size={16} className="text-slate-400" />
                    <input 
                        type="text" 
                        value={script.author || ''}
                        onChange={(e) => updateScriptAuthor(e.target.value)}
                        className="text-base font-medium text-slate-600 w-full border-none focus:ring-0 p-0 placeholder-slate-300 bg-transparent"
                        placeholder="Autor / Roteirista"
                    />
                </div>
            </div>

            <div className="text-slate-500 mt-4 flex flex-wrap gap-4 text-sm border-t border-slate-100 pt-3">
                <span className="flex items-center gap-1">
                    <strong className="text-slate-700">{script.pages.length}</strong> 
                    {script.pages.length === 1 ? 'Página' : 'Páginas'}
                </span>
                <span className="text-slate-300">•</span>
                <span className="flex items-center gap-1">
                    <strong className="text-slate-700">{totalPanels}</strong> 
                    Quadros totais
                </span>
                <span className="text-slate-300">•</span>
                <span className="flex items-center gap-1 text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full text-xs font-medium">
                    <LayoutTemplate size={12} />
                    Média: {avgPanels} quadros/página
                </span>
            </div>
        </div>

        {/* Page List */}
        <DndContext 
            sensors={sensors} 
            collisionDetection={closestCenter} 
            onDragEnd={handlePageDragEnd}
        >
            <SortableContext items={script.pages.map(p => p.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-8">
                    {script.pages.map((page) => (
                        <PageItem key={page.id} page={page} />
                    ))}
                </div>
            </SortableContext>
        </DndContext>

        {/* Add Page Button */}
        <div className="fixed bottom-8 right-8">
            <button
                onClick={addPage}
                className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg hover:shadow-xl transition-all rounded-full p-4 flex items-center gap-3 pr-6 z-50"
            >
                <Plus size={24} />
                <span className="font-bold">Nova Página</span>
            </button>
        </div>
    </div>
  );
};