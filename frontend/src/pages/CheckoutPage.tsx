import { useState } from 'react';
import {
  Box, Button, Typography, Paper, Grid, TextField, MenuItem,
  Divider, Chip, CircularProgress, Alert, IconButton, Select,
  FormControl, InputLabel, FormControlLabel, Switch, Stack, Card, CardContent
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import { useMutation } from '@tanstack/react-query';
import { campaignApi } from '../api';
import type { CheckRequest, CheckResponse, CampaignResponse } from '../types';

const PAYMENT_TYPES = ['CREDIT_CARD', 'DEBIT_CARD', 'MASTERPASS', 'TROY', 'BANK_TRANSFER'];
const CARD_TYPES = ['CREDIT', 'DEBIT', 'PREPAID'];
const CARD_SCHEMAS = ['MASTERCARD', 'VISA', 'AMEX', 'TROY'];
const CATEGORY_OPTIONS = ['Elektronik', 'Giyim', 'Süpermarket', 'Kozmetik', 'Kitap', 'Spor', 'Ev & Yaşam', 'Oyun & Hobi'];

const defaultReq: CheckRequest = {
  hash: 'test-' + Math.random().toString(36).slice(2, 8),
  phone: '5551234567',
  categories: ['Elektronik'],
  posProviderType: 'ONLINE',
  totalAmount: 300,
  paymentType: 'CREDIT_CARD',
  card: { brand: 'Bonus', business: false, type: 'DEBIT', schema: 'MASTERCARD', issuer: 'Akbank', country: 'TR', binNumber: '512754' },
  usedCampaigns: [],
};

export default function CheckoutPage() {
  const [req, setReq] = useState<CheckRequest>(defaultReq);
  const [result, setResult] = useState<CheckResponse | null>(null);
  const [categoryInput, setCategoryInput] = useState('');

  const checkMutation = useMutation({
    mutationFn: () => campaignApi.check(req),
    onSuccess: (data) => setResult(data),
  });

  const setCard = (k: keyof CheckRequest['card']) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { target: { value: unknown } }) => {
    const val = k === 'business' ? (e.target as HTMLInputElement).checked : e.target.value;
    setReq(r => ({ ...r, card: { ...r.card, [k]: val } }));
  };

  const addCategory = () => {
    const c = categoryInput.trim();
    if (c && !req.categories.includes(c)) setReq(r => ({ ...r, categories: [...r.categories, c] }));
    setCategoryInput('');
  };

  const removeCategory = (c: string) => setReq(r => ({ ...r, categories: r.categories.filter(x => x !== c) }));

  // Discount hesapla
  const calcDiscount = (res: CheckResponse): number => {
    if (!res.campaigns) return 0;
    let total = 0;
    res.campaigns.forEach(c => {
      c.actions?.forEach(a => {
        if (a.name === 'AmountDiscount') {
          total += parseFloat(a.params['amount'] || '0');
        } else if (a.name === 'PercentDiscount') {
          total += (req.totalAmount * parseFloat(a.params['percent'] || '0')) / 100;
        }
      });
    });
    return total;
  };

  const discount = result ? calcDiscount(result) : 0;
  const finalAmount = Math.max(0, req.totalAmount - discount);
  const hasCampaigns = result && result.campaigns && result.campaigns.length > 0;

  return (
    <Grid container spacing={3}>
      {/* Sol: Form */}
      <Grid item xs={12} md={6}>
        <Paper elevation={2} sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={2}>🛒 Ödeme Bilgileri</Typography>

          <Stack spacing={2}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField fullWidth label="Telefon" value={req.phone} onChange={e => setReq(r => ({ ...r, phone: e.target.value }))} />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="Hash" value={req.hash} onChange={e => setReq(r => ({ ...r, hash: e.target.value }))} />
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField fullWidth label="Toplam Tutar (₺)" type="number" value={req.totalAmount}
                  onChange={e => setReq(r => ({ ...r, totalAmount: parseFloat(e.target.value) || 0 }))}
                  inputProps={{ min: 0, step: 0.01 }} />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Ödeme Tipi</InputLabel>
                  <Select value={req.paymentType} label="Ödeme Tipi" onChange={e => setReq(r => ({ ...r, paymentType: e.target.value }))}>
                    {PAYMENT_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <TextField fullWidth label="POS Sağlayıcı" value={req.posProviderType}
              onChange={e => setReq(r => ({ ...r, posProviderType: e.target.value }))} />

            {/* Kategoriler */}
            <Box>
              <Typography variant="subtitle2" mb={1}>Kategoriler</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                {req.categories.map(c => (
                  <Chip key={c} label={c} onDelete={() => removeCategory(c)} size="small" color="primary" variant="outlined" />
                ))}
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <FormControl size="small" sx={{ minWidth: 160 }}>
                  <InputLabel>Kategori Seç</InputLabel>
                  <Select value={categoryInput} label="Kategori Seç" onChange={e => setCategoryInput(e.target.value as string)}>
                    {CATEGORY_OPTIONS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                  </Select>
                </FormControl>
                <TextField size="small" placeholder="Veya yaz..." value={categoryInput}
                  onChange={e => setCategoryInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addCategory()} sx={{ flex: 1 }} />
                <Button variant="outlined" onClick={addCategory} size="small"><AddIcon /></Button>
              </Box>
            </Box>

            <Divider><Typography variant="caption" color="text.secondary">KART BİLGİLERİ</Typography></Divider>

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField fullWidth label="BIN Numarası" value={req.card.binNumber} onChange={setCard('binNumber')} inputProps={{ maxLength: 8 }} />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="Kart Markası" value={req.card.brand} onChange={setCard('brand')} />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Kart Tipi</InputLabel>
                  <Select value={req.card.type} label="Kart Tipi" onChange={setCard('type') as any}>
                    {CARD_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Şema</InputLabel>
                  <Select value={req.card.schema} label="Şema" onChange={setCard('schema') as any}>
                    {CARD_SCHEMAS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="Banka (Issuer)" value={req.card.issuer} onChange={setCard('issuer')} />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="Ülke" value={req.card.country} onChange={setCard('country')} />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={<Switch checked={req.card.business} onChange={e => setCard('business')({ target: { value: e.target.checked } } as any)} />}
                  label="Kurumsal Kart"
                />
              </Grid>
            </Grid>

            <Button
              variant="contained" size="large" fullWidth
              onClick={() => { setResult(null); checkMutation.mutate(); }}
              disabled={checkMutation.isPending}
              startIcon={checkMutation.isPending ? <CircularProgress size={20} color="inherit" /> : <LocalOfferIcon />}
              sx={{ py: 1.5, fontWeight: 700 }}
            >
              {checkMutation.isPending ? 'Kontrol Ediliyor...' : 'Kampanya Kontrol Et'}
            </Button>

            {checkMutation.isError && (
              <Alert severity="error">{(checkMutation.error as Error).message}</Alert>
            )}
          </Stack>
        </Paper>
      </Grid>

      {/* Sağ: Sonuç */}
      <Grid item xs={12} md={6}>
        <Paper elevation={2} sx={{ p: 3, minHeight: 400 }}>
          <Typography variant="h6" fontWeight={700} mb={2}>🎁 Kampanya Sonucu</Typography>

          {!result && !checkMutation.isPending && (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 300, color: 'text.secondary' }}>
              <LocalOfferIcon sx={{ fontSize: 64, mb: 2, opacity: 0.3 }} />
              <Typography>Ödeme bilgilerini doldurup kontrol edin</Typography>
            </Box>
          )}

          {checkMutation.isPending && (
            <Box sx={{ display: 'flex', justifyContent: 'center', pt: 6 }}><CircularProgress /></Box>
          )}

          {result && (
            <Stack spacing={2}>
              {/* Özet Kutusu */}
              <Card sx={{ bgcolor: hasCampaigns ? '#e8f5e9' : '#fafafa', border: `2px solid ${hasCampaigns ? '#4caf50' : '#e0e0e0'}` }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    {hasCampaigns
                      ? <CheckCircleIcon color="success" />
                      : <CancelIcon color="disabled" />}
                    <Typography fontWeight={700} color={hasCampaigns ? 'success.main' : 'text.secondary'}>
                      {hasCampaigns ? `${result.campaigns.length} Kampanya Uygulandı!` : 'Uygun Kampanya Bulunamadı'}
                    </Typography>
                  </Box>
                  <Divider sx={{ mb: 2 }} />
                  <Stack spacing={1}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography color="text.secondary">Sepet Tutarı</Typography>
                      <Typography fontWeight={600}>₺{req.totalAmount.toFixed(2)}</Typography>
                    </Box>
                    {discount > 0 && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography color="error.main">Toplam İndirim</Typography>
                        <Typography color="error.main" fontWeight={600}>-₺{discount.toFixed(2)}</Typography>
                      </Box>
                    )}
                    <Divider />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography fontWeight={700} variant="h6">Ödenecek Tutar</Typography>
                      <Typography fontWeight={700} variant="h6" color="primary">₺{finalAmount.toFixed(2)}</Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>

              {/* Kampanyalar */}
              {hasCampaigns && result.campaigns.map((camp: CampaignResponse) => (
                <Card key={camp.id} variant="outlined" sx={{ borderColor: '#1976d2' }}>
                  <CardContent sx={{ pb: '12px !important' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Box>
                        <Typography fontWeight={700} color="primary">{camp.name}</Typography>
                        <Typography variant="body2" color="text.secondary">{camp.description}</Typography>
                      </Box>
                      <Chip label={`v${camp.version}`} size="small" variant="outlined" />
                    </Box>
                    {camp.actions && camp.actions.length > 0 && (
                      <Box sx={{ mt: 1.5 }}>
                        {camp.actions.map((action, i) => (
                          <Box key={i} sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 0.5 }}>
                            <Chip label={action.name} size="small" color="secondary" />
                            {Object.entries(action.params).map(([k, v]) => (
                              <Chip key={k} label={`${k}: ${v}`} size="small" variant="outlined" />
                            ))}
                          </Box>
                        ))}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </Paper>
      </Grid>
    </Grid>
  );
}
