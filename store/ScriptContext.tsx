import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Script, Page, Panel } from '../types';
import { v4 as uuidv4 } from 'uuid'; 

// Helper for IDs if uuid generic is not available in environment
const generateId = () => Math.random().toString(36).substr(2, 9);

interface ScriptContextType {
  script: Script;
  updateScriptTitle: (title: string) => void;
  updateScriptAuthor: (author: string) => void;
  addPage: () => void;
  deletePage: (pageId: string) => void;
  updatePage: (pageId: string, field: keyof Page, value: string) => void;
  reorderPages: (newPages: Page[]) => void;
  addPanel: (pageId: string) => void;
  deletePanel: (pageId: string, panelId: string) => void;
  updatePanel: (pageId: string, panelId: string, field: keyof Panel, value: string) => void;
  reorderPanels: (pageId: string, newPanels: Panel[]) => void;
  setFullScript: (newScript: Script) => void;
}

const ScriptContext = createContext<ScriptContextType | undefined>(undefined);

const initialScript: Script = {
  id: 'script-1',
  title: 'História Sem Título',
  author: '',
  pages: [
    {
      id: generateId(),
      pageNumber: 1,
      title: '',
      panels: [
        { id: generateId(), description: '', dialogue: '', notes: '', references: '' }
      ]
    }
  ]
};

export const ScriptProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [script, setScript] = useState<Script>(initialScript);

  const setFullScript = useCallback((newScript: Script) => {
    setScript(newScript);
  }, []);

  const updateScriptTitle = (title: string) => {
    setScript(prev => ({ ...prev, title }));
  };

  const updateScriptAuthor = (author: string) => {
    setScript(prev => ({ ...prev, author }));
  };

  const addPage = useCallback(() => {
    setScript(prev => ({
      ...prev,
      pages: [
        ...prev.pages,
        {
          id: generateId(),
          pageNumber: prev.pages.length + 1,
          title: '',
          panels: [{ id: generateId(), description: '', dialogue: '', notes: '', references: '' }]
        }
      ]
    }));
  }, []);

  const deletePage = useCallback((pageId: string) => {
    setScript(prev => ({
      ...prev,
      pages: prev.pages.filter(p => p.id !== pageId)
    }));
  }, []);

  const updatePage = useCallback((pageId: string, field: keyof Page, value: string) => {
    setScript(prev => ({
      ...prev,
      pages: prev.pages.map(p => {
        if (p.id === pageId) {
          return { ...p, [field]: value };
        }
        return p;
      })
    }));
  }, []);

  const reorderPages = useCallback((newPages: Page[]) => {
    setScript(prev => ({
      ...prev,
      pages: newPages.map((p, index) => ({ ...p, pageNumber: index + 1 }))
    }));
  }, []);

  const addPanel = useCallback((pageId: string) => {
    setScript(prev => ({
      ...prev,
      pages: prev.pages.map(p => {
        if (p.id === pageId) {
          return {
            ...p,
            panels: [...p.panels, { id: generateId(), description: '', dialogue: '', notes: '', references: '' }]
          };
        }
        return p;
      })
    }));
  }, []);

  const deletePanel = useCallback((pageId: string, panelId: string) => {
    setScript(prev => ({
      ...prev,
      pages: prev.pages.map(p => {
        if (p.id === pageId) {
          return {
            ...p,
            panels: p.panels.filter(pn => pn.id !== panelId)
          };
        }
        return p;
      })
    }));
  }, []);

  const updatePanel = useCallback((pageId: string, panelId: string, field: keyof Panel, value: string) => {
    setScript(prev => ({
      ...prev,
      pages: prev.pages.map(p => {
        if (p.id === pageId) {
          return {
            ...p,
            panels: p.panels.map(pn => {
              if (pn.id === panelId) {
                return { ...pn, [field]: value };
              }
              return pn;
            })
          };
        }
        return p;
      })
    }));
  }, []);

  const reorderPanels = useCallback((pageId: string, newPanels: Panel[]) => {
    setScript(prev => ({
      ...prev,
      pages: prev.pages.map(p => {
        if (p.id === pageId) {
          return { ...p, panels: newPanels };
        }
        return p;
      })
    }));
  }, []);

  return (
    <ScriptContext.Provider value={{
      script,
      updateScriptTitle,
      updateScriptAuthor,
      addPage,
      deletePage,
      updatePage,
      reorderPages,
      addPanel,
      deletePanel,
      updatePanel,
      reorderPanels,
      setFullScript
    }}>
      {children}
    </ScriptContext.Provider>
  );
};

export const useScript = () => {
  const context = useContext(ScriptContext);
  if (!context) throw new Error('useScript must be used within a ScriptProvider');
  return context;
};