'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AppBar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import { useSiteConfig } from '@/components/providers/SiteProvider';

interface PublicShellProps {
  children: React.ReactNode;
  onBookNowClick?: () => void;
}

export function PublicShell({ children, onBookNowClick }: PublicShellProps) {
  const { siteConfig } = useSiteConfig();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: siteConfig.header.homeLabel || 'Home', href: '/' },
    { label: siteConfig.header.servicesLabel || 'Services & Products', href: '/services' },
  ];

  const brandMark = (
    <Stack direction="row" spacing={1.25} alignItems="center">
      {siteConfig.logoUrl ? (
        <Box
          component="img"
          src={siteConfig.logoUrl}
          alt={siteConfig.companyName}
          sx={{
            height: 38,
            maxWidth: 160,
            objectFit: 'contain',
            display: 'block',
          }}
        />
      ) : (
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: 2.25,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '1.05rem',
          }}
        >
          {(siteConfig.companyName || 'A').charAt(0).toUpperCase()}
        </Box>
      )}
      <Box>
        <Typography variant="subtitle1" fontWeight={800} lineHeight={1.15} color="text.primary">
          {siteConfig.companyName}
        </Typography>
        {siteConfig.tagline && (
          <Typography variant="caption" color="text.secondary" display="block" lineHeight={1.1}>
            {siteConfig.tagline}
          </Typography>
        )}
      </Box>
    </Stack>
  );

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
      }}
    >
      {/* Fixed Global Header */}
      <AppBar
        position="sticky"
        elevation={0}
        color="transparent"
        sx={{
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: 74, justifyContent: 'space-between', gap: 2 }}>
            <Link href="/">{brandMark}</Link>

            {/* Desktop Nav */}
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ display: { xs: 'none', md: 'flex' } }}
            >
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Button
                    key={item.href}
                    component={Link}
                    href={item.href}
                    color={isActive ? 'primary' : 'inherit'}
                    sx={{
                      fontWeight: isActive ? 700 : 500,
                      bgcolor: isActive ? 'action.selected' : 'transparent',
                    }}
                  >
                    {item.label}
                  </Button>
                );
              })}

              {onBookNowClick ? (
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<CalendarMonthRoundedIcon fontSize="small" />}
                  onClick={onBookNowClick}
                  sx={{ ml: 1 }}
                >
                  {siteConfig.header.ctaText || 'Book Now'}
                </Button>
              ) : (
                <Button
                  component={Link}
                  href="/services"
                  variant="contained"
                  color="primary"
                  startIcon={<CalendarMonthRoundedIcon fontSize="small" />}
                  sx={{ ml: 1 }}
                >
                  {siteConfig.header.ctaText || 'Book Now'}
                </Button>
              )}
            </Stack>

            {/* Mobile Hamburger */}
            <IconButton
              sx={{ display: { xs: 'inline-flex', md: 'none' } }}
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <MenuRoundedIcon />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer anchor="right" open={mobileOpen} onClose={() => setMobileOpen(false)}>
        <Box sx={{ width: 270, p: 2.5 }}>
          <Box sx={{ mb: 2 }}>{brandMark}</Box>
          <Divider sx={{ mb: 1.5 }} />
          <List>
            {navItems.map((item) => (
              <ListItem key={item.href} disablePadding>
                <ListItemButton
                  component={Link}
                  href={item.href}
                  selected={pathname === item.href}
                  onClick={() => setMobileOpen(false)}
                  sx={{ borderRadius: 2 }}
                >
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          <Box sx={{ mt: 2 }}>
            {onBookNowClick ? (
              <Button
                variant="contained"
                fullWidth
                startIcon={<CalendarMonthRoundedIcon />}
                onClick={() => {
                  setMobileOpen(false);
                  onBookNowClick();
                }}
              >
                {siteConfig.header.ctaText || 'Book Now'}
              </Button>
            ) : (
              <Button
                component={Link}
                href="/services"
                variant="contained"
                fullWidth
                onClick={() => setMobileOpen(false)}
              >
                {siteConfig.header.ctaText || 'Book Now'}
              </Button>
            )}
          </Box>
        </Box>
      </Drawer>

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1 }}>
        {children}
      </Box>

      {/* Fixed Global Footer */}
      <Box
        component="footer"
        sx={{
          mt: 8,
          bgcolor: 'background.paper',
          borderTop: '1px solid',
          borderColor: 'divider',
          pt: 7,
          pb: 4,
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 5 }}>
              {brandMark}
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 2, maxWidth: 380, lineHeight: 1.7 }}
              >
                {siteConfig.footer.description}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 5, md: 3 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                Quick Links
              </Typography>
              <Stack spacing={1}>
                {navItems.map((item) => (
                  <Typography
                    key={item.href}
                    component={Link}
                    href={item.href}
                    variant="body2"
                    color="text.secondary"
                    sx={{ '&:hover': { color: 'primary.main' } }}
                  >
                    {item.label}
                  </Typography>
                ))}
                <Typography
                  component={Link}
                  href="/admin"
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    pt: 0.5,
                    '&:hover': { color: 'primary.main' },
                  }}
                >
                  <AdminPanelSettingsOutlinedIcon sx={{ fontSize: 16 }} />
                  Admin Panel
                </Typography>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, sm: 7, md: 4 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                Contact & Hours
              </Typography>
              <Stack spacing={1.25}>
                {siteConfig.contact.phone && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <PhoneOutlinedIcon sx={{ fontSize: 17, color: 'primary.main' }} />
                    <Typography variant="body2" color="text.secondary">
                      {siteConfig.contact.phone}
                    </Typography>
                  </Stack>
                )}
                {siteConfig.contact.email && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <EmailOutlinedIcon sx={{ fontSize: 17, color: 'primary.main' }} />
                    <Typography variant="body2" color="text.secondary">
                      {siteConfig.contact.email}
                    </Typography>
                  </Stack>
                )}
                {siteConfig.contact.address && (
                  <Stack direction="row" spacing={1} alignItems="flex-start">
                    <LocationOnOutlinedIcon
                      sx={{ fontSize: 17, color: 'primary.main', mt: 0.25 }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      {siteConfig.contact.address}
                    </Typography>
                  </Stack>
                )}
                {siteConfig.contact.businessHoursSummary && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <ScheduleOutlinedIcon sx={{ fontSize: 17, color: 'primary.main' }} />
                    <Typography variant="body2" color="text.secondary">
                      {siteConfig.contact.businessHoursSummary}
                    </Typography>
                  </Stack>
                )}
              </Stack>
            </Grid>
          </Grid>

          <Divider sx={{ my: 4 }} />

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={1}
          >
            <Typography variant="caption" color="text.secondary">
              {siteConfig.footer.copyrightText}
            </Typography>
            <Stack direction="row" spacing={2}>
              {siteConfig.contact.whatsappUrl && (
                <Typography
                  component="a"
                  href={siteConfig.contact.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  variant="caption"
                  color="text.secondary"
                  sx={{ '&:hover': { color: 'primary.main' } }}
                >
                  WhatsApp
                </Typography>
              )}
              {siteConfig.contact.instagramUrl && (
                <Typography
                  component="a"
                  href={siteConfig.contact.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  variant="caption"
                  color="text.secondary"
                  sx={{ '&:hover': { color: 'primary.main' } }}
                >
                  Instagram
                </Typography>
              )}
              {siteConfig.contact.facebookUrl && (
                <Typography
                  component="a"
                  href={siteConfig.contact.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  variant="caption"
                  color="text.secondary"
                  sx={{ '&:hover': { color: 'primary.main' } }}
                >
                  Facebook
                </Typography>
              )}
            </Stack>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
