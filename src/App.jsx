import { useState, useEffect } from 'react'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { Snackbar, Alert } from '@mui/material'
import './App.css'
import theme from './theme'
import apiService from './services/apiService'
import { UploadDocs } from './components/UploadDocs'
import { FilesData } from './components/FilesData'
import { ExtractedInfoView } from './components/ExtractedInfoView'
import { ProcessingView } from './components/ProcessingView'

function App() {
  const [currentView, setCurrentView] = useState('upload') // upload, selectFormat, processing, results
  const [files, setFiles] = useState([])
  const [selectedFormat, setSelectedFormat] = useState('recommended')
  const [extractedData, setExtractedData] = useState([])
  const [apiStatus, setApiStatus] = useState('checking') // checking, online, offline
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' })

  // Verificar estado de la API al cargar
  useEffect(() => {
    checkApiHealth()
  }, [])

  const checkApiHealth = async () => {
    try {
      await apiService.healthCheck()
      setApiStatus('online')
    } catch (error) {
      setApiStatus('offline')
      console.error('Error conectando con la API:', error)
      showSnackbar('Error: No se pudo conectar con el servidor. Verifica que la API esté corriendo.', 'error')
    }
  }

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity })
  }

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false })
  }

  // Paso 1: Subir archivos
  const handleFilesUploaded = (uploadedFiles) => {
    setFiles(uploadedFiles)
    setCurrentView('selectFormat')
  }

  // Paso 2: Procesar archivos con el backend real
  const handleProcessFiles = async (format) => {
    if (apiStatus !== 'online') {
      showSnackbar('Error: La API no está disponible. Por favor verifica la conexión.', 'error')
      return
    }

    setSelectedFormat(format)
    setCurrentView('processing')

    try {
      const resultado = await apiService.procesarArchivosBatch(files, false, 50)
      const datosTransformados = resultado.resultados
        .filter(res => !res.error && res.datos_extraidos)
        .map((res, index) => {
          const datos = res.datos_extraidos
          return {
            id: index + 1,
            facturaNo: datos.numero_factura || datos['número de factura / comprobante'] || 'N/A',
            fecha: datos.fecha || datos['fecha del documento'] || 'N/A',
            emisor: datos.razon_social || datos['razón social / proveedor'] || 'N/A',
            receptor: datos.receptor || 'N/A',
            ruc: datos.ruc || 'N/A',  // ⬅️ AGREGAR
            moneda: datos.moneda || '',  // ⬅️ AGREGAR
            total: datos.monto_total
              ? (typeof datos.monto_total === 'number' ? datos.monto_total.toFixed(2) : datos.monto_total)
              : 'N/A',  // ⬅️ CAMBIAR (sin moneda concatenada)
            fileName: res.archivo,
            tiempoProcesamiento: res.tiempo_procesamiento,
            tipoProcesamiento: res.tipo_procesamiento,
            datosCompletos: datos
          }
        })
      setExtractedData(datosTransformados)
      setCurrentView('results')
      showSnackbar(
        `✅ Procesamiento completado: ${datosTransformados.length} facturas extraídas correctamente`,
        'success'
      )
      const errores = resultado.resultados.filter(res => res.error)
      if (errores.length > 0) {
        console.warn(`${errores.length} archivos tuvieron errores:`, errores)
        showSnackbar(
          `⚠️ ${errores.length} archivo(s) no pudieron ser procesados`,
          'warning'
        )
      }

    } catch (error) {
      console.error('Error al procesar archivos:', error)
      showSnackbar(
        `Error al procesar archivos: ${error.message}`,
        'error'
      )

      // Volver a la vista de selección de formato
      setCurrentView('selectFormat')
    }
  }

  // Volver a subir más archivos
  const handleUploadMore = () => {
    setCurrentView('upload')
    setFiles([])
    setExtractedData([])
  }

  // Reiniciar desde selección de formato
  const handleBackToFormat = () => {
    setCurrentView('selectFormat')
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      {/* Snackbar para notificaciones */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Vistas de la aplicación */}
      {currentView === 'upload' && (
        <UploadDocs
          onFilesUploaded={handleFilesUploaded}
          apiStatus={apiStatus}
        />
      )}

      {currentView === 'selectFormat' && (
        <FilesData
          initialFiles={files}
          onProcess={handleProcessFiles}
          onBack={handleUploadMore}
          apiStatus={apiStatus}
        />
      )}

      {currentView === 'processing' && (
        <ProcessingView
          filesCount={files.length}
          format={selectedFormat}
        />
      )}

      {currentView === 'results' && (
        <ExtractedInfoView
          data={extractedData}
          onUploadMore={handleUploadMore}
          apiService={apiService}
        />
      )}
    </ThemeProvider>
  )
}

export default App