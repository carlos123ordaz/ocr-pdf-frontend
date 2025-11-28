import React, { useState } from 'react'
import {
    Box,
    Typography,
    Paper,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Container,
    TextField,
    InputAdornment,
    Chip,
    TablePagination,
    LinearProgress,
    Alert,
    IconButton,
    Collapse,
    Stack,
    Divider,
    Card,
    Tooltip
} from '@mui/material'
import {
    FileUpload as FileUploadIcon,
    Download as DownloadIcon,
    Search as SearchIcon,
    Close as CloseIcon,
    CheckCircle as CheckCircleIcon,
    Description as DescriptionIcon,
    CloudUpload as CloudUploadIcon,
    InsertDriveFile as InsertDriveFileIcon,
    Delete as DeleteIcon
} from '@mui/icons-material'
import * as XLSX from 'xlsx';

export const ExtractedInfoView = ({ data: initialData, onUploadMore, apiService }) => {
    const [data, setData] = useState(initialData)
    const [searchTerm, setSearchTerm] = useState('')
    const [page, setPage] = useState(0)
    const [rowsPerPage, setRowsPerPage] = useState(20)
    const [isProcessing, setIsProcessing] = useState(false)
    const [processingFiles, setProcessingFiles] = useState([])
    const [showAlert, setShowAlert] = useState(false)
    const [processedCount, setProcessedCount] = useState(0)
    const [alertMessage, setAlertMessage] = useState('')
    const fileInputRef = React.useRef(null)

    const handleFileSelect = async (e) => {
        const files = e.target.files
        if (files && files.length > 0) {
            const pdfFiles = Array.from(files).filter(
                file => file.type === 'application/pdf' && file.size <= 50 * 1024 * 1024
            )

            if (pdfFiles.length > 0) {
                await processFilesWithAPI(pdfFiles)
            } else {
                alert('Por favor selecciona archivos PDF válidos (máximo 50MB cada uno)')
            }
        }
        e.target.value = ''
    }

    const processFilesWithAPI = async (files) => {
        setIsProcessing(true)
        setProcessingFiles(files.map(f => f.name))
        setProcessedCount(0)
        setShowAlert(false)

        try {
            const resultado = await apiService.procesarArchivosBatch(files, false, 50)
            const datosTransformados = resultado.resultados
                .filter(res => !res.error && res.datos_extraidos)
                .map((res, index) => {
                    const datos = res.datos_extraidos
                    return {
                        id: `${Date.now()}-${index}`,
                        facturaNo: datos.numero_factura || datos['número de factura / comprobante'] || 'N/A',
                        fecha: datos.fecha || datos['fecha del documento'] || 'N/A',
                        emisor: datos.razon_social || datos['razón social / proveedor'] || 'N/A',
                        receptor: datos.receptor || 'N/A',
                        ruc: datos.ruc || 'N/A',
                        moneda: datos.moneda || '',
                        total: datos.monto_total
                            ? (typeof datos.monto_total === 'number' ? datos.monto_total.toFixed(2) : datos.monto_total)
                            : 'N/A',
                        fileName: res.archivo,
                        datosCompletos: datos
                    }
                })
            setData(prevData => [...prevData, ...datosTransformados])
            setProcessedCount(datosTransformados.length)
            setAlertMessage(`Procesamiento completado. Se agregaron ${datosTransformados.length} registros nuevos.`)
            setShowAlert(true)

            const errores = resultado.resultados.filter(res => res.error)
            if (errores.length > 0) {
                console.warn(`${errores.length} archivos tuvieron errores:`, errores)
            }

            setTimeout(() => setShowAlert(false), 5000)

        } catch (error) {
            console.error('Error al procesar archivos:', error)
            setAlertMessage(`Error al procesar archivos: ${error.message}`)
            setShowAlert(true)
            setTimeout(() => setShowAlert(false), 5000)
        } finally {
            setIsProcessing(false)
            setProcessingFiles([])
        }
    }

    const handleDeleteRow = (rowId) => {
        setData(prevData => prevData.filter(item => item.id !== rowId))
        setAlertMessage('Registro eliminado correctamente')
        setShowAlert(true)
        setTimeout(() => setShowAlert(false), 3000)
    }

    const expandDataWithItems = (data) => {
        const expandedRows = []

        data.forEach(row => {
            const items = row.datosCompletos?.items || []

            if (items.length === 0) {
                expandedRows.push({
                    ...row,
                    itemDescripcion: '',
                    itemCantidad: '',
                    itemPrecioUnitario: '',
                    itemTotal: ''
                })
            } else {
                items.forEach((item) => {
                    expandedRows.push({
                        ...row,
                        itemDescripcion: item.descripcion || 'N/A',
                        itemCantidad: item.cantidad !== null && item.cantidad !== undefined ? item.cantidad : 'N/A',
                        itemPrecioUnitario: item.precio_unitario !== null && item.precio_unitario !== undefined ? item.precio_unitario.toFixed(2) : 'N/A',
                        itemTotal: item.total !== null && item.total !== undefined ? item.total.toFixed(2) : 'N/A'
                    })
                })
            }
        })

        return expandedRows
    }

    const handleExport = () => {
        const rows = []

        data.forEach(row => {
            const items = row.datosCompletos?.items || []

            if (items.length === 0) {
                rows.push({
                    'Factura Nº': row.facturaNo,
                    'Fecha': row.fecha,
                    'RUC': row.ruc,
                    'Emisor': row.emisor,
                    'Receptor': row.receptor,
                    'Moneda': row.moneda,
                    'Total Factura': row.total,
                    'Descripción Item': '',
                    'Cantidad': '',
                    'Precio Unitario': '',
                    'Total Item': ''
                })
            } else {
                items.forEach(item => {
                    rows.push({
                        'Factura Nº': row.facturaNo,
                        'Fecha': row.fecha,
                        'RUC': row.ruc,
                        'Emisor': row.emisor,
                        'Receptor': row.receptor,
                        'Moneda': row.moneda,
                        'Total Factura': row.total,
                        'Descripción Item': item.descripcion || '',
                        'Cantidad': item.cantidad !== null && item.cantidad !== undefined ? item.cantidad : '',
                        'Precio Unitario': item.precio_unitario !== null && item.precio_unitario !== undefined ? item.precio_unitario : '',
                        'Total Item': item.total !== null && item.total !== undefined ? item.total : ''
                    })
                })
            }
        })

        // Crear workbook y worksheet
        const worksheet = XLSX.utils.json_to_sheet(rows)
        const workbook = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Datos Extraídos')

        // Ajustar ancho de columnas automáticamente
        const maxWidth = 50
        const colWidths = Object.keys(rows[0] || {}).map(key => {
            const maxLength = Math.max(
                key.length,
                ...rows.map(row => String(row[key] || '').length)
            )
            return { wch: Math.min(maxLength + 2, maxWidth) }
        })
        worksheet['!cols'] = colWidths

        // Exportar archivo
        XLSX.writeFile(workbook, `datos_extraidos_${new Date().toISOString().split('T')[0]}.xlsx`)
    }

    const handleChangePage = (event, newPage) => {
        setPage(newPage)
    }

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10))
        setPage(0)
    }

    const filteredInvoices = data.filter(invoice =>
        Object.values(invoice).some(value =>
            value.toString().toLowerCase().includes(searchTerm.toLowerCase())
        )
    )

    const expandedRows = expandDataWithItems(filteredInvoices)
    const paginatedRows = expandedRows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

    return (
        <Box
            sx={{
                minHeight: '100vh',
                backgroundColor: 'background.default',
                display: 'flex',
                flexDirection: 'column'
            }}
        >
            <Box
                sx={{
                    backgroundColor: 'background.paper',
                    color: 'text.primary',
                    boxShadow: 1,
                    position: 'sticky',
                    top: 0,
                    zIndex: 100
                }}
            >
                <Container maxWidth="xl">
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 2.5 }}>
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
                                <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '18px', lineHeight: 1.2, color: 'text.primary' }}>
                                    Datos Extraídos
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '13px' }}>
                                    Información procesada y lista para exportar
                                </Typography>
                            </Box>
                        </Box>
                        <Chip
                            icon={<InsertDriveFileIcon sx={{ fontSize: 16 }} />}
                            label={`${data.length} ${data.length === 1 ? 'documento' : 'documentos'}`}
                            sx={{
                                backgroundColor: 'rgba(31, 73, 182, 0.1)',
                                color: 'primary.main',
                                fontWeight: 700,
                                fontSize: '14px',
                                height: 36,
                                px: 1.5
                            }}
                        />
                    </Box>
                </Container>
            </Box>

            <Container maxWidth="xl" sx={{ py: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf"
                    multiple
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                />

                <Collapse in={isProcessing}>
                    <Card
                        elevation={0}
                        sx={{
                            mb: 2,
                            border: '2px solid',
                            borderColor: 'primary.main',
                            borderRadius: 2,
                            overflow: 'hidden'
                        }}
                    >
                        <Box sx={{ p: 2.5 }}>
                            <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                                <Box
                                    sx={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 2,
                                        background: 'linear-gradient(135deg, #1F49B6 0%, #4E7CDD 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 4px 12px rgba(31, 73, 182, 0.3)'
                                    }}
                                >
                                    <CloudUploadIcon sx={{ color: 'white', fontSize: 26 }} />
                                </Box>
                                <Box sx={{ flex: 1 }}>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                                        Procesando documentos
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '14px' }}>
                                        Analizando {processingFiles.length} archivo(s) con IA...
                                    </Typography>
                                </Box>
                                <Chip
                                    label={`${processingFiles.length} archivos`}
                                    sx={{
                                        backgroundColor: 'primary.main',
                                        color: 'white',
                                        fontWeight: 600,
                                        fontSize: '13px'
                                    }}
                                />
                            </Stack>

                            <LinearProgress
                                sx={{
                                    height: 8,
                                    borderRadius: 2,
                                    backgroundColor: 'rgba(31, 73, 182, 0.1)',
                                    '& .MuiLinearProgress-bar': {
                                        borderRadius: 2,
                                        background: 'linear-gradient(90deg, #1F49B6 0%, #4E7CDD 100%)'
                                    }
                                }}
                            />
                        </Box>
                    </Card>
                </Collapse>

                <Collapse in={showAlert && !isProcessing}>
                    <Alert
                        severity={alertMessage.includes('Error') ? 'error' : 'success'}
                        icon={alertMessage.includes('Error') ? null : <CheckCircleIcon />}
                        sx={{
                            mb: 2,
                            borderRadius: 2,
                            border: '1px solid',
                            borderColor: alertMessage.includes('Error') ? 'error.main' : 'success.main',
                            backgroundColor: alertMessage.includes('Error')
                                ? 'rgba(239, 68, 68, 0.08)'
                                : 'rgba(16, 185, 129, 0.08)',
                            '& .MuiAlert-icon': {
                                color: alertMessage.includes('Error') ? 'error.main' : 'success.main'
                            }
                        }}
                        action={
                            <IconButton
                                size="small"
                                onClick={() => setShowAlert(false)}
                                sx={{ color: alertMessage.includes('Error') ? 'error.main' : 'success.main' }}
                            >
                                <CloseIcon fontSize="small" />
                            </IconButton>
                        }
                    >
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                            {alertMessage}
                        </Typography>
                    </Alert>
                </Collapse>

                <Card
                    elevation={0}
                    sx={{
                        mb: 2,
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 2
                    }}
                >
                    <Box sx={{ p: 2.5 }}>
                        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
                            <TextField
                                placeholder="Buscar por factura, emisor, receptor..."
                                variant="outlined"
                                size="medium"
                                fullWidth
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                sx={{
                                    flex: 1,
                                    minWidth: '300px',
                                    '& .MuiOutlinedInput-root': {
                                        backgroundColor: 'background.default',
                                        borderRadius: 2,
                                        '&:hover fieldset': {
                                            borderColor: 'primary.main'
                                        },
                                        '&.Mui-focused fieldset': {
                                            borderColor: 'primary.main',
                                            borderWidth: 2
                                        }
                                    }
                                }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon sx={{ color: 'text.secondary', fontSize: 22 }} />
                                        </InputAdornment>
                                    )
                                }}
                            />

                            <Stack direction="row" spacing={1.5} sx={{ flexShrink: 0 }}>
                                <Chip
                                    label={`${expandedRows.length} ${expandedRows.length === 1 ? 'fila' : 'filas'}`}
                                    sx={{
                                        backgroundColor: 'background.default',
                                        color: 'text.primary',
                                        fontWeight: 700,
                                        fontSize: '14px',
                                        height: 40,
                                        px: 1.5,
                                        border: '1px solid',
                                        borderColor: 'divider'
                                    }}
                                />
                                <Button
                                    variant="outlined"
                                    startIcon={<FileUploadIcon />}
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={isProcessing}
                                    sx={{
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        borderWidth: 2,
                                        '&:hover': {
                                            borderWidth: 2
                                        }
                                    }}
                                >
                                    Cargar Más
                                </Button>
                            </Stack>
                        </Stack>
                    </Box>
                </Card>

                <Card
                    elevation={0}
                    sx={{

                        display: 'flex',
                        flexDirection: 'column',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 2,
                        overflow: 'hidden',
                        minHeight: 0
                    }}
                >
                    <TableContainer sx={{ maxHeight: 'calc(100vh - 384px)' }}>
                        <Table stickyHeader size="medium" >
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '13px', color: 'text.secondary', backgroundColor: 'background.default', py: 2, textTransform: 'uppercase', letterSpacing: '0.5px', width: 50 }}>
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '13px', color: 'text.secondary', backgroundColor: 'background.default', py: 2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Factura Nº
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '13px', color: 'text.secondary', backgroundColor: 'background.default', py: 2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Fecha
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '13px', color: 'text.secondary', backgroundColor: 'background.default', py: 2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        RUC
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '13px', color: 'text.secondary', backgroundColor: 'background.default', py: 2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Emisor
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '13px', color: 'text.secondary', backgroundColor: 'background.default', py: 2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Receptor
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '13px', color: 'text.secondary', backgroundColor: 'background.default', py: 2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Moneda
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 700, fontSize: '13px', color: 'text.secondary', backgroundColor: 'background.default', py: 2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Total
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '13px', color: 'text.secondary', backgroundColor: 'background.default', py: 2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Descripción Item
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 700, fontSize: '13px', color: 'text.secondary', backgroundColor: 'background.default', py: 2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Cantidad
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 700, minWidth: 114, fontSize: '13px', color: 'text.secondary', backgroundColor: 'background.default', borderBottom: '2px solid', borderColor: 'divider', py: 2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        P. Unitario
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 700, minWidth: 114, fontSize: '13px', color: 'text.secondary', backgroundColor: 'background.default', borderBottom: '2px solid', borderColor: 'divider', py: 2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Total Item
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {paginatedRows.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={12} align="center" sx={{ py: 8 }}>
                                            <Box>
                                                <SearchIcon sx={{ fontSize: 56, color: 'action.disabled', mb: 2 }} />
                                                <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600, mb: 0.5 }}>
                                                    No se encontraron resultados
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '14px' }}>
                                                    Intenta ajustar los criterios de búsqueda
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    paginatedRows.map((row, index) => (
                                        <TableRow
                                            key={`${row.id}-${index}`}
                                            sx={{
                                                '&:hover': {
                                                    backgroundColor: 'rgba(31, 73, 182, 0.04)'
                                                },
                                                borderBottom: '1px solid',
                                                borderColor: 'divider',
                                                transition: 'all 0.15s ease'
                                            }}
                                        >
                                            <TableCell sx={{ py: 2, borderRight: '1px solid', borderColor: 'divider', width: 50 }}>
                                                <Tooltip title="Eliminar registro">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleDeleteRow(row.id)}
                                                        sx={{
                                                            color: 'error.main',
                                                            '&:hover': {
                                                                backgroundColor: 'rgba(239, 68, 68, 0.1)'
                                                            }
                                                        }}
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            </TableCell>
                                            <TableCell sx={{ py: 2, borderRight: '1px solid', borderColor: 'divider' }}>
                                                <Chip
                                                    label={row.facturaNo}
                                                    size="small"
                                                    sx={{
                                                        fontWeight: 700,
                                                        fontSize: '13px',
                                                        backgroundColor: 'rgba(31, 73, 182, 0.1)',
                                                        color: 'primary.main',
                                                        height: 28
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ fontSize: '14px', color: 'text.secondary', py: 2, fontWeight: 500, borderRight: '1px solid', borderColor: 'divider' }}>
                                                {row.fecha}
                                            </TableCell>
                                            <TableCell sx={{ fontSize: '14px', color: 'text.secondary', py: 2, fontWeight: 500, borderRight: '1px solid', borderColor: 'divider' }}>
                                                {row.ruc}
                                            </TableCell>
                                            <TableCell sx={{ fontSize: '14px', color: 'text.primary', fontWeight: 600, py: 2, borderRight: '1px solid', borderColor: 'divider' }}>
                                                {row.emisor}
                                            </TableCell>
                                            <TableCell sx={{ fontSize: '14px', color: 'text.secondary', py: 2, fontWeight: 500, borderRight: '1px solid', borderColor: 'divider' }}>
                                                {row.receptor}
                                            </TableCell>
                                            <TableCell sx={{ fontSize: '14px', color: 'text.secondary', py: 2, fontWeight: 600, borderRight: '1px solid', borderColor: 'divider' }}>
                                                {row.moneda}
                                            </TableCell>
                                            <TableCell align="right" sx={{ fontSize: '15px', color: 'success.main', fontWeight: 700, py: 2, borderRight: '1px solid', borderColor: 'divider' }}>
                                                {row.total}
                                            </TableCell>
                                            <TableCell
                                                sx={{
                                                    fontSize: '14px',
                                                    color: 'text.primary',
                                                    py: 2,
                                                    maxWidth: 300,
                                                    backgroundColor: row.itemDescripcion
                                                        ? 'rgba(78, 124, 221, 0.02)'
                                                        : 'transparent',
                                                }}
                                            >
                                                <Tooltip title={row.itemDescripcion || ''} placement="top">
                                                    <Box
                                                        sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                        }}
                                                    >
                                                        {row.itemDescripcion}
                                                    </Box>
                                                </Tooltip>
                                            </TableCell>
                                            <TableCell align="right" sx={{ fontSize: '14px', color: 'text.secondary', py: 2, fontWeight: 600, backgroundColor: row.itemDescripcion ? 'rgba(78, 124, 221, 0.02)' : 'transparent' }}>
                                                {row.itemCantidad}
                                            </TableCell>
                                            <TableCell align="right" sx={{ fontSize: '14px', color: 'text.secondary', py: 2, fontWeight: 600, backgroundColor: row.itemDescripcion ? 'rgba(78, 124, 221, 0.02)' : 'transparent' }}>
                                                {row.itemPrecioUnitario}
                                            </TableCell>
                                            <TableCell align="right" sx={{ fontSize: '14px', color: 'success.main', py: 2, fontWeight: 700, backgroundColor: row.itemDescripcion ? 'rgba(78, 124, 221, 0.02)' : 'transparent' }}>
                                                {row.itemTotal}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <Divider />

                    <Box sx={{ borderTop: '1px solid', borderColor: 'divider', backgroundColor: 'background.default' }}>
                        <TablePagination
                            component="div"
                            count={expandedRows.length}
                            page={page}
                            onPageChange={handleChangePage}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={handleChangeRowsPerPage}
                            labelRowsPerPage="Filas por página:"
                            labelDisplayedRows={({ from, to, count }) =>
                                `${from}-${to} de ${count !== -1 ? count : `más de ${to}`}`
                            }
                            sx={{
                                '& .MuiTablePagination-toolbar': {
                                    fontSize: '14px',
                                    color: 'text.primary',
                                    fontWeight: 600
                                },
                                '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                                    fontSize: '14px',
                                    fontWeight: 600
                                }
                            }}
                        />
                    </Box>
                </Card>

                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                        variant="contained"
                        size="large"
                        startIcon={<DownloadIcon />}
                        onClick={handleExport}
                        disabled={data.length === 0}
                        sx={{
                            textTransform: 'none',
                            fontWeight: 700,
                            fontSize: '16px',
                            px: 5,
                            py: 1.8,
                            background: data.length > 0
                                ? 'linear-gradient(135deg, #1F49B6 0%, #4E7CDD 100%)'
                                : undefined,
                            boxShadow: data.length > 0 ? '0 6px 20px rgba(31, 73, 182, 0.35)' : undefined,
                            '&:hover': {
                                background: data.length > 0
                                    ? 'linear-gradient(135deg, #0B3D5C 0%, #1F49B6 100%)'
                                    : undefined,
                                boxShadow: data.length > 0 ? '0 8px 24px rgba(31, 73, 182, 0.45)' : undefined,
                                transform: data.length > 0 ? 'translateY(-2px)' : undefined
                            },
                            transition: 'all 0.3s ease'
                        }}
                    >
                        Exportar a Excel
                    </Button>
                </Box>
            </Container>
        </Box>
    )
}