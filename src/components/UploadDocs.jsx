import React, { useState } from 'react'
import {
    Box,
    Typography,
    Paper,
    Button,
    Container,
    Chip,
    Alert
} from '@mui/material'
import {
    CloudUpload as CloudUploadIcon,
    InsertDriveFile as FileIcon,
    CheckCircle as CheckCircleIcon,
    Error as ErrorIcon,
    HourglassEmpty as LoadingIcon
} from '@mui/icons-material'

export const UploadDocs = ({ onFilesUploaded, apiStatus = 'checking' }) => {
    const [isDragging, setIsDragging] = useState(false)

    const uploadFiles = (e) => {
        const selectedFiles = Array.from(e.target.files)
        handleFiles(selectedFiles)
    }

    const handleFiles = (selectedFiles) => {
        const pdfFiles = selectedFiles.filter(
            file => file.type === 'application/pdf' && file.size <= 50 * 1024 * 1024
        )

        if (pdfFiles.length === 0) {
            alert('Por favor selecciona archivos PDF válidos (máximo 50MB cada uno)')
            return
        }

        if (pdfFiles.length !== selectedFiles.length) {
            alert(`Se seleccionaron ${pdfFiles.length} de ${selectedFiles.length} archivos válidos`)
        }

        if (pdfFiles.length > 0) {
            onFilesUploaded(pdfFiles)
        }
    }

    const handleDragOver = (e) => {
        e.preventDefault()
        setIsDragging(true)
    }

    const handleDragLeave = (e) => {
        e.preventDefault()
        setIsDragging(false)
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setIsDragging(false)
        const droppedFiles = Array.from(e.dataTransfer.files)
        handleFiles(droppedFiles)
    }

    const getApiStatusConfig = () => {
        switch (apiStatus) {
            case 'online':
                return {
                    icon: <CheckCircleIcon />,
                    color: 'success',
                    text: 'Servidor conectado',
                    bgcolor: 'rgba(16, 185, 129, 0.1)'
                }
            case 'offline':
                return {
                    icon: <ErrorIcon />,
                    color: 'error',
                    text: 'Servidor desconectado',
                    bgcolor: 'rgba(239, 68, 68, 0.1)'
                }
            default:
                return {
                    icon: <LoadingIcon />,
                    color: 'warning',
                    text: 'Verificando servidor...',
                    bgcolor: 'rgba(245, 158, 11, 0.1)'
                }
        }
    }

    const statusConfig = getApiStatusConfig()

    return (
        <Box
            sx={{
                minHeight: '100vh',
                backgroundColor: 'background.default',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                py: { xs: 4, sm: 6 }
            }}
        >
            <Container maxWidth="md">
                {/* API Status Indicator */}
                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
                    <Chip
                        icon={statusConfig.icon}
                        label={statusConfig.text}
                        color={statusConfig.color}
                        sx={{
                            fontWeight: 600,
                            fontSize: '14px',
                            px: 2,
                            py: 0.5,
                            height: 36,
                            backgroundColor: statusConfig.bgcolor
                        }}
                    />
                </Box>

                {/* Alert si la API está offline */}
                {apiStatus === 'offline' && (
                    <Alert
                        severity="error"
                        sx={{ mb: 3, borderRadius: 2 }}
                    >
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            No se pudo conectar con el servidor
                        </Typography>
                        <Typography variant="caption">
                            Asegúrate de que la API de FastAPI esté corriendo en http://localhost:8000
                        </Typography>
                    </Alert>
                )}

                {/* Header */}
                <Box sx={{ textAlign: 'center', mb: 6 }}>
                    <Box
                        sx={{
                            width: 80,
                            height: 80,
                            borderRadius: 3,
                            background: 'linear-gradient(135deg, #1F49B6 0%, #4E7CDD 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 24px',
                            boxShadow: '0 10px 30px rgba(31, 73, 182, 0.3)',
                        }}
                    >
                        <FileIcon sx={{ fontSize: 40, color: 'white' }} />
                    </Box>
                    <Typography
                        variant="h3"
                        component="h1"
                        sx={{
                            fontWeight: 700,
                            mb: 2,
                            fontSize: { xs: '28px', sm: '36px' },
                            color: 'text.primary',
                            lineHeight: 1.2
                        }}
                    >
                        Extracción Inteligente de Documentos
                    </Typography>
                    <Typography
                        variant="body1"
                        color="text.secondary"
                        sx={{
                            lineHeight: 1.7,
                            fontSize: '17px',
                            maxWidth: '600px',
                            margin: '0 auto'
                        }}
                    >
                        La IA analiza los documentos PDF, extrae información clave y la organiza automáticamente en tablas exportables
                    </Typography>
                </Box>

                {/* Upload Area */}
                <Paper
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    elevation={2}
                    sx={{
                        border: isDragging ? '3px solid' : '3px dashed',
                        borderColor: isDragging ? 'primary.main' : 'divider',
                        borderRadius: 3,
                        padding: { xs: '50px 24px', sm: '70px 48px' },
                        textAlign: 'center',
                        backgroundColor: isDragging ? 'rgba(31, 73, 182, 0.05)' : 'background.paper',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        cursor: 'pointer',
                        position: 'relative',
                        overflow: 'hidden',
                        opacity: apiStatus === 'offline' ? 0.6 : 1,
                        pointerEvents: apiStatus === 'offline' ? 'none' : 'auto',
                        '&:hover': {
                            borderColor: 'primary.light',
                            backgroundColor: 'rgba(31, 73, 182, 0.03)',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 12px 24px rgba(31, 73, 182, 0.15)'
                        },
                        '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            height: '4px',
                            background: 'linear-gradient(90deg, #1F49B6 0%, #4E7CDD 100%)',
                            opacity: isDragging ? 1 : 0,
                            transition: 'opacity 0.3s ease'
                        }
                    }}
                >
                    {/* Icon */}
                    <Box
                        sx={{
                            mb: 3,
                            position: 'relative',
                            display: 'inline-block'
                        }}
                    >
                        <Box
                            sx={{
                                width: 100,
                                height: 100,
                                borderRadius: '50%',
                                background: isDragging
                                    ? 'linear-gradient(135deg, #1F49B6 0%, #4E7CDD 100%)'
                                    : 'linear-gradient(135deg, rgba(31, 73, 182, 0.1) 0%, rgba(78, 124, 221, 0.1) 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.3s ease',
                                margin: '0 auto'
                            }}
                        >
                            <CloudUploadIcon
                                sx={{
                                    fontSize: 50,
                                    color: isDragging ? 'white' : 'primary.main',
                                    transition: 'all 0.3s ease'
                                }}
                            />
                        </Box>
                    </Box>

                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 600,
                            mb: 1.5,
                            color: 'text.primary',
                            fontSize: '20px'
                        }}
                    >
                        {isDragging ? '¡Suelta los archivos aquí!' : 'Arrastra tus documentos PDF'}
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                            mb: 4,
                            fontSize: '15px',
                            lineHeight: 1.6
                        }}
                    >
                        Archivos PDF • Máximo 50MB por archivo • Múltiples archivos permitidos
                    </Typography>

                    {/* File Input Button */}
                    <Button
                        variant="contained"
                        component="label"
                        size="large"
                        startIcon={<CloudUploadIcon />}
                        disabled={apiStatus === 'offline'}
                        sx={{
                            px: 5,
                            py: 1.8,
                            fontSize: '16px',
                            fontWeight: 600,
                            background: 'linear-gradient(135deg, #1F49B6 0%, #4E7CDD 100%)',
                            boxShadow: '0 8px 16px rgba(31, 73, 182, 0.3)',
                            '&:hover': {
                                background: 'linear-gradient(135deg, #0B3D5C 0%, #1F49B6 100%)',
                                boxShadow: '0 12px 24px rgba(31, 73, 182, 0.4)',
                                transform: 'translateY(-2px)'
                            },
                            '&:disabled': {
                                background: 'rgba(0, 0, 0, 0.12)',
                                color: 'rgba(0, 0, 0, 0.26)'
                            },
                            transition: 'all 0.3s ease'
                        }}
                    >
                        Seleccionar archivos
                        <input
                            type="file"
                            accept=".pdf"
                            multiple
                            onChange={uploadFiles}
                            hidden
                        />
                    </Button>
                </Paper>


            </Container>
        </Box>
    )
}