import { useCallback, useEffect, useState } from 'react';
import { PenLine, Plus, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  ConfirmDialog,
  ErrorMessage,
  Input,
  LoadingSpinner,
  Modal,
  Textarea,
} from '@/components/common';
import { adminService } from '@/services/adminService';

export function ManageCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', slug: '', description: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.listCategories();
      setCategories(res.data?.categories || []);
    } catch (err) {
      setError(err.message || 'Unable to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', slug: '', description: '' });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({ name: cat.name, slug: cat.slug, description: cat.description || '' });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        name: form.name.trim(),
        ...(form.slug.trim() ? { slug: form.slug.trim().toLowerCase() } : {}),
        description: form.description.trim(),
      };
      if (editing) {
        await adminService.updateCategory(editing.id, payload);
      } else {
        await adminService.createCategory(payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err.message || 'Failed to save category.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-content">Categories Management</h2>
          <p className="mt-1 text-sm text-content-secondary">
            Create, edit, and maintain BlogSphere’s editorial taxonomy.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add category
        </Button>
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <LoadingSpinner label="Loading categories..." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat.id} className="editorial-card flex flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-content">{cat.name}</h3>
                <Badge tone="neutral">{cat.postsCount} posts</Badge>
              </div>
              <p className="mt-1 text-xs font-mono text-content-muted">/{cat.slug}</p>
              {cat.description && (
                <p className="mt-2 text-sm text-content-secondary line-clamp-2">{cat.description}</p>
              )}
              <div className="mt-auto pt-4 flex justify-end gap-1.5 border-t border-line">
                <Button variant="ghost" size="sm" onClick={() => openEdit(cat)}>
                  <PenLine className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Delete category"
                  onClick={() => setDeleteTarget(cat)}
                  className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit category' : 'Create category'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Name"
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <Input
            label="Slug (optional)"
            placeholder="auto-generated-from-name"
            value={form.slug}
            onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
          />
          <Textarea
            label="Description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              {editing ? 'Save changes' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          try {
            await adminService.deleteCategory(deleteTarget.id);
            await load();
          } catch (err) {
            setError(err.message || 'Delete failed.');
          } finally {
            setDeleteTarget(null);
          }
        }}
        title="Delete category?"
        message={`Delete "${deleteTarget?.name || ''}"? Posts linked to this category will remain intact (only the category tag is removed).`}
        confirmLabel="Delete category"
        danger
      />
    </div>
  );
}
