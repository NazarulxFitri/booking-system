'use client';

import React from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from '@mui/material';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import { formatRM } from '@/lib/slots';
import type { Offering } from '@/types';

interface OfferingCardProps {
  offering: Offering;
  onSelect: (offering: Offering) => void;
}

export function OfferingCard({ offering, onSelect }: OfferingCardProps) {
  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        borderRadius: 3,
        borderColor: 'divider',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 16px 32px rgba(0, 0, 0, 0.08)',
          borderColor: 'primary.main',
        },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16 / 10',
          bgcolor: 'action.hover',
          overflow: 'hidden',
        }}
      >
        {offering.imageUrl ? (
          <Box
            component="img"
            src={offering.imageUrl}
            alt={offering.name}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        ) : (
          <Stack
            alignItems="center"
            justifyContent="center"
            sx={{ width: '100%', height: '100%', color: 'text.secondary' }}
          >
            {offering.isService ? (
              <CalendarMonthRoundedIcon fontSize="large" />
            ) : (
              <ShoppingBagOutlinedIcon fontSize="large" />
            )}
          </Stack>
        )}

        <Chip
          size="small"
          label={offering.isService ? 'Service' : 'Product'}
          color={offering.isService ? 'primary' : 'secondary'}
          sx={{
            position: 'absolute',
            top: 12,
            left: 12,
            fontWeight: 700,
            backdropFilter: 'blur(6px)',
          }}
        />
      </Box>

      <CardContent
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          p: 2.5,
        }}
      >
        <Typography variant="h6" sx={{ mb: 1, lineHeight: 1.3 }}>
          {offering.name}
        </Typography>

        {offering.isService && offering.durationMinutes > 0 && (
          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1.25 }}>
            <AccessTimeRoundedIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              {offering.durationMinutes} mins session
            </Typography>
          </Stack>
        )}

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mb: 2.5,
            flexGrow: 1,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            lineHeight: 1.6,
          }}
        >
          {offering.description}
        </Typography>

        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1.5}
          sx={{ pt: 2, borderTop: '1px solid', borderColor: 'divider' }}
        >
          <Box>
            <Typography variant="caption" color="text.secondary" display="block">
              Price
            </Typography>
            <Typography variant="h6" color="primary.main" sx={{ lineHeight: 1.1 }}>
              {formatRM(offering.price)}
            </Typography>
          </Box>

          <Button
            variant="contained"
            color="primary"
            startIcon={
              offering.isService ? (
                <CalendarMonthRoundedIcon fontSize="small" />
              ) : (
                <ShoppingBagOutlinedIcon fontSize="small" />
              )
            }
            onClick={() => onSelect(offering)}
          >
            {offering.isService ? 'Book Now' : 'Order Now'}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
