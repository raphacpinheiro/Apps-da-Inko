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
    rectSortingStrategy,
    useSortable,
    arrayMove
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useScript } from '../store/ScriptContext';
import { Hash, Square } from 'lucide-react';

interface SidebarItemProps {
    id: string;
    pageNumber: number;
    title: string;
    panelCount: number;
    isCoverOrBack: boolean;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ id, pageNumber, title, panelCount, isCoverOrBack }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 50 : 'auto',
    };
    
    // Scroll to page on click
    const handleClick = () => {
        const element = document.getElementById(`page-${id}`);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes} 
            {...listeners}
            onClick={handleClick}
            className={`
                relative bg-white border border-slate-200 rounded-md p-3 shadow-sm hover:shadow-md transition-all cursor-pointer select-none group
                ${isDragging ? 'opacity-50 ring-2 ring-indigo-500 z-50' : ''}
                ${isCoverOrBack ? 'col-span-2 flex flex-row items-center gap-3' : 'col-span-1 flex flex-col items-start gap-2'}
            `}
        >
             <div className="flex items-center gap-2 w-full overflow-hidden">
                <div className={`
                    flex items-center justify-center bg-slate-100 text-slate-500 font-bold rounded flex-shrink-0 group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors
                    ${isCoverOrBack ? 'w-8 h-8 text-sm' : 'w-6 h-6 text-xs'}
                `}>
                    {pageNumber}
                </div>
                <div className="flex-1 min-w-0">
                    <div className={`truncate font-medium text-slate-700 group-hover:text-indigo-700 ${isCoverOrBack ? 'text-sm' : 'text-xs'}`}>
                        {title || `Página ${pageNumber}`}
                    </div>
                </div>
             </div>
             
             <div className={`flex items-center gap-1 text-xs text-slate-400 ${isCoverOrBack ? 'ml-auto' : 'mt-1'}`}>
                <Square size={10} className="fill-slate-200" />
                <span>{panelCount}</span>
             </div>
        </div>
    );
};

export const Sidebar: React.FC = () => {
    const { script, reorderPages } = useScript();
    
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5, // Drag only starts after moving 5px, allowing clicks for navigation
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            const oldIndex = script.pages.findIndex((p) => p.id === active.id);
            const newIndex = script.pages.findIndex((p) => p.id === over.id);
            const newPages = arrayMove(script.pages, oldIndex, newIndex);
            reorderPages(newPages);
        }
    };

    return (
        <div className="w-72 bg-slate-50 border-r border-slate-200 flex flex-col h-full overflow-hidden flex-shrink-0">
            <div className="p-4 border-b border-slate-200 bg-white flex items-center justify-between">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <Hash size={14} /> Navegador
                </h2>
                <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                    {script.pages.length} Pgs
                </span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-3 bg-slate-50/50">
                <DndContext 
                    sensors={sensors} 
                    collisionDetection={closestCenter} 
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext items={script.pages.map(p => p.id)} strategy={rectSortingStrategy}>
                        <div className="grid grid-cols-2 gap-3">
                            {script.pages.map((page, index) => {
                                // First page is Cover, Last page is Back Cover (if there's more than 1 page)
                                const isFirst = index === 0;
                                const isLast = index === script.pages.length - 1;
                                const isCoverOrBack = isFirst || (isLast && script.pages.length > 1);
                                
                                return (
                                    <SidebarItem 
                                        key={page.id} 
                                        id={page.id}
                                        pageNumber={page.pageNumber}
                                        title={page.title}
                                        panelCount={page.panels.length}
                                        isCoverOrBack={isCoverOrBack}
                                    />
                                );
                            })}
                        </div>
                    </SortableContext>
                </DndContext>
            </div>
        </div>
    );
};