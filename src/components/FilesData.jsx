import { useState, useRef, useEffect } from 'react'
import {
  Box,
  Typography,
  Paper,
  Button,
  IconButton,
  Card,
  CardContent,
  Radio,
  RadioGroup,
  FormControl,
  Chip,
  Tooltip,
  CircularProgress,
  Container,
  Alert
} from '@mui/material'
import {
  ArrowBack as ArrowBackIcon,
  Close as CloseIcon,
  CloudUpload as CloudUploadIcon,
  PlayArrow as PlayArrowIcon,
  Delete as DeleteIcon,
  Check as CheckIcon,
  PictureAsPdf as PdfIcon,
  Description as DescriptionIcon,
  Warning as WarningIcon
} from '@mui/icons-material'

export const FilesData = ({ initialFiles, onProcess, onBack, apiStatus = 'online' }) => {
  const [selectedFormat, setSelectedFormat] = useState('recommended')
  const [files, setFiles] = useState(
    initialFiles.map((file, index) => ({
      id: Date.now() + index,
      name: file.name,
      size: file.size,
      thumbnail: null,
      file: file,
      loading: true,
      pageCount: 0
    }))
  )
  const [hoveredFile, setHoveredFile] = useState(null)
  const [pdfjsLib, setPdfjsLib] = useState(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    const loadPdfJs = async () => {
      try {
        const pdfjs = await import('pdfjs-dist')
        pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`
        setPdfjsLib(pdfjs)
      } catch (error) {
        console.error('Error loading PDF.js:', error)
      }
    }
    loadPdfJs()
  }, [])

  useEffect(() => {
    if (!pdfjsLib) return
    files.forEach((fileItem, index) => {
      if (!fileItem.thumbnail && fileItem.file.type === 'application/pdf' && fileItem.loading) {
        generatePdfThumbnail(fileItem.file, index)
      }
    })
  }, [files, pdfjsLib])

  const generatePdfThumbnail = async (file, index) => {
    if (!pdfjsLib) return
    try {
      const arrayBuffer = await file.arrayBuffer()
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer })
      const pdf = await loadingTask.promise
      const page = await pdf.getPage(1)
      const scale = 1.5
      const viewport = page.getViewport({ scale })
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')
      canvas.height = viewport.height
      canvas.width = viewport.width
      const renderContext = {
        canvasContext: context,
        viewport: viewport
      }
      await page.render(renderContext).promise
      const thumbnailUrl = canvas.toDataURL('image/png', 0.8)
      setFiles(prevFiles => {
        const newFiles = [...prevFiles]
        if (newFiles[index]) {
          newFiles[index] = {
            ...newFiles[index],
            thumbnail: thumbnailUrl,
            loading: false,
            pageCount: pdf.numPages
          }
        }
        return newFiles
      })
    } catch (error) {
      console.error('Error generating PDF thumbnail:', error)
      setFiles(prevFiles => {
        const newFiles = [...prevFiles]
        if (newFiles[index]) {
          newFiles[index] = {
            ...newFiles[index],
            loading: false,
            error: true
          }
        }
        return newFiles
      })
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getTotalSize = () => {
    const total = files.reduce((acc, file) => acc + file.size, 0)
    return formatFileSize(total)
  }

  const handleCompressionChange = (value) => {
    setSelectedFormat(value)
  }

  const removeFile = (id) => {
    setFiles(files.filter(file => file.id !== id))
  }

  const clearAllFiles = () => {
    setFiles([])
  }

  const handleAddFiles = (e) => {
    const selectedFiles = Array.from(e.target.files)
    const pdfFiles = selectedFiles.filter(
      file => file.type === 'application/pdf' && file.size <= 50 * 1024 * 1024
    )
    const newFiles = pdfFiles.map((file, index) => ({
      id: Date.now() + index + Math.random(),
      name: file.name,
      size: file.size,
      thumbnail: null,
      file: file,
      loading: true,
      pageCount: 0
    }))
    setFiles([...files, ...newFiles])
  }
  const handleProcess = () => {
    if (apiStatus !== 'online') {
      alert('El servidor no está disponible. Por favor verifica la conexión.')
      return
    }
    const filesToProcess = files.map(f => f.file)
    onProcess(selectedFormat, filesToProcess)
  }
  const compressionOptions = [
    {
      value: 'extreme',
      title: 'Formato 1',
      description: 'Facturas y documentos contables',
      color: '#1F49B6',
      icon: '📄'
    },
    {
      value: 'recommended',
      title: 'Formato 2',
      description: 'Órdenes de compra y contratos',
      color: '#4E7CDD',
      icon: '📋'
    },
    {
      value: 'less',
      title: 'Formato 3',
      description: 'Cotizaciones y presupuestos',
      color: '#0B3D5C',
      icon: '💼'
    }
  ]

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Box
        sx={{
          backgroundColor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          boxShadow: 1
        }}
      >
        <Container maxWidth="xl">
          <Box
            sx={{
              py: 2.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <IconButton
                onClick={onBack}
                sx={{
                  color: 'text.primary',
                  '&:hover': {
                    backgroundColor: 'rgba(31, 73, 182, 0.08)'
                  }
                }}
              >
                <ArrowBackIcon />
              </IconButton>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #1F49B6 0%, #4E7CDD 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <DescriptionIcon sx={{ fontSize: 22, color: 'white' }} />
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.2 }}>
                    Configurar procesamiento
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '13px' }}>
                    {files.length} {files.length === 1 ? 'archivo' : 'archivos'} • {getTotalSize()}
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              {apiStatus !== 'online' && (
                <Chip
                  icon={<WarningIcon />}
                  label="Sin conexión"
                  color="error"
                  size="small"
                  sx={{ fontWeight: 600 }}
                />
              )}

              {files.length > 0 && (
                <Button
                  startIcon={<DeleteIcon />}
                  onClick={clearAllFiles}
                  size="small"
                  variant="outlined"
                  color="error"
                  sx={{ textTransform: 'none', borderRadius: 2 }}
                >
                  Limpiar
                </Button>
              )}
              <Button
                variant="contained"
                startIcon={<CloudUploadIcon />}
                onClick={() => fileInputRef.current?.click()}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  px: 3,
                  borderRadius: 2
                }}
              >
                Agregar más
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>
      {apiStatus !== 'online' && (
        <Container maxWidth="xl" sx={{ pt: 3 }}>
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              No se puede procesar: El servidor no está disponible
            </Typography>
            <Typography variant="caption">
              Verifica que la API esté corriendo en http://localhost:8000
            </Typography>
          </Alert>
        </Container>
      )}

      <Container maxWidth="xl">
        <Box sx={{ display: 'flex', height: 'calc(100vh - 91px)', flexDirection: { xs: 'column', lg: 'row' }, gap: 3, py: 3 }}>
          <Box
            sx={{
              flex: 1,
              overflowY: 'auto',
              pr: { lg: 2 }
            }}
          >
            {files.length === 0 ? (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '60vh',
                  textAlign: 'center'
                }}
              >
                <Box
                  sx={{
                    width: 120,
                    height: 120,
                    borderRadius: 3,
                    background: 'linear-gradient(135deg, rgba(31, 73, 182, 0.1) 0%, rgba(78, 124, 221, 0.1) 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 3
                  }}
                >
                  <CloudUploadIcon sx={{ fontSize: 60, color: 'primary.main' }} />
                </Box>
                <Typography variant="h6" color="text.primary" gutterBottom sx={{ fontWeight: 600 }}>
                  No hay archivos seleccionados
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Agrega archivos para continuar
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<CloudUploadIcon />}
                  onClick={() => fileInputRef.current?.click()}
                  sx={{ textTransform: 'none', borderRadius: 2 }}
                >
                  Seleccionar archivos
                </Button>
              </Box>
            ) : (
              <Box
                sx={{
                  marginTop: 1,
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: 'repeat(auto-fill, minmax(200px, 1fr))',
                    sm: 'repeat(auto-fill, minmax(220px, 1fr))',
                    md: 'repeat(auto-fill, minmax(240px, 1fr))'
                  },
                  gap: 2.5
                }}
              >
                {files.map((file) => (
                  <Card
                    key={file.id}
                    onMouseEnter={() => setHoveredFile(file.id)}
                    onMouseLeave={() => setHoveredFile(null)}
                    sx={{
                      position: 'relative',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      borderRadius: 2,
                      overflow: 'hidden',
                      backgroundColor: 'background.paper',
                      border: '1px solid',
                      borderColor: 'divider',
                      '&:hover': {
                        boxShadow: 3,
                        transform: 'translateY(-4px)',
                        borderColor: 'primary.light'
                      }
                    }}
                  >
                    {hoveredFile === file.id && (
                      <IconButton
                        size="small"
                        sx={{
                          position: 'absolute',
                          right: 8,
                          top: 8,
                          backgroundColor: 'rgba(255, 255, 255, 0.95)',
                          zIndex: 2,
                          boxShadow: 2,
                          '&:hover': {
                            backgroundColor: 'error.main',
                            color: 'white'
                          }
                        }}
                        onClick={() => removeFile(file.id)}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    )}

                    <Box
                      sx={{
                        height: 280,
                        backgroundColor: '#F8FAFC',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        position: 'relative',
                        p: 2
                      }}
                    >
                      {file.loading ? (
                        <Box sx={{ textAlign: 'center' }}>
                          <CircularProgress size={40} thickness={4} sx={{ color: 'primary.main', mb: 2 }} />
                          <Typography variant="caption" color="text.secondary">
                            Generando vista previa...
                          </Typography>
                        </Box>
                      ) : file.error ? (
                        <Box sx={{ textAlign: 'center', color: 'error.main' }}>
                          <PdfIcon sx={{ fontSize: 48, mb: 1 }} />
                        </Box>
                      ) : file.thumbnail ? (
                        <Box
                          sx={{
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <img
                            src={file.thumbnail}
                            alt={file.name}
                            style={{
                              maxWidth: '100%',
                              maxHeight: '100%',
                              objectFit: 'contain',
                              boxShadow: '0 2px 8px rgba(11, 61, 92, 0.1)',
                              borderRadius: '4px'
                            }}
                          />
                        </Box>
                      ) : null}
                    </Box>

                    <CardContent sx={{ p: 2, backgroundColor: 'background.paper' }}>
                      <Tooltip title={file.name} arrow placement="top">
                        <Typography
                          variant="body2"
                          sx={{
                            fontSize: '14px',
                            fontWeight: 600,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            mb: 0.5,
                            color: 'text.primary'
                          }}
                        >
                          {file.name}
                        </Typography>
                      </Tooltip>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                          {formatFileSize(file.size)}
                        </Typography>
                        {file.pageCount > 0 && (
                          <Chip
                            label={`${file.pageCount} ${file.pageCount === 1 ? 'pág' : 'págs'}`}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '11px',
                              fontWeight: 600,
                              backgroundColor: 'rgba(31, 73, 182, 0.1)',
                              color: 'primary.main'
                            }}
                          />
                        )}
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
            <input ref={fileInputRef} type="file" accept=".pdf" multiple onChange={handleAddFiles} hidden />
          </Box>

          {/* Format Selection Panel */}
          <Paper
            elevation={0}
            sx={{
              width: { xs: '100%', lg: 400 },
              p: 4,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              backgroundColor: 'background.paper'
            }}
          >
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
              Elige el formato
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Selecciona el tipo de documento para optimizar la extracción
            </Typography>

            <FormControl component="fieldset" sx={{ flex: 1 }}>
              <RadioGroup value={selectedFormat} onChange={(e) => handleCompressionChange(e.target.value)}>
                {compressionOptions.map((option) => (
                  <Paper
                    key={option.value}
                    elevation={0}
                    sx={{
                      p: 0,
                      mb: 2,
                      border: '2px solid',
                      borderColor: selectedFormat === option.value ? option.color : 'divider',
                      borderRadius: 2,
                      cursor: 'pointer',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      position: 'relative',
                      overflow: 'hidden',
                      backgroundColor: selectedFormat === option.value ? `${option.color}08` : 'background.paper',
                      '&:hover': {
                        borderColor: option.color,
                        transform: 'translateX(4px)',
                        boxShadow: `0 4px 12px ${option.color}30`
                      }
                    }}
                    onClick={() => handleCompressionChange(option.value)}
                  >
                    {selectedFormat === option.value && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: 4,
                          height: '100%',
                          backgroundColor: option.color
                        }}
                      />
                    )}

                    <Box sx={{ p: 2.5, display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                      <Box
                        sx={{
                          width: 48,
                          height: 48,
                          borderRadius: 2,
                          backgroundColor: selectedFormat === option.value ? option.color : `${option.color}20`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '24px',
                          flexShrink: 0
                        }}
                      >
                        {selectedFormat === option.value ? (
                          <CheckIcon sx={{ color: 'white', fontSize: 28 }} />
                        ) : (
                          option.icon
                        )}
                      </Box>

                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 700,
                            color: selectedFormat === option.value ? option.color : 'text.primary',
                            mb: 0.5
                          }}
                        >
                          {option.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '13px', lineHeight: 1.5 }}>
                          {option.description}
                        </Typography>
                      </Box>

                      <Radio
                        checked={selectedFormat === option.value}
                        value={option.value}
                        sx={{
                          color: 'divider',
                          '&.Mui-checked': { color: option.color },
                          padding: 0,
                          ml: 1
                        }}
                      />
                    </Box>
                  </Paper>
                ))}
              </RadioGroup>
            </FormControl>

            <Box sx={{ mt: 'auto', pt: 3 }}>
              <Button
                variant="contained"
                fullWidth
                size="large"
                endIcon={<PlayArrowIcon />}
                onClick={handleProcess}
                disabled={files.length === 0 || apiStatus !== 'online'}
                sx={{
                  py: 2,
                  fontSize: '16px',
                  fontWeight: 700,
                  textTransform: 'none',
                  borderRadius: 2,
                  background: files.length > 0 && apiStatus === 'online'
                    ? 'linear-gradient(135deg, #1F49B6 0%, #4E7CDD 100%)'
                    : undefined,
                  '&:hover': {
                    background: files.length > 0 && apiStatus === 'online'
                      ? 'linear-gradient(135deg, #0B3D5C 0%, #1F49B6 100%)'
                      : undefined,
                    transform: files.length > 0 && apiStatus === 'online' ? 'translateY(-2px)' : undefined
                  },
                  '&:disabled': {
                    backgroundColor: 'action.disabledBackground',
                    color: 'action.disabled'
                  }
                }}
              >
                Procesar {files.length} {files.length === 1 ? 'archivo' : 'archivos'}
              </Button>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 2, fontWeight: 500 }}>
                ⚡ El procesamiento puede tardar unos minutos
              </Typography>
            </Box>
          </Paper>
        </Box>
      </Container>
    </Box>
  )
}