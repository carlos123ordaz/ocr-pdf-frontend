import { useState, useEffect } from 'react'
import {
    Box,
    Typography,
    Paper,
    LinearProgress,
    Container,
    Chip,
    Stack
} from '@mui/material'
import {
    Description as DescriptionIcon,
    AutoAwesome as SparklesIcon
} from '@mui/icons-material'

export const ProcessingView = ({ filesCount, format }) => {
    const [startTime] = useState(Date.now())
    const [elapsedTime, setElapsedTime] = useState(0)

    const formatNames = {
        extreme: 'Formato 1 - Facturas',
        recommended: 'Formato 2 - Órdenes de compra',
        less: 'Formato 3 - Cotizaciones'
    }
    useEffect(() => {
        const timer = setInterval(() => {
            setElapsedTime(Math.floor((Date.now() - startTime) / 1000))
        }, 1000)

        return () => clearInterval(timer)
    }, [startTime])

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`
    }

    return (
        <Box
            sx={{
                minHeight: '100vh',
                backgroundColor: 'background.default',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 3,
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            <Box
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    opacity: 0.05,
                    background: 'radial-gradient(circle at 50% 50%, #1F49B6 0%, transparent 70%)',
                    animation: 'pulse 3s ease-in-out infinite'
                }}
            />
            <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
                <Paper
                    elevation={2}
                    sx={{
                        p: { xs: 4, sm: 6 },
                        borderRadius: 3,
                        textAlign: 'center',
                        position: 'relative',
                        overflow: 'visible',
                        border: '1px solid',
                        borderColor: 'divider',

                    }}
                >
                    <Box
                        sx={{
                            width: 100,
                            height: 100,
                            margin: '0 auto 24px',
                            borderRadius: 3,
                            background: 'linear-gradient(135deg, #1F49B6 0%, #4E7CDD 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            animation: 'pulse 2s infinite',
                            boxShadow: '0 10px 30px rgba(31, 73, 182, 0.3)',
                            position: 'relative'
                        }}
                    >
                        <DescriptionIcon sx={{ fontSize: 48, color: 'white' }} />
                        <Box
                            sx={{
                                position: 'absolute',
                                top: -8,
                                right: -8,
                                width: 32,
                                height: 32,
                                borderRadius: '50%',
                                backgroundColor: '#4E7CDD',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 4px 12px rgba(78, 124, 221, 0.4)',
                                animation: 'pulse 1.5s infinite'
                            }}
                        >
                            <SparklesIcon sx={{ fontSize: 18, color: 'white' }} />
                        </Box>
                    </Box>
                    <Typography
                        variant="h4"
                        component="h1"
                        sx={{
                            fontWeight: 700,
                            mb: 1.5,
                            fontSize: { xs: '24px', sm: '32px' },
                            color: 'text.primary'
                        }}
                    >
                        Procesando Documentos
                    </Typography>
                    <Typography
                        variant="body1"
                        color="text.secondary"
                        sx={{
                            mb: 1,
                            lineHeight: 1.6,
                            fontSize: '16px'
                        }}
                    >
                        Nuestra IA está analizando {filesCount} {filesCount !== 1 ? 'documentos' : 'documento'}
                    </Typography>
                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={1.5}
                        justifyContent="center"
                        sx={{ mb: 4 }}
                    >
                        <Chip
                            label={formatNames[format] || 'Formato Balanceado'}
                            sx={{
                                fontWeight: 600,
                                backgroundColor: 'rgba(31, 73, 182, 0.1)',
                                color: 'primary.main',
                                fontSize: '14px',
                                height: 32
                            }}
                        />
                        <Chip
                            icon={<DescriptionIcon />}
                            label={`${filesCount} ${filesCount === 1 ? 'archivo' : 'archivos'}`}
                            sx={{
                                fontWeight: 600,
                                backgroundColor: 'rgba(78, 124, 221, 0.1)',
                                color: 'secondary.main',
                                fontSize: '14px',
                                height: 32
                            }}
                        />
                        <Chip
                            label={`⏱️ ${formatTime(elapsedTime)}`}
                            sx={{
                                fontWeight: 600,
                                backgroundColor: 'rgba(11, 61, 92, 0.1)',
                                color: 'primary.dark',
                                fontSize: '14px',
                                height: 32
                            }}
                        />
                    </Stack>
                    <Box sx={{ mb: 4, mt: 4 }}>
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                mb: 1.5
                            }}
                        >
                            <Typography
                                variant="body2"
                                sx={{
                                    fontWeight: 600,
                                    color: 'text.primary',
                                    fontSize: '15px'
                                }}
                            >
                                Análisis en progreso
                            </Typography>
                        </Box>
                        <LinearProgress
                            sx={{
                                height: 12,
                                borderRadius: 2,
                                backgroundColor: 'rgba(31, 73, 182, 0.1)',
                                '& .MuiLinearProgress-bar': {
                                    borderRadius: 2,
                                    background: 'linear-gradient(90deg, #1F49B6 0%, #4E7CDD 100%)',
                                    animation: 'shimmer 2s infinite'
                                }
                            }}
                        />
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                                display: 'block',
                                mt: 1,
                                fontSize: '13px',
                                fontWeight: 500
                            }}
                        >
                            El procesamiento puede tardar algunos minutos dependiendo del tamaño y cantidad de documentos
                        </Typography>
                    </Box>
                </Paper>
                <style>
                    {`
                        @keyframes pulse {
                            0%, 100% {
                                transform: scale(1);
                                opacity: 1;
                            }
                            50% {
                                transform: scale(1.05);
                                opacity: 0.9;
                            }
                        }
                        
                        @keyframes shimmer {
                            0% {
                                background-position: -200% 0;
                            }
                            100% {
                                background-position: 200% 0;
                            }
                        }
                    `}
                </style>
            </Container>
        </Box>
    )
}