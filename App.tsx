
import React, { useState, useEffect, useMemo } from 'react';
import { DatasetType, DataRow, DataColumn, CleaningStep } from './types';
import { TITANIC_SAMPLE, HOUSE_PRICES_SAMPLE, STUDENTS_SAMPLE } from './constants';

const App: React.FC = () => {
  const [selectedDataset, setSelectedDataset] = useState<DatasetType>(DatasetType.TITANIC);
  const [data, setData] = useState<DataRow[]>([]);
  const [originalData, setOriginalData] = useState<DataRow[]>([]);
  const [history, setHistory] = useState<CleaningStep[]>([]);
  const [activeTab, setActiveTab] = useState<'preview' | 'analysis' | 'cleaning' | 'notebook'>('preview');

  // Load dataset when selection changes
  useEffect(() => {
    let source: DataRow[] = [];
    switch (selectedDataset) {
      case DatasetType.TITANIC: source = [...TITANIC_SAMPLE]; break;
      case DatasetType.HOUSE_PRICES: source = [...HOUSE_PRICES_SAMPLE]; break;
      case DatasetType.STUDENTS: source = [...STUDENTS_SAMPLE]; break;
    }
    setData(source);
    setOriginalData(JSON.parse(JSON.stringify(source)));
    setHistory([]);
    setActiveTab('preview');
  }, [selectedDataset]);

  const columns = useMemo(() => {
    if (data.length === 0) return [];
    return Object.keys(data[0]).map(key => {
      const missing = data.filter(row => row[key] === null || row[key] === undefined).length;
      const type = typeof data[0][key] === 'number' ? 'numeric' : 'categorical';
      return { name: key, type, missingCount: missing } as DataColumn;
    });
  }, [data]);

  const addStep = (step: Omit<CleaningStep, 'id' | 'applied'>) => {
    const newStep: CleaningStep = {
      ...step,
      id: Math.random().toString(36).substr(2, 9),
      applied: true
    };
    setHistory([...history, newStep]);
  };

  const handleCleanMissing = () => {
    const newData = data.map(row => {
      const newRow = { ...row };
      columns.forEach(col => {
        if (newRow[col.name] === null || newRow[col.name] === undefined) {
          if (col.type === 'numeric') {
            const values = data.map(r => r[col.name]).filter(v => v !== null && v !== undefined) as number[];
            const mean = values.reduce((a, b) => a + b, 0) / values.length;
            newRow[col.name] = parseFloat(mean.toFixed(2));
          } else {
            newRow[col.name] = 'Missing';
          }
        }
      });
      return newRow;
    });
    setData(newData);
    addStep({
      action: 'Fill Missing Values',
      description: 'Handled NaNs using mean for numerical and "Missing" for categorical columns.',
      pythonCode: `df.fillna(df.mean(numeric_only=True), inplace=True)\ndf.fillna("Missing", inplace=True)`
    });
  };

  const handleRemoveDuplicates = () => {
    const seen = new Set();
    const newData = data.filter(row => {
      const serialized = JSON.stringify(row);
      if (seen.has(serialized)) return false;
      seen.add(serialized);
      return true;
    });
    const removedCount = data.length - newData.length;
    setData(newData);
    addStep({
      action: 'Remove Duplicates',
      description: `Removed ${removedCount} duplicate rows found in the dataset.`,
      pythonCode: `df.drop_duplicates(inplace=True)\nprint(f"Removed {removedCount} duplicates")`
    });
  };

  const handleFeatureEngineering = () => {
    const newData = data.map(row => {
      if (selectedDataset === DatasetType.TITANIC) {
        return { ...row, IsMinor: row.Age && row.Age < 18 ? 1 : 0 };
      }
      if (selectedDataset === DatasetType.STUDENTS) {
        const avg = ((row.math_score || 0) + (row.reading_score || 0) + (row.writing_score || 0)) / 3;
        return { ...row, AverageScore: parseFloat(avg.toFixed(2)), Passed: avg >= 50 ? 'Yes' : 'No' };
      }
      return row;
    });
    setData(newData);
    addStep({
      action: 'Feature Engineering',
      description: 'Created new derived columns to enhance the dataset.',
      pythonCode: selectedDataset === DatasetType.TITANIC 
        ? `df['IsMinor'] = df['Age'].apply(lambda x: 1 if x < 18 else 0)`
        : `df['AverageScore'] = df[['math_score', 'reading_score', 'writing_score']].mean(axis=1)`
    });
  };

  const generateNotebookContent = () => {
    const imports = `import pandas as pd\nimport numpy as np\n\n# Task 5: Python Data Cleaning\n# Dataset: ${selectedDataset}`;
    const load = `\ndf = pd.read_csv('dataset.csv')\nprint(df.head())\nprint(df.info())`;
    const steps = history.map(h => `\n# --- ${h.action} ---\n${h.pythonCode}`).join('\n');
    const save = `\n\n# Save Cleaned Data\ndf.to_csv('cleaned_data.csv', index=False)\nprint("Cleaned data saved successfully!")`;
    return `${imports}${load}${steps}${save}`;
  };

  const downloadCSV = () => {
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => Object.values(row).map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([`${headers}\n${rows}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cleaned_data.csv';
    a.click();
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-xl shadow-lg shadow-blue-500/20">DA</div>
          <div>
            <h1 className="text-lg font-bold text-white leading-none">DataAnalyst Pro</h1>
            <p className="text-xs text-slate-400 mt-1">Python/Pandas Workspace • Task 5</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <select 
            className="bg-slate-800 text-slate-200 border border-slate-700 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            value={selectedDataset}
            onChange={(e) => setSelectedDataset(e.target.value as DatasetType)}
          >
            {(Object.values(DatasetType) as string[]).map((ds) => <option key={ds} value={ds}>{ds}</option>)}
          </select>
          <button 
            onClick={downloadCSV}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
            Export CSV
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar */}
        <nav className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col p-4 gap-2">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-2">Navigation</p>
          {[
            { id: 'preview', label: 'Data Preview', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
            { id: 'analysis', label: 'Health Check', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h2a2 2 0 002-2zM17 19v-10a2 2 0 00-2-2h-2a2 2 0 00-2 2v10a2 2 0 002 2h2a2 2 0 002-2z' },
            { id: 'cleaning', label: 'Pandas Tools', icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.628.281a2 2 0 01-1.18.08l-3.185-.796A9.012 9.012 0 012.5 9.751l.341-1.703a2 2 0 011.247-1.478l1.458-.514a2 2 0 011.666.077l2.123 1.062a2 2 0 001.623.116l1.209-.335a2 2 0 011.068.052l2.36.74a2 2 0 011.227 1.248l.34 1.703a8.976 8.976 0 01-1.54 6.339l-1.666 1.667a2 2 0 01-2.828 0l-.141-.141z' },
            { id: 'notebook', label: 'View Notebook', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                activeTab === tab.id 
                ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-transparent'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={tab.icon}></path></svg>
              {tab.label}
            </button>
          ))}
          <div className="mt-auto pt-4 border-t border-slate-800">
            <div className="bg-slate-800/50 rounded-lg p-3">
              <p className="text-xs text-slate-400 mb-1">Rows: <span className="text-white font-mono">{data.length}</span></p>
              <p className="text-xs text-slate-400">Cols: <span className="text-white font-mono">{columns.length}</span></p>
              <div className="w-full bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                <div 
                  className="bg-blue-500 h-full transition-all duration-500" 
                  style={{ width: `${(history.length / 5) * 100}%` }}
                ></div>
              </div>
              <p className="text-[10px] text-slate-500 mt-2 uppercase">Cleaning Progress</p>
            </div>
          </div>
        </nav>

        {/* Workspace Area */}
        <section className="flex-1 bg-slate-950 overflow-auto p-8">
          {activeTab === 'preview' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">Data Preview</h2>
                  <p className="text-slate-400 mt-1">Viewing raw or partially cleaned data structure (first 10 rows).</p>
                </div>
                <div className="text-xs bg-slate-800 px-3 py-1 rounded text-slate-400">
                  Method: <code className="text-blue-400 font-mono">df.head(10)</code>
                </div>
              </div>
              
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/50 shadow-2xl">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-800/80 border-b border-slate-700">
                      {columns.map(col => (
                        <th key={col.name} className="px-4 py-3 font-semibold text-slate-200">
                          {col.name}
                          <div className="text-[10px] text-slate-500 font-normal uppercase mt-0.5">{col.type}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.slice(0, 10).map((row, idx) => (
                      <tr key={idx} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                        {columns.map(col => (
                          <td key={col.name} className={`px-4 py-2 font-mono text-xs ${row[col.name] === null || row[col.name] === 'Missing' ? 'text-red-400 italic' : 'text-slate-300'}`}>
                            {row[col.name] === null ? 'NaN' : String(row[col.name])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'analysis' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Dataset Health Check</h2>
                <div className="text-xs bg-slate-800 px-3 py-1 rounded text-slate-400">
                  Method: <code className="text-blue-400 font-mono">df.isnull().sum()</code>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {columns.map(col => (
                  <div key={col.name} className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-all group">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">{col.name}</h3>
                        <p className="text-xs text-slate-500 uppercase tracking-wide">{col.type}</p>
                      </div>
                      <div className={`px-2 py-1 rounded text-[10px] font-bold ${col.missingCount > 0 ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                        {col.missingCount > 0 ? 'MISSING DATA' : 'CLEAN'}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Missing Values</span>
                        <span className={`font-mono ${col.missingCount > 0 ? 'text-red-400' : 'text-green-400'}`}>{col.missingCount}</span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${col.missingCount > 0 ? 'bg-red-500' : 'bg-green-500'}`} 
                          style={{ width: `${(col.missingCount / data.length) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'cleaning' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-white">Pandas Cleaning Pipeline</h2>
                <p className="text-slate-400 mt-1">Apply transformation steps to your dataset. These actions mimic the Pandas API.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-start gap-4 hover:bg-slate-800/50 transition-all cursor-pointer group" onClick={handleCleanMissing}>
                    <div className="w-12 h-12 bg-blue-600/10 rounded-xl flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white">Handle Missing Values</h3>
                      <p className="text-sm text-slate-400 mt-1">Impute numeric columns with mean and categorical with placeholder text.</p>
                      <code className="text-xs text-blue-400/70 mt-3 block font-mono">.fillna()</code>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-start gap-4 hover:bg-slate-800/50 transition-all cursor-pointer group" onClick={handleRemoveDuplicates}>
                    <div className="w-12 h-12 bg-purple-600/10 rounded-xl flex items-center justify-center text-purple-500 group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white">Deduplication</h3>
                      <p className="text-sm text-slate-400 mt-1">Identify and remove exact duplicate rows to maintain data integrity.</p>
                      <code className="text-xs text-purple-400/70 mt-3 block font-mono">.drop_duplicates()</code>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-start gap-4 hover:bg-slate-800/50 transition-all cursor-pointer group" onClick={handleFeatureEngineering}>
                    <div className="w-12 h-12 bg-amber-600/10 rounded-xl flex items-center justify-center text-amber-500 group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m10 0a2 2 0 100-4m0 4a2 2 0 110-4M6 20v-2m0 0a2 2 0 100-4m0 4a2 2 0 110-4m10 8v-2m0 0a2 2 0 100-4m0 4a2 2 0 110-4m-4-8a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white">Feature Engineering</h3>
                      <p className="text-sm text-slate-400 mt-1">Apply transformations to create new insights (e.g., Age Categories, Average Scores).</p>
                      <code className="text-xs text-amber-400/70 mt-3 block font-mono">df['new_col'] = ...</code>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
                  <div className="bg-slate-800 px-4 py-2 flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="text-[10px] text-slate-400 font-mono ml-2">Cleaning_History.log</span>
                  </div>
                  <div className="p-4 flex-1 overflow-auto font-mono text-xs space-y-3">
                    {history.length === 0 ? (
                      <div className="text-slate-600 italic">No cleaning steps applied yet...</div>
                    ) : (
                      history.map((h, i) => (
                        <div key={i} className="border-l-2 border-blue-500 pl-3 py-1 bg-blue-500/5 rounded-r">
                          <div className="text-blue-400 font-bold">{h.action}</div>
                          <div className="text-slate-500 mb-1">{h.description}</div>
                          <pre className="text-slate-300 text-[10px] bg-black/40 p-2 rounded">{h.pythonCode}</pre>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notebook' && (
            <div className="h-full flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">Generated Jupyter Notebook</h2>
                  <p className="text-slate-400 mt-1">Copy this code into Google Colab or Kaggle to reproduce your work.</p>
                </div>
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(generateNotebookContent());
                    alert('Copied to clipboard!');
                  }}
                  className="px-4 py-2 bg-slate-800 text-slate-200 rounded-lg hover:bg-slate-700 transition-all text-sm flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m-3 8h3m-3 4h3m-6-4h.01M9 17h.01"></path></svg>
                  Copy Python
                </button>
              </div>

              <div className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 font-mono text-sm text-blue-300 overflow-auto shadow-inner">
                <pre>{generateNotebookContent()}</pre>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Footer / Status Bar */}
      <footer className="bg-slate-900 border-t border-slate-800 px-6 py-2 flex items-center justify-between text-[10px] text-slate-500 font-mono">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            WORKSPACE ACTIVE
          </div>
          <div>MODEL: PANDAS V2.1.0</div>
          <div>ENCODING: UTF-8</div>
        </div>
        <div className="flex items-center gap-4">
          <span>{new Date().toLocaleTimeString()}</span>
          <span className="text-blue-500 hover:underline cursor-pointer">@internship-task-5</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
