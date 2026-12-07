import {
  BookOpen,
  FileText,
  Search,
  Send,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Card, CardHeader } from '../../components/common/Card';
import { DemoBanner, PageHeader } from '../../components/common/PageHeader';
import { MOCK_DOCUMENTS } from '../../data/mockMeetingsAndDocs';
import type { DocumentQueryResponse, EnterpriseDocument } from '../../types';

export function DocumentIntelligencePage() {
  const [documents, setDocuments] = useState<EnterpriseDocument[]>(MOCK_DOCUMENTS);
  const [selectedDocId, setSelectedDocId] = useState<string>(MOCK_DOCUMENTS[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [question, setQuestion] = useState('');
  const [qaHistory, setQaHistory] = useState<DocumentQueryResponse[]>([
    {
      id: 'qa-init',
      question: 'What audio sampling rate is required by the IndicVoices pipeline?',
      answer:
        'Per the indexed AI4Bharat IndicVoices Integration Spec, audio files are standardized to 16,000 Hz (16 kHz) mono WAV before running chunking and manifest generation.',
      citations: [
        {
          documentId: 'DOC-02',
          documentName: 'AI4Bharat_IndicVoices_Integration_Spec.docx',
          pageOrSection: 'Key Point #1 (Demo Index)',
          excerpt: 'Audio standardized to 16,000 Hz mono WAV before manifest generation.',
        },
      ],
      timestamp: 'Demo Sample',
      mode: 'demo_local_index',
    },
  ]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return documents;
    return documents.filter(
      (doc) =>
        doc.name.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q) ||
        doc.extractedKeyPoints.some((kp) => kp.toLowerCase().includes(q))
    );
  }, [documents, searchQuery]);

  const selectedDoc =
    documents.find((d) => d.id === selectedDocId) ?? documents[0];

  const handleUploadDoc = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toUpperCase();
    const format: EnterpriseDocument['format'] =
      ext === 'PDF' || ext === 'DOCX' || ext === 'TXT' ? ext : 'TXT';

    const newDoc: EnterpriseDocument = {
      id: `DOC-${Date.now().toString().slice(-3)}`,
      name: file.name,
      format,
      sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      uploadedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'Queued for RAG',
      summary:
        'Document staged in frontend session. Connect FastAPI RAG ingestion service to chunk, embed, and index vectors.',
      extractedKeyPoints: [
        'Awaiting backend parser and embedding pipeline (RAG ready).',
      ],
      ragChunks: 0,
      isMock: false,
    };

    setDocuments((prev) => [newDoc, ...prev]);
    setSelectedDocId(newDoc.id);
    e.target.value = '';
  };

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    const qLower = question.toLowerCase();
    const matchedDoc =
      documents.find(
        (d) =>
          d.name.toLowerCase().includes(qLower.split(' ')[0] ?? '') ||
          d.summary.toLowerCase().includes(qLower.split(' ').find((w) => w.length > 4) ?? '___')
      ) ?? selectedDoc;

    const response: DocumentQueryResponse = {
      id: `qa-${Date.now()}`,
      question: question.trim(),
      answer: `Local Demo Index Match from ${matchedDoc.name}: ${matchedDoc.summary} (Connect FastAPI RAG backend for full semantic vector search across PDF/DOCX/TXT.)`,
      citations: [
        {
          documentId: matchedDoc.id,
          documentName: matchedDoc.name,
          pageOrSection: 'Demo Extracted Summary',
          excerpt: matchedDoc.extractedKeyPoints[0] ?? matchedDoc.summary,
        },
      ],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode: 'demo_local_index',
    };

    setQaHistory((prev) => [response, ...prev]);
    setQuestion('');
  };

  const handleExportBrief = () => {
    const text = [
      `Document Brief: ${selectedDoc.name}`,
      `Format: ${selectedDoc.format} | Status: ${selectedDoc.status}`,
      '',
      'Summary:',
      selectedDoc.summary,
      '',
      'Extracted Key Points:',
      ...selectedDoc.extractedKeyPoints.map((kp) => `- ${kp}`),
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedDoc.id}-summary.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Document Intelligence"
        description="Search enterprise PDF, DOCX, and TXT files, inspect extracted facts, and query with source citations."
        badgeText="RAG Architecture Ready"
        actions={
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={handleUploadDoc}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload PDF / DOCX / TXT
            </button>
          </>
        }
      />

      <DemoBanner
        title="RAG Preparation Mode"
        message="Questions currently search the local demo document summaries and extracted highlights. Vector embeddings and full-document chunk retrieval activate once connected to FastAPI."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Repository */}
        <div className="space-y-4 lg:col-span-5">
          <Card padding="sm">
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search documents or key points..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="space-y-2">
              {filteredDocs.map((doc) => {
                const active = doc.id === selectedDoc.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`w-full rounded-xl border p-3 text-left text-xs transition-colors ${
                      active
                        ? 'border-blue-300 bg-blue-50/70 dark:border-blue-700 dark:bg-blue-950/40'
                        : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-blue-700" />
                        <span className="truncate">{doc.name}</span>
                      </span>
                      <Badge variant="navy">{doc.format}</Badge>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                      <span>{doc.sizeLabel}</span>
                      <Badge
                        variant={
                          doc.status === 'Indexed (Demo)' ? 'success' : 'warning'
                        }
                      >
                        {doc.status}
                      </Badge>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Selected Document Insights */}
          <Card>
            <CardHeader
              title="Document Summary & Extractions"
              subtitle={`${selectedDoc.name} · ${selectedDoc.ragChunks} RAG chunks`}
              action={
                <button
                  type="button"
                  onClick={handleExportBrief}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  Export Brief
                </button>
              }
            />
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {selectedDoc.summary}
            </p>
            <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
              <p className="mb-1.5 text-[11px] font-semibold text-slate-500 uppercase">
                Extracted Key Information
              </p>
              <ul className="list-disc space-y-1.5 pl-4 text-xs text-slate-700 dark:text-slate-300">
                {selectedDoc.extractedKeyPoints.map((kp, i) => (
                  <li key={i}>{kp}</li>
                ))}
              </ul>
            </div>
          </Card>
        </div>

        {/* Right Q&A with Citations */}
        <div className="lg:col-span-7">
          <Card className="flex h-full flex-col">
            <CardHeader
              title="Ask Questions About Documents"
              subtitle="Answers include source document references and excerpts"
              action={
                <Badge variant="info">
                  <Sparkles className="h-3 w-3" />
                  Citation-Grounded
                </Badge>
              }
            />

            <form onSubmit={handleAskQuestion} className="mb-4 flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask a question across your indexed documents..."
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                <Send className="h-3.5 w-3.5" />
                Ask
              </button>
            </form>

            <div className="flex-1 space-y-3 overflow-y-auto">
              {qaHistory.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      Q: {item.question}
                    </p>
                    <span className="text-[11px] text-slate-400">{item.timestamp}</span>
                  </div>
                  <p className="mt-2 leading-relaxed text-slate-700 dark:text-slate-200">
                    {item.answer}
                  </p>

                  <div className="mt-3 space-y-1.5 border-t border-slate-200/80 pt-2.5 dark:border-slate-700">
                    <p className="flex items-center gap-1 text-[11px] font-semibold text-blue-900 dark:text-blue-300">
                      <BookOpen className="h-3 w-3" />
                      Source References
                    </p>
                    {item.citations.map((cit, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-blue-100 bg-white p-2 text-[11px] dark:border-blue-900/50 dark:bg-slate-900"
                      >
                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                          {cit.documentName} ·{' '}
                          <span className="font-normal text-slate-500">
                            {cit.pageOrSection}
                          </span>
                        </p>
                        <p className="mt-0.5 text-slate-600 dark:text-slate-400">
                          "{cit.excerpt}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
