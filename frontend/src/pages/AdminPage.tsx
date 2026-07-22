import { useState } from 'react';
import {
  Box, Button, Typography, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, Chip, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions,
  Snackbar, Alert, CircularProgress
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { rulesApi } from '../api';
import type { Rule } from '../types';
import RuleDialog from '../components/RuleDialog';

export default function AdminPage() {
  const qc = useQueryClient();
  const [editRule, setEditRule] = useState<Rule | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [snack, setSnack] = useState<{ open: boolean; msg: string; severity: 'success' | 'error' }>({ open: false, msg: '', severity: 'success' });

  const showSnack = (msg: string, severity: 'success' | 'error' = 'success') =>
    setSnack({ open: true, msg, severity });

  const { data: rules = [], isLoading } = useQuery({
    queryKey: ['rules'],
    queryFn: rulesApi.list,
  });

  const reloadMutation = useMutation({
    mutationFn: rulesApi.reload,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['rules'] }); showSnack('Kurallar cache\'e yüklendi ✓'); },
    onError: (e: Error) => showSnack(e.message, 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => rulesApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['rules'] }); showSnack('Kural silindi ✓'); setDeleteId(null); },
    onError: (e: Error) => showSnack(e.message, 'error'),
  });

  const now = new Date();
  const getStatus = (rule: Rule) => {
    const start = rule.validityStartDate ? new Date(rule.validityStartDate) : null;
    const end = rule.validityFinishDate ? new Date(rule.validityFinishDate) : null;
    if (!start || !end) return 'unknown';
    if (now < start) return 'pending';
    if (now > end) return 'expired';
    return 'active';
  };

  const statusChip = (rule: Rule) => {
    const s = getStatus(rule);
    const map = { active: { label: 'Aktif', color: 'success' }, expired: { label: 'Süresi Doldu', color: 'error' }, pending: { label: 'Bekliyor', color: 'warning' }, unknown: { label: '?', color: 'default' } } as const;
    const { label, color } = map[s];
    return <Chip label={label} color={color} size="small" />;
  };

  const fmt = (d: string | null) => d ? new Date(d).toLocaleDateString('tr-TR') : '-';

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" fontWeight={700}>Kampanya Kuralları</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={() => reloadMutation.mutate()} disabled={reloadMutation.isPending}>
            {reloadMutation.isPending ? 'Yükleniyor...' : 'Cache Yenile'}
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setEditRule(null); setDialogOpen(true); }}>
            Yeni Kural
          </Button>
        </Box>
      </Box>

      <Paper elevation={2}>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#1976d2' }}>
                  {['ID', 'Kısa Açıklama', 'Açıklama', 'Versiyon', 'Başlangıç', 'Bitiş', 'Durum', 'İşlem'].map(h => (
                    <TableCell key={h} sx={{ color: 'white', fontWeight: 700 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {rules.length === 0 ? (
                  <TableRow><TableCell colSpan={8} align="center" sx={{ py: 4, color: 'text.secondary' }}>Henüz kural tanımlanmamış</TableCell></TableRow>
                ) : rules.map((rule) => (
                  <TableRow key={rule.id} hover>
                    <TableCell>{rule.id}</TableCell>
                    <TableCell><Typography fontWeight={600} fontSize={14}>{rule.shortDescription}</Typography></TableCell>
                    <TableCell sx={{ maxWidth: 200 }}><Typography fontSize={13} color="text.secondary" noWrap>{rule.description}</Typography></TableCell>
                    <TableCell><Chip label={`v${rule.version}`} size="small" variant="outlined" /></TableCell>
                    <TableCell>{fmt(rule.validityStartDate)}</TableCell>
                    <TableCell>{fmt(rule.validityFinishDate)}</TableCell>
                    <TableCell>{statusChip(rule)}</TableCell>
                    <TableCell>
                      <Tooltip title="Düzenle">
                        <IconButton size="small" color="primary" onClick={() => { setEditRule(rule); setDialogOpen(true); }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Sil">
                        <IconButton size="small" color="error" onClick={() => setDeleteId(rule.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <RuleDialog
        open={dialogOpen}
        rule={editRule}
        onClose={() => setDialogOpen(false)}
        onSaved={() => { setDialogOpen(false); qc.invalidateQueries({ queryKey: ['rules'] }); showSnack(editRule ? 'Kural güncellendi ✓' : 'Kural oluşturuldu ✓'); }}
        onError={(msg) => showSnack(msg, 'error')}
      />

      <Dialog open={deleteId !== null} onClose={() => setDeleteId(null)}>
        <DialogTitle>Kuralı Sil</DialogTitle>
        <DialogContent><DialogContentText>Bu kuralı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.</DialogContentText></DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>İptal</Button>
          <Button color="error" variant="contained" onClick={() => deleteId && deleteMutation.mutate(deleteId)} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? 'Siliniyor...' : 'Sil'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snack.severity} variant="filled" onClose={() => setSnack(s => ({ ...s, open: false }))}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}
