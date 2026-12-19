'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Grid,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import { getHomePageContent, getOfferings } from '@/lib/dataService';
import { DEFAULT_HOME_CONTENT } from '@/lib/defaults';
import { isFirebaseConfigured } from '@/lib/firebase';
import { PublicShell } from '@/components/public/PublicShell';
import { OfferingCard } from '@/components/public/OfferingCard';
import { BookingDialog } from '@/components/public/BookingDialog';
import type { HighlightIconKey, HomePageContent, Offering } from '@/types';

function renderHighlightIcon(icon: HighlightIconKey) {
  switch (icon) {
    case 'schedule':
      return <ScheduleRoundedIcon />;
    case 'support':
      return <SupportAgentRoundedIcon />;
    case 'star':
      return <StarRoundedIcon />;
    case 'verified':
    default:
      return <VerifiedRoundedIcon />;
  }
}

interface HomeViewProps {
  initialContent?: HomePageContent;
  initialOfferings?: Offering[];
}

export function HomeView({ initialContent, initialOfferings }: HomeViewProps) {
  const hasServerData = Boolean(initialContent && initialOfferings);
  const [content, setContent] = useState<HomePageContent>(initialContent ?? DEFAULT_HOME_CONTENT);
  const [offerings, setOfferings] = useState<Offering[]>(initialOfferings ?? []);
  const [loading, setLoading] = useState(!hasServerData);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedOffering, setSelectedOffering] = useState<Offering | null>(null);

  useEffect(() => {
    // When live Firebase SSR already pre-loaded the page, skip client refetch to avoid any flicker.
    // In Local Demo Mode (no Firebase), hydrate from localStorage so CMS edits show up.
    if (hasServerData && isFirebaseConfigured()) {
      return;
    }
    let mounted = true;
    (async () => {
      try {
        const [homeData, activeOfferings] = await Promise.all([
          getHomePageContent(),
          getOfferings(true),
        ]);
        if (!mounted) return;
        setContent(homeData);
        setOfferings(activeOfferings);
      } catch (err) {
        console.error('Failed to load home page:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [hasServerData]);

  const featuredOfferings = useMemo(() => {
    const featured = offerings.filter((o) => o.isFeatured);
    return (featured.length > 0 ? featured : offerings).slice(0, 3);
  }, [offerings]);

  const openBooking = (item?: Offering | null) => {
    setSelectedOffering(item ?? null);
    setBookingOpen(true);
  };

  return (
    <PublicShell onBookNowClick={() => openBooking(null)}>
      {/* SECTION 1: HERO (Fixed Skeleton) */}
      <Box sx={{ pt: { xs: 5, md: 9 }, pb: { xs: 6, md: 10 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack spacing={2.5} alignItems="flex-start">
                {content.hero.badgeText && (
                  <Chip
                    label={content.hero.badgeText}
                    color="secondary"
                    sx={{ fontWeight: 700 }}
                  />
                )}
                <Typography
                  variant="h2"
                  component="h1"
                  sx={{
                    fontSize: { xs: '2.15rem', sm: '2.75rem', md: '3.25rem' },
                    lineHeight: 1.12,
                  }}
                >
                  {content.hero.title}
                </Typography>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ fontSize: { xs: '1rem', md: '1.1rem' }, lineHeight: 1.75, maxWidth: 540 }}
                >
                  {content.hero.subtitle}
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 1, width: { xs: '100%', sm: 'auto' } }}>
                  <Button
                    variant="contained"
                    color="primary"
                    size="large"
                    startIcon={<CalendarMonthRoundedIcon />}
                    onClick={() => openBooking(null)}
                    sx={{ py: 1.4, px: 3 }}
                  >
                    {content.hero.ctaText}
                  </Button>
                  <Button
                    component={Link}
                    href="/services"
                    variant="outlined"
                    color="primary"
                    size="large"
                    endIcon={<ArrowForwardRoundedIcon />}
                    sx={{ py: 1.4, px: 3 }}
                  >
                    {content.hero.secondaryCtaText}
                  </Button>
                </Stack>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                sx={{
                  borderRadius: 4,
                  overflow: 'hidden',
                  boxShadow: '0 24px 60px rgba(0, 0, 0, 0.12)',
                  border: '1px solid',
                  borderColor: 'divider',
                  aspectRatio: '3 / 2',
                  bgcolor: 'action.hover',
                }}
              >
                {content.hero.imageUrl && (
                  <Box
                    component="img"
                    src={content.hero.imageUrl}
                    alt={content.hero.title}
                    sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                )}
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* SECTION 2: ABOUT & HIGHLIGHTS (Fixed Skeleton) */}
      <Box
        sx={{
          py: { xs: 7, md: 10 },
          bgcolor: 'background.paper',
          borderTop: '1px solid',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center" sx={{ mb: 6 }}>
            <Grid size={{ xs: 12, md: 5 }}>
              <Box
                sx={{
                  borderRadius: 4,
                  overflow: 'hidden',
                  aspectRatio: '4 / 3',
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'action.hover',
                }}
              >
                {content.about.imageUrl && (
                  <Box
                    component="img"
                    src={content.about.imageUrl}
                    alt={content.about.title}
                    sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                )}
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 7 }}>
              <Typography
                variant="overline"
                color="primary.main"
                fontWeight={800}
                letterSpacing={1.4}
              >
                {content.about.eyebrow}
              </Typography>
              <Typography variant="h3" sx={{ mt: 1, mb: 2, fontSize: { xs: '1.8rem', md: '2.3rem' } }}>
                {content.about.title}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                {content.about.body}
              </Typography>
            </Grid>
          </Grid>

          <Grid container spacing={3}>
            {content.about.highlights.map((item) => (
              <Grid key={item.id} size={{ xs: 12, md: 4 }}>
                <Card
                  variant="outlined"
                  sx={{
                    height: '100%',
                    bgcolor: 'background.default',
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box
                      sx={{
                        width: 46,
                        height: 46,
                        borderRadius: 2.5,
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 2,
                      }}
                    >
                      {renderHighlightIcon(item.icon)}
                    </Box>
                    <Typography variant="h6" gutterBottom>
                      {item.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" lineHeight={1.7}>
                      {item.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* SECTION 3: FEATURED SERVICES & PRODUCTS (Dynamic from Admin Portal) */}
      <Box sx={{ py: { xs: 7, md: 10 } }}>
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'flex-end' }}
            spacing={2}
            sx={{ mb: 5 }}
          >
            <Box sx={{ maxWidth: 620 }}>
              <Typography
                variant="overline"
                color="primary.main"
                fontWeight={800}
                letterSpacing={1.4}
              >
                {content.featured.eyebrow}
              </Typography>
              <Typography variant="h3" sx={{ mt: 0.5, mb: 1, fontSize: { xs: '1.8rem', md: '2.3rem' } }}>
                {content.featured.title}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {content.featured.subtitle}
              </Typography>
            </Box>

            <Button
              component={Link}
              href="/services"
              variant="outlined"
              endIcon={<ArrowForwardRoundedIcon />}
            >
              {content.featured.viewAllText}
            </Button>
          </Stack>

          {loading ? (
            <Grid container spacing={3}>
              {[1, 2, 3].map((n) => (
                <Grid key={n} size={{ xs: 12, sm: 6, md: 4 }}>
                  <Skeleton variant="rounded" height={380} sx={{ borderRadius: 3 }} />
                </Grid>
              ))}
            </Grid>
          ) : featuredOfferings.length === 0 ? (
            <Card variant="outlined" sx={{ p: 5, textAlign: 'center', borderRadius: 3 }}>
              <Typography color="text.secondary">
                No active services or products yet. Add them from the Admin Panel.
              </Typography>
            </Card>
          ) : (
            <Grid container spacing={3}>
              {featuredOfferings.map((item) => (
                <Grid key={item.id} size={{ xs: 12, sm: 6, md: 4 }}>
                  <OfferingCard offering={item} onSelect={(chosen) => openBooking(chosen)} />
                </Grid>
              ))}
            </Grid>
          )}
        </Container>
      </Box>

      {/* SECTION 4: CTA BANNER (Fixed Skeleton) */}
      <Container maxWidth="lg">
        <Box
          sx={{
            p: { xs: 4, md: 7 },
            borderRadius: 4,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Stack spacing={2.5} alignItems="center" maxWidth={640} mx="auto">
            <Typography variant="h3" sx={{ fontSize: { xs: '1.75rem', md: '2.35rem' } }}>
              {content.ctaBanner.title}
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, lineHeight: 1.75 }}>
              {content.ctaBanner.body}
            </Typography>
            <Button
              variant="contained"
              color="secondary"
              size="large"
              startIcon={<CalendarMonthRoundedIcon />}
              onClick={() => openBooking(null)}
              sx={{ mt: 1, py: 1.4, px: 3.5 }}
            >
              {content.ctaBanner.buttonText}
            </Button>
          </Stack>
        </Box>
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
