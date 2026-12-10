import React, { useState, useEffect } from 'react';
import { DocItem } from '../types';
import { 
  BookOpen, 
  FileText, 
  Search, 
  Copy, 
  Check, 
  ChevronRight,
  FolderGit2
} from 'lucide-react';

export const KnowledgeDocs: React.FC = () => {
  const [docs, setDocs] = useState<DocItem[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<DocItem | null>(null);
  const [content, setContent] = useState<string>('');
  const [loadingContent, setLoadingContent] = useState(false);
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch('/api/documents')
      .then(res => res.json())
      .then(data => {
        const list = data.docs || [];
        setDocs(list);
        if (list.length > 0) {
          setSelectedDoc(list[0]);
        }
      })
      .catch(err => console.error('Error fetching docs:', err));
  }, []);

  useEffect(() => {
    if (selectedDoc) {
      setLoadingContent(true);
      fetch(`/api/documents/read?path=${encodeURIComponent(selectedDoc.path)}`)
        .then(res => res.json())
        .then(data => {
          setContent(data.content || '');
          setLoadingContent(false);
        })
        .catch(err => {
          setContent('Error loading document content: ' + err.message);
          setLoadingContent(false);
        });
    }
  }, [selectedDoc]);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredDocs = docs.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            Knowledge &amp; Semantic Documentation
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Authoritative architectural specifications, decisions history, and working memory state.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Sidebar list */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter docs..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1 max-h-[600px] overflow-y-auto pr-1">
            {filteredDocs.map((doc) => {
              const isSelected = selectedDoc?.id === doc.id;
              return (
                <button
                  key={doc.id}
                  onClick={() => setSelectedDoc(doc)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs transition flex items-center justify-between ${
                    isSelected
                      ? 'bg-indigo-600 text-white font-medium shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div className="truncate mr-2">
                    <div className="truncate">{doc.name}</div>
                    <div className={`text-[10px] truncate ${isSelected ? 'text-indigo-200' : 'text-slate-500'}`}>
                      {doc.category}
                    </div>
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? 'text-white' : 'text-slate-600'}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Viewer */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col space-y-4 min-h-[600px]">
          {selectedDoc ? (
            <>
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="font-bold text-base text-white">
                    {selectedDoc.name}
                  </h3>
                  <span className="font-mono text-xs text-slate-400">
                    {selectedDoc.path}
                  </span>
                </div>
                <button
                  onClick={handleCopy}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition border border-slate-700"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Raw</span>
                    </>
                  )}
                </button>
              </div>

              {loadingContent ? (
                <div className="p-12 text-center text-slate-400 text-xs">
                  Loading document content...
                </div>
              ) : (
                <div className="flex-1 bg-slate-950 rounded-xl p-5 border border-slate-800 overflow-y-auto max-h-[700px]">
                  <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed">
                    {content}
                  </pre>
                </div>
              )}
            </>
          ) : (
            <div className="p-12 text-center text-slate-400 text-xs">
              Select a document from the left to view.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
