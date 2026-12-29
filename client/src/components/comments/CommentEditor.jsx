import { CommentForm } from './CommentForm';

export function CommentEditor({ initialValue, onSave, onCancel }) {
  return (
    <div className="mt-3">
      <CommentForm
        label="Edit comment"
        initialValue={initialValue}
        submitLabel="Save changes"
        rows={3}
        onSubmit={onSave}
        onCancel={onCancel}
      />
    </div>
  );
}
