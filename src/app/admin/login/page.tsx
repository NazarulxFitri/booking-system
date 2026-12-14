'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import RocketLaunchOutlinedIcon from '@mui/icons-material/RocketLaunchOutlined';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import { useSiteConfig } from '@/components/providers/SiteProvider';

export default function AdminLoginPage() {
  const { user, isDemoMode, hasLiveDemoLogin, login, loginDemo, loginLiveDemo } = useAdminAuth();
  const { siteConfig } = useSiteConfig();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      router.replace('/admin');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      router.replace('/admin');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Invalid email or password. Please check your Firebase Auth credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLiveDemoLogin = async () => {
    setError(null);
    setDemoLoading(true);
    try {
      await loginLiveDemo();
      router.replace('/admin');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Demo admin login failed. Check NEXT_PUBLIC_DEMO_ADMIN_EMAIL & PASSWORD.'
      );
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        py: 6,
      }}
    >
      <Container maxWidth="xs">
        <Stack spacing={2.5} alignItems="center">
          <Box
            sx={{
              width: 54,
              height: 54,
              borderRadius: 3,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <LockOutlinedIcon />
          </Box>

          <Box textAlign="center">
            <Typography variant="h5">{siteConfig.companyName} Admin</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Sign in to manage bookings, services, and website CMS
            </Typography>
          </Box>

          <Card variant="outlined" sx={{ width: '100%', borderRadius: 3 }}>
            <CardContent sx={{ p: 3.5 }}>
              <Stack spacing={2.5}>
                {isDemoMode && (
                  <Alert severity="info">
                    <strong>Demo Mode Active:</strong> Firebase keys aren&apos;t set in{' '}
                    <code>.env.local</code> yet. Click below to enter the Admin Panel immediately.
                  </Alert>
                )}

                {error && <Alert severity="error">{error}</Alert>}

                <Box component="form" onSubmit={handleSubmit}>
                  <Stack spacing={2}>
                    <TextField
                      label="Admin Email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@yourdomain.com"
                      fullWidth
                      required={!isDemoMode}
                    />
                    <TextField
                      label="Password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      fullWidth
                      required={!isDemoMode}
                    />
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      fullWidth
                      disabled={submitting}
                    >
                      {submitting ? 'Signing in...' : 'Sign In'}
                    </Button>
                  </Stack>
                </Box>

                {isDemoMode && (
                  <>
                    <Divider>OR</Divider>
                    <Button
                      variant="outlined"
                      color="primary"
                      size="large"
                      fullWidth
                      startIcon={<RocketLaunchOutlinedIcon />}
                      onClick={() => {
                        loginDemo();
                        router.replace('/admin');
                      }}
                    >
                      Demo Admin Panel
                    </Button>
                  </>
                )}

                {!isDemoMode && hasLiveDemoLogin && (
                  <>
                    <Divider>OR</Divider>
                    <Stack spacing={1}>
                      <Button
                        variant="outlined"
                        color="primary"
                        size="large"
                        fullWidth
                        startIcon={<RocketLaunchOutlinedIcon />}
                        disabled={submitting || demoLoading}
                        onClick={handleLiveDemoLogin}
                      >
                        {demoLoading ? 'Entering Demo Admin...' : 'Demo Admin Panel'}
                      </Button>
                      <Typography variant="caption" color="text.secondary" textAlign="center">
                        One-click sign in using the showcase demo admin account
                      </Typography>
                    </Stack>
                  </>
                )}
              </Stack>
            </CardContent>
          </Card>

          <Button
            component={Link}
            href="/"
            size="small"
            startIcon={<ArrowBackRoundedIcon />}
            color="inherit"
          >
            Back to Public Website
          </Button>
        </Stack>
      </Container>
    </Box>
  );
}
