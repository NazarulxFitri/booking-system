'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Card,
  Container,
  Grid,
  InputAdornment,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { getOfferings, getServicesPageContent } from '@/lib/dataService';
import { DEFAULT_SERVICES_CONTENT } from '@/lib/defaults';
import { isFirebaseConfigured } from '@/lib/firebase';
import { PublicShell } from '@/components/public/PublicShell';
import { OfferingCard } from '@/components/public/OfferingCard';
import { BookingDialog } from '@/components/public/BookingDialog';
import type { Offering, ServicesPageContent } from '@/types';

type FilterTab = 'all' | 'services' | 'products';

interface ServicesViewProps {
  initialContent?: ServicesPageContent;
  initialOfferings?: Offering[];
}

export function ServicesView({ initialContent, initialOfferings }: ServicesViewProps) {
  const hasServerData = Boolean(initialContent && initialOfferings);
  const [pageContent, setPageContent] = useState<ServicesPageContent>(
    initialContent ?? DEFAULT_SERVICES_CONTENT
  );
  const [offerings, setOfferings] = useState<Offering[]>(initialOfferings ?? []);
  const [loading, setLoading] = useState(!hasServerData);

  const [tab, setTab] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');

  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedOffering, setSelectedOffering] = useState<Offering | null>(null);

  useEffect(() => {
    if (hasServerData && isFirebaseConfigured()) {
      return;
    }
    let mounted = true;
    (async () => {
      try {
        const [cms, items] = await Promise.all([
          getServicesPageContent(),
          getOfferings(true),
        ]);
        if (!mounted) return;
        setPageContent(cms);
        setOfferings(items);
      } catch (err) {
        console.error('Failed to load services page:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [hasServerData]);

  const filteredOfferings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return offerings.filter((item) => {
      if (tab === 'services' && !item.isService) return false;
      if (tab === 'products' && item.isService) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [offerings, tab, search]);

  const serviceCount = offerings.filter((o) => o.isService).length;
  const productCount = offerings.filter((o) => !o.isService).length;

  const openBooking = (item?: Offering | null) => {
    setSelectedOffering(item ?? null);
    setBookingOpen(true);
  };

  return (
    <PublicShell onBookNowClick={() => openBooking(null)}>
      {/* Fixed Page Header Banner */}
      <Box
        sx={{
          position: 'relative',
          py: { xs: 6, md: 9 },
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          overflow: 'hidden',
        }}
      >
        {pageContent.bannerImageUrl && (
          <Box
            component="img"
            src={pageContent.bannerImageUrl}
            alt={pageContent.title}
            sx={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.28,
            }}
          />
        )}
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Typography variant="overline" fontWeight={800} letterSpacing={1.6} sx={{ opacity: 0.9 }}>
            {pageContent.eyebrow}
          </Typography>
          <Typography
            variant="h2"
            component="h1"
            sx={{ mt: 0.5, mb: 1.5, fontSize: { xs: '2rem', md: '2.8rem' } }}
          >
            {pageContent.title}
          </Typography>
          <Typography variant="body1" sx={{ maxWidth: 640, opacity: 0.92, lineHeight: 1.7 }}>
            {pageContent.subtitle}
          </Typography>
        </Container>
      </Box>

      {/* Catalog Filter & Grid */}
      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 7 } }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', sm: 'center' }}
          spacing={2}
          sx={{ mb: 4 }}
        >
          <Tabs
            value={tab}
            onChange={(_, v: FilterTab) => setTab(v)}
            textColor="primary"
            indicatorColor="primary"
          >
            <Tab value="all" label={`All (${offerings.length})`} />
            <Tab value="services" label={`Services (${serviceCount})`} />
            <Tab value="products" label={`Products (${productCount})`} />
          </Tabs>

          <TextField
            size="small"
            placeholder="Search services or products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ minWidth: { sm: 280 } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Stack>

        {loading ? (
          <Grid container spacing={3}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <Grid key={n} size={{ xs: 12, sm: 6, md: 4 }}>
                <Skeleton variant="rounded" height={380} sx={{ borderRadius: 3 }} />
              </Grid>
            ))}
          </Grid>
        ) : filteredOfferings.length === 0 ? (
          <Card variant="outlined" sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
            <Typography variant="h6" gutterBottom>
              {offerings.length === 0
                ? 'No services or products yet'
                : 'Nothing matches your filter'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {offerings.length === 0
                ? pageContent.emptyMessage
                : 'Try switching tabs or clearing your search text.'}
            </Typography>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {filteredOfferings.map((item) => (
              <Grid key={item.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <OfferingCard offering={item} onSelect={(chosen) => openBooking(chosen)} />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      <BookingDialog
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        offerings={offerings}
        initialOffering={selectedOffering}
      />
    </PublicShell>
  );
}
