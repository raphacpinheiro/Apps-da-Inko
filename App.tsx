import React, { useRef, useState } from 'react';
import { ScriptProvider, useScript } from './store/ScriptContext';
import { ScriptEditor } from './components/ScriptEditor';
import { Sidebar } from './components/Sidebar';
import { Upload, Save, FileText, Settings } from 'lucide-react';
import { Script } from './types';
import { ApiKeyModal } from './components/ApiKeyModal';

const EditorLayout: React.FC = () => {
  const { script, setFullScript } = useScript();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

  const handleSaveProject = () => {
    const element = document.createElement("a");
    const file = new Blob([JSON.stringify(script, null, 2)], {type: 'application/json'});
    element.href = URL.createObjectURL(file);
    const fileName = script.title.trim() 
      ? script.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() 
      : 'projeto_inko';
    element.download = `${fileName}.json`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleExportDoc = () => {
    // Format the script into a readable text format
    let content = `TÍTULO: ${script.title.toUpperCase()}\n`;
    if (script.author) content += `ROTEIRO POR: ${script.author}\n`;
    content += `\n========================================\n\n`;

    script.pages.forEach((page) => {
        content += `PÁGINA ${page.pageNumber}`;
        if (page.title) content += ` - ${page.title.toUpperCase()}`;
        content += `\n----------------------------------------\n\n`;

        page.panels.forEach((panel, index) => {
            content += `QUADRO ${index + 1}\n`;
            if (panel.description) content += `(VISUAL)\n${panel.description}\n`;
            if (panel.dialogue) content += `(DIÁLOGO)\n${panel.dialogue}\n`;
            if (panel.notes) content += `(NOTAS)\n${panel.notes}\n`;
            content += `\n`;
        });
        content += `\n`;
    });

    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    const fileName = script.title.trim() 
      ? script.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() 
      : 'roteiro_exportado';
    element.download = `${fileName}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleOpenClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsedScript = JSON.parse(content) as Script;
        
        // Basic validation
        if (parsedScript && Array.isArray(parsedScript.pages)) {
          setFullScript(parsedScript);
        } else {
          alert("Arquivo de projeto inválido.");
        }
      } catch (error) {
        console.error("Erro ao ler arquivo", error);
        alert("Erro ao processar o arquivo. Verifique se é um JSON válido.");
      }
    };
    reader.readAsText(file);
    // Reset input so same file can be selected again
    event.target.value = '';
  };

  // Logo URL converted to direct thumbnail link for reliability
  const logoUrl = "https://drive.google.com/thumbnail?id=17UT6pSFOlLEDoKStW_Y7ur4VnDzJ0epq&sz=w200";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900 flex flex-col h-screen">
        <ApiKeyModal 
            isOpen={isApiKeyModalOpen} 
            onClose={() => setIsApiKeyModalOpen(false)} 
        />

        <header className="flex-none sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-2 flex justify-between items-center h-[72px]">
             <div className="flex items-center gap-4">
                <img 
                    src={logoUrl} 
                    alt="Inko Logo" 
                    className="h-12 w-auto object-contain" 
                />
                <div className="flex flex-col">
                    <h1 className="font-bold text-slate-800 text-lg leading-tight">Editor de Roteiros da Inko</h1>
                    <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500 uppercase tracking-wide">
                        <span>inkocriativo.com</span>
                        <span className="text-slate-300">•</span>
                        <span>@inkocriativo</span>
                    </div>
                </div>
             </div>
             
             <div className="flex items-center gap-3">
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".json"
                  className="hidden"
                />
                
                <button 
                  onClick={() => setIsApiKeyModalOpen(true)}
                  className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                  title="Configurar API Key (IA)"
                >
                  <Settings size={20} />
                </button>

                <div className="w-px h-6 bg-slate-200 mx-1"></div>

                <button 
                  onClick={handleExportDoc}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                  title="Exportar como texto (Word/Docs)"
                >
                  <FileText size={16} />
                  <span className="hidden sm:inline">Exportar Texto</span>
                </button>

                <div className="w-px h-6 bg-slate-200 mx-1"></div>

                <button 
                  onClick={handleOpenClick}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                  title="Carregar arquivo .json"
                >
                  <Upload size={16} />
                  <span className="hidden sm:inline">Abrir</span>
                </button>

                <button 
                  onClick={handleSaveProject}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 rounded-md shadow-sm transition-colors"
                  title="Salvar arquivo .json"
                >
                  <Save size={16} />
                  <span className="hidden sm:inline">Salvar</span>
                </button>
             </div>
        </header>
        
        <div className="flex flex-1 overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-y-auto relative">
                <ScriptEditor />
            </main>
        </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ScriptProvider>
      <EditorLayout />
    </ScriptProvider>
  );
};

export default App;