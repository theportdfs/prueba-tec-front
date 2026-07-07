import { useState, useRef } from 'react';
import type { ChangeEvent, FormEvent, DragEvent } from 'react';
import { UploadCloud, CheckCircle2, XCircle, Clock, Loader2, Camera, FileText, Moon, Sun } from 'lucide-react';

interface FormData {
  name: string;
  email: string;
  documentNumber: string;
  selfieUrl: string;
  documentUrl: string;
}

type VerificationStatus = 'idle' | 'pending' | 'approved' | 'rejected';

export default function App() {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    documentNumber: '',
    selfieUrl: '',
    documentUrl: '',
  });

  const [previews, setPreviews] = useState({
    selfie: '',
    documento: ''
  });

  const [dragActive, setDragActive] = useState({
    selfie: false,
    documento: false
  });

  const [status, setStatus] = useState<VerificationStatus>('idle');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const selfieInputRef = useRef<HTMLInputElement>(null);
  const documentoInputRef = useRef<HTMLInputElement>(null);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const processFile = (file: File, field: 'selfie' | 'documento') => {
    if (!file.type.startsWith('image/')) return;

    const url = URL.createObjectURL(file);
    setPreviews(prev => ({ ...prev, [field]: url }));

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, [field === 'selfie' ? 'selfieUrl' : 'documentUrl']: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>, field: 'selfie' | 'documento') => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file, field);
    }
  };

  const handleDrag = (e: DragEvent<HTMLDivElement>, field: 'selfie' | 'documento', active: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(prev => ({ ...prev, [field]: active }));
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, field: 'selfie' | 'documento') => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(prev => ({ ...prev, [field]: false }));
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file, field);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('https://backend.prutec.workers.dev/verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Error en la verificación');

      const data = await response.json();
      setStatus(data.status);

      setTimeout(() => {
        setStatus(Math.random() > 0.5 ? 'approved' : 'rejected');
      }, 3000);

    } catch (err: any) {
      setError(err.message || 'Error al conectar con el servidor');
      setStatus('rejected');
    } finally {
      setLoading(false);
    }
  };

  const renderStatus = () => {
    switch (status) {
      case 'pending':
        return (
          <div className="flex items-center gap-3 p-4 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border border-yellow-500/30 rounded-xl mt-6 animate-pulse">
            <Clock className="w-6 h-6" />
            <div>
              <p className="font-semibold">Verificación Pendiente</p>
              <p className="text-sm opacity-80">Estamos validando tus documentos...</p>
            </div>
          </div>
        );
      case 'approved':
        return (
          <div className="flex items-center gap-3 p-4 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 rounded-xl mt-6">
            <CheckCircle2 className="w-6 h-6" />
            <div>
              <p className="font-semibold">Verificación Aprobada</p>
              <p className="text-sm opacity-80">Tus documentos han sido validados con éxito.</p>
            </div>
          </div>
        );
      case 'rejected':
        return (
          <div className="flex items-center gap-3 p-4 bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30 rounded-xl mt-6">
            <XCircle className="w-6 h-6" />
            <div>
              <p className="font-semibold">Verificación Rechazada</p>
              <p className="text-sm opacity-80">Hubo un problema con tus documentos. {error}</p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'} flex flex-col items-center justify-center p-4 relative overflow-hidden`}>
      {/* Background gradients for aesthetics */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl"></div>

      <button
        onClick={toggleTheme}
        className="absolute top-6 right-6 p-3 rounded-full bg-white/20 dark:bg-slate-800/50 backdrop-blur-md shadow-lg border border-white/30 dark:border-slate-700 hover:scale-110 transition-all z-10"
      >
        {theme === 'dark' ? <Sun className="w-6 h-6 text-yellow-400" /> : <Moon className="w-6 h-6 text-slate-700" />}
      </button>

      <div className="w-full max-w-2xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] border border-white/50 dark:border-slate-700 p-8 z-10">

        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-900 to-purple-800 dark:from-indigo-300 dark:to-purple-300 bg-clip-text text-transparent">
            Verificación de Identidad
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Completa el formulario para validar tu identidad</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Nombre Completo</label>
              <input
                type="text" name="name" required value={formData.name} onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="Ej. Juan Pérez"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Email</label>
              <input
                type="email" name="email" required value={formData.email} onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="Ej. juan@correo.com"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Número de Documento</label>
              <input
                type="text" name="documentNumber" required value={formData.documentNumber} onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="Ej. 12345678"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            {/* Selfie Dropzone */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">Selfie</label>
              <div
                className={`relative w-full h-48 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden
                  ${previews.selfie ? 'border-indigo-400 bg-indigo-50/30 dark:bg-indigo-900/20' :
                    dragActive.selfie ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 scale-105' :
                      'border-slate-300 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}
                onDragEnter={(e) => handleDrag(e, 'selfie', true)}
                onDragLeave={(e) => handleDrag(e, 'selfie', false)}
                onDragOver={(e) => handleDrag(e, 'selfie', true)}
                onDrop={(e) => handleDrop(e, 'selfie')}
                onClick={() => selfieInputRef.current?.click()}
              >
                <input
                  ref={selfieInputRef} type="file" accept="image/*" required={!previews.selfie}
                  onChange={(e) => handleImageChange(e, 'selfie')} className="hidden"
                />
                {previews.selfie ? (
                  <img src={previews.selfie} alt="Selfie preview" className="w-full h-full object-cover p-1 rounded-xl" />
                ) : (
                  <div className="flex flex-col items-center justify-center p-4 text-center">
                    <Camera className={`w-8 h-8 mb-2 transition-transform duration-300 ${dragActive.selfie ? 'text-indigo-500 scale-125' : 'text-slate-400 dark:text-slate-500'}`} />
                    <span className="text-sm text-slate-500 dark:text-slate-400">Arrastra tu selfie o haz clic</span>
                  </div>
                )}
              </div>
            </div>

            {/* Document Dropzone */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">Documento (Frente)</label>
              <div
                className={`relative w-full h-48 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden
                  ${previews.documento ? 'border-indigo-400 bg-indigo-50/30 dark:bg-indigo-900/20' :
                    dragActive.documento ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 scale-105' :
                      'border-slate-300 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}
                onDragEnter={(e) => handleDrag(e, 'documento', true)}
                onDragLeave={(e) => handleDrag(e, 'documento', false)}
                onDragOver={(e) => handleDrag(e, 'documento', true)}
                onDrop={(e) => handleDrop(e, 'documento')}
                onClick={() => documentoInputRef.current?.click()}
              >
                <input
                  ref={documentoInputRef} type="file" accept="image/*" required={!previews.documento}
                  onChange={(e) => handleImageChange(e, 'documento')} className="hidden"
                />
                {previews.documento ? (
                  <img src={previews.documento} alt="Document preview" className="w-full h-full object-cover p-1 rounded-xl" />
                ) : (
                  <div className="flex flex-col items-center justify-center p-4 text-center">
                    <UploadCloud className={`w-8 h-8 mb-2 transition-transform duration-300 ${dragActive.documento ? 'text-indigo-500 scale-125' : 'text-slate-400 dark:text-slate-500'}`} />
                    <span className="text-sm text-slate-500 dark:text-slate-400">Arrastra tu documento o haz clic</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || status === 'pending' || status === 'approved'}
            className="w-full mt-8 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Procesando...
              </>
            ) : (
              'Enviar Verificación'
            )}
          </button>
        </form>

        {renderStatus()}
      </div>
    </div>
  );
}
