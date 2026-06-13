import { useState } from 'react'
import { format } from 'date-fns'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useCreateApplication } from '@/hooks/useApi'
import { ALL_APPLICATION_METHODS, ALL_STATUSES, type ApplicationMethod, type ApplicationStatus } from '@/types'

interface FormState {
  company: string
  title: string
  platform: string
  job_url: string
  location: string
  application_date: string
  status: string
  application_method: string
  notes: string
}

const EMPTY_FORM: FormState = {
  company: '',
  title: '',
  platform: '',
  job_url: '',
  location: '',
  application_date: format(new Date(), 'yyyy-MM-dd'),
  status: 'Applied',
  application_method: 'none',
  notes: '',
}

export function AddApplicationDialog() {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const createApplication = useCreateApplication()

  const update = (field: keyof FormState) => (value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }) as FormState)

  const handleSubmit = () => {
    if (!form.company.trim() || !form.title.trim() || !form.platform.trim()) {
      toast.error('Company, Job Title, dan Platform wajib diisi')
      return
    }

    createApplication.mutate(
      {
        company: form.company.trim(),
        title: form.title.trim(),
        platform: form.platform.trim(),
        job_url: form.job_url.trim() || undefined,
        location: form.location.trim() || undefined,
        application_date: form.application_date || undefined,
        status: form.status as ApplicationStatus,
        application_method:
          form.application_method === 'none'
            ? undefined
            : (form.application_method as ApplicationMethod),
        notes: form.notes.trim() || undefined,
      },
      {
        onSuccess: () => {
          toast.success('Lamaran berhasil ditambahkan')
          setForm(EMPTY_FORM)
          setOpen(false)
        },
        onError: () => toast.error('Gagal menambahkan lamaran'),
      }
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setForm(EMPTY_FORM)
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />
          Add Job
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Tambah Lamaran Manual</DialogTitle>
          <DialogDescription>
            Catat lowongan kerja yang kamu temukan dan sudah/akan dilamar.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="add-company">Company *</Label>
              <Input
                id="add-company"
                value={form.company}
                onChange={(e) => update('company')(e.target.value)}
                placeholder="cth. Google"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="add-title">Job Title *</Label>
              <Input
                id="add-title"
                value={form.title}
                onChange={(e) => update('title')(e.target.value)}
                placeholder="cth. Software Engineer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="add-platform">Platform *</Label>
              <Input
                id="add-platform"
                value={form.platform}
                onChange={(e) => update('platform')(e.target.value)}
                placeholder="cth. LinkedIn"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="add-location">Location</Label>
              <Input
                id="add-location"
                value={form.location}
                onChange={(e) => update('location')(e.target.value)}
                placeholder="cth. Jakarta (Remote)"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="add-url">Job URL</Label>
            <Input
              id="add-url"
              value={form.job_url}
              onChange={(e) => update('job_url')(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="add-date">Application Date</Label>
              <Input
                id="add-date"
                type="date"
                value={form.application_date}
                onChange={(e) => update('application_date')(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={update('status')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Application Method</Label>
            <Select value={form.application_method} onValueChange={update('application_method')}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih metode (opsional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">— Tidak ditentukan —</SelectItem>
                {ALL_APPLICATION_METHODS.map((method) => (
                  <SelectItem key={method} value={method}>
                    {method}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="add-notes">Notes</Label>
            <Textarea
              id="add-notes"
              value={form.notes}
              onChange={(e) => update('notes')(e.target.value)}
              placeholder="Catatan tambahan..."
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Batal
          </Button>
          <Button onClick={handleSubmit} disabled={createApplication.isPending}>
            {createApplication.isPending ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
