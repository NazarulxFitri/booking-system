'use client';

import React, { useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import { isCloudinaryConfigured, uploadImage } from '@/lib/cloudinary';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  helperText?: string;
  aspectRatio?: string;
  contain?: boolean;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  helperText,
  aspectRatio = '16 / 9',
  contain = false,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cloudinaryReady = isCloudinaryConfigured();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP, SVG).');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Image is too large. Please upload an image under 8 MB.');
      return;
    }

    setUploading(true);
    try {
      const result = await uploadImage(file);
      onChange(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2.5,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.default',
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        spacing={1}
        sx={{ mb: 1.5 }}
      >
        <Typography variant="subtitle2" fontWeight={700}>
          {label}
        </Typography>
        <Chip
          size="small"
          variant="outlined"
          color={cloudinaryReady ? 'success' : 'default'}
          label={cloudinaryReady ? 'Cloudinary CDN' : 'Local Preview (Set Cloudinary keys)'}
        />
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="flex-start">
        {/* Image Preview */}
        <Box
          sx={{
            width: { xs: '100%', sm: 168 },
            aspectRatio,
            borderRadius: 2,
            overflow: 'hidden',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            p: contain ? 1 : 0,
          }}
        >
          {value ? (
            <Box
              component="img"
              src={value}
              alt={label}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: contain ? 'contain' : 'cover',
                display: 'block',
              }}
            />
          ) : (
            <Stack alignItems="center" spacing={0.5} color="text.disabled">
              <ImageOutlinedIcon />
              <Typography variant="caption">No image</Typography>
            </Stack>
          )}
        </Box>

        {/* Controls */}
        <Stack spacing={1.25} sx={{ flexGrow: 1, width: '100%' }}>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleFileChange}
            />
            <Button
              variant="outlined"
              size="small"
              startIcon={
                uploading ? <CircularProgress size={16} /> : <CloudUploadOutlinedIcon />
              }
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? 'Uploading...' : 'Upload Image'}
            </Button>

            {value && (
              <Button
                variant="text"
                size="small"
                color="error"
                startIcon={<DeleteOutlineRoundedIcon />}
                onClick={() => onChange('')}
                disabled={uploading}
              >
                Remove
              </Button>
            )}
          </Stack>

          <TextField
            size="small"
            label="Or paste image URL"
            value={value.startsWith('data:') ? '' : value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://res.cloudinary.com/..."
            fullWidth
          />

          {helperText && (
            <Typography variant="caption" color="text.secondary">
              {helperText}
            </Typography>
          )}

          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </Stack>
    </Box>
  );
}
