import { useEffect, useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Grid, Typography, CircularProgress
} from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { rulesApi } from '../api';
import type { Rule, RuleFormData } from '../types';

interface Props {
  open: boolean;
  rule: Rule | null;
  onClose: () => void;
  onSaved: () => void;
  onError: (msg: string) => void;
}

const empty: RuleFormData = {
  shortDescription: '',
  description: '',
  rule: '',
  validityStartDate: '',
  validityFinishDate: '',
};

export default function RuleDialog({ open, rule, onClose, onSaved, onError }: Props) {
  const isEdit = rule !== null;
  const [form, setForm] = useState<RuleFormData>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof RuleFormData, string>>>({});

  useEffect(() => {
    if (open) {
      if (rule) {
        setForm({
          shortDescription: rule.shortDescription,
          description: rule.description,
          rule: rule.rule,
          validityStartDate: rule.validityStartDate ? rule.validityStartDate.slice(0, 10) : '',
          validityFinishDate: rule.validityFinishDate ? rule.validityFinishDate.slice(0, 10) : '',
        });
      } else {
        setForm(empty);
      }
      setErrors({});
    }
  }, [open, rule]);

  const set = (k: keyof RuleFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [k]: e.target.value }));
    setErrors(er => ({ ...er, [k]: undefined }));
  };

  const validate = () => {
    const e: Partial<Record<keyof RuleFormData, string>> = {};
    if (!form.shortDescription.trim()) e.shortDescription = 'Zorunlu alan';
    if (!form.rule.trim()) e.rule = 'Kural metni bos olamaz';
    if (!form.validityStartDate) e.validityStartDate = 'Zorunlu alan';
    if (!form.validityFinishDate) e.validityFinishDate = 'Zorunlu alan';
    if (form.validityStartDate && form.validityFinishDate && form.validityStartDate >= form.validityFinishDate)
      e.validityFinishDate = 'Bitis tarihi baslangictan sonra olmali';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const saveMutation = useMutation({
    mutationFn: () => isEdit ? rulesApi.update(rule!.id, form) : rulesApi.create(form),
    onSuccess: onSaved,
    onError: (e: Error) => onError(e.message),
  });

  const handleSave = () => { if (validate()) saveMutation.mutate(); };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ bgcolor: '#1976d2', color: 'white', fontWeight: 700 }}>
        {isEdit ? 'Kural Duzenle' : 'Yeni Kural'}
      </DialogTitle>
      <DialogContent sx={{ pt: 3 }}>
        <Grid container spacing={2} sx={{ mt: 0 }}>
          <Grid item xs={12}>
            <TextField fullWidth label="Kisa Aciklama *" value={form.shortDescription}
              onChange={set('shortDescription')} error={!!errors.shortDescription} helperText={errors.shortDescription} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Aciklama" value={form.description} onChange={set('description')} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Gecerlilik Baslangici *" type="date" value={form.validityStartDate}
              onChange={set('validityStartDate')} error={!!errors.validityStartDate} helperText={errors.validityStartDate}
              InputLabelProps={{ shrink: true }} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Gecerlilik Bitisi *" type="date" value={form.validityFinishDate}
              onChange={set('validityFinishDate')} error={!!errors.validityFinishDate} helperText={errors.validityFinishDate}
              InputLabelProps={{ shrink: true }} />
          </Grid>
          <Grid item xs={12}>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
              Kural Metni (GRule DSL) *
            </Typography>
            <TextField
              fullWidth multiline rows={12} value={form.rule} onChange={set('rule')}
              error={!!errors.rule} helperText={errors.rule}
              placeholder={'rule MyCampaign "Kampanya" salience 100 {\n    when\n        request.TotalAmount > 100.00\n    then\n        response.AddCampaign(1, "Kampanya", "Aciklama", 0);\n        response.AddAction(1, 100, "AmountDiscount", "amount", "10");\n        Retract("MyCampaign");\n}'}
              sx={{ '& textarea': { fontFamily: 'monospace', fontSize: 13 } }}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={saveMutation.isPending}>Iptal</Button>
        <Button variant="contained" onClick={handleSave} disabled={saveMutation.isPending}
          startIcon={saveMutation.isPending ? <CircularProgress size={16} /> : null}>
          {saveMutation.isPending ? 'Kaydediliyor...' : 'Kaydet'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
