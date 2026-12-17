'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Alert,
  AppBar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import BookOnlineRoundedIcon from '@mui/icons-material/BookOnlineRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import { useSiteConfig } from '@/components/providers/SiteProvider';

const DRAWER_WIDTH = 264;

const PORTAL_NAV = [
  { label: 'Dashboard', href: '/admin', icon: <DashboardRoundedIcon fontSize="small" /> },
  {
    label: 'Bookings & Orders',
    href: '/admin/bookings',
    icon: <BookOnlineRoundedIcon fontSize="small" />,
  },
  {
    label: 'Services & Products',
    href: '/admin/offerings',
    icon: <Inventory2OutlinedIcon fontSize="small" />,
  },
  {
    label: 'Hours & Availability',
    href: '/admin/availability',
    icon: <AccessTimeRoundedIcon fontSize="small" />,
  },
];

const CMS_NAV = [
  {
    label: 'Brand, Logo & Theme',
    href: '/admin/cms/theme',
    icon: <PaletteOutlinedIcon fontSize="small" />,
  },
  {
    label: 'Home Page Content',
    href: '/admin/cms/home',
    icon: <HomeOutlinedIcon fontSize="small" />,
  },
  {
    label: 'Services Page Content',
    href: '/admin/cms/services',
    icon: <StorefrontOutlinedIcon fontSize="small" />,
  },
  {
    label: 'SEO & Metadata',
    href: '/admin/cms/seo',
    icon: <SearchRoundedIcon fontSize="small" />,
  },
];

export function AdminShell({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { user, loading, isDemoMode, logout } = useAdminAuth();
  const { siteConfig } = useSiteConfig();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/admin/login');
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ minHeight: '100vh' }} spacing={2}>
        <CircularProgress />
        <Typography variant="body2" color="text.secondary">
          Loading Admin Panel...
        </Typography>
      </Stack>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.replace('/admin/login');
  };

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
      <Box sx={{ p: 2.5 }}>
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
            }}
          >
            {(siteConfig.companyName || 'A').charAt(0).toUpperCase()}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1" fontWeight={800} noWrap>
              {siteConfig.companyName}
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block">
              Admin Panel & CMS
            </Typography>
          </Box>
        </Stack>
      </Box>

      <Divider />

      <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 1.5, py: 2 }}>
        <Typography
          variant="overline"
          color="text.secondary"
          fontWeight={800}
          sx={{ px: 1.5, mb: 0.5, display: 'block' }}
        >
          Admin Portal
        </Typography>
        <List dense disablePadding sx={{ mb: 2.5 }}>
          {PORTAL_NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <ListItem key={item.href} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={Link}
                  href={item.href}
                  selected={active}
                  onClick={() => setMobileOpen(false)}
                  sx={{
                    borderRadius: 2,
                    '&.Mui-selected': {
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      '& .MuiListItemIcon-root': { color: 'primary.contrastText' },
                      '&:hover': { bgcolor: 'primary.dark' },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontWeight: active ? 700 : 500, fontSize: '0.9rem' }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>

        <Typography
          variant="overline"
          color="text.secondary"
          fontWeight={800}
          sx={{ px: 1.5, mb: 0.5, display: 'block' }}
        >
          Headless CMS
        </Typography>
        <List dense disablePadding>
          {CMS_NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <ListItem key={item.href} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={Link}
                  href={item.href}
                  selected={active}
                  onClick={() => setMobileOpen(false)}
                  sx={{
                    borderRadius: 2,
                    '&.Mui-selected': {
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      '& .MuiListItemIcon-root': { color: 'primary.contrastText' },
                      '&:hover': { bgcolor: 'primary.dark' },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontWeight: active ? 700 : 500, fontSize: '0.9rem' }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Divider />
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary" noWrap display="block" sx={{ mb: 1 }}>
          Signed in as <strong>{user.email}</strong>
        </Typography>
        <Button
          variant="outlined"
          color="inherit"
          size="small"
          fullWidth
          startIcon={<LogoutRoundedIcon fontSize="small" />}
          onClick={handleLogout}
        >
          Sign Out
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Sidebar */}
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Main Column */}
      <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <AppBar
          position="sticky"
          elevation={0}
          color="inherit"
          sx={{
            bgcolor: 'background.paper',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Toolbar sx={{ justifyContent: 'space-between', gap: 1.5 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <IconButton
                sx={{ display: { md: 'none' } }}
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
              >
                <MenuRoundedIcon />
              </IconButton>
              <Chip
                size="small"
                color={isDemoMode ? 'warning' : 'success'}
                variant="outlined"
                label={isDemoMode ? 'Local Demo Mode' : 'Connected: Firebase'}
                sx={{ fontWeight: 700 }}
              />
            </Stack>

            <Button
              component={Link}
              href="/"
              size="small"
              variant="outlined"
              endIcon={<OpenInNewRoundedIcon fontSize="small" />}
            >
              View Website
            </Button>
          </Toolbar>
        </AppBar>

        <Box sx={{ p: { xs: 2.5, md: 4 }, maxWidth: 1200, width: '100%', mx: 'auto' }}>
          {isDemoMode && (
            <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
              Running in <strong>Local Demo Mode</strong> (data saved in browser storage). Add your
              Firebase &amp; Cloudinary keys to <code>.env.local</code> anytime to switch to live
              Firestore, Auth &amp; Cloudinary CDN.
            </Alert>
          )}

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={2}
            sx={{ mb: 3.5 }}
          >
            <Box>
              <Typography variant="h4">{title}</Typography>
              {subtitle && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {subtitle}
                </Typography>
              )}
            </Box>
            {action}
          </Stack>

          {children}
        </Box>
      </Box>
    </Box>
  );
}
